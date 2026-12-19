import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './constants';
import { ShatteredtaleEngine } from './engine';
import { getWaterfallEventDialogue } from './data/waterfallDialogues';

interface TextDrawRecord {
  text: string;
  x: number;
  y: number;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  font: string;
  globalAlpha: number;
  tx: number;
  ty: number;
  leftX: number;
  rightX: number;
}

interface ContextState {
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  globalAlpha: number;
  globalCompositeOperation: GlobalCompositeOperation;
  lineWidth: number;
  font: string;
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  tx: number;
  ty: number;
  lineDash: number[];
}

function createTrackingCanvas() {
  const stack: ContextState[] = [];
  const textDraws: TextDrawRecord[] = [];
  const state: ContextState = {
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineWidth: 1,
    font: '10px sans-serif',
    fillStyle: '#000000',
    strokeStyle: '#000000',
    tx: 0,
    ty: 0,
    lineDash: [],
  };

  const parseFontPx = (font: string): number => {
    const m = /(\d+(?:\.\d+)?)px/.exec(font);
    return m ? Number(m[1]) : 10;
  };

  const measureWidth = (text: string): number => {
    return text.length * parseFontPx(state.font) * 0.6;
  };

  const ctx = {
    imageSmoothingEnabled: false,
    get textAlign() {
      return state.textAlign;
    },
    set textAlign(v: CanvasTextAlign) {
      state.textAlign = v;
    },
    get textBaseline() {
      return state.textBaseline;
    },
    set textBaseline(v: CanvasTextBaseline) {
      state.textBaseline = v;
    },
    get globalAlpha() {
      return state.globalAlpha;
    },
    set globalAlpha(v: number) {
      state.globalAlpha = v;
    },
    get globalCompositeOperation() {
      return state.globalCompositeOperation;
    },
    set globalCompositeOperation(v: GlobalCompositeOperation) {
      state.globalCompositeOperation = v;
    },
    get lineWidth() {
      return state.lineWidth;
    },
    set lineWidth(v: number) {
      state.lineWidth = v;
    },
    get font() {
      return state.font;
    },
    set font(v: string) {
      state.font = v;
    },
    get fillStyle() {
      return state.fillStyle;
    },
    set fillStyle(v: string | CanvasGradient | CanvasPattern) {
      state.fillStyle = v;
    },
    get strokeStyle() {
      return state.strokeStyle;
    },
    set strokeStyle(v: string | CanvasGradient | CanvasPattern) {
      state.strokeStyle = v;
    },
    save() {
      stack.push({ ...state, lineDash: [...state.lineDash] });
    },
    restore() {
      const prev = stack.pop();
      if (prev) {
        Object.assign(state, prev);
        state.lineDash = [...prev.lineDash];
      }
    },
    translate(dx: number, dy: number) {
      state.tx += dx;
      state.ty += dy;
    },
    rotate() {},
    scale() {},
    setTransform(_a: number, _b: number, _c: number, _d: number, e: number, f: number) {
      state.tx = e;
      state.ty = f;
    },
    setLineDash(segments: number[]) {
      state.lineDash = [...segments];
    },
    getLineDash() {
      return [...state.lineDash];
    },
    measureText(text: string) {
      return { width: measureWidth(text) };
    },
    fillRect() {},
    strokeRect() {},
    clearRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    rect() {},
    arc() {},
    clip() {},
    fill() {},
    stroke() {},
    fillText(text: string, x: number, y: number) {
      const w = measureWidth(text);
      const gx = state.tx + x;
      const gy = state.ty + y;
      const leftX =
        state.textAlign === 'center'
          ? gx - w / 2
          : state.textAlign === 'right' || state.textAlign === 'end'
            ? gx - w
            : gx;
      const rightX = leftX + w;
      textDraws.push({
        text,
        x: gx,
        y: gy,
        textAlign: state.textAlign,
        textBaseline: state.textBaseline,
        font: state.font,
        globalAlpha: state.globalAlpha,
        tx: state.tx,
        ty: state.ty,
        leftX,
        rightX,
      });
    },
  };

  const canvas = {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    getContext(kind: string) {
      return kind === '2d' ? ctx : null;
    },
  } as unknown as HTMLCanvasElement;

  return {
    canvas,
    ctx: ctx as unknown as CanvasRenderingContext2D,
    state,
    textDraws,
    getStackDepth: () => stack.length,
    clearRecords: () => {
      textDraws.length = 0;
    },
  };
}

function makeGenocideWaterfallEngine() {
  const engine = new ShatteredtaleEngine(() => {});
  const tracker = createTrackingCanvas();
  const anyEng = engine as unknown as {
    ctx: CanvasRenderingContext2D | null;
    flags: ReturnType<typeof createInitialFlags>;
    stats: {
      name: string;
      lv: number;
      hp: number;
      maxHp: number;
      atk: number;
      def: number;
      xp: number;
      nextXp: number;
      gold: number;
      weaponId: string;
      armorId: string;
    };
    inventory: string[];
    roomId: string;
    playerX: number;
    playerY: number;
    mode: string;
    battle: Record<string, unknown> | null;
    dialogueQueue: unknown[];
    dialogueIdx: number;
    dialogueCharCount: number;
    startEventDialogue: (eventId: string) => void;
    startBattle: (enemyId: string, onWinAction?: string) => void;
    startDodgePhase: () => void;
    resolveBattleVictory: (outcome: 'spared' | 'killed') => void;
    showPostUndyneDialogue: () => void;
    startCutscene: (kind: string, route: string) => void;
    update: (dt: number) => void;
    render: () => void;
    getDialogueLayout: (line: { text: string; portrait?: string; choices?: { label: string }[] }) => {
      bx: number;
      by: number;
      bw: number;
      bh: number;
      textX: number;
      textW: number;
    };
  };

  anyEng.ctx = tracker.ctx;
  anyEng.flags = {
    ...createInitialFlags(),
    killsCount: 54,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
  };
  anyEng.stats = {
    name: 'Frisk',
    lv: 12,
    hp: 64,
    maxHp: 64,
    atk: 30,
    def: 10,
    xp: 8000,
    nextXp: 12000,
    gold: 300,
    weaponId: 'ballet_shoes',
    armorId: 'old_tutu',
  };
  anyEng.roomId = 'waterfall_undyne_peak';
  anyEng.playerX = 240;
  anyEng.playerY = 112;

  return { engine, anyEng, tracker };
}

test('Genocide Undyne battle/transform cutscene never leaks textAlign or corrupts subsequent dialogues, menus, or battles', () => {
  const { anyEng, tracker } = makeGenocideWaterfallEngine();

  // 1. Pre-battle Undyne confrontation dialogue on Genocide route
  anyEng.startEventDialogue('undyne_peak_confrontation');
  assert.equal(anyEng.mode, 'dialogue');
  anyEng.dialogueCharCount = 9999;
  tracker.clearRecords();
  anyEng.render();

  assert.equal(tracker.state.textAlign, 'left');
  assert.equal(tracker.getStackDepth(), 0);
  const preDraws = tracker.textDraws.filter((d) => d.text !== 'Z');
  assert.ok(preDraws.length >= 1, 'Expected confrontation dialogue lines to render');
  for (const d of preDraws) {
    assert.equal(d.textAlign, 'left');
    assert.ok(d.leftX >= 24 && d.rightX <= 300, `Pre-battle text out of box bounds: ${JSON.stringify(d)}`);
  }

  // 2. Start Undyne battle and reach Turn 3 (Green Soul turn: b.greenTurn = true)
  anyEng.startBattle('undyne_boss', 'undyne_boss_complete');
  const b = anyEng.battle as {
    enemyId: string;
    enemyHp: number;
    turnNumber: number;
    subPhase: string;
    greenTurn?: boolean;
    undying?: boolean;
    transformTimer?: number;
    flavorText: string;
    messageText: string;
  };
  assert.ok(b);
  b.turnNumber = 3; // turnNumber % 4 === 3 triggers greenTurn
  anyEng.startDodgePhase();
  assert.equal(b.greenTurn, true);
  assert.equal(b.subPhase, 'dodge');

  tracker.clearRecords();
  anyEng.render();

  // Must remain clean AFTER rendering greenTurn centered label
  assert.equal(tracker.state.textAlign, 'left', 'ctx.textAlign leaked after Undyne greenTurn');
  assert.equal(tracker.getStackDepth(), 0, 'Canvas save/restore stack leaked in renderBattle');

  // Verify battle nameplate & buttons stayed left-aligned inside [14, 306]
  const hudButtons = tracker.textDraws.filter((d) =>
    ['LUTAR', 'AGIR', 'ITENS', 'POUPAR'].includes(d.text)
  );
  assert.equal(hudButtons.length, 4);
  for (const btn of hudButtons) {
    assert.equal(btn.textAlign, 'left', `Button ${btn.text} used corrupted textAlign`);
    assert.ok(btn.leftX >= 20 && btn.rightX <= 300);
  }
  const greenHint = tracker.textDraws.find((d) => d.text.includes('ALMA VERDE'));
  assert.ok(greenHint, 'Expected Green Soul hint to render');
  assert.equal(greenHint.textAlign, 'center');

  // 3. Drop Undyne HP to 0 -> Genocide transformation cutscene (b.subPhase = 'transform')
  b.enemyHp = 0;
  b.subPhase = 'transform';
  b.transformTimer = 0;
  for (const dtStep of [0.5, 1.0, 1.5, 1.0, 1.2]) {
    anyEng.update(dtStep);
    tracker.clearRecords();
    anyEng.render();
    assert.equal(tracker.state.textAlign, 'left', 'ctx.textAlign leaked during Undyne transform');
    assert.equal(tracker.getStackDepth(), 0, 'Canvas stack leaked during Undyne transform');
  }

  // Finish transform (6s total) -> enters Undyne the Undying phase
  anyEng.update(1.0);
  assert.equal(b.undying, true);
  assert.equal(b.subPhase, 'menu');
  b.flavorText = '* UNDYNE THE UNDYING bloqueia o caminho. Ela não vai cair.';
  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  const battleFlavorDraws = tracker.textDraws.filter((d) => d.text.includes('UNDYNE'));
  assert.ok(battleFlavorDraws.length >= 1);
  for (const d of battleFlavorDraws) {
    assert.equal(d.textAlign, 'left');
    assert.ok(d.leftX >= 20 && d.rightX <= 298, `Undying battle box text displaced: ${JSON.stringify(d)}`);
  }

  // 4. Defeat Undyne the Undying -> showPostUndyneDialogue()
  anyEng.resolveBattleVictory('killed');
  anyEng.flags.undyneBossDone = true;
  anyEng.battle = null;
  anyEng.showPostUndyneDialogue();
  assert.equal(anyEng.mode, 'dialogue');
  anyEng.dialogueCharCount = 9999;

  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  assert.equal(tracker.getStackDepth(), 0);

  const postUndyneDraws = tracker.textDraws.filter((d) => d.text !== 'Z' && d.text !== '▼');
  assert.ok(postUndyneDraws.length >= 1, 'Expected post-Undyne dialogue lines');
  for (const d of postUndyneDraws) {
    assert.equal(d.textAlign, 'left', `Post-Undyne dialogue had wrong align: ${JSON.stringify(d)}`);
    assert.ok(
      d.leftX >= 24 && d.rightX <= 296 && d.y >= 12 && d.y <= 232,
      `Post-Undyne dialogue outside box bounds: ${JSON.stringify(d)}`
    );
  }

  // 5. Scene transition to Hotland -> new dialogues -> subsequent battle -> Overworld menu -> Genocide Chara cutscene
  anyEng.roomId = 'hotland_entry';
  anyEng.playerX = 80;
  anyEng.playerY = 112;
  anyEng.startEventDialogue('hotland_alphys_intro');
  anyEng.dialogueCharCount = 9999;
  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  for (const d of tracker.textDraws.filter((r) => r.text !== 'Z' && r.text !== '▼')) {
    assert.equal(d.textAlign, 'left');
    assert.ok(d.leftX >= 24 && d.rightX <= 298, `Hotland dialogue displaced: ${JSON.stringify(d)}`);
  }

  // Subsequent battle (Muffet) & exit
  anyEng.startBattle('muffet_boss', 'muffet_complete');
  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  assert.equal(tracker.getStackDepth(), 0);
  anyEng.battle = null;
  anyEng.mode = 'menu';
  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  for (const d of tracker.textDraws) {
    assert.equal(d.textAlign, 'left');
  }

  // End-of-route genocide_chara cutscene
  anyEng.startCutscene('genocide_chara', 'genocide');
  tracker.clearRecords();
  anyEng.render();
  assert.equal(tracker.state.textAlign, 'left');
  assert.equal(tracker.getStackDepth(), 0);
});

test('Dialogue box preserves 72px height for standard lines and prevents vertical overflow on long portrait dialogues', () => {
  const { anyEng, tracker } = makeGenocideWaterfallEngine();

  // Standard <= 4 line dialogue keeps exact 72px height
  const shortLayout = anyEng.getDialogueLayout({
    text: '* UNDYNE bloqueia o caminho!',
    portrait: 'undyne_fierce',
  });
  assert.equal(shortLayout.bw, 292);
  assert.equal(shortLayout.bh, 72);
  assert.equal(shortLayout.bx, 14);

  // Long dialogues (>= 5 wrapped lines) expand box cleanly instead of overflowing bottom
  const alphysNote = getWaterfallEventDialogue('inspect_alphys_note', anyEng.flags)?.find(
    (l) => l.text.length > 200
  );
  assert.ok(alphysNote, 'Expected long inspect_alphys_note sample');
  const portraitLongLine = { ...alphysNote, portrait: 'blue_serious' as const };
  const longLayout = anyEng.getDialogueLayout(portraitLongLine);
  assert.ok(longLayout.bh > 72);
  assert.ok(longLayout.by >= 8 && longLayout.by + longLayout.bh <= LOGICAL_HEIGHT - 8);

  anyEng.mode = 'dialogue';
  anyEng.dialogueQueue = [portraitLongLine];
  anyEng.dialogueIdx = 0;
  anyEng.dialogueCharCount = 9999;
  tracker.clearRecords();
  anyEng.render();

  const textLines = tracker.textDraws.filter((d) => d.text !== 'Z' && d.text !== '▼');
  assert.ok(textLines.length >= 4);
  for (const d of textLines) {
    assert.ok(
      d.y >= longLayout.by + 12 && d.y <= longLayout.by + longLayout.bh - 10,
      `Wrapped text baseline y=${d.y} overflowed box [${longLayout.by}, ${longLayout.by + longLayout.bh}]`
    );
  }
});

test('render() recovers cleanly from external CanvasRenderingContext2D state corruption', () => {
  const { anyEng, tracker } = makeGenocideWaterfallEngine();

  // Simulate hostile/corrupted canvas context prior to frame render
  tracker.ctx.textAlign = 'center';
  tracker.ctx.textBaseline = 'bottom';
  tracker.ctx.globalAlpha = 0.15;
  tracker.ctx.translate(90, 40);
  tracker.ctx.setLineDash([6, 6]);

  anyEng.startEventDialogue('undyne_peak_confrontation');
  anyEng.dialogueCharCount = 9999;
  tracker.clearRecords();
  anyEng.render();

  assert.equal(tracker.state.textAlign, 'left');
  assert.equal(tracker.state.textBaseline, 'alphabetic');
  assert.equal(tracker.state.globalAlpha, 1);
  assert.equal(tracker.state.tx, 0);
  assert.equal(tracker.state.ty, 0);
  assert.deepEqual(tracker.state.lineDash, []);
  assert.equal(tracker.getStackDepth(), 0);

  for (const d of tracker.textDraws.filter((r) => r.text !== 'Z' && r.text !== '▼')) {
    assert.equal(d.textAlign, 'left');
    assert.equal(d.textBaseline, 'alphabetic');
    assert.ok(d.leftX >= 24 && d.rightX <= 300);
  }
});
