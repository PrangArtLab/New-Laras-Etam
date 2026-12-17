import { DYNAMIC_VELOCITY_MAP } from '../audio/AudioEngine';
import {
  CustomNotationPack,
  PlaybackDictionary,
  Score,
  TuningMap,
} from '../model/types';
import { buildPlaybackPlan } from '../playback/scheduler';
import { DEFAULT_TUNING } from '../notasi/tuning';
import { triggerBlobDownload } from './downloadHelper';

export interface MidiExportOptions {
  implicitBentukKolotomik?: boolean;
  dictionary?: PlaybackDictionary;
  customPacks?: CustomNotationPack[];
}

function writeVarLen(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const out = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    out.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return out;
}

function freqToMidiAndBend(freqHz: number): { note: number; bendLsb: number; bendMsb: number } {
  const exact = 69 + 12 * Math.log2(Math.max(20, freqHz) / 440);
  const note = Math.max(21, Math.min(108, Math.round(exact)));
  const semitoneDiff = exact - note; // -0.5 .. +0.5
  const bendVal = Math.max(0, Math.min(16383, Math.round(8192 + (semitoneDiff / 2) * 8192)));
  return {
    note,
    bendLsb: bendVal & 0x7f,
    bendMsb: (bendVal >> 7) & 0x7f,
  };
}

function resolveMidiVelocity(
  dynamic: keyof typeof DYNAMIC_VELOCITY_MAP | undefined,
  gainMultiplier: number | undefined,
  scale = 1
): number {
  const base = dynamic ? DYNAMIC_VELOCITY_MAP[dynamic] : 0.76;
  const raw = Math.round(base * (gainMultiplier ?? 1) * scale * 127);
  return Math.max(24, Math.min(127, raw));
}

// Bangun byte Standard MIDI File (.mid) Multi-Channel + Pitch Bend Mikrotonal + Time Signature Meta Event
export function buildMidiFileBytes(
  score: Score,
  tuning: TuningMap = DEFAULT_TUNING,
  opts: MidiExportOptions = {}
): Uint8Array {
  const plan = buildPlaybackPlan(score, {
    tuning,
    implicitBentukKolotomik: opts.implicitBentukKolotomik,
    iramaMultiplier: true,
    dictionary: opts.dictionary,
    customPacks: opts.customPacks,
  });
  const ticksPerQuarter = 480;
  const tempoBpm = Math.max(20, Math.min(240, score.tempo || 60));
  const usPerQuarter = Math.round(60_000_000 / tempoBpm);
  const ticksPerSec = (tempoBpm / 60) * ticksPerQuarter;

  interface MidiMsg {
    tick: number;
    bytes: number[];
  }
  const msgs: MidiMsg[] = [
    {
      tick: 0,
      bytes: [
        0xff,
        0x51,
        0x03,
        (usPerQuarter >> 16) & 0xff,
        (usPerQuarter >> 8) & 0xff,
        usPerQuarter & 0xff,
      ],
    },
  ];

  // Emit Time Signature Meta Events (FF 58 04 nn dd cc bb)
  for (const ts of plan.timeSignatureChanges) {
    const tick = Math.max(0, Math.round(ts.timeSec * ticksPerSec));
    const dd = Math.round(Math.log2(Math.max(1, ts.penyebut)));
    msgs.push({
      tick,
      bytes: [0xff, 0x58, 0x04, Math.max(1, Math.min(32, ts.pembilang)), dd, 24, 8],
    });
  }

  // Track active GM Program per melodic channel
  const sentPrograms = new Map<number, number>();

  for (const ev of plan.events) {
    if (ev.isMetronome) continue;
    const startTick = Math.round(ev.startTimeSec * ticksPerSec);
    const durTicks = Math.max(60, Math.round(ev.durationSec * ticksPerSec));
    const vel = resolveMidiVelocity(ev.dynamic, ev.gainMultiplier);

    if (ev.isPercussion || ev.instrument === 'kendhangan') {
      const pNote = ev.percussionMidiNote ?? 60;
      msgs.push({ tick: startTick, bytes: [0x99, pNote, vel] });
      msgs.push({ tick: startTick + durTicks, bytes: [0x89, pNote, 0] });
      continue;
    }

    const ch = Math.max(0, Math.min(15, ev.midiChannel ?? 0));
    const prog = Math.max(0, Math.min(127, ev.gmProgram ?? 11));
    if (sentPrograms.get(ch) !== prog) {
      msgs.push({ tick: Math.max(0, startTick), bytes: [0xc0 | ch, prog] });
      sentPrograms.set(ch, prog);
    }

    const { note, bendLsb, bendMsb } = freqToMidiAndBend(ev.frequencyHz);
    msgs.push({ tick: startTick, bytes: [0xe0 | ch, bendLsb, bendMsb] });
    msgs.push({ tick: startTick, bytes: [0x90 | ch, note, vel] });
    msgs.push({ tick: startTick + durTicks, bytes: [0x80 | ch, note, 0] });

    if (ev.kempyungFreqHz) {
      const k = freqToMidiAndBend(ev.kempyungFreqHz);
      const kVel = resolveMidiVelocity(ev.dynamic, ev.gainMultiplier, 0.85);
      msgs.push({ tick: startTick, bytes: [0x90 | ch, k.note, kVel] });
      msgs.push({ tick: startTick + durTicks, bytes: [0x80 | ch, k.note, 0] });
    }
  }

  msgs.sort((a, b) => a.tick - b.tick);

  const trackBytes: number[] = [];
  let prevTick = 0;
  for (const m of msgs) {
    const delta = Math.max(0, m.tick - prevTick);
    prevTick = m.tick;
    trackBytes.push(...writeVarLen(delta), ...m.bytes);
  }
  trackBytes.push(0x00, 0xff, 0x2f, 0x00);

  const len = trackBytes.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64,
    0x00, 0x00, 0x00, 0x06,
    0x00, 0x00,
    0x00, 0x01,
    (ticksPerQuarter >> 8) & 0xff,
    ticksPerQuarter & 0xff,
    0x4d, 0x54, 0x72, 0x6b,
    (len >> 24) & 0xff,
    (len >> 16) & 0xff,
    (len >> 8) & 0xff,
    len & 0xff,
  ];

  return new Uint8Array([...header, ...trackBytes]);
}

// Ekspor Standard MIDI File (.mid) Multi-Channel + Pitch Bend Mikrotonal + Time Signature Meta Event
export function downloadScoreMidi(
  score: Score,
  tuning: TuningMap = DEFAULT_TUNING,
  opts: MidiExportOptions = {}
): void {
  const fileBytes = buildMidiFileBytes(score, tuning, opts);
  const blob = new Blob([fileBytes.slice()], { type: 'audio/midi' });
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';
  triggerBlobDownload(blob, `${slug}.mid`);
}
