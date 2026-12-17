import { getPaperPixels } from '../model/paper';
import {
  resolveEffectiveSectionTimeSignature,
  resolveSectionNotation,
} from '../model/notationContext';
import { getBeatGroupRanges } from '../model/timeSignature';
import { Cell, Gatra, Score, ScoreSection, Token } from '../model/types';
import { tokenToAngkaText, tokenToKridhamardawaRaw } from '../notasi/conversion';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { formatKeySignatureLabel, formatTempoDisplay } from '../notasi/teoriAngka';
import { canvasToPngBlob, triggerBlobDownload, triggerDataUrlDownload } from './downloadHelper';

interface PngRow {
  kind: 'section' | 'inst' | 'row-kepatihan' | 'row-angka';
  height: number;
  text?: string;
  chunk?: Gatra[];
  section?: ScoreSection;
  isLeftHand?: boolean;
  pageBreakAfter?: boolean;
}

const KOLOTOMIK_FALLBACK_BADGES: Record<string, string> = {
  N: '⌒',
  P: '▽',
  G: '◯',
  '=': '≍',
  '-': 'ˉ',
  S0: ')',
  S9: '(',
  SG: '◎',
  SJ: '+',
  KM: '>',
  KD: '<',
  CAPING: '^',
  Z: '◡',
  C: '◡',
  X: '_',
  '`': '~',
  ',': ',',
};

function getBeamLevel(tok: Token | null | undefined): number {
  if (!tok || (tok.tipe !== 'nada' && tok.tipe !== 'sela' && tok.tipe !== 'perpanjangan')) {
    return 0;
  }
  const mods = tok.mod ?? [];
  if (mods.includes('L') || mods.includes('U2')) return 3;
  if (mods.includes('K')) return 2;
  if (mods.includes('J')) return 1;
  return 0;
}

function getExprSymbol(ekspresi: Token['ekspresi']): string {
  switch (ekspresi) {
    case 'staccato':
      return '·';
    case 'staccatissimo':
      return '▾';
    case 'tenuto':
      return '—';
    case 'accent':
      return '>';
    case 'fermata':
      return '𝄐';
    default:
      return '';
  }
}

function drawBarline(
  ctx: CanvasRenderingContext2D,
  barRightX: number,
  barLeftX: number,
  topY: number,
  bottomY: number,
  garisBirama: Gatra['garisBirama']
) {
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.6;
  if (garisBirama === 'ulang_buka') {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(barLeftX + 2, topY);
    ctx.lineTo(barLeftX + 2, bottomY);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(barLeftX + 7, topY);
    ctx.lineTo(barLeftX + 7, bottomY);
    ctx.stroke();
  }
  if (garisBirama === 'ganda') {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(barRightX - 5, topY);
    ctx.lineTo(barRightX - 5, bottomY);
    ctx.moveTo(barRightX, topY);
    ctx.lineTo(barRightX, bottomY);
    ctx.stroke();
  } else if (garisBirama === 'ulang_tutup') {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(barRightX - 6, topY);
    ctx.lineTo(barRightX - 6, bottomY);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(barRightX - 1, topY);
    ctx.lineTo(barRightX - 1, bottomY);
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    const midY = (topY + bottomY) / 2;
    ctx.beginPath();
    ctx.arc(barRightX - 11, midY - 6, 2, 0, Math.PI * 2);
    ctx.arc(barRightX - 11, midY + 6, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(barRightX, topY);
    ctx.lineTo(barRightX, bottomY);
    ctx.stroke();
  }
}

export function downloadScorePngPages(
  score: Score,
  options?: { posisiGarisDurasi?: 'bawah' | 'atas' }
): number {
  const px = getPaperPixels(score.kertas, score.orientasi, 150);
  const width = px.widthPx;
  const height = px.heightPx;
  const margin = Math.max(40, Math.round((score.marginMm ?? 15) * (150 / 25.4)));
  const perBaris = Math.max(1, score.gatraPerBaris || 4);
  const posisiDurasi = options?.posisiGarisDurasi ?? 'bawah';

  const hasKridhaFont =
    typeof document !== 'undefined' &&
    Boolean(document.fonts?.check('16px Kridhamardawa'));

  const rows: PngRow[] = [];
  score.bagian.forEach((bag) => {
    rows.push({
      kind: 'section',
      height: 46,
      text: `${bag.label}${bag.irama ? `  (Irama ${bag.irama})` : ''}`,
      section: bag,
    });

    const secNotasi = resolveSectionNotation(score, bag);
    bag.instrumen.forEach((ins) => {
      const effectiveMode =
        score.notasi === 'kepatihan' || score.notasi === 'angka'
          ? score.notasi
          : secNotasi === 'kepatihan' || secNotasi === 'angka'
          ? secNotasi
          : ins.notasiTampil ?? (score.inputAktif === 'angka' ? 'angka' : 'kepatihan');

      rows.push({ kind: 'inst', height: 30, text: ins.label, section: bag });

      let curChunk: Gatra[] = [];
      const flushChunk = (pageBreakAfter = false) => {
        if (curChunk.length === 0) return;
        const hasLeftHand = curChunk.some((g) => Boolean(g.selKiri && g.selKiri.length > 0));
        if (effectiveMode === 'angka') {
          rows.push({
            kind: 'row-angka',
            height: 112,
            chunk: curChunk,
            section: bag,
            isLeftHand: false,
            pageBreakAfter: pageBreakAfter && !hasLeftHand,
          });
          if (hasLeftHand) {
            rows.push({
              kind: 'row-angka',
              height: 102,
              chunk: curChunk,
              section: bag,
              isLeftHand: true,
              pageBreakAfter,
            });
          }
        } else {
          rows.push({
            kind: 'row-kepatihan',
            height: 86,
            chunk: curChunk,
            section: bag,
            isLeftHand: false,
            pageBreakAfter: pageBreakAfter && !hasLeftHand,
          });
          if (hasLeftHand) {
            rows.push({
              kind: 'row-kepatihan',
              height: 80,
              chunk: curChunk,
              section: bag,
              isLeftHand: true,
              pageBreakAfter,
            });
          }
        }
        curChunk = [];
      };

      ins.gatra.forEach((g, idx) => {
        curChunk.push(g);
        const reachCount = curChunk.length >= perBaris;
        const isLast = idx === ins.gatra.length - 1;
        if (reachCount || g.systemBreak || g.pageBreak || isLast) {
          flushChunk(Boolean(g.pageBreak));
        }
      });
    });
  });

  // Paginasi berbasis tinggi halaman aktual & pageBreak
  const firstPageHeaderHeight = 128;
  const footerReserve = 42;
  const pages: PngRow[][] = [];
  let currentPageRows: PngRow[] = [];
  let cursorY = margin + firstPageHeaderHeight;
  const maxContentY = height - margin - footerReserve;

  rows.forEach((row) => {
    if (cursorY + row.height > maxContentY && currentPageRows.length > 0) {
      pages.push(currentPageRows);
      currentPageRows = [];
      cursorY = margin;
    }
    currentPageRows.push(row);
    cursorY += row.height;
    if (row.pageBreakAfter) {
      pages.push(currentPageRows);
      currentPageRows = [];
      cursorY = margin;
    }
  });
  if (currentPageRows.length > 0 || pages.length === 0) {
    pages.push(currentPageRows);
  }

  const totalPages = pages.length;
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';

  const drawSingleAngkaPitch = (
    ctx: CanvasRenderingContext2D,
    derajat: number,
    oktaf: number,
    cx: number,
    cy: number,
    fontPx: number
  ) => {
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold ${fontPx}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(derajat), cx, cy);

    if (oktaf > 0) {
      for (let o = 0; o < oktaf; o += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy - Math.round(fontPx * 0.68) - o * 6, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (oktaf < 0) {
      for (let o = 0; o < Math.abs(oktaf); o += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy + Math.round(fontPx * 0.68) + o * 6, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const drawAngkaToken = (
    ctx: CanvasRenderingContext2D,
    tok: Token | null | undefined,
    cx: number,
    cy: number
  ) => {
    const label = !tok
      ? '0'
      : tok.tipe === 'sela'
      ? '0'
      : tok.tipe === 'perpanjangan'
      ? '-'
      : tok.tipe === 'nada'
      ? String(tok.derajat ?? 1)
      : tok.kode === 'ULANG-BUKA'
      ? '['
      : tok.kode === 'ULANG-TUTUP'
      ? ']'
      : tokenToKridhamardawaRaw(tok) || '.';

    ctx.fillStyle = tok?.ditandaiMerah ? '#DC2626' : '#0F172A';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy);

    if (tok?.ekspresi) {
      const exprSym = getExprSymbol(tok.ekspresi);
      if (exprSym) {
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.fillText(exprSym, cx, cy - 26);
      }
    }

    if (tok?.dinamik) {
      ctx.font = 'italic bold 12px Georgia, serif';
      ctx.fillStyle = '#1E293B';
      ctx.fillText(
        tok.dinamik === 'cresc' ? 'cresc.' : tok.dinamik === 'decresc' ? 'decresc.' : tok.dinamik,
        cx,
        cy + 27
      );
    }

    if (tok?.glissando) {
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 6);
      ctx.lineTo(cx - 7, cy - 6);
      ctx.stroke();
    }

    if (!tok || tok.tipe !== 'nada') {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      return;
    }

    if (tok.nadaTumpuk && tok.nadaTumpuk.length > 0) {
      tok.nadaTumpuk.slice(0, 2).forEach((nt, idx) => {
        drawSingleAngkaPitch(ctx, nt.derajat, nt.oktaf, cx + 16, cy - 10 - idx * 14, 15);
      });
    }

    const oct = tok.oktaf ?? 0;
    if (oct > 0) {
      for (let o = 0; o < oct; o += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy - 18 - o * 6.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (oct < 0) {
      for (let o = 0; o < Math.abs(oct); o += 1) {
        ctx.beginPath();
        ctx.arc(cx, cy + 18 + o * 6.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (tok.kromatik === 'naik') {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 10);
      ctx.lineTo(cx + 8, cy - 10);
      ctx.stroke();
    } else if (tok.kromatik === 'turun') {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 10);
      ctx.lineTo(cx + 8, cy + 10);
      ctx.stroke();
    } else if (tok.kromatik === 'pugar') {
      ctx.font = '13px sans-serif';
      ctx.fillText('♮', cx + 11, cy - 8);
    }

    if (tok.titik) {
      ctx.beginPath();
      ctx.arc(cx + 12, cy + 5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      if (tok.titik === 2) {
        ctx.beginPath();
        ctx.arc(cx + 18, cy + 5, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (tok.tie) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy + 16);
      ctx.quadraticCurveTo(cx + 16, cy + 23, cx + 28, cy + 16);
      ctx.stroke();
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  };

  const drawKepatihanToken = (
    ctx: CanvasRenderingContext2D,
    tok: Token | null | undefined,
    cx: number,
    cy: number
  ) => {
    const raw = tokenToKridhamardawaRaw(tok) || '.';
    const mods = tok?.mod ?? [];
    const hargaLine = mods.includes('L') ? 3 : mods.includes('K') ? 2 : mods.includes('J') ? 1 : 0;
    const kolMarks = mods.filter((m) => KOLOTOMIK_FALLBACK_BADGES[m]);

    if (tok?.ekspresi) {
      const exprSym = getExprSymbol(tok.ekspresi);
      if (exprSym) {
        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.fillText(exprSym, cx, cy - 30);
      }
    }

    if (hasKridhaFont) {
      ctx.fillStyle = tok?.ditandaiMerah ? '#DC2626' : '#0F172A';
      ctx.font = '28px Kridhamardawa, "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(raw, cx, cy);
    } else {
      if (kolMarks.length > 0 || tok?.plesedan) {
        ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const topLabel =
          kolMarks.map((m) => KOLOTOMIK_FALLBACK_BADGES[m]).join('') +
          (tok?.plesedan ? String(tok.plesedan) : '');
        ctx.fillText(topLabel, cx, cy - 22);
      }
      if (hargaLine > 0) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        for (let b = 0; b < hargaLine; b += 1) {
          const by = cy - 15 - b * 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 10, by);
          ctx.lineTo(cx + 10, by);
          ctx.stroke();
        }
      }
      const fallbackText = !tok
        ? '•'
        : tok.tipe === 'sela'
        ? '•'
        : tok.tipe === 'penanda'
        ? tok.kode === 'F'
          ? 'swk'
          : tok.kode === 'ULANG-BUKA'
          ? '['
          : tok.kode === 'ULANG-TUTUP'
          ? ']'
          : tok.kode ?? '.'
        : tokenToAngkaText(tok);

      ctx.fillStyle = tok?.ditandaiMerah ? '#DC2626' : '#0F172A';
      ctx.font = 'bold 23px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallbackText, cx, cy);
    }

    if (tok?.glissando) {
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 5);
      ctx.lineTo(cx - 7, cy - 6);
      ctx.stroke();
    }

    if (tok?.tie) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy + 16);
      ctx.quadraticCurveTo(cx, cy + 22, cx + 9, cy + 16);
      ctx.stroke();
    }

    if (tok?.dinamik) {
      ctx.font = 'italic bold 11px Georgia, serif';
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'center';
      ctx.fillText(
        tok.dinamik === 'cresc' ? 'cresc.' : tok.dinamik === 'decresc' ? 'decresc.' : tok.dinamik,
        cx,
        cy + 25
      );
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  };

  pages.forEach((pageRows, p) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    let y = margin;
    if (p === 0) {
      ctx.font = 'bold 36px Georgia, serif';
      ctx.fillText(score.judul || 'Partitur Tanpa Judul', margin, y);
      y += 48;

      ctx.font = '18px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#526075';
      const sub =
        score.notasi === 'angka'
          ? `${score.pengarang ? `${score.pengarang} • ` : ''}${formatKeySignatureLabel(score)} • Birama ${score.birama} • ${formatTempoDisplay(score.tempo, score.tempoIstilah)}`
          : score.notasi === 'kepatihan'
          ? `${score.pengarang ? `${score.pengarang} • ` : ''}Laras ${score.laras} Pathet ${score.pathet} • 1=${score.nadaDasar} • ${formatTempoDisplay(score.tempo, score.tempoIstilah)}`
          : `${score.pengarang ? `${score.pengarang} • ` : ''}Laras ${score.laras} Pathet ${score.pathet} • ${formatKeySignatureLabel(score)} • Birama ${score.birama} • ${formatTempoDisplay(score.tempo, score.tempoIstilah)}`;
      ctx.fillText(sub, margin, y);
      y += 38;

      ctx.strokeStyle = '#E2E6EE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(margin, y);
      ctx.lineTo(width - margin, y);
      ctx.stroke();
      y += 28;
    }

    for (const line of pageRows) {
      if (line.kind === 'section' && line.text) {
        y += 8;
        ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#18181B';
        ctx.fillText(line.text, margin, y);
        y += 38;
      } else if (line.kind === 'inst' && line.text) {
        ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#526075';
        ctx.fillText(line.text, margin, y);
        y += 30;
      } else if ((line.kind === 'row-angka' || line.kind === 'row-kepatihan') && line.chunk) {
        const usableWidth = width - margin * 2;
        const barWidth = usableWidth / line.chunk.length;
        const isAngka = line.kind === 'row-angka';
        const tokenCenterY = isAngka ? y + 40 : y + 34;

        line.chunk.forEach((g, gi) => {
          const barLeft = margin + gi * barWidth;
          const cells: Cell[] = (line.isLeftHand ? g.selKiri : g.sel) ?? g.sel;

          if (!line.isLeftHand) {
            const barChord = g.sel.find((c) => c.simbolAkor?.trim())?.simbolAkor;
            if (barChord) {
              ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
              ctx.fillStyle = '#B45309';
              ctx.fillText(barChord, barLeft + 8, y + 2);
            }
          }

          if (g.istirahatPenuh) {
            ctx.font = 'bold 24px Georgia, serif';
            ctx.fillStyle = '#0F172A';
            ctx.textAlign = 'center';
            ctx.fillText(')0(', barLeft + barWidth / 2, tokenCenterY - 12);
            ctx.textAlign = 'left';
          } else {
            const cellCount = Math.max(1, cells.length);
            const innerPad = 12;
            const cellStep = (barWidth - innerPad * 2) / cellCount;

            // Gambar continuous beam bar dalam kelompok ketukan untuk Not Angka
            if (isAngka && line.section) {
              const effSpec = resolveEffectiveSectionTimeSignature(score, line.section, g);
              const ranges = getBeatGroupRanges(effSpec, cells.length);
              ranges.forEach((range) => {
                for (let level = 1; level <= 3; level += 1) {
                  let runStart: number | null = null;
                  for (let ci = range.start; ci <= range.end + 1; ci += 1) {
                    const tok = ci <= range.end ? cells[ci]?.lapisan?.[1] : null;
                    const activeHere = ci <= range.end && getBeamLevel(tok) >= level;
                    if (activeHere && runStart === null) {
                      runStart = ci;
                    } else if (!activeHere && runStart !== null) {
                      const runEnd = ci - 1;
                      const x1 = barLeft + innerPad + runStart * cellStep + cellStep * 0.2;
                      const x2 = barLeft + innerPad + runEnd * cellStep + cellStep * 0.8;
                      const beamY =
                        posisiDurasi === 'atas'
                          ? tokenCenterY - 24 - (level - 1) * 4.5
                          : tokenCenterY + 21 + (level - 1) * 4.5;
                      ctx.strokeStyle = '#0F172A';
                      ctx.lineWidth = 2;
                      ctx.beginPath();
                      ctx.moveTo(x1, beamY);
                      ctx.lineTo(x2, beamY);
                      ctx.stroke();
                      runStart = null;
                    }
                  }
                }
              });
            }

            cells.forEach((c, ci) => {
              const cx = barLeft + innerPad + ci * cellStep + cellStep / 2;
              const tok = c.lapisan?.[1];
              if (isAngka) {
                drawAngkaToken(ctx, tok, cx, tokenCenterY);
              } else {
                drawKepatihanToken(ctx, tok, cx, tokenCenterY);
              }

              if (!line.isLeftHand && c.lirik?.trim()) {
                ctx.font = '13px Georgia, serif';
                ctx.fillStyle = '#334155';
                ctx.textAlign = 'center';
                ctx.fillText(c.lirik.trim(), cx, tokenCenterY + 34);
                ctx.textAlign = 'left';
              }
            });
          }

          drawBarline(
            ctx,
            barLeft + barWidth,
            barLeft,
            y + 12,
            tokenCenterY + 28,
            g.garisBirama
          );
        });
        y += line.height;
      }
    }

    // Footer wajib
    ctx.strokeStyle = '#E2E6EE';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, height - margin - 26);
    ctx.lineTo(width - margin, height - margin - 26);
    ctx.stroke();

    ctx.font = '13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#526075';
    ctx.fillText(KRIDHAMARDAWA_CREDIT.slice(0, 125), margin, height - margin - 16);
    ctx.fillText(`Halaman ${p + 1} / ${totalPages}`, width - margin - 120, height - margin - 16);

    const fileName = `${slug}-hal-${p + 1}.png`;
    const pageIndex = p;
    void canvasToPngBlob(canvas).then((blob) => {
      const delayMs = pageIndex * 160;
      window.setTimeout(() => {
        if (blob) {
          triggerBlobDownload(blob, fileName);
        } else {
          triggerDataUrlDownload(canvas.toDataURL('image/png'), fileName);
        }
      }, delayMs);
    });
  });

  return totalPages;
}
