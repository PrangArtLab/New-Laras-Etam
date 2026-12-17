import {
  Cell,
  Gatra,
  Score,
  SistemNada,
  TimeSignatureSpec,
  Token,
  TuningMap,
} from '../model/types';
import { getEffectiveSistemNada } from '../model/migration';
import { resolveEffectiveSectionTimeSignature, resolveSectionNotation } from '../model/notationContext';
import {
  calculateTokenBeats,
  findKeySignatureByDo,
  findKeySignatureBySpec,
  resolveBarAccidentals,
} from '../notasi/teoriAngka';
import { DEFAULT_TUNING, getNoteFrequency } from '../notasi/tuning';
import { triggerBlobDownload } from './downloadHelper';

const DIVISIONS = 480;

const STEP_MAP: Array<{ step: string; baseAlter: number }> = [
  { step: 'C', baseAlter: 0 },
  { step: 'C', baseAlter: 1 },
  { step: 'D', baseAlter: 0 },
  { step: 'D', baseAlter: 1 },
  { step: 'E', baseAlter: 0 },
  { step: 'F', baseAlter: 0 },
  { step: 'F', baseAlter: 1 },
  { step: 'G', baseAlter: 0 },
  { step: 'G', baseAlter: 1 },
  { step: 'A', baseAlter: 0 },
  { step: 'A', baseAlter: 1 },
  { step: 'B', baseAlter: 0 },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function freqToMusicXmlPitch(
  freqHz: number,
  a4Hz = 440
): { step: string; alter: number; octave: number } {
  const safeFreq = Math.max(20, freqHz);
  const safeA4 = Number.isFinite(a4Hz) && a4Hz > 0 ? a4Hz : 440;
  const midiFloat = 69 + 12 * Math.log2(safeFreq / safeA4);
  const nearestMidi = Math.round(midiFloat);
  const microCentsOffset = midiFloat - nearestMidi;
  const octave = Math.floor(nearestMidi / 12) - 1;
  const pitchClass = ((nearestMidi % 12) + 12) % 12;
  const mapped = STEP_MAP[pitchClass] ?? { step: 'C', baseAlter: 0 };
  const totalAlter = Number((mapped.baseAlter + microCentsOffset).toFixed(2));
  return { step: mapped.step, alter: totalAlter, octave };
}

function beatsToXmlType(beats: number): { type: string; dots: number } {
  if (beats >= 3.5) return { type: 'whole', dots: 0 };
  if (beats >= 2.75) return { type: 'half', dots: 1 };
  if (beats >= 1.75) return { type: 'half', dots: 0 };
  if (beats >= 1.35) return { type: 'quarter', dots: 1 };
  if (beats >= 0.85) return { type: 'quarter', dots: 0 };
  if (beats >= 0.65) return { type: 'eighth', dots: 1 };
  if (beats >= 0.4) return { type: 'eighth', dots: 0 };
  if (beats >= 0.2) return { type: '16th', dots: 0 };
  return { type: '32nd', dots: 0 };
}

interface StaffXmlNoteItem {
  kind: 'note' | 'rest';
  pitch?: { step: string; alter: number; octave: number };
  xmlDur: number;
  type: string;
  dots: number;
  voice: number;
  staff?: number;
  stopTie: boolean;
  startTie: boolean;
  ekspresi?: Token['ekspresi'];
  lirik?: string;
  directionsBefore: string[];
}

function renderStaffItemLines(item: StaffXmlNoteItem): string[] {
  const out: string[] = [...item.directionsBefore];
  out.push('      <note>');
  if (item.kind === 'rest' || !item.pitch) {
    out.push('        <rest/>');
  } else {
    out.push('        <pitch>');
    out.push(`          <step>${item.pitch.step}</step>`);
    if (Math.abs(item.pitch.alter) > 0.001) {
      out.push(`          <alter>${item.pitch.alter}</alter>`);
    }
    out.push(`          <octave>${item.pitch.octave}</octave>`);
    out.push('        </pitch>');
  }
  out.push(`        <duration>${item.xmlDur}</duration>`);
  if (item.kind === 'note') {
    if (item.stopTie) out.push('        <tie type="stop"/>');
    if (item.startTie) out.push('        <tie type="start"/>');
  }
  out.push(`        <voice>${item.voice}</voice>`);
  out.push(`        <type>${item.type}</type>`);
  if (item.dots > 0) out.push('        <dot/>');
  if (item.staff !== undefined) {
    out.push(`        <staff>${item.staff}</staff>`);
  }

  const hasNotations =
    item.kind === 'note' &&
    (item.stopTie ||
      item.startTie ||
      item.ekspresi === 'staccato' ||
      item.ekspresi === 'staccatissimo' ||
      item.ekspresi === 'accent' ||
      item.ekspresi === 'tenuto' ||
      item.ekspresi === 'fermata');

  if (hasNotations) {
    out.push('        <notations>');
    if (item.stopTie) out.push('          <tied type="stop"/>');
    if (item.startTie) out.push('          <tied type="start"/>');
    if (item.ekspresi === 'fermata') out.push('          <fermata type="upright"/>');
    if (
      item.ekspresi === 'staccato' ||
      item.ekspresi === 'staccatissimo' ||
      item.ekspresi === 'accent' ||
      item.ekspresi === 'tenuto'
    ) {
      out.push('          <articulations>');
      if (item.ekspresi === 'staccato') out.push('            <staccato/>');
      if (item.ekspresi === 'staccatissimo') out.push('            <staccatissimo/>');
      if (item.ekspresi === 'accent') out.push('            <accent/>');
      if (item.ekspresi === 'tenuto') out.push('            <tenuto/>');
      out.push('          </articulations>');
    }
    out.push('        </notations>');
  }

  if (item.lirik) {
    out.push('        <lyric number="1">');
    out.push('          <syllabic>single</syllabic>');
    out.push(`          <text>${escapeXml(item.lirik)}</text>`);
    out.push('        </lyric>');
  }
  out.push('      </note>');
  return out;
}

interface HandCarryState {
  activeTieOpen: boolean;
  lastPitch?: { step: string; alter: number; octave: number };
}

function buildStaffMeasureItems(
  cells: Cell[],
  effSpec: TimeSignatureSpec,
  context: {
    score: Score;
    tuning: TuningMap;
    currentLaras: Score['laras'];
    currentPathet: Score['pathet'];
    currentSistem: SistemNada;
    voice: number;
    staff?: number;
  },
  handState: HandCarryState
): { items: StaffXmlNoteItem[]; totalDuration: number } {
  const barAcc = resolveBarAccidentals(cells, 1);
  const items: StaffXmlNoteItem[] = [];
  let totalDuration = 0;
  let lastNoteInSequence: StaffXmlNoteItem | null = null;
  const denomScale = effSpec.penyebut === 8 ? 0.5 : effSpec.penyebut === 2 ? 2 : 1;
  const a4Hz = context.tuning.a4Hz ?? 440;

  cells.forEach((cell, ci) => {
    const tok = cell.lapisan?.[1];
    const directionsBefore: string[] = [];

    if (tok?.dinamik) {
      directionsBefore.push('      <direction placement="below">');
      directionsBefore.push('        <direction-type>');
      if (tok.dinamik === 'cresc' || tok.dinamik === 'decresc') {
        const wedgeType = tok.dinamik === 'cresc' ? 'crescendo' : 'diminuendo';
        directionsBefore.push(`          <wedge type="${wedgeType}"/>`);
      } else {
        directionsBefore.push('          <dynamics>');
        directionsBefore.push(`            <${tok.dinamik}/>`);
        directionsBefore.push('          </dynamics>');
      }
      directionsBefore.push('        </direction-type>');
      directionsBefore.push('      </direction>');
    }

    const rawBeats = tok ? calculateTokenBeats(tok) : 1;
    const beats = Math.max(0.125, rawBeats * denomScale);
    const xmlDur = Math.max(1, Math.round(beats * DIVISIONS));
    totalDuration += xmlDur;
    const { type, dots } = beatsToXmlType(beats);

    if (!tok || tok.tipe === 'sela') {
      handState.activeTieOpen = false;
      handState.lastPitch = undefined;
      lastNoteInSequence = null;
      items.push({
        kind: 'rest',
        xmlDur,
        type,
        dots,
        voice: context.voice,
        staff: context.staff,
        stopTie: false,
        startTie: false,
        directionsBefore,
      });
      return;
    }

    if (tok.tipe === 'perpanjangan' && handState.lastPitch) {
      if (lastNoteInSequence) {
        lastNoteInSequence.startTie = true;
      }
      const contItem: StaffXmlNoteItem = {
        kind: 'note',
        pitch: { ...handState.lastPitch },
        xmlDur,
        type,
        dots,
        voice: context.voice,
        staff: context.staff,
        stopTie: true,
        startTie: Boolean(tok.tie),
        ekspresi: tok.ekspresi,
        lirik: cell.lirik,
        directionsBefore,
      };
      handState.activeTieOpen = Boolean(tok.tie);
      lastNoteInSequence = contItem;
      items.push(contItem);
      return;
    }

    if (tok.tipe === 'nada' && tok.derajat) {
      const effAcc = barAcc[ci] ?? tok.kromatik;
      const freq = getNoteFrequency(
        tok.derajat,
        tok.oktaf ?? 0,
        context.currentLaras,
        context.currentPathet,
        context.score.nadaDasar,
        context.tuning,
        {
          sistemNada: context.currentSistem,
          kromatik: effAcc,
        }
      );
      const pitch = freqToMusicXmlPitch(freq, a4Hz);
      const stopTie = handState.activeTieOpen;
      const startTie = Boolean(tok.tie);
      handState.activeTieOpen = startTie;
      handState.lastPitch = pitch;

      const noteItem: StaffXmlNoteItem = {
        kind: 'note',
        pitch,
        xmlDur,
        type,
        dots,
        voice: context.voice,
        staff: context.staff,
        stopTie,
        startTie,
        ekspresi: tok.ekspresi,
        lirik: cell.lirik,
        directionsBefore,
      };
      lastNoteInSequence = noteItem;
      items.push(noteItem);
      return;
    }

    // Fallback penanda/kendhang tanpa durasi melodi -> rest
    handState.activeTieOpen = false;
    handState.lastPitch = undefined;
    lastNoteInSequence = null;
    items.push({
      kind: 'rest',
      xmlDur,
      type,
      dots,
      voice: context.voice,
      staff: context.staff,
      stopTie: false,
      startTie: false,
      directionsBefore,
    });
  });

  return { items, totalDuration };
}

export function generateMusicXml(score: Score, tuning: TuningMap = DEFAULT_TUNING): string {
  const firstBag = score.bagian[0];
  const tracks = firstBag?.instrumen ?? [];
  const lines: string[] = [];

  const keySpec = score.tandaKunci
    ? findKeySignatureBySpec(score.tandaKunci.jumlah, score.tandaKunci.jenis)
    : findKeySignatureByDo(score.nadaDasar || 'C');
  const fifths =
    keySpec.jenis === 'kres'
      ? keySpec.jumlah
      : keySpec.jenis === 'mol'
      ? -keySpec.jumlah
      : 0;
  const keyMode = score.modeTonic === 'minor' ? 'minor' : 'major';

  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push(
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">'
  );
  lines.push('<score-partwise version="4.0">');
  lines.push('  <work>');
  lines.push(`    <work-title>${escapeXml(score.judul || 'Partitur Tanpa Judul')}</work-title>`);
  lines.push('  </work>');
  lines.push('  <identification>');
  if (score.pengarang) {
    lines.push(`    <creator type="composer">${escapeXml(score.pengarang)}</creator>`);
  }
  if (score.penulisLirik) {
    lines.push(`    <creator type="lyricist">${escapeXml(score.penulisLirik)}</creator>`);
  }
  if (score.hakCipta) {
    lines.push(`    <rights>${escapeXml(score.hakCipta)}</rights>`);
  }
  lines.push('    <encoding>');
  lines.push('      <software>Laras Etam Studio</software>');
  lines.push('    </encoding>');
  lines.push('  </identification>');

  lines.push('  <part-list>');
  tracks.forEach((tr, idx) => {
    const pid = `P${idx + 1}`;
    lines.push(`    <score-part id="${pid}">`);
    lines.push(`      <part-name>${escapeXml(tr.label || tr.jenis)}</part-name>`);
    lines.push('    </score-part>');
  });
  lines.push('  </part-list>');

  tracks.forEach((_tr, trackIdx) => {
    const pid = `P${trackIdx + 1}`;
    const hasLeftHand = score.bagian.some((b) => {
      const tr = b.instrumen[trackIdx] ?? b.instrumen[0];
      return Boolean(tr?.gatra.some((g) => g.selKiri && g.selKiri.length > 0));
    });

    lines.push(`  <part id="${pid}">`);

    let measureNumber = 1;
    let prevSigKey = '';
    let prevTempo = score.tempo || 60;
    let prevLaras = score.laras;
    let prevPathet = score.pathet;
    const rightHandState: HandCarryState = { activeTieOpen: false };
    const leftHandState: HandCarryState = { activeTieOpen: false };

    score.bagian.forEach((bag, bi) => {
      const trackInSec = bag.instrumen[trackIdx] ?? bag.instrumen[0];
      if (!trackInSec) return;

      const secNotasi = resolveSectionNotation(score, bag);
      const isAngkaSec = secNotasi === 'angka';
      let currentLaras = bag.laras ?? score.laras;
      let currentSistem = getEffectiveSistemNada(score, bi);
      let currentPathet = bag.pathet ?? score.pathet;
      let currentTempo = bag.tempo ?? score.tempo ?? 60;

      trackInSec.gatra.forEach((gtr: Gatra) => {
        if (gtr.tempoOverride && gtr.tempoOverride >= 10) {
          currentTempo = gtr.tempoOverride;
        }
        if (gtr.larasOverride) {
          currentLaras = gtr.larasOverride;
          if (!gtr.sistemNadaOverride) {
            currentSistem = gtr.larasOverride === 'slendro' ? 'slendro' : 'pelog';
          }
        }
        if (gtr.sistemNadaOverride) {
          currentSistem = gtr.sistemNadaOverride;
        }
        if (gtr.pathetOverride !== undefined && !isAngkaSec) {
          currentPathet = gtr.pathetOverride;
        }

        const effSpec = resolveEffectiveSectionTimeSignature(score, bag, gtr);
        const sigKey = `${effSpec.pembilang}/${effSpec.penyebut}`;

        lines.push(`    <measure number="${measureNumber}">`);

        if (measureNumber === 1 || sigKey !== prevSigKey) {
          prevSigKey = sigKey;
          lines.push('      <attributes>');
          if (measureNumber === 1) {
            lines.push(`        <divisions>${DIVISIONS}</divisions>`);
            lines.push('        <key>');
            lines.push(`          <fifths>${fifths}</fifths>`);
            lines.push(`          <mode>${keyMode}</mode>`);
            lines.push('        </key>');
          }
          lines.push('        <time>');
          lines.push(`          <beats>${effSpec.pembilang}</beats>`);
          lines.push(`          <beat-type>${effSpec.penyebut}</beat-type>`);
          lines.push('        </time>');
          if (measureNumber === 1) {
            if (hasLeftHand) {
              lines.push('        <staves>2</staves>');
              lines.push('        <clef number="1">');
              lines.push('          <sign>G</sign>');
              lines.push('          <line>2</line>');
              lines.push('        </clef>');
              lines.push('        <clef number="2">');
              lines.push('          <sign>F</sign>');
              lines.push('          <line>4</line>');
              lines.push('        </clef>');
            } else {
              lines.push('        <clef>');
              lines.push('          <sign>G</sign>');
              lines.push('          <line>2</line>');
              lines.push('        </clef>');
            }
          }
          lines.push('      </attributes>');
        }

        if (measureNumber === 1 || currentTempo !== prevTempo) {
          prevTempo = currentTempo;
          lines.push('      <direction placement="above">');
          lines.push('        <direction-type>');
          lines.push('          <metronome>');
          lines.push('            <beat-unit>quarter</beat-unit>');
          lines.push(`            <per-minute>${Math.round(currentTempo)}</per-minute>`);
          lines.push('          </metronome>');
          lines.push('        </direction-type>');
          lines.push(`        <sound tempo="${Math.round(currentTempo)}"/>`);
          lines.push('      </direction>');
        }

        if (
          !isAngkaSec &&
          (measureNumber === 1 || currentLaras !== prevLaras || currentPathet !== prevPathet)
        ) {
          prevLaras = currentLaras;
          prevPathet = currentPathet;
          const label = [
            currentLaras === 'slendro' ? 'Sléndro' : 'Pélog',
            currentPathet ? `Pathet ${currentPathet}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          if (label) {
            lines.push('      <direction placement="above">');
            lines.push('        <direction-type>');
            lines.push(`          <words>${escapeXml(label)}</words>`);
            lines.push('        </direction-type>');
            lines.push('      </direction>');
          }
        }

        if (gtr.istirahatPenuh) {
          rightHandState.activeTieOpen = false;
          rightHandState.lastPitch = undefined;
          leftHandState.activeTieOpen = false;
          leftHandState.lastPitch = undefined;
          const barBeats = effSpec.pembilang * (4 / effSpec.penyebut);
          const xmlDur = Math.max(1, Math.round(barBeats * DIVISIONS));
          lines.push('      <note>');
          lines.push('        <rest measure="yes"/>');
          lines.push(`        <duration>${xmlDur}</duration>`);
          lines.push('        <voice>1</voice>');
          lines.push('        <type>whole</type>');
          if (hasLeftHand) lines.push('        <staff>1</staff>');
          lines.push('      </note>');
          if (hasLeftHand) {
            lines.push('      <backup>');
            lines.push(`        <duration>${xmlDur}</duration>`);
            lines.push('      </backup>');
            lines.push('      <note>');
            lines.push('        <rest measure="yes"/>');
            lines.push(`        <duration>${xmlDur}</duration>`);
            lines.push('        <voice>2</voice>');
            lines.push('        <type>whole</type>');
            lines.push('        <staff>2</staff>');
            lines.push('      </note>');
          }
        } else {
          const rightBuilt = buildStaffMeasureItems(
            gtr.sel,
            effSpec,
            {
              score,
              tuning,
              currentLaras,
              currentPathet,
              currentSistem,
              voice: 1,
              staff: hasLeftHand ? 1 : undefined,
            },
            rightHandState
          );
          rightBuilt.items.forEach((item) => {
            lines.push(...renderStaffItemLines(item));
          });

          if (hasLeftHand) {
            lines.push('      <backup>');
            lines.push(`        <duration>${rightBuilt.totalDuration}</duration>`);
            lines.push('      </backup>');
            if (gtr.selKiri && gtr.selKiri.length > 0) {
              const leftBuilt = buildStaffMeasureItems(
                gtr.selKiri,
                effSpec,
                {
                  score,
                  tuning,
                  currentLaras,
                  currentPathet,
                  currentSistem,
                  voice: 2,
                  staff: 2,
                },
                leftHandState
              );
              leftBuilt.items.forEach((item) => {
                lines.push(...renderStaffItemLines(item));
              });
            } else {
              leftHandState.activeTieOpen = false;
              leftHandState.lastPitch = undefined;
              lines.push('      <note>');
              lines.push('        <rest measure="yes"/>');
              lines.push(`        <duration>${rightBuilt.totalDuration}</duration>`);
              lines.push('        <voice>2</voice>');
              lines.push('        <type>whole</type>');
              lines.push('        <staff>2</staff>');
              lines.push('      </note>');
            }
          }
        }

        if (gtr.garisBirama === 'ganda' || gtr.garisBirama === 'ulang_tutup') {
          lines.push('      <barline location="right">');
          lines.push(`        <bar-style>${gtr.garisBirama === 'ganda' ? 'light-light' : 'light-heavy'}</bar-style>`);
          if (gtr.garisBirama === 'ulang_tutup') {
            lines.push('        <repeat direction="backward"/>');
          }
          lines.push('      </barline>');
        } else if (gtr.garisBirama === 'ulang_buka') {
          lines.push('      <barline location="left">');
          lines.push('        <bar-style>heavy-light</bar-style>');
          lines.push('        <repeat direction="forward"/>');
          lines.push('      </barline>');
        }

        lines.push('    </measure>');
        measureNumber += 1;
      });
    });

    lines.push('  </part>');
  });

  lines.push('</score-partwise>');
  return lines.join('\n');
}

export function downloadScoreMusicXml(score: Score, tuning: TuningMap = DEFAULT_TUNING): void {
  const xml = generateMusicXml(score, tuning);
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';
  const blob = new Blob([xml], { type: 'application/vnd.recordare.musicxml+xml;charset=utf-8' });
  triggerBlobDownload(blob, `${slug}.musicxml`);
}
