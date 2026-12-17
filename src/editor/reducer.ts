import {
  Cell,
  CellAddress,
  CustomNotationPack,
  Gatra,
  InstrumentTrack,
  InstrumentType,
  Laras,
  LayerNumber,
  Pathet,
  Score,
  SistemNada,
  TimeSignatureSpec,
  Token,
} from '../model/types';
import {
  createEmptyCell,
  createEmptyGatra,
  createInstrumentTrack,
  genId,
  getDefaultInstrumentLabel,
  isTwoRowInstrument,
  resizeGatraCells,
} from '../model/migration';
import {
  isBlendNotation,
  resolveNotationContext,
  resolveSectionNotation,
} from '../model/notationContext';
import {
  formatTimeSignatureLabel,
  getCellCountForTimeSignature,
} from '../model/timeSignature';
import {
  inferGmProgramForCatalog,
  isCatalogTwoHands,
  resolveCatalogInstrument,
} from '../audio/instrumentCatalog';
import { createDefaultMidiConfig } from '../notasi/midiInstruments';
import { stepNoteInLaras } from '../notasi/conversion';

export interface HistoryEntry {
  label: string;
  score: Score;
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  selectionAnchor: CellAddress | null;
  explicitSelection: CellAddress[];
}

export interface SelectionFilterState {
  nada: boolean;
  kolotomik: boolean;
  kendhang: boolean;
  vokal: boolean;
  rebab: boolean;
  lirik: boolean;
}

export interface EditorToast {
  type: 'info' | 'warning' | 'error';
  message: string;
}

export interface EditorState {
  score: Score;
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  selectionAnchor: CellAddress | null;
  explicitSelection: CellAddress[];
  selectionFilter: SelectionFilterState;
  pendingSequence: '8' | '9' | null;
  pendingModifiers: string[];
  pendingPlesedan: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null;
  waitingKempyung: boolean;
  clipboard: Cell[];
  gatraClipboard: Gatra | null;
  past: HistoryEntry[];
  future: HistoryEntry[];
  toast: EditorToast | null;
}

export type EditorAction =
  | { type: 'LOAD_SCORE'; score: Score }
  | { type: 'SET_TOAST'; toast: EditorToast | null }
  | { type: 'SET_ACTIVE_CELL'; address: CellAddress; extendSelection?: boolean }
  | { type: 'SET_ACTIVE_LAYER'; layer: LayerNumber }
  | { type: 'SET_CELL_RANGE_SELECTION'; anchor: CellAddress; focus: CellAddress }
  | {
      type: 'SELECT_GATRA';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      barisTangan?: 'kanan' | 'kiri';
    }
  | { type: 'SELECT_ALL_TRACK' }
  | { type: 'SELECT_SIMILAR'; mode: 'derajat' | 'kolotomik' }
  | { type: 'SET_SELECTION_FILTER'; patch: Partial<SelectionFilterState> }
  | { type: 'START_SEQUENCE'; key: '8' | '9' }
  | { type: 'CANCEL_PENDING' }
  | { type: 'PUSH_MODIFIER'; mod: string }
  | { type: 'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING'; mod: string }
  | { type: 'SET_PLESEDAN'; degree: 1 | 2 | 3 | 4 | 5 | 6 | 7 }
  | { type: 'START_KEMPYUNG' }
  | { type: 'TOGGLE_KROMATIK'; mode: 'naik' | 'turun' | 'pugar' }
  | { type: 'TOGGLE_TITIK' }
  | { type: 'SET_SIBELIUS_DURATION'; digit: 1 | 2 | 3 | 4 | 5 | 6 | 7 }
  | {
      type: 'INSERT_NOTE';
      derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7;
      oktaf: -2 | -1 | 0 | 1 | 2;
      oktafAlt7?: boolean;
    }
  | { type: 'INSERT_SELA' }
  | { type: 'INSERT_PERPANJANGAN' }
  | { type: 'INSERT_PENANDA'; kode: string }
  | { type: 'INSERT_KENDHANG'; kode: string }
  | {
      type: 'INSERT_CUSTOM_GLYPH';
      packId: string;
      glyphId: string;
      kode: string;
      pack?: CustomNotationPack;
    }
  | { type: 'INSERT_TEKS'; isi: string; jenis: 'staf' | 'sistem' }
  | { type: 'INSERT_PARSED_CELLS'; cells: Cell[] }
  | { type: 'INSERT_MOTIF_GATRA'; gatra: Gatra }
  | { type: 'SHIFT_ACTIVE_OCTAVE'; delta: -1 | 1 }
  | { type: 'RE_PITCH_ACTIVE'; delta: -1 | 1 }
  | { type: 'TOGGLE_ACTIVE_UNDERLINE'; level: 1 | 2 }
  | {
      type: 'NAVIGATE';
      direction: 'left' | 'right' | 'up' | 'down';
      extendSelection?: boolean;
    }
  | { type: 'ADVANCE_CELL' }
  | { type: 'BACKSPACE' }
  | { type: 'DELETE_SELECTION' }
  | { type: 'COPY_SELECTION' }
  | { type: 'CUT_SELECTION' }
  | { type: 'PASTE_AT_ACTIVE'; mode?: 'overwrite' | 'insert' }
  | { type: 'COPY_GATRA' }
  | { type: 'PASTE_GATRA_AFTER' }
  | { type: 'DUPLICATE_GATRA' }
  | { type: 'INSERT_GATRA_AFTER' }
  | { type: 'INSERT_GATRA_BEFORE' }
  | {
      type: 'REMOVE_GATRA';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
    }
  | {
      type: 'ADD_CELL_IN_GATRA';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
    }
  | {
      type: 'REMOVE_CELL_IN_GATRA';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
    }
  | { type: 'SET_CELL_LIRIK'; address: CellAddress; lirik: string }
  | { type: 'SET_CELL_AKOR'; address: CellAddress; akor: string }
  | {
      type: 'SET_CELL_JARI_REBAB';
      address: CellAddress;
      jari: '' | 'a' | 'b' | 'c' | 'd';
    }
  | {
      type: 'SET_GATRA_NAMA_TABUHAN';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      nama: string;
    }
  | {
      type: 'SET_GATRA_KOMENTAR';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      komentar: string;
    }
  | {
      type: 'SET_GATRA_BARLINE';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      garisBirama?: 'tunggal' | 'ganda' | 'ulang_buka' | 'ulang_tutup';
    }
  | {
      type: 'TOGGLE_FULL_BAR_REST';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
    }
  | {
      type: 'TOGGLE_GATRA_BREAK';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      kind: 'system' | 'page';
    }
  | {
      type: 'SET_GATRA_OVERRIDES';
      bagianIdx: number;
      instrumenIdx: number;
      gatraIdx: number;
      tempoOverride?: number;
      tempoIstilahOverride?: string;
      larasOverride?: Laras;
      pathetOverride?: Pathet;
      sistemNadaOverride?: SistemNada;
    }
  | { type: 'UPDATE_SELECTED_NOTE_PROPS'; patch: Partial<Token> }
  | { type: 'NUDGE_SELECTION'; dx: number; dy: number }
  | {
      type: 'TRANSFORM_SELECTION';
      kind: 'retrograde' | 'invert' | 'augment' | 'diminish';
    }
  | { type: 'SWAP_LAYERS_1_2' }
  | { type: 'RESPACE_RESET' }
  | {
      type: 'REPLACE_MODIFIER';
      fromMod: string;
      toMod: string;
      onlyActiveSection?: boolean;
    }
  | { type: 'AUTOFILL_KOLOTOMIK' }
  | {
      type: 'ADD_INSTRUMENT';
      bagianIdx: number;
      jenis: InstrumentType;
      catalogInstrumentId?: string;
    }
  | { type: 'REMOVE_INSTRUMENT'; bagianIdx: number; instrumenIdx: number }
  | {
      type: 'REORDER_INSTRUMENT';
      bagianIdx: number;
      instrumenIdx: number;
      delta: -1 | 1;
    }
  | {
      type: 'CHANGE_INSTRUMENT_TYPE';
      bagianIdx: number;
      instrumenIdx: number;
      nextType: InstrumentType;
      catalogInstrumentId?: string;
      applyToAllSections?: boolean;
    }
  | {
      type: 'ADD_SECTION';
      label: string;
      notasi?: 'kepatihan' | 'angka' | 'ganda';
    }
  | { type: 'REMOVE_SECTION'; bagianIdx: number }
  | { type: 'MOVE_SECTION'; bagianIdx: number; delta: -1 | 1 }
  | {
      type: 'SET_TIME_SIGNATURE';
      spec: TimeSignatureSpec;
      scope?: 'score' | 'section' | 'gatra';
      resizeCells?: boolean;
    }
  | {
      type: 'UPDATE_SCORE_DIRECT';
      label?: string;
      recordHistory?: boolean;
      updater: (score: Score) => Score;
    }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'JUMP_TO_HISTORY'; historyIndex: number };

const MAX_HISTORY = 200;

const DEFAULT_SELECTION_FILTER: SelectionFilterState = {
  nada: true,
  kolotomik: true,
  kendhang: true,
  vokal: true,
  rebab: true,
  lirik: true,
};

const KOLOTOMIK_MODS = new Set([
  'G',
  'S0',
  'S9',
  'SG',
  'N',
  'P',
  '=',
  '-',
  'SJ',
]);

const DURATION_MODS = new Set(['J', 'K', 'L', 'U2']);

function cloneScore(score: Score): Score {
  return JSON.parse(JSON.stringify(score)) as Score;
}

function cloneCell(cell: Cell): Cell {
  return JSON.parse(JSON.stringify(cell)) as Cell;
}

function cloneGatra(gatra: Gatra): Gatra {
  return JSON.parse(JSON.stringify(gatra)) as Gatra;
}

function cloneAddress(addr: CellAddress): CellAddress {
  return { ...addr, barisTangan: addr.barisTangan ?? 'kanan' };
}

function addressEquals(a: CellAddress, b: CellAddress): boolean {
  return (
    a.bagianIdx === b.bagianIdx &&
    a.instrumenIdx === b.instrumenIdx &&
    a.gatraIdx === b.gatraIdx &&
    a.selIdx === b.selIdx &&
    (a.barisTangan ?? 'kanan') === (b.barisTangan ?? 'kanan')
  );
}

function getHandCells(gatra: Gatra, hand: 'kanan' | 'kiri' = 'kanan'): Cell[] {
  return hand === 'kiri' ? gatra.selKiri ?? gatra.sel : gatra.sel;
}

function getHandCellsMut(gatra: Gatra, hand: 'kanan' | 'kiri' = 'kanan'): Cell[] {
  if (hand === 'kiri') {
    if (!gatra.selKiri) {
      gatra.selKiri = gatra.sel.map((_, idx) => createEmptyCell(idx));
    }
    return gatra.selKiri;
  }
  return gatra.sel;
}

function clampAddress(score: Score, addr: CellAddress): CellAddress {
  const bagianIdx = Math.max(
    0,
    Math.min(Math.max(0, score.bagian.length - 1), addr.bagianIdx)
  );
  const bag = score.bagian[bagianIdx];
  const instrumenIdx = Math.max(
    0,
    Math.min(Math.max(0, (bag?.instrumen.length ?? 1) - 1), addr.instrumenIdx)
  );
  const ins = bag?.instrumen[instrumenIdx];
  const gatraIdx = Math.max(
    0,
    Math.min(Math.max(0, (ins?.gatra.length ?? 1) - 1), addr.gatraIdx)
  );
  const gtr = ins?.gatra[gatraIdx];
  const hasKiri = Boolean(gtr?.selKiri && gtr.selKiri.length > 0);
  const hand: 'kanan' | 'kiri' =
    addr.barisTangan === 'kiri' && hasKiri ? 'kiri' : 'kanan';
  const cells = gtr ? getHandCells(gtr, hand) : [];
  const selIdx = Math.max(
    0,
    Math.min(Math.max(0, cells.length - 1), addr.selIdx)
  );
  return {
    bagianIdx,
    instrumenIdx,
    gatraIdx,
    selIdx,
    barisTangan: hand,
  };
}

function syncBlendInputAktif(score: Score, bagianIdx: number): Score {
  if (!isBlendNotation(score.notasi)) return score;
  const bag = score.bagian[bagianIdx];
  if (!bag) return score;
  const resolved = resolveSectionNotation(score, bag);
  if (
    (resolved === 'kepatihan' || resolved === 'angka') &&
    score.inputAktif !== resolved
  ) {
    return { ...score, inputAktif: resolved };
  }
  return score;
}

function buildRangeAddresses(
  score: Score,
  anchor: CellAddress,
  focus: CellAddress
): CellAddress[] {
  const a = clampAddress(score, anchor);
  const f = clampAddress(score, focus);
  if (
    a.bagianIdx !== f.bagianIdx ||
    a.instrumenIdx !== f.instrumenIdx ||
    (a.barisTangan ?? 'kanan') !== (f.barisTangan ?? 'kanan')
  ) {
    return [f];
  }
  const ins = score.bagian[a.bagianIdx]?.instrumen[a.instrumenIdx];
  if (!ins) return [f];
  const hand = a.barisTangan ?? 'kanan';
  const aKey = a.gatraIdx * 1000 + a.selIdx;
  const fKey = f.gatraIdx * 1000 + f.selIdx;
  const startG = aKey <= fKey ? a.gatraIdx : f.gatraIdx;
  const startS = aKey <= fKey ? a.selIdx : f.selIdx;
  const endG = aKey <= fKey ? f.gatraIdx : a.gatraIdx;
  const endS = aKey <= fKey ? f.selIdx : a.selIdx;

  const list: CellAddress[] = [];
  for (let gi = startG; gi <= endG; gi += 1) {
    const gtr = ins.gatra[gi];
    if (!gtr) continue;
    const cells = getHandCells(gtr, hand);
    const s0 = gi === startG ? startS : 0;
    const s1 = gi === endG ? Math.min(cells.length - 1, endS) : cells.length - 1;
    for (let si = s0; si <= s1; si += 1) {
      list.push({
        bagianIdx: a.bagianIdx,
        instrumenIdx: a.instrumenIdx,
        gatraIdx: gi,
        selIdx: si,
        barisTangan: hand,
      });
    }
  }
  return list.length > 0 ? list : [f];
}

function getPrevCellAddress(
  score: Score,
  addr: CellAddress
): CellAddress | null {
  const ins = score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx];
  if (!ins) return null;
  const hand = addr.barisTangan ?? 'kanan';
  if (addr.selIdx > 0) {
    return { ...addr, selIdx: addr.selIdx - 1, barisTangan: hand };
  }
  if (addr.gatraIdx > 0) {
    const prevGtr = ins.gatra[addr.gatraIdx - 1];
    const cells = prevGtr ? getHandCells(prevGtr, hand) : [];
    return {
      ...addr,
      gatraIdx: addr.gatraIdx - 1,
      selIdx: Math.max(0, cells.length - 1),
      barisTangan: hand,
    };
  }
  return null;
}

function getNextCellAddress(
  score: Score,
  addr: CellAddress,
  autoAppendGatra = false
): CellAddress {
  const bag = score.bagian[addr.bagianIdx];
  const ins = bag?.instrumen[addr.instrumenIdx];
  if (!ins) return addr;
  const hand = addr.barisTangan ?? 'kanan';
  const gtr = ins.gatra[addr.gatraIdx];
  const cells = gtr ? getHandCells(gtr, hand) : [];
  if (addr.selIdx + 1 < cells.length) {
    return { ...addr, selIdx: addr.selIdx + 1, barisTangan: hand };
  }
  if (addr.gatraIdx + 1 < ins.gatra.length) {
    return {
      ...addr,
      gatraIdx: addr.gatraIdx + 1,
      selIdx: 0,
      barisTangan: hand,
    };
  }
  if (autoAppendGatra) {
    const twoRow =
      ins.catalogInstrumentId && resolveCatalogInstrument(ins.catalogInstrumentId)
        ? isCatalogTwoHands(resolveCatalogInstrument(ins.catalogInstrumentId)!)
        : isTwoRowInstrument(ins.jenis) || Boolean(gtr?.selKiri);
    const cellCount = Math.max(1, cells.length || 4);
    const newGtr = createEmptyGatra(ins.gatra.length + 1, twoRow, cellCount);
    ins.gatra.push(newGtr);
    return {
      ...addr,
      gatraIdx: ins.gatra.length - 1,
      selIdx: 0,
      barisTangan: hand,
    };
  }
  return addr;
}

function getCellAt(score: Score, addr: CellAddress): Cell | undefined {
  const gtr =
    score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[
      addr.gatraIdx
    ];
  if (!gtr) return undefined;
  const hand = addr.barisTangan ?? 'kanan';
  const cells = hand === 'kiri' ? gtr.selKiri : gtr.sel;
  return cells?.[addr.selIdx];
}

function getCellAtMut(score: Score, addr: CellAddress): Cell | undefined {
  const gtr =
    score.bagian[addr.bagianIdx]?.instrumen[addr.instrumenIdx]?.gatra[
      addr.gatraIdx
    ];
  if (!gtr) return undefined;
  const hand = addr.barisTangan ?? 'kanan';
  const cells = getHandCellsMut(gtr, hand);
  return cells[addr.selIdx];
}

function pushHistory(
  state: EditorState,
  nextScore: Score,
  label: string,
  nextActiveCell: CellAddress = state.activeCell,
  overrides: Partial<
    Pick<
      EditorState,
      | 'activeLayer'
      | 'selectionAnchor'
      | 'explicitSelection'
      | 'pendingSequence'
      | 'pendingModifiers'
      | 'pendingPlesedan'
      | 'waitingKempyung'
      | 'clipboard'
      | 'gatraClipboard'
      | 'toast'
    >
  > = {}
): EditorState {
  nextScore.diperbarui = new Date().toISOString();
  const syncedScore = syncBlendInputAktif(nextScore, nextActiveCell.bagianIdx);
  const entry: HistoryEntry = {
    label,
    score: state.score,
    activeCell: state.activeCell,
    activeLayer: state.activeLayer,
    selectionAnchor: state.selectionAnchor,
    explicitSelection: state.explicitSelection,
  };
  const past = [...state.past, entry];
  if (past.length > MAX_HISTORY) {
    past.shift();
  }
  return {
    ...state,
    score: syncedScore,
    activeCell: clampAddress(syncedScore, nextActiveCell),
    past,
    future: [],
    ...overrides,
  };
}

function renumberGatras(track: InstrumentTrack) {
  track.gatra.forEach((g, idx) => {
    g.nomor = idx + 1;
  });
}

function toggleModOnToken(tok: Token, mod: string) {
  const mods = [...(tok.mod ?? [])];
  if (DURATION_MODS.has(mod)) {
    const hadSame = mods.includes(mod);
    const filtered = mods.filter((m) => !DURATION_MODS.has(m));
    if (!hadSame) filtered.push(mod);
    tok.mod = filtered.length > 0 ? filtered : undefined;
    return;
  }
  const idx = mods.indexOf(mod);
  if (idx >= 0) {
    mods.splice(idx, 1);
  } else {
    mods.push(mod);
  }
  tok.mod = mods.length > 0 ? mods : undefined;
}

function getTargetAddressesOrLookback(state: EditorState): CellAddress[] {
  const selected = getAllSelectedAddresses(state);
  const hasAnyToken = selected.some((addr) => {
    const cell = getCellAt(state.score, addr);
    return Boolean(cell?.lapisan?.[state.activeLayer]);
  });
  if (hasAnyToken) return selected;

  if (selected.length === 1) {
    const prev = getPrevCellAddress(state.score, selected[0]);
    if (prev) {
      const prevCell = getCellAt(state.score, prev);
      if (prevCell?.lapisan?.[state.activeLayer]) {
        return [prev];
      }
    }
  }
  return [];
}

function clearCellByFilter(
  cell: Cell,
  layer: LayerNumber,
  filter: SelectionFilterState
) {
  const tok = cell.lapisan?.[layer];
  if (tok) {
    if (
      filter.nada &&
      filter.kolotomik &&
      filter.kendhang &&
      filter.vokal &&
      filter.rebab
    ) {
      cell.lapisan[layer] = null;
    } else {
      let removeWhole = false;
      if (tok.tipe === 'nada' && filter.nada) removeWhole = true;
      if (tok.tipe === 'sela' && filter.nada) removeWhole = true;
      if (tok.tipe === 'perpanjangan' && filter.nada) removeWhole = true;
      if (tok.tipe === 'penanda' && filter.kolotomik) removeWhole = true;
      if (tok.tipe === 'kendhang' && filter.kendhang) removeWhole = true;
      if (tok.tipe === 'kustom' && filter.nada) removeWhole = true;
      if ((tok.tipe === 'teks' || tok.tipe === 'lirik') && filter.lirik)
        removeWhole = true;

      if (removeWhole) {
        cell.lapisan[layer] = null;
      } else if (tok.mod && tok.mod.length > 0) {
        tok.mod = tok.mod.filter((m) => {
          if (filter.kolotomik && KOLOTOMIK_MODS.has(m)) return false;
          if (
            filter.rebab &&
            (m === 'KM' || m === 'KD' || m === 'Z' || m === 'C' || m === 'X')
          )
            return false;
          if (filter.vokal && (DURATION_MODS.has(m) || m === ',' || m === '`'))
            return false;
          return true;
        });
        if (tok.mod.length === 0) tok.mod = undefined;
      }
    }
  }
  if (filter.lirik) {
    delete cell.lirik;
  }
  if (filter.rebab) {
    delete cell.jariRebab;
  }
  if (filter.vokal) {
    delete cell.simbolAkor;
  }
}

export function createInitialEditorState(score: Score): EditorState {
  const initialAddr: CellAddress = clampAddress(score, {
    bagianIdx: 0,
    instrumenIdx: 0,
    gatraIdx: 0,
    selIdx: 0,
    barisTangan: 'kanan',
  });
  return {
    score,
    activeCell: initialAddr,
    activeLayer: 1,
    selectionAnchor: null,
    explicitSelection: [],
    selectionFilter: { ...DEFAULT_SELECTION_FILTER },
    pendingSequence: null,
    pendingModifiers: [],
    pendingPlesedan: null,
    waitingKempyung: false,
    clipboard: [],
    gatraClipboard: null,
    past: [],
    future: [],
    toast: null,
  };
}

export function getAllSelectedAddresses(state: EditorState): CellAddress[] {
  if (state.explicitSelection.length > 0) {
    return state.explicitSelection;
  }
  if (state.selectionAnchor) {
    return buildRangeAddresses(
      state.score,
      state.selectionAnchor,
      state.activeCell
    );
  }
  return [state.activeCell];
}

export function editorReducer(
  state: EditorState,
  action: EditorAction
): EditorState {
  switch (action.type) {
    case 'LOAD_SCORE': {
      return createInitialEditorState(action.score);
    }

    case 'SET_TOAST': {
      return { ...state, toast: action.toast };
    }

    case 'SET_ACTIVE_CELL': {
      const nextAddr = clampAddress(state.score, action.address);
      const nextScore = syncBlendInputAktif(state.score, nextAddr.bagianIdx);
      if (action.extendSelection) {
        const anchor = state.selectionAnchor ?? state.activeCell;
        const range = buildRangeAddresses(nextScore, anchor, nextAddr);
        return {
          ...state,
          score: nextScore,
          activeCell: nextAddr,
          selectionAnchor: anchor,
          explicitSelection: range,
          pendingSequence: null,
          waitingKempyung: false,
        };
      }
      return {
        ...state,
        score: nextScore,
        activeCell: nextAddr,
        selectionAnchor: null,
        explicitSelection: [],
        pendingSequence: null,
        waitingKempyung: false,
      };
    }

    case 'SET_ACTIVE_LAYER': {
      return { ...state, activeLayer: action.layer };
    }

    case 'SET_CELL_RANGE_SELECTION': {
      const anchor = clampAddress(state.score, action.anchor);
      const focus = clampAddress(state.score, action.focus);
      const range = buildRangeAddresses(state.score, anchor, focus);
      const nextScore = syncBlendInputAktif(state.score, focus.bagianIdx);
      return {
        ...state,
        score: nextScore,
        activeCell: focus,
        selectionAnchor: anchor,
        explicitSelection: range,
        pendingSequence: null,
        waitingKempyung: false,
      };
    }

    case 'SELECT_GATRA': {
      const ins =
        state.score.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx];
      const gtr = ins?.gatra[action.gatraIdx];
      if (!gtr) return state;
      const hand =
        action.barisTangan ??
        (state.activeCell.barisTangan === 'kiri' && gtr.selKiri
          ? 'kiri'
          : 'kanan');
      const cells = getHandCells(gtr, hand);
      const addrs: CellAddress[] = cells.map((_, selIdx) => ({
        bagianIdx: action.bagianIdx,
        instrumenIdx: action.instrumenIdx,
        gatraIdx: action.gatraIdx,
        selIdx,
        barisTangan: hand,
      }));
      const first = addrs[0] ?? state.activeCell;
      const nextScore = syncBlendInputAktif(state.score, action.bagianIdx);
      return {
        ...state,
        score: nextScore,
        activeCell: first,
        selectionAnchor: first,
        explicitSelection: addrs,
        pendingSequence: null,
        waitingKempyung: false,
      };
    }

    case 'SELECT_ALL_TRACK': {
      const { bagianIdx, instrumenIdx } = state.activeCell;
      const ins = state.score.bagian[bagianIdx]?.instrumen[instrumenIdx];
      if (!ins) return state;
      const hand = state.activeCell.barisTangan ?? 'kanan';
      const addrs: CellAddress[] = [];
      ins.gatra.forEach((gtr, gatraIdx) => {
        const cells =
          hand === 'kiri' ? gtr.selKiri ?? [] : gtr.sel;
        cells.forEach((_, selIdx) => {
          addrs.push({
            bagianIdx,
            instrumenIdx,
            gatraIdx,
            selIdx,
            barisTangan: hand,
          });
        });
      });
      if (addrs.length === 0) return state;
      return {
        ...state,
        activeCell: addrs[0],
        selectionAnchor: addrs[0],
        explicitSelection: addrs,
      };
    }

    case 'SET_SELECTION_FILTER': {
      return {
        ...state,
        selectionFilter: { ...state.selectionFilter, ...action.patch },
      };
    }

    case 'SELECT_SIMILAR': {
      const { bagianIdx, instrumenIdx } = state.activeCell;
      const ins = state.score.bagian[bagianIdx]?.instrumen[instrumenIdx];
      if (!ins) return state;
      const hand = state.activeCell.barisTangan ?? 'kanan';
      const refCell = getCellAt(state.score, state.activeCell);
      const refTok = refCell?.lapisan?.[state.activeLayer];
      if (!refTok) return state;

      const matches: CellAddress[] = [];
      ins.gatra.forEach((gtr, gi) => {
        const cells = hand === 'kiri' ? gtr.selKiri ?? [] : gtr.sel;
        cells.forEach((c, si) => {
          const tok = c.lapisan?.[state.activeLayer];
          if (!tok) return;
          if (action.mode === 'derajat') {
            if (
              refTok.tipe === 'nada' &&
              tok.tipe === 'nada' &&
              tok.derajat === refTok.derajat
            ) {
              matches.push({
                bagianIdx,
                instrumenIdx,
                gatraIdx: gi,
                selIdx: si,
                barisTangan: hand,
              });
            }
          } else {
            const refKol = (refTok.mod ?? []).filter((m) =>
              KOLOTOMIK_MODS.has(m)
            );
            const tokKol = (tok.mod ?? []).filter((m) =>
              KOLOTOMIK_MODS.has(m)
            );
            if (
              refKol.length > 0 &&
              refKol.some((m) => tokKol.includes(m))
            ) {
              matches.push({
                bagianIdx,
                instrumenIdx,
                gatraIdx: gi,
                selIdx: si,
                barisTangan: hand,
              });
            }
          }
        });
      });

      if (matches.length === 0) return state;
      return {
        ...state,
        activeCell: matches[0],
        selectionAnchor: matches[0],
        explicitSelection: matches,
      };
    }

    case 'START_SEQUENCE': {
      return { ...state, pendingSequence: action.key };
    }

    case 'CANCEL_PENDING': {
      return {
        ...state,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'PUSH_MODIFIER': {
      const nextMods = [...state.pendingModifiers];
      if (DURATION_MODS.has(action.mod)) {
        const filtered = nextMods.filter((m) => !DURATION_MODS.has(m));
        if (!nextMods.includes(action.mod)) {
          filtered.push(action.mod);
        }
        return { ...state, pendingModifiers: filtered };
      }
      if (!nextMods.includes(action.mod)) {
        nextMods.push(action.mod);
      }
      return { ...state, pendingModifiers: nextMods };
    }

    case 'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING': {
      const selected = getAllSelectedAddresses(state);
      const selectedWithToken = selected.filter((addr) =>
        Boolean(getCellAt(state.score, addr)?.lapisan?.[state.activeLayer])
      );

      let targets = selectedWithToken;
      if (
        targets.length === 0 &&
        selected.length === 1 &&
        DURATION_MODS.has(action.mod)
      ) {
        const prev = getPrevCellAddress(state.score, selected[0]);
        if (prev && getCellAt(state.score, prev)?.lapisan?.[state.activeLayer]) {
          targets = [prev];
        }
      }

      if (targets.length > 0) {
        const nextScore = cloneScore(state.score);
        let changed = false;
        for (const addr of targets) {
          const cell = getCellAtMut(nextScore, addr);
          const tok = cell?.lapisan?.[state.activeLayer];
          if (tok) {
            toggleModOnToken(tok, action.mod);
            changed = true;
          }
        }
        if (changed) {
          return pushHistory(state, nextScore, `Ubah atribut ${action.mod}`);
        }
      }

      const nextMods = [...state.pendingModifiers];
      if (DURATION_MODS.has(action.mod)) {
        const had = nextMods.includes(action.mod);
        const filtered = nextMods.filter((m) => !DURATION_MODS.has(m));
        if (!had) filtered.push(action.mod);
        return { ...state, pendingModifiers: filtered };
      }
      const idx = nextMods.indexOf(action.mod);
      if (idx >= 0) nextMods.splice(idx, 1);
      else nextMods.push(action.mod);
      return { ...state, pendingModifiers: nextMods };
    }

    case 'SET_PLESEDAN': {
      return {
        ...state,
        pendingPlesedan:
          state.pendingPlesedan === action.degree ? null : action.degree,
      };
    }

    case 'START_KEMPYUNG': {
      return { ...state, waitingKempyung: !state.waitingKempyung };
    }

    case 'TOGGLE_KROMATIK': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (tok && tok.tipe === 'nada') {
          tok.kromatik = tok.kromatik === action.mode ? undefined : action.mode;
          changed = true;
        }
      }
      if (!changed) return state;
      return pushHistory(state, nextScore, `Aksidental ${action.mode}`);
    }

    case 'TOGGLE_TITIK': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (tok && (tok.tipe === 'nada' || tok.tipe === 'sela' || tok.tipe === 'perpanjangan')) {
          const cur = tok.titik ?? 0;
          tok.titik = cur === 0 ? 1 : cur === 1 ? 2 : 0;
          changed = true;
        }
      }
      if (!changed) return state;
      return pushHistory(state, nextScore, 'Ubah titik pemanjang');
    }

    case 'SET_SIBELIUS_DURATION': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) {
        if (action.digit === 1) {
          return {
            ...state,
            pendingModifiers: [
              ...state.pendingModifiers.filter((m) => !DURATION_MODS.has(m)),
              'L',
            ],
          };
        }
        if (action.digit === 2) {
          return {
            ...state,
            pendingModifiers: [
              ...state.pendingModifiers.filter((m) => !DURATION_MODS.has(m)),
              'K',
            ],
          };
        }
        if (action.digit === 3) {
          return {
            ...state,
            pendingModifiers: [
              ...state.pendingModifiers.filter((m) => !DURATION_MODS.has(m)),
              'J',
            ],
          };
        }
        if (action.digit === 4) {
          return {
            ...state,
            pendingModifiers: state.pendingModifiers.filter(
              (m) => !DURATION_MODS.has(m)
            ),
          };
        }
        return state;
      }

      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (!tok) continue;
        if (action.digit === 1 || action.digit === 2 || action.digit === 3) {
          const mod =
            action.digit === 1 ? 'L' : action.digit === 2 ? 'K' : 'J';
          const mods = (tok.mod ?? []).filter((m) => !DURATION_MODS.has(m));
          mods.push(mod);
          tok.mod = mods;
          changed = true;
        } else if (action.digit === 4) {
          const mods = (tok.mod ?? []).filter((m) => !DURATION_MODS.has(m));
          tok.mod = mods.length > 0 ? mods : undefined;
          changed = true;
        } else if (action.digit === 5) {
          tok.titik = tok.titik === 1 ? 0 : 1;
          changed = true;
        } else if (action.digit === 6) {
          tok.titik = tok.titik === 2 ? 0 : 2;
          changed = true;
        } else if (action.digit === 7) {
          tok.tie = !tok.tie;
          changed = true;
        }
      }
      if (!changed) return state;
      return pushHistory(state, nextScore, `Durasi Sibelius ${action.digit}`);
    }

    case 'INSERT_NOTE': {
      const nextScore = cloneScore(state.score);
      if (state.waitingKempyung) {
        let targetAddr: CellAddress | null = state.activeCell;
        let targetCell = getCellAtMut(nextScore, targetAddr);
        let targetTok = targetCell?.lapisan?.[state.activeLayer];
        if (!targetTok || targetTok.tipe !== 'nada') {
          const prev = getPrevCellAddress(nextScore, state.activeCell);
          if (prev) {
            const prevCell = getCellAtMut(nextScore, prev);
            if (prevCell?.lapisan?.[state.activeLayer]?.tipe === 'nada') {
              targetAddr = prev;
              targetCell = prevCell;
              targetTok = prevCell.lapisan[state.activeLayer];
            }
          }
        }
        if (targetTok && targetTok.tipe === 'nada') {
          targetTok.kempyungPasangan = {
            derajat: action.derajat,
            oktaf: action.oktaf,
          };
          return pushHistory(state, nextScore, 'Tambah kempyung', state.activeCell, {
            waitingKempyung: false,
            pendingSequence: null,
          });
        }
      }

      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;

      const token: Token = {
        tipe: 'nada',
        derajat: action.derajat,
        oktaf: action.oktaf,
        ...(action.oktafAlt7 ? { oktafAlt7: true } : {}),
        ...(state.pendingModifiers.length > 0
          ? { mod: [...state.pendingModifiers] }
          : {}),
        ...(state.pendingPlesedan ? { plesedan: state.pendingPlesedan } : {}),
      };
      cell.lapisan[state.activeLayer] = token;

      const nextActive = getNextCellAddress(nextScore, state.activeCell, true);
      return pushHistory(
        state,
        nextScore,
        `Tulis nada ${action.derajat}`,
        nextActive,
        {
          selectionAnchor: null,
          explicitSelection: [],
          pendingSequence: null,
          pendingModifiers: [],
          pendingPlesedan: null,
          waitingKempyung: false,
        }
      );
    }

    case 'INSERT_SELA': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;
      cell.lapisan[state.activeLayer] = {
        tipe: 'sela',
        ...(state.pendingModifiers.length > 0
          ? { mod: [...state.pendingModifiers] }
          : {}),
      };
      const nextActive = getNextCellAddress(nextScore, state.activeCell, true);
      return pushHistory(state, nextScore, 'Tulis sela / diam', nextActive, {
        selectionAnchor: null,
        explicitSelection: [],
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      });
    }

    case 'INSERT_PERPANJANGAN': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;
      cell.lapisan[state.activeLayer] = { tipe: 'perpanjangan' };
      const nextActive = getNextCellAddress(nextScore, state.activeCell, true);
      return pushHistory(state, nextScore, 'Tulis perpanjangan', nextActive, {
        selectionAnchor: null,
        explicitSelection: [],
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      });
    }

    case 'INSERT_PENANDA': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;

      // 1. Tanda Pengulangan Buka ([) atau Tutup (])
      if (action.kode === 'ULANG-BUKA' || action.kode === 'ULANG-TUTUP') {
        const ins =
          nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[
            state.activeCell.instrumenIdx
          ];
        const gtr = ins?.gatra[state.activeCell.gatraIdx];
        if (gtr) {
          const targetGaris = action.kode === 'ULANG-BUKA' ? 'ulang_buka' : 'ulang_tutup';
          gtr.garisBirama = gtr.garisBirama === targetGaris ? 'tunggal' : targetGaris;
        }
        const existing = cell.lapisan[state.activeLayer];
        if (existing) {
          existing.symbolOverlay =
            existing.symbolOverlay === action.kode ? undefined : action.kode;
        } else {
          cell.lapisan[state.activeLayer] = { tipe: 'sela', symbolOverlay: action.kode };
        }
        return pushHistory(
          state,
          nextScore,
          `Tanda pengulangan ${action.kode === 'ULANG-BUKA' ? 'buka' : 'tutup'}`,
          state.activeCell,
          {
            selectionAnchor: null,
            explicitSelection: [],
            pendingSequence: null,
            pendingModifiers: [],
            pendingPlesedan: null,
            waitingKempyung: false,
          }
        );
      }

      // 2. Seluruh simbol penanda lainnya (Wiwitan, Andhegan, Suwuk, Menuju, Alternatif, Geter, dll.)
      const existing = cell.lapisan[state.activeLayer];
      if (existing) {
        // Sifatnya menimpa notasi (tidak menghapus nada, tidak menggeser grid)
        existing.symbolOverlay =
          existing.symbolOverlay === action.kode ? undefined : action.kode;
        return pushHistory(
          state,
          nextScore,
          `Tulis penanda ${action.kode}`,
          state.activeCell,
          {
            selectionAnchor: null,
            explicitSelection: [],
            pendingSequence: null,
            pendingModifiers: [],
            pendingPlesedan: null,
            waitingKempyung: false,
          }
        );
      } else {
        cell.lapisan[state.activeLayer] = { tipe: 'sela', symbolOverlay: action.kode };
        return pushHistory(
          state,
          nextScore,
          `Tulis penanda ${action.kode}`,
          state.activeCell,
          {
            selectionAnchor: null,
            explicitSelection: [],
            pendingSequence: null,
            pendingModifiers: [],
            pendingPlesedan: null,
            waitingKempyung: false,
          }
        );
      }
    }

    case 'INSERT_KENDHANG': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;
      cell.lapisan[state.activeLayer] = {
        tipe: 'kendhang',
        kode: action.kode,
        ...(state.pendingModifiers.length > 0
          ? { mod: [...state.pendingModifiers] }
          : {}),
      };
      const nextActive = getNextCellAddress(nextScore, state.activeCell, true);
      return pushHistory(
        state,
        nextScore,
        `Tulis kendhang ${action.kode}`,
        nextActive,
        {
          selectionAnchor: null,
          explicitSelection: [],
          pendingSequence: null,
          pendingModifiers: [],
          pendingPlesedan: null,
          waitingKempyung: false,
        }
      );
    }

    case 'INSERT_CUSTOM_GLYPH': {
      const nextScore = cloneScore(state.score);
      if (action.pack) {
        const existing = nextScore.embeddedCustomPacks ?? [];
        const idx = existing.findIndex((p) => p.id === action.pack!.id);
        nextScore.embeddedCustomPacks =
          idx >= 0
            ? existing.map((p, i) => (i === idx ? action.pack! : p))
            : [...existing, action.pack];
      }
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;
      cell.lapisan[state.activeLayer] = {
        tipe: 'kustom',
        kode: action.kode,
        customGlyph: { packId: action.packId, glyphId: action.glyphId },
      };
      const nextActive = getNextCellAddress(nextScore, state.activeCell, true);
      return pushHistory(state, nextScore, 'Sisipkan simbol kustom', nextActive, {
        selectionAnchor: null,
        explicitSelection: [],
      });
    }

    case 'INSERT_TEKS': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, state.activeCell);
      if (!cell) return state;
      if (action.jenis === 'sistem') {
        cell.teksSistem = action.isi || undefined;
      } else {
        cell.teksStaf = action.isi || undefined;
      }
      return pushHistory(
        state,
        nextScore,
        action.jenis === 'sistem' ? 'Ubah teks sistem' : 'Ubah teks staf'
      );
    }

    case 'INSERT_PARSED_CELLS': {
      if (action.cells.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let cursor = cloneAddress(state.activeCell);
      for (let i = 0; i < action.cells.length; i += 1) {
        const target = getCellAtMut(nextScore, cursor);
        if (target) {
          const src = action.cells[i];
          target.lapisan = JSON.parse(JSON.stringify(src.lapisan));
          if (src.lirik !== undefined) target.lirik = src.lirik;
          if (src.simbolAkor !== undefined) target.simbolAkor = src.simbolAkor;
        }
        if (i + 1 < action.cells.length) {
          cursor = getNextCellAddress(nextScore, cursor, true);
        }
      }
      return pushHistory(
        state,
        nextScore,
        `Tempel ${action.cells.length} sel teks`,
        cursor
      );
    }

    case 'INSERT_MOTIF_GATRA': {
      const nextScore = cloneScore(state.score);
      const ins =
        nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ];
      if (!ins) return state;
      const cloned = cloneGatra(action.gatra);
      cloned.id = genId('gatra');
      cloned.sel = cloned.sel.map((c, idx) => ({
        ...c,
        id: genId('sel'),
        posisi: idx,
      }));
      if (cloned.selKiri) {
        cloned.selKiri = cloned.selKiri.map((c, idx) => ({
          ...c,
          id: genId('sel'),
          posisi: idx,
        }));
      }
      const insertAt = Math.min(ins.gatra.length, state.activeCell.gatraIdx + 1);
      ins.gatra.splice(insertAt, 0, cloned);
      renumberGatras(ins);
      return pushHistory(state, nextScore, 'Sisipkan motif gatra', {
        ...state.activeCell,
        gatraIdx: insertAt,
        selIdx: 0,
      });
    }

    case 'SHIFT_ACTIVE_OCTAVE': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) return state;
      const ctx = resolveNotationContext(
        state.score,
        state.activeCell.bagianIdx,
        state.activeCell.instrumenIdx
      );
      const minOct = ctx.isAngka ? -2 : -1;
      const maxOct = ctx.isAngka ? 2 : 1;
      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (tok && tok.tipe === 'nada') {
          const nextOct = Math.max(
            minOct,
            Math.min(maxOct, (tok.oktaf ?? 0) + action.delta)
          ) as -2 | -1 | 0 | 1 | 2;
          if (nextOct !== (tok.oktaf ?? 0)) {
            tok.oktaf = nextOct;
            tok.oktafAlt7 = false;
            changed = true;
          }
        }
      }
      if (!changed) return state;
      return pushHistory(
        state,
        nextScore,
        action.delta > 0 ? 'Naikkan oktaf' : 'Turunkan oktaf'
      );
    }

    case 'RE_PITCH_ACTIVE': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) return state;
      const ctx = resolveNotationContext(
        state.score,
        state.activeCell.bagianIdx,
        state.activeCell.instrumenIdx
      );
      const bag = state.score.bagian[state.activeCell.bagianIdx];
      const activeLaras: Laras = ctx.isAngka
        ? 'pelog'
        : bag?.laras ?? state.score.laras;
      const minOct = ctx.isAngka ? -2 : -1;
      const maxOct = ctx.isAngka ? 2 : 1;

      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (tok && tok.tipe === 'nada' && tok.derajat) {
          const res = stepNoteInLaras(
            tok.derajat,
            tok.oktaf ?? 0,
            action.delta,
            activeLaras,
            minOct,
            maxOct
          );
          if (!res.rejected) {
            tok.derajat = res.derajat;
            tok.oktaf = res.oktaf;
            tok.oktafAlt7 = false;
            changed = true;
          }
        }
      }
      if (!changed) return state;
      return pushHistory(
        state,
        nextScore,
        action.delta > 0 ? 'Naikkan nada' : 'Turunkan nada'
      );
    }

    case 'TOGGLE_ACTIVE_UNDERLINE': {
      const mod = action.level === 2 ? 'K' : 'J';
      return editorReducer(state, {
        type: 'TOGGLE_MODIFIER_ON_ACTIVE_OR_PENDING',
        mod,
      });
    }

    case 'NAVIGATE': {
      const cur = state.activeCell;
      const bag = state.score.bagian[cur.bagianIdx];
      const ins = bag?.instrumen[cur.instrumenIdx];
      if (!bag || !ins) return state;

      let nextAddr = cloneAddress(cur);
      const hand = cur.barisTangan ?? 'kanan';

      if (action.direction === 'left') {
        const prev = getPrevCellAddress(state.score, cur);
        if (prev) nextAddr = prev;
      } else if (action.direction === 'right') {
        nextAddr = getNextCellAddress(state.score, cur, false);
      } else if (action.direction === 'up') {
        const curGtr = ins.gatra[cur.gatraIdx];
        if (hand === 'kiri') {
          nextAddr.barisTangan = 'kanan';
        } else if (cur.instrumenIdx > 0) {
          const prevIns = bag.instrumen[cur.instrumenIdx - 1];
          const prevGtr = prevIns?.gatra[Math.min(cur.gatraIdx, (prevIns?.gatra.length ?? 1) - 1)];
          nextAddr.instrumenIdx = cur.instrumenIdx - 1;
          nextAddr.barisTangan = prevGtr?.selKiri ? 'kiri' : 'kanan';
        } else if (cur.bagianIdx > 0) {
          const prevBag = state.score.bagian[cur.bagianIdx - 1];
          nextAddr.bagianIdx = cur.bagianIdx - 1;
          nextAddr.instrumenIdx = Math.max(0, prevBag.instrumen.length - 1);
          nextAddr.barisTangan = 'kanan';
        } else if (curGtr) {
          nextAddr.selIdx = 0;
        }
      } else if (action.direction === 'down') {
        const curGtr = ins.gatra[cur.gatraIdx];
        if (hand === 'kanan' && curGtr?.selKiri && curGtr.selKiri.length > 0) {
          nextAddr.barisTangan = 'kiri';
        } else if (cur.instrumenIdx + 1 < bag.instrumen.length) {
          nextAddr.instrumenIdx = cur.instrumenIdx + 1;
          nextAddr.barisTangan = 'kanan';
        } else if (cur.bagianIdx + 1 < state.score.bagian.length) {
          nextAddr.bagianIdx = cur.bagianIdx + 1;
          nextAddr.instrumenIdx = 0;
          nextAddr.barisTangan = 'kanan';
        }
      }

      nextAddr = clampAddress(state.score, nextAddr);
      return editorReducer(state, {
        type: 'SET_ACTIVE_CELL',
        address: nextAddr,
        extendSelection: action.extendSelection,
      });
    }

    case 'ADVANCE_CELL': {
      const nextScore = cloneScore(state.score);
      const nextAddr = getNextCellAddress(nextScore, state.activeCell, true);
      if (
        nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ]?.gatra.length !==
        state.score.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ]?.gatra.length
      ) {
        return pushHistory(state, nextScore, 'Tambah gatra otomatis', nextAddr, {
          selectionAnchor: null,
          explicitSelection: [],
        });
      }
      return {
        ...state,
        activeCell: nextAddr,
        selectionAnchor: null,
        explicitSelection: [],
      };
    }

    case 'BACKSPACE': {
      const nextScore = cloneScore(state.score);
      const curCell = getCellAtMut(nextScore, state.activeCell);
      const curHasContent = Boolean(
        curCell?.lapisan?.[state.activeLayer] ||
          curCell?.lirik ||
          curCell?.simbolAkor ||
          curCell?.jariRebab
      );
      if (curCell && curHasContent) {
        clearCellByFilter(curCell, state.activeLayer, state.selectionFilter);
        return pushHistory(state, nextScore, 'Hapus sel');
      }
      const prev = getPrevCellAddress(nextScore, state.activeCell);
      if (!prev) return state;
      const prevCell = getCellAtMut(nextScore, prev);
      if (prevCell) {
        clearCellByFilter(prevCell, state.activeLayer, state.selectionFilter);
      }
      return pushHistory(state, nextScore, 'Hapus mundur', prev, {
        selectionAnchor: null,
        explicitSelection: [],
      });
    }

    case 'DELETE_SELECTION': {
      const addrs = getAllSelectedAddresses(state);
      if (addrs.length === 0) return state;
      const nextScore = cloneScore(state.score);
      for (const addr of addrs) {
        const cell = getCellAtMut(nextScore, addr);
        if (cell) {
          clearCellByFilter(cell, state.activeLayer, state.selectionFilter);
        }
      }
      return pushHistory(state, nextScore, 'Hapus seleksi');
    }

    case 'COPY_SELECTION': {
      const addrs = getAllSelectedAddresses(state);
      const copied: Cell[] = [];
      for (const addr of addrs) {
        const cell = getCellAt(state.score, addr);
        if (cell) {
          copied.push(cloneCell(cell));
        }
      }
      return { ...state, clipboard: copied };
    }

    case 'CUT_SELECTION': {
      const addrs = getAllSelectedAddresses(state);
      const copied: Cell[] = [];
      const nextScore = cloneScore(state.score);
      for (const addr of addrs) {
        const cell = getCellAtMut(nextScore, addr);
        if (cell) {
          copied.push(cloneCell(cell));
          clearCellByFilter(cell, state.activeLayer, state.selectionFilter);
        }
      }
      return pushHistory(state, nextScore, 'Potong seleksi', state.activeCell, {
        clipboard: copied,
      });
    }

    case 'PASTE_AT_ACTIVE': {
      if (state.clipboard.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let cursor = cloneAddress(state.activeCell);

      if (action.mode === 'insert') {
        const ins =
          nextScore.bagian[cursor.bagianIdx]?.instrumen[cursor.instrumenIdx];
        const gtr = ins?.gatra[cursor.gatraIdx];
        if (gtr) {
          const hand = cursor.barisTangan ?? 'kanan';
          const cells = getHandCellsMut(gtr, hand);
          const clones = state.clipboard.map((c) => ({
            ...cloneCell(c),
            id: genId('sel'),
          }));
          cells.splice(cursor.selIdx, 0, ...clones);
          cells.forEach((c, idx) => {
            c.posisi = idx;
          });
          return pushHistory(
            state,
            nextScore,
            `Sisipkan ${clones.length} sel`,
            cursor
          );
        }
      }

      for (let i = 0; i < state.clipboard.length; i += 1) {
        const dest = getCellAtMut(nextScore, cursor);
        const src = state.clipboard[i];
        if (dest && src) {
          dest.lapisan = JSON.parse(JSON.stringify(src.lapisan));
          if (src.lirik !== undefined) dest.lirik = src.lirik;
          if (src.simbolAkor !== undefined) dest.simbolAkor = src.simbolAkor;
          if (src.jariRebab !== undefined) dest.jariRebab = src.jariRebab;
        }
        if (i + 1 < state.clipboard.length) {
          cursor = getNextCellAddress(nextScore, cursor, true);
        }
      }
      return pushHistory(
        state,
        nextScore,
        `Tempel ${state.clipboard.length} sel`,
        cursor
      );
    }

    case 'COPY_GATRA': {
      const gtr =
        state.score.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ]?.gatra[state.activeCell.gatraIdx];
      if (!gtr) return state;
      return {
        ...state,
        gatraClipboard: cloneGatra(gtr),
        toast: { type: 'info', message: `Gatra ${gtr.nomor} disalin.` },
      };
    }

    case 'PASTE_GATRA_AFTER': {
      if (!state.gatraClipboard) return state;
      const nextScore = cloneScore(state.score);
      const ins =
        nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ];
      if (!ins) return state;
      const pasted = cloneGatra(state.gatraClipboard);
      pasted.id = genId('gatra');
      pasted.sel = pasted.sel.map((c, idx) => ({
        ...c,
        id: genId('sel'),
        posisi: idx,
      }));
      if (pasted.selKiri) {
        pasted.selKiri = pasted.selKiri.map((c, idx) => ({
          ...c,
          id: genId('sel'),
          posisi: idx,
        }));
      }
      const insertAt = Math.min(ins.gatra.length, state.activeCell.gatraIdx + 1);
      ins.gatra.splice(insertAt, 0, pasted);
      renumberGatras(ins);
      return pushHistory(state, nextScore, 'Tempel gatra', {
        ...state.activeCell,
        gatraIdx: insertAt,
        selIdx: 0,
      });
    }

    case 'DUPLICATE_GATRA': {
      const nextScore = cloneScore(state.score);
      const ins =
        nextScore.bagian[state.activeCell.bagianIdx]?.instrumen[
          state.activeCell.instrumenIdx
        ];
      const src = ins?.gatra[state.activeCell.gatraIdx];
      if (!ins || !src) return state;
      const dup = cloneGatra(src);
      dup.id = genId('gatra');
      dup.sel = dup.sel.map((c, idx) => ({
        ...c,
        id: genId('sel'),
        posisi: idx,
      }));
      if (dup.selKiri) {
        dup.selKiri = dup.selKiri.map((c, idx) => ({
          ...c,
          id: genId('sel'),
          posisi: idx,
        }));
      }
      const insertAt = state.activeCell.gatraIdx + 1;
      ins.gatra.splice(insertAt, 0, dup);
      renumberGatras(ins);
      return pushHistory(state, nextScore, 'Duplikat gatra', {
        ...state.activeCell,
        gatraIdx: insertAt,
        selIdx: 0,
      });
    }

    case 'INSERT_GATRA_AFTER':
    case 'INSERT_GATRA_BEFORE': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[state.activeCell.bagianIdx];
      const ins = bag?.instrumen[state.activeCell.instrumenIdx];
      if (!ins) return state;
      const refGtr = ins.gatra[state.activeCell.gatraIdx];
      const twoRow =
        ins.catalogInstrumentId &&
        resolveCatalogInstrument(ins.catalogInstrumentId)
          ? isCatalogTwoHands(resolveCatalogInstrument(ins.catalogInstrumentId)!)
          : isTwoRowInstrument(ins.jenis) || Boolean(refGtr?.selKiri);
      const spec =
        bag.biramaOverride ??
        nextScore.biramaSpec ??
        {
          mode: 'terukur' as const,
          pembilang: 4,
          penyebut: 4 as const,
          pengelompokanKetuk: [1, 1, 1, 1],
          tampilkanSimbol: 'angka' as const,
        };
      const cellCount =
        refGtr?.sel.length ?? getCellCountForTimeSignature(spec);
      const newGatra = createEmptyGatra(ins.gatra.length + 1, twoRow, cellCount);
      const insertAt =
        action.type === 'INSERT_GATRA_BEFORE'
          ? state.activeCell.gatraIdx
          : state.activeCell.gatraIdx + 1;
      ins.gatra.splice(insertAt, 0, newGatra);
      renumberGatras(ins);
      return pushHistory(
        state,
        nextScore,
        action.type === 'INSERT_GATRA_BEFORE'
          ? 'Sisipkan gatra sebelum'
          : 'Sisipkan gatra sesudah',
        {
          ...state.activeCell,
          gatraIdx: insertAt,
          selIdx: 0,
        },
        { selectionAnchor: null, explicitSelection: [] }
      );
    }

    case 'REMOVE_GATRA': {
      const nextScore = cloneScore(state.score);
      const ins =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx];
      if (!ins || !ins.gatra[action.gatraIdx]) return state;

      if (ins.gatra.length > 1) {
        ins.gatra.splice(action.gatraIdx, 1);
        renumberGatras(ins);
        const nextGIdx = Math.min(ins.gatra.length - 1, action.gatraIdx);
        return pushHistory(
          state,
          nextScore,
          'Hapus gatra',
          {
            bagianIdx: action.bagianIdx,
            instrumenIdx: action.instrumenIdx,
            gatraIdx: nextGIdx,
            selIdx: 0,
            barisTangan: state.activeCell.barisTangan ?? 'kanan',
          },
          {
            selectionAnchor: null,
            explicitSelection: [],
            toast: {
              type: 'info',
              message: `Gatra ${action.gatraIdx + 1} dihapus.`,
            },
          }
        );
      }

      const gtr = ins.gatra[0];
      const clearList = (cells: Cell[]) =>
        cells.map((c, idx) => ({
          id: c.id || genId('sel'),
          posisi: idx,
          lapisan: { 1: null },
        }));
      gtr.sel = clearList(gtr.sel);
      if (gtr.selKiri) gtr.selKiri = clearList(gtr.selKiri);
      delete gtr.istirahatPenuh;
      delete gtr.namaTabuhan;
      delete gtr.komentar;
      return pushHistory(
        state,
        nextScore,
        'Kosongkan gatra',
        {
          bagianIdx: action.bagianIdx,
          instrumenIdx: action.instrumenIdx,
          gatraIdx: 0,
          selIdx: 0,
          barisTangan: state.activeCell.barisTangan ?? 'kanan',
        },
        {
          selectionAnchor: null,
          explicitSelection: [],
          toast: {
            type: 'info',
            message: 'Gatra terakhir dikosongkan.',
          },
        }
      );
    }

    case 'ADD_CELL_IN_GATRA': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr || gtr.sel.length >= 16) return state;
      gtr.sel.push(createEmptyCell(gtr.sel.length));
      if (gtr.selKiri) {
        gtr.selKiri.push(createEmptyCell(gtr.selKiri.length));
      }
      return pushHistory(state, nextScore, 'Tambah ketukan dalam gatra');
    }

    case 'REMOVE_CELL_IN_GATRA': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr || gtr.sel.length <= 1) return state;
      gtr.sel.pop();
      if (gtr.selKiri && gtr.selKiri.length > 1) {
        gtr.selKiri.pop();
      }
      const clamped = clampAddress(nextScore, state.activeCell);
      return pushHistory(
        state,
        nextScore,
        'Kurangi ketukan dalam gatra',
        clamped
      );
    }

    case 'SET_CELL_LIRIK': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, action.address);
      if (!cell) return state;
      cell.lirik = action.lirik || undefined;
      return pushHistory(state, nextScore, 'Ubah lirik');
    }

    case 'SET_CELL_AKOR': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, action.address);
      if (!cell) return state;
      cell.simbolAkor = action.akor.trim() || undefined;
      return pushHistory(state, nextScore, 'Ubah simbol akor');
    }

    case 'SET_CELL_JARI_REBAB': {
      const nextScore = cloneScore(state.score);
      const cell = getCellAtMut(nextScore, action.address);
      if (!cell) return state;
      cell.jariRebab = action.jari || undefined;
      return pushHistory(state, nextScore, 'Ubah penjarian rebab');
    }

    case 'SET_GATRA_NAMA_TABUHAN': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      gtr.namaTabuhan = action.nama || undefined;
      return pushHistory(state, nextScore, 'Ubah nama tabuhan');
    }

    case 'SET_GATRA_KOMENTAR': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      gtr.komentar = action.komentar || undefined;
      return pushHistory(state, nextScore, 'Ubah komentar gatra');
    }

    case 'SET_GATRA_BARLINE': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      gtr.garisBirama = action.garisBirama;
      return pushHistory(state, nextScore, 'Ubah garis birama');
    }

    case 'TOGGLE_FULL_BAR_REST': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      gtr.istirahatPenuh = !gtr.istirahatPenuh;
      return pushHistory(state, nextScore, 'Ubah istirahat penuh');
    }

    case 'TOGGLE_GATRA_BREAK': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      if (action.kind === 'page') {
        gtr.pageBreak = !gtr.pageBreak;
      } else {
        gtr.systemBreak = !gtr.systemBreak;
      }
      return pushHistory(
        state,
        nextScore,
        action.kind === 'page' ? 'Ubah jeda halaman' : 'Ubah jeda sistem'
      );
    }

    case 'SET_GATRA_OVERRIDES': {
      const nextScore = cloneScore(state.score);
      const gtr =
        nextScore.bagian[action.bagianIdx]?.instrumen[action.instrumenIdx]
          ?.gatra[action.gatraIdx];
      if (!gtr) return state;
      if ('tempoOverride' in action) {
        if (action.tempoOverride === undefined) delete gtr.tempoOverride;
        else gtr.tempoOverride = action.tempoOverride;
      }
      if ('tempoIstilahOverride' in action) {
        if (action.tempoIstilahOverride === undefined)
          delete gtr.tempoIstilahOverride;
        else gtr.tempoIstilahOverride = action.tempoIstilahOverride;
      }
      if ('larasOverride' in action) {
        if (action.larasOverride === undefined) delete gtr.larasOverride;
        else gtr.larasOverride = action.larasOverride;
      }
      if ('pathetOverride' in action) {
        if (action.pathetOverride === undefined) delete gtr.pathetOverride;
        else gtr.pathetOverride = action.pathetOverride;
      }
      if ('sistemNadaOverride' in action) {
        if (action.sistemNadaOverride === undefined)
          delete gtr.sistemNadaOverride;
        else gtr.sistemNadaOverride = action.sistemNadaOverride;
      }
      return pushHistory(state, nextScore, 'Ubah properti gatra/birama');
    }

    case 'UPDATE_SELECTED_NOTE_PROPS': {
      const targets = getTargetAddressesOrLookback(state);
      const effectiveTargets =
        targets.length > 0 ? targets : [state.activeCell];
      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of effectiveTargets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (!tok) continue;
        Object.assign(tok, action.patch);
        changed = true;
      }
      if (!changed) return state;
      return pushHistory(state, nextScore, 'Ubah properti nada');
    }

    case 'NUDGE_SELECTION': {
      const targets = getTargetAddressesOrLookback(state);
      if (targets.length === 0) return state;
      const nextScore = cloneScore(state.score);
      let changed = false;
      for (const addr of targets) {
        const cell = getCellAtMut(nextScore, addr);
        const tok = cell?.lapisan?.[state.activeLayer];
        if (!tok) continue;
        tok.offsetX = (tok.offsetX ?? 0) + action.dx;
        tok.offsetY = (tok.offsetY ?? 0) + action.dy;
        changed = true;
      }
      if (!changed) return state;
      return pushHistory(state, nextScore, 'Geser posisi simbol');
    }

    case 'TRANSFORM_SELECTION': {
      const addrs = getAllSelectedAddresses(state);
      if (addrs.length === 0) return state;
      const nextScore = cloneScore(state.score);
      if (action.kind === 'retrograde') {
        const tokens = addrs.map((a) => {
          const c = getCellAt(nextScore, a);
          return c?.lapisan?.[state.activeLayer]
            ? JSON.parse(JSON.stringify(c.lapisan[state.activeLayer]))
            : null;
        });
        tokens.reverse();
        addrs.forEach((a, idx) => {
          const c = getCellAtMut(nextScore, a);
          if (c) c.lapisan[state.activeLayer] = tokens[idx];
        });
      } else if (action.kind === 'invert') {
        const bag = nextScore.bagian[state.activeCell.bagianIdx];
        const ctx = resolveNotationContext(
          nextScore,
          state.activeCell.bagianIdx,
          state.activeCell.instrumenIdx
        );
        const scale: Array<1 | 2 | 3 | 4 | 5 | 6 | 7> =
          !ctx.isAngka && (bag?.laras ?? nextScore.laras) === 'slendro'
            ? [1, 2, 3, 5, 6]
            : [1, 2, 3, 4, 5, 6, 7];
        let pivotIdx: number | null = null;
        for (const a of addrs) {
          const t = getCellAtMut(nextScore, a)?.lapisan?.[state.activeLayer];
          if (t?.tipe === 'nada' && t.derajat) {
            const idx = scale.indexOf(t.derajat);
            if (idx >= 0) {
              if (pivotIdx === null) {
                pivotIdx = idx;
              } else {
                const mirrored =
                  ((2 * pivotIdx - idx) % scale.length + scale.length) %
                  scale.length;
                t.derajat = scale[mirrored];
              }
            }
          }
        }
      } else if (action.kind === 'augment') {
        for (const a of addrs) {
          const t = getCellAtMut(nextScore, a)?.lapisan?.[state.activeLayer];
          if (!t) continue;
          const mods = t.mod ?? [];
          if (mods.includes('L')) {
            t.mod = mods.map((m) => (m === 'L' ? 'K' : m));
          } else if (mods.includes('K')) {
            t.mod = mods.map((m) => (m === 'K' ? 'J' : m));
          } else if (mods.includes('J')) {
            const rest = mods.filter((m) => m !== 'J');
            t.mod = rest.length > 0 ? rest : undefined;
          }
        }
      } else if (action.kind === 'diminish') {
        for (const a of addrs) {
          const t = getCellAtMut(nextScore, a)?.lapisan?.[state.activeLayer];
          if (!t) continue;
          const mods = [...(t.mod ?? [])];
          if (mods.includes('J')) {
            t.mod = mods.map((m) => (m === 'J' ? 'K' : m));
          } else if (mods.includes('K')) {
            t.mod = mods.map((m) => (m === 'K' ? 'L' : m));
          } else if (!mods.includes('L')) {
            mods.push('J');
            t.mod = mods;
          }
        }
      }
      return pushHistory(state, nextScore, `Transformasi ${action.kind}`);
    }

    case 'SWAP_LAYERS_1_2': {
      const addrs = getAllSelectedAddresses(state);
      const nextScore = cloneScore(state.score);
      for (const addr of addrs) {
        const cell = getCellAtMut(nextScore, addr);
        if (!cell) continue;
        const l1 = cell.lapisan[1] ?? null;
        const l2 = cell.lapisan[2] ?? null;
        cell.lapisan[1] = l2;
        cell.lapisan[2] = l1;
      }
      return pushHistory(state, nextScore, 'Tukar lapisan 1 & 2');
    }

    case 'RESPACE_RESET': {
      const addrs = getAllSelectedAddresses(state);
      const nextScore = cloneScore(state.score);
      for (const addr of addrs) {
        const cell = getCellAtMut(nextScore, addr);
        if (!cell) continue;
        for (const ly of [1, 2, 3, 4] as LayerNumber[]) {
          const tok = cell.lapisan[ly];
          if (tok) {
            delete tok.offsetX;
            delete tok.offsetY;
          }
        }
      }
      return pushHistory(state, nextScore, 'Reset posisi simbol');
    }

    case 'REPLACE_MODIFIER': {
      const nextScore = cloneScore(state.score);
      let count = 0;
      nextScore.bagian.forEach((bag, bi) => {
        if (action.onlyActiveSection && bi !== state.activeCell.bagianIdx)
          return;
        bag.instrumen.forEach((ins) => {
          ins.gatra.forEach((gtr) => {
            for (const list of [gtr.sel, gtr.selKiri ?? []]) {
              for (const cell of list) {
                for (const ly of [1, 2, 3, 4] as LayerNumber[]) {
                  const tok = cell.lapisan?.[ly];
                  if (!tok) continue;
                  if (tok.tipe === 'penanda' && tok.kode === action.fromMod) {
                    tok.kode = action.toMod;
                    count += 1;
                  } else if (tok.mod && tok.mod.includes(action.fromMod)) {
                    tok.mod = tok.mod.map((m) =>
                      m === action.fromMod ? action.toMod : m
                    );
                    count += 1;
                  }
                }
              }
            }
          });
        });
      });
      if (count === 0) {
        return {
          ...state,
          toast: {
            type: 'info',
            message: `Tidak ditemukan simbol "${action.fromMod}".`,
          },
        };
      }
      return pushHistory(
        state,
        nextScore,
        `Ganti ${action.fromMod} → ${action.toMod}`,
        state.activeCell,
        {
          toast: {
            type: 'info',
            message: `${count} simbol diganti (${action.fromMod} → ${action.toMod}).`,
          },
        }
      );
    }

    case 'AUTOFILL_KOLOTOMIK': {
      const nextScore = cloneScore(state.score);
      const { gatraPerKenong, gatraPerKempul, gatraPerKethuk } =
        nextScore.bentukGendhing;
      let applied = 0;
      for (const bag of nextScore.bagian) {
        if (resolveSectionNotation(nextScore, bag) === 'angka') continue;
        const targetTrack =
          bag.instrumen.find((t) => t.jenis === 'balungan') ?? bag.instrumen[0];
        if (!targetTrack) continue;
        const total = targetTrack.gatra.length;
        targetTrack.gatra.forEach((gtr, gi) => {
          const gNum = gi + 1;
          const lastIdx = gtr.sel.length - 1;
          const midIdx = Math.floor((gtr.sel.length - 1) / 2);
          const addKol = (cellIdx: number, code: string) => {
            const c = gtr.sel[cellIdx];
            const t = c?.lapisan?.[1];
            if (!t) return;
            const mods = [...(t.mod ?? [])];
            if (!mods.includes(code)) {
              mods.push(code);
              t.mod = mods;
              applied += 1;
            }
          };
          if (gatraPerKethuk > 0 && gNum % gatraPerKethuk === 0 && midIdx >= 0) {
            addKol(midIdx, '=');
          }
          if (gatraPerKempul > 0 && gNum % gatraPerKempul === 0 && lastIdx >= 0) {
            addKol(lastIdx, 'P');
          }
          if (gatraPerKenong > 0 && gNum % gatraPerKenong === 0 && lastIdx >= 0) {
            addKol(lastIdx, 'N');
          }
          if (gi === total - 1 && lastIdx >= 0) {
            addKol(lastIdx, 'G');
          }
        });
      }
      return pushHistory(state, nextScore, 'Isi kolotomik otomatis', state.activeCell, {
        toast: {
          type: 'info',
          message:
            applied > 0
              ? `Kolotomik diisi otomatis (${applied} penanda).`
              : 'Tidak ada nada yang cocok untuk kolotomik otomatis.',
        },
      });
    }

    case 'ADD_INSTRUMENT': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      if (!bag) return state;
      const gatraCount = Math.max(1, bag.instrumen[0]?.gatra.length ?? 4);
      const spec = bag.biramaOverride ?? nextScore.biramaSpec;
      const cellCount = spec ? getCellCountForTimeSignature(spec) : 4;
      const newTrack = createInstrumentTrack(
        action.jenis,
        gatraCount,
        cellCount,
        action.catalogInstrumentId
      );
      bag.instrumen.push(newTrack);
      return pushHistory(
        state,
        nextScore,
        `Tambah instrumen ${newTrack.label}`,
        state.activeCell
      );
    }

    case 'REMOVE_INSTRUMENT': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      if (!bag || bag.instrumen.length <= 1) return state;
      if (!bag.instrumen[action.instrumenIdx]) return state;
      const removed = bag.instrumen.splice(action.instrumenIdx, 1)[0];
      const nextIdx = Math.min(bag.instrumen.length - 1, action.instrumenIdx);
      const nextActive =
        state.activeCell.bagianIdx === action.bagianIdx
          ? {
              ...state.activeCell,
              instrumenIdx: nextIdx,
              selIdx: 0,
            }
          : state.activeCell;
      return pushHistory(
        state,
        nextScore,
        `Hapus instrumen ${removed.label}`,
        nextActive,
        { selectionAnchor: null, explicitSelection: [] }
      );
    }

    case 'REORDER_INSTRUMENT': {
      const nextScore = cloneScore(state.score);
      const bag = nextScore.bagian[action.bagianIdx];
      if (!bag) return state;
      const targetIdx = action.instrumenIdx + action.delta;
      if (targetIdx < 0 || targetIdx >= bag.instrumen.length) return state;
      const [moved] = bag.instrumen.splice(action.instrumenIdx, 1);
      bag.instrumen.splice(targetIdx, 0, moved);

      const remapAddr = (addr: CellAddress): CellAddress => {
        if (addr.bagianIdx !== action.bagianIdx) return addr;
        if (addr.instrumenIdx === action.instrumenIdx) {
          return { ...addr, instrumenIdx: targetIdx };
        }
        if (addr.instrumenIdx === targetIdx) {
          return { ...addr, instrumenIdx: action.instrumenIdx };
        }
        return addr;
      };

      const nextActive = remapAddr(state.activeCell);
      const nextAnchor = state.selectionAnchor
        ? remapAddr(state.selectionAnchor)
        : null;
      const nextExplicit = state.explicitSelection.map(remapAddr);

      return pushHistory(
        state,
        nextScore,
        `Ubah urutan instrumen ${moved.label}`,
        nextActive,
        {
          selectionAnchor: nextAnchor,
          explicitSelection: nextExplicit,
        }
      );
    }

    case 'CHANGE_INSTRUMENT_TYPE': {
      const nextScore = cloneScore(state.score);
      const sourceBag = nextScore.bagian[action.bagianIdx];
      const sourceTrack = sourceBag?.instrumen[action.instrumenIdx];
      if (!sourceTrack) return state;

      const origJenis = sourceTrack.jenis;
      const origCatalogId = sourceTrack.catalogInstrumentId;

      const catInst = action.catalogInstrumentId
        ? resolveCatalogInstrument(action.catalogInstrumentId)
        : undefined;
      const twoRow = catInst
        ? isCatalogTwoHands(catInst)
        : isTwoRowInstrument(action.nextType);
      const baseMidi = createDefaultMidiConfig(action.nextType);
      const inferred = catInst ? inferGmProgramForCatalog(catInst) : null;
      const nextMidi =
        catInst && inferred
          ? {
              ...baseMidi,
              gmProgram: inferred.gmProgram,
              isPercussion: inferred.isPercussion,
              timbreFamily: catInst.timbreProfile,
              octaveTranspose: catInst.transposeSemitones
                ? Math.round(catInst.transposeSemitones / 12)
                : baseMidi.octaveTranspose,
            }
          : baseMidi;
      const nextLabel = catInst
        ? catInst.name
        : getDefaultInstrumentLabel(action.nextType);

      const applyToTrack = (track: InstrumentTrack) => {
        track.jenis = action.nextType;
        if (catInst) {
          track.catalogInstrumentId = catInst.id;
        } else {
          delete track.catalogInstrumentId;
        }
        track.label = nextLabel;
        track.midiConfig = { ...nextMidi };
        if (twoRow) {
          track.gatra = track.gatra.map((g) => ({
            ...g,
            selKiri:
              g.selKiri && g.selKiri.length === g.sel.length
                ? g.selKiri
                : Array.from({ length: g.sel.length }, (_, p) =>
                    createEmptyCell(p)
                  ),
          }));
        }
      };

      if (action.applyToAllSections) {
        for (const bag of nextScore.bagian) {
          for (const tr of bag.instrumen) {
            const matches =
              tr.jenis === origJenis &&
              (origCatalogId ? tr.catalogInstrumentId === origCatalogId : true);
            if (matches) {
              applyToTrack(tr);
            }
          }
        }
      } else {
        applyToTrack(sourceTrack);
      }

      return pushHistory(
        state,
        nextScore,
        `Ganti instrumen ke ${nextLabel}`
      );
    }

    case 'ADD_SECTION': {
      const nextScore = cloneScore(state.score);
      const spec = nextScore.biramaSpec;
      const cellCount = spec ? getCellCountForTimeSignature(spec) : 4;
      const isAngkaSec =
        action.notasi === 'angka' ||
        (action.notasi === undefined && nextScore.notasi === 'angka');
      const defaultJenis: InstrumentType = isAngkaSec ? 'vokal' : 'balungan';
      const newSec = {
        id: genId('bagian'),
        label: action.label,
        ...(action.notasi ? { notasi: action.notasi } : {}),
        instrumen: [createInstrumentTrack(defaultJenis, 4, cellCount)],
      };
      nextScore.bagian.push(newSec);
      const nextBagIdx = nextScore.bagian.length - 1;
      return pushHistory(
        state,
        nextScore,
        `Tambah bagian ${action.label}`,
        {
          bagianIdx: nextBagIdx,
          instrumenIdx: 0,
          gatraIdx: 0,
          selIdx: 0,
          barisTangan: 'kanan',
        },
        { selectionAnchor: null, explicitSelection: [] }
      );
    }

    case 'REMOVE_SECTION': {
      const nextScore = cloneScore(state.score);
      if (nextScore.bagian.length <= 1 || !nextScore.bagian[action.bagianIdx]) {
        return state;
      }
      const removed = nextScore.bagian.splice(action.bagianIdx, 1)[0];
      const nextBagIdx = Math.min(nextScore.bagian.length - 1, action.bagianIdx);
      return pushHistory(
        state,
        nextScore,
        `Hapus bagian ${removed.label}`,
        {
          bagianIdx: nextBagIdx,
          instrumenIdx: 0,
          gatraIdx: 0,
          selIdx: 0,
          barisTangan: 'kanan',
        },
        { selectionAnchor: null, explicitSelection: [] }
      );
    }

    case 'MOVE_SECTION': {
      const nextScore = cloneScore(state.score);
      const targetIdx = action.bagianIdx + action.delta;
      if (targetIdx < 0 || targetIdx >= nextScore.bagian.length) return state;
      const [moved] = nextScore.bagian.splice(action.bagianIdx, 1);
      nextScore.bagian.splice(targetIdx, 0, moved);
      const remapAddr = (addr: CellAddress): CellAddress => {
        if (addr.bagianIdx === action.bagianIdx) {
          return { ...addr, bagianIdx: targetIdx };
        }
        if (addr.bagianIdx === targetIdx) {
          return { ...addr, bagianIdx: action.bagianIdx };
        }
        return addr;
      };
      return pushHistory(
        state,
        nextScore,
        `Ubah urutan bagian ${moved.label}`,
        remapAddr(state.activeCell),
        {
          selectionAnchor: state.selectionAnchor
            ? remapAddr(state.selectionAnchor)
            : null,
          explicitSelection: state.explicitSelection.map(remapAddr),
        }
      );
    }

    case 'SET_TIME_SIGNATURE': {
      const nextScore = cloneScore(state.score);
      const scope = action.scope ?? 'score';
      const targetCells = getCellCountForTimeSignature(action.spec);
      const shouldResize = action.resizeCells !== false;

      if (scope === 'score') {
        nextScore.biramaSpec = action.spec;
        nextScore.birama =
          action.spec.mode === 'bebas'
            ? 'Bebas'
            : `${action.spec.pembilang}/${action.spec.penyebut}`;
        if (shouldResize) {
          for (const bag of nextScore.bagian) {
            if (bag.biramaOverride) continue;
            for (const ins of bag.instrumen) {
              const twoRow = isTwoRowInstrument(ins.jenis);
              ins.gatra = ins.gatra.map((g) =>
                g.biramaOverride
                  ? g
                  : resizeGatraCells(g, targetCells, twoRow || Boolean(g.selKiri))
              );
            }
          }
        }
      } else if (scope === 'section') {
        const bag = nextScore.bagian[state.activeCell.bagianIdx];
        if (!bag) return state;
        bag.biramaOverride = action.spec;
        if (shouldResize) {
          for (const ins of bag.instrumen) {
            const twoRow = isTwoRowInstrument(ins.jenis);
            ins.gatra = ins.gatra.map((g) =>
              g.biramaOverride
                ? g
                : resizeGatraCells(g, targetCells, twoRow || Boolean(g.selKiri))
            );
          }
        }
      } else {
        const bag = nextScore.bagian[state.activeCell.bagianIdx];
        const ins = bag?.instrumen[state.activeCell.instrumenIdx];
        const g = ins?.gatra[state.activeCell.gatraIdx];
        if (!ins || !g) return state;
        const twoRow = isTwoRowInstrument(ins.jenis);
        const updated = shouldResize
          ? resizeGatraCells(g, targetCells, twoRow || Boolean(g.selKiri))
          : { ...g };
        updated.biramaOverride = action.spec;
        ins.gatra[state.activeCell.gatraIdx] = updated;
      }

      const clamped = clampAddress(nextScore, state.activeCell);
      return pushHistory(
        state,
        nextScore,
        `Ubah tanda birama (${formatTimeSignatureLabel(action.spec)})`,
        clamped
      );
    }

    case 'UPDATE_SCORE_DIRECT': {
      const updated = action.updater(cloneScore(state.score));
      if (action.recordHistory === false) {
        updated.diperbarui = new Date().toISOString();
        const synced = syncBlendInputAktif(updated, state.activeCell.bagianIdx);
        return {
          ...state,
          score: synced,
          activeCell: clampAddress(synced, state.activeCell),
        };
      }
      return pushHistory(
        state,
        updated,
        action.label ?? 'Perbarui partitur'
      );
    }

    case 'UNDO': {
      if (state.past.length === 0) return state;
      const prev = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      const redoEntry: HistoryEntry = {
        label: prev.label,
        score: state.score,
        activeCell: state.activeCell,
        activeLayer: state.activeLayer,
        selectionAnchor: state.selectionAnchor,
        explicitSelection: state.explicitSelection,
      };
      return {
        ...state,
        score: prev.score,
        activeCell: prev.activeCell,
        activeLayer: prev.activeLayer,
        selectionAnchor: prev.selectionAnchor,
        explicitSelection: prev.explicitSelection,
        past: newPast,
        future: [...state.future, redoEntry],
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[state.future.length - 1];
      const newFuture = state.future.slice(0, -1);
      const undoEntry: HistoryEntry = {
        label: next.label,
        score: state.score,
        activeCell: state.activeCell,
        activeLayer: state.activeLayer,
        selectionAnchor: state.selectionAnchor,
        explicitSelection: state.explicitSelection,
      };
      return {
        ...state,
        score: next.score,
        activeCell: next.activeCell,
        activeLayer: next.activeLayer,
        selectionAnchor: next.selectionAnchor,
        explicitSelection: next.explicitSelection,
        past: [...state.past, undoEntry],
        future: newFuture,
        pendingSequence: null,
        pendingModifiers: [],
        pendingPlesedan: null,
        waitingKempyung: false,
      };
    }

    case 'JUMP_TO_HISTORY': {
      if (
        action.historyIndex < 0 ||
        action.historyIndex >= state.past.length
      ) {
        return state;
      }
      const steps = state.past.length - action.historyIndex;
      let cur = state;
      for (let i = 0; i < steps; i += 1) {
        cur = editorReducer(cur, { type: 'UNDO' });
      }
      return cur;
    }

    default:
      return state;
  }
}

export { addressEquals };
