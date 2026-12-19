import { audio } from './audio';
import type { BattleBullet } from './types';

/**
 * Transplante mecânico completo da Fase 1 de Blue Last Breath para o Blue
 * da rota Genocida em Shatteredtale (canvas lógico 320×240, escala 0.52x fiel).
 *
 * Contém exclusivamente a Fase 1 (sem Fase 2), com física determinística
 * fixed-timestep, Wall Slams sincronizados, Karma (KR), lâminas telegrafadas,
 * Gaster Blasters, os 26 rounds + Round 0 e os diálogos exatos da Fase 1.
 */

export const BLUE_SCALE = 0.52;
export const BLUE_TOTAL_ROUNDS = 26;
export const BLUE_GRAV_ROUNDS = [1, 4, 5, 6, 7, 9, 11, 13, 17, 18, 21, 22, 23, 26];

export const BLUE_SOUL_SPEED = 195 * BLUE_SCALE; // ~101.4 px/s
export const BLUE_SOUL_FOCUS_SPEED = 100 * BLUE_SCALE; // ~52 px/s
export const BLUE_MARGIN = 5;
export const BLUE_HIT_RADIUS = 2.25;
export const BLUE_GRAVITY = 1480 * BLUE_SCALE;
export const BLUE_JUMP_VEL = -465 * BLUE_SCALE;
export const BLUE_JUMP_CUT = -150 * BLUE_SCALE;

export const BLUE_FIXED_DT = 1 / 120;
export const BLUE_INVULN_DURATION = 0.12;
export const BLUE_DIRECT_DAMAGE = 1;
export const BLUE_BASE_KARMA_PER_HIT = 5;
export const BLUE_KARMA_MAX_POOL = 40;
export const BLUE_KARMA_TICK_INTERVAL = 0.24;
export const BLUE_COYOTE_TIME = 0.07;
export const BLUE_JUMP_BUFFER_TIME = 0.09;

export const BLUE_WALL_SLAM_UP_IMPULSE = 195 * BLUE_SCALE;
export const BLUE_WALL_SLAM_SIDE_IMPULSE = 175 * BLUE_SCALE;
export const BLUE_WALL_SLAM_SIDE_DECAY = 1400 * BLUE_SCALE;
export const BLUE_WALL_SLAM_SPIKE_DELAY = 0.22;

export type BlueSoulMode = 'red' | 'blue';
export type BlueWallDir = 'down' | 'up' | 'left' | 'right';
export type BlueAttackKind = 'white' | 'blue' | 'orange';

export interface BlueBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BlueSoulState {
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  moving: boolean;
  /** Impulse residual horizontal após impacto de Wall Slam lateral (px/s) */
  wallVx?: number;
  /** Tempo restante de coyote time após sair de plataforma/chão (s) */
  coyoteTimer?: number;
  /** Tempo restante de buffer de pulo ao pressionar antes de tocar o chão (s) */
  jumpBufferTimer?: number;
  /** Estado anterior do botão de pulo para detectar borda de subida */
  prevJumpHeld?: boolean;
}

export interface BlueProjItem {
  type: 'bone' | 'blade' | 'orb';
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  angle: number;
  rotSpeed: number;
  damage: number;
  kind: BlueAttackKind;
}

export interface BlueBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
  warnTime: number;
  activeTime: number;
  timer: number;
  damage: number;
  soundPlayed: boolean;
}

export interface BluePlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  timer: number;
  duration: number;
  color: string;
}

export interface BlueShieldBarrier {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  timer: number;
  duration: number;
}

export interface BlueBladeTelegraph {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  warnTime: number;
  timer: number;
  rotSpeed: number;
  damage: number;
}

export interface BlueWallSlam {
  dir: BlueWallDir;
  warnTime: number;
  activeTime: number;
  spikeDepth: number;
  damage: number;
  timer: number;
  slammed: boolean;
}

export type BlueHitSource =
  | { source: 'wallSlam'; damage: number }
  | { source: 'beam'; damage: number }
  | { source: 'blade'; damage: number }
  | { source: 'bone'; damage: number };

export interface BlueRoundCallbacks {
  setSoulMode?: (mode: BlueSoulMode) => void;
  onFlash?: (alpha: number) => void;
  onShake?: (duration: number) => void;
  onAttackAnim?: (duration: number) => void;
  onExpr?: (expr: string) => void;
  playAudio?: boolean;
}

export interface BlueRoundPattern {
  duration: number;
  boxSize: { w: number; h: number };
  soulMode: BlueSoulMode;
  init?: (box: BlueBox, pm: BlueProjectileManager, soul: BlueSoulState) => void;
  update: (
    dt: number,
    t: number,
    box: BlueBox,
    pm: BlueProjectileManager,
    soul: BlueSoulState,
    cb: BlueRoundCallbacks
  ) => void;
}

export const BLUE_MEMORY_STORAGE_KEY = 'shatteredtale_blue_memory_v1';

export interface BlueMemoryState {
  deaths: number;
  clears: number;
  lastIntroIdx: number;
}

let inMemoryBlueState: BlueMemoryState = { deaths: 0, clears: 0, lastIntroIdx: -1 };

function readBlueMemoryRaw(): BlueMemoryState {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(BLUE_MEMORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BlueMemoryState>;
        const state: BlueMemoryState = {
          deaths: typeof parsed.deaths === 'number' && parsed.deaths >= 0 ? Math.floor(parsed.deaths) : 0,
          clears: typeof parsed.clears === 'number' && parsed.clears >= 0 ? Math.floor(parsed.clears) : 0,
          lastIntroIdx: typeof parsed.lastIntroIdx === 'number' ? Math.floor(parsed.lastIntroIdx) : -1,
        };
        inMemoryBlueState = state;
        return { ...state };
      }
    } catch {
      // Fallback to in-memory store if storage access fails
    }
  }
  return { ...inMemoryBlueState };
}

function writeBlueMemoryRaw(next: BlueMemoryState): void {
  inMemoryBlueState = { ...next };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(BLUE_MEMORY_STORAGE_KEY, JSON.stringify(inMemoryBlueState));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function loadBlueMemory(): BlueMemoryState {
  return readBlueMemoryRaw();
}

export interface BlueDialogueLine {
  speaker: 'BLUE';
  expr: string;
  text: string;
}

export const BLUE_ROUND_1_OVERRIDE =
  'Alma azul ativada! Z, Espaço ou Cima pula — segure para saltar mais alto.';
export const BLUE_CHECK_REPLY =
  'Hm. Analisando minhas estatísticas? Não vai te salvar.';
export const BLUE_ITEM_REPLY =
  'Aproveite enquanto pode. Ainda não terminamos.';

export const BLUE_DIALOGUES = {
  introSequence: [
    { speaker: 'BLUE', expr: 'neutral', text: '...Então você realmente chegou até aqui.' },
    { speaker: 'BLUE', expr: 'tired', text: 'Sabe, eu passei um bom tempo me perguntando se deveria mesmo aparecer hoje.' },
    { speaker: 'BLUE', expr: 'serious', text: 'É cansativo tentar acompanhar todas as linhas do tempo que você quebra por tédio.' },
    { speaker: 'BLUE', expr: 'annoyed', text: 'Neutra. Pacifista. Genocida... De novo, e de novo, e de novo.' },
    { speaker: 'BLUE', expr: 'neutral', text: 'Você achou mesmo que voltar para o começo apagaria tudo?' },
    { speaker: 'BLUE', expr: 'serious', text: 'Esse mundo já está rachado o suficiente, sabe. E eu me lembro de cada reset.' },
    { speaker: 'BLUE', expr: 'sad', text: 'Eu sei que não é só a Frisk andando por esse corredor agora.' },
    { speaker: 'BLUE', expr: 'serious', text: 'É você aí atrás, puxando as cordas só para ver o que acontece.' },
    { speaker: 'BLUE', expr: 'serious', text: 'Diga com sinceridade antes de darmos o próximo passo...' },
  ] as BlueDialogueLine[],

  deathReencounterDialogues: [
    [
      { speaker: 'BLUE', expr: 'neutral', text: 'Olha só, voltou! Sentiu saudade ou só tropeçou na linha do tempo?' },
      { speaker: 'BLUE', expr: 'glow', text: 'Vamos de novo. Tenta não piscar dessa vez.' },
    ],
    [
      { speaker: 'BLUE', expr: 'neutral', text: 'Caramba, você realmente achou que ia conseguir de primeira?' },
      { speaker: 'BLUE', expr: 'serious', text: 'Eu nem precisei usar metade do que treinei com a Undyne.' },
    ],
    [
      { speaker: 'BLUE', expr: 'neutral', text: 'Já vi esse final antes. Algumas vezes, na verdade.' },
      { speaker: 'BLUE', expr: 'glow', text: 'Sabe, eu deveria começar a anotar seu placar na parede.' },
    ],
    [
      { speaker: 'BLUE', expr: 'neutral', text: 'Persistente você é, tenho que admitir. Pena que persistência não desvia de lâminas.' },
      { speaker: 'BLUE', expr: 'serious', text: 'Preparado para o segundo — quer dizer, quinto — round?' },
    ],
    [
      { speaker: 'BLUE', expr: 'annoyed', text: 'Você sabe que existe um jeito mais fácil de conhecer alguém sem matar a família inteira dele, né?' },
      { speaker: 'BLUE', expr: 'serious', text: 'Mas acho que conversar nunca deu EXP suficiente para você.' },
    ],
    [
      { speaker: 'BLUE', expr: 'annoyed', text: 'Seu currículo é impressionante. Pena que a seção de experiência é praticamente uma lista de vítimas.' },
      { speaker: 'BLUE', expr: 'angry', text: 'E ainda assim você volta sorrindo como se fosse só um jogo.' },
    ],
    [
      { speaker: 'BLUE', expr: 'serious', text: 'Você já parou pra pensar que talvez o problema não seja o mundo, mas quem insiste em destruir ele?' },
      { speaker: 'BLUE', expr: 'annoyed', text: 'Cada poeira nesse corredor tinha um nome. Eu lembro de todos.' },
    ],
    [
      { speaker: 'BLUE', expr: 'angry', text: 'Engraçado como você trata uma realidade inteira feito brinquedo quebrado.' },
      { speaker: 'BLUE', expr: 'serious', text: 'Não espere que eu ria das suas tentativas dessa vez.' },
    ],
    [
      { speaker: 'BLUE', expr: 'tired', text: 'Ah... você de novo.' },
      { speaker: 'BLUE', expr: 'serious', text: 'Sério, você não cansa de repetir a mesma cena?' },
    ],
    [
      { speaker: 'BLUE', expr: 'tired', text: 'Eu realmente espero que essa seja a última vez.' },
      { speaker: 'BLUE', expr: 'sweat', text: 'Minha cabeça já dói só de lembrar de todas as outras.' },
    ],
    [
      { speaker: 'BLUE', expr: 'tired', text: 'Não tenho mais muita coisa pra dizer.' },
      { speaker: 'BLUE', expr: 'serious', text: 'Você já sabe como isso começa.' },
    ],
    [
      { speaker: 'BLUE', expr: 'tired', text: 'Vamos logo com isso.' },
    ],
  ] as BlueDialogueLine[][],

  dodgeDialogues: {
    early: [
      'Opa! Quase, mas quase não conta.',
      'Você sabe que eu consigo lembrar de todas as vezes que tentou fazer isso, né?',
      'Eu deveria cobrar por cada tentativa dessas.',
      'A Undyne bate bem mais rápido que isso nos treinos.',
      'Sério? Achei que no LV 19 você tivesse uma mira melhor.',
      'Se pretende continuar tentando, pelo menos seja criativo.',
      'Heh. Boa tentativa, mas eu ainda não estou com sono.',
      'Você balança essa arma como se eu fosse ficar parado esperando.',
    ],
    mid: [
      'Outra tentativa? Poxa, você realmente não desiste.',
      'Quantas vezes você já passou por esse corredor?',
      'Você destruiu tanta coisa e ainda acha que eu vou ficar parado?',
      'Até o Gaster consegue aprender com os próprios erros. Às vezes.',
      'Engraçado... você tem tantas oportunidades de mudar o que faz, mas sempre escolhe o mesmo caminho.',
      'Você realmente acha que a Frisk quer continuar fazendo isso, ou é só você?',
      'É irritante ser o único que lembra de cada vez que você aperta esse botão.',
      'Esse universo já está rachado demais para você continuar brincando de Deus.',
      'Você conhece cada rota de cor, mas ainda não aprendeu a parar.',
    ],
    late: [
      '*Arf*... Ainda não... eu não vou cair agora.',
      'Você... realmente não tem nada melhor para fazer com esse poder?',
      'Tsc... Cada esquiva está ficando mais pesada, mas você ainda não me pegou.',
      'Eu não me importo se você lembrar desse golpe. Eu só preciso te parar.',
      'Você acha que me cansar vai apagar o que fez nesse corredor?',
      '*Arf*... Continua tentando. Vamos ver quem cede primeiro.',
      'Não vou facilitar nem no meu limite.',
    ],
  },

  choiceQuestion: {
    speaker: 'BLUE' as const,
    expr: 'serious',
    text: 'Você realmente quer isso?',
    options: ['Sim.', 'Não.'] as const,
    responses: {
      'Sim.': [
        { speaker: 'BLUE', expr: 'angry', text: '...Heh. Pelo menos você não tenta fingir inocência.' },
        { speaker: 'BLUE', expr: 'serious', text: 'Honestamente, isso torna o meu trabalho um pouco menos confuso.' },
      ] as BlueDialogueLine[],
      'Não.': [
        { speaker: 'BLUE', expr: 'annoyed', text: "'Não'? Olha para a poeira nas suas mãos." },
        { speaker: 'BLUE', expr: 'serious', text: 'Se você realmente não quisesse isso, já teria parado muito antes de chegar neste corredor.' },
      ] as BlueDialogueLine[],
    },
  },

  preBattleSpeech: [
    { speaker: 'BLUE', expr: 'serious', text: 'Tá um belo dia lá fora.' },
    { speaker: 'BLUE', expr: 'neutral', text: 'Pássaros cantando. Flores desabrochando.' },
    { speaker: 'BLUE', expr: 'glow', text: 'Em dias como esse... Pessoas como eu... Deviam te levar pessoalmente para o inferno.' },
  ] as BlueDialogueLine[],

  postIntroAttack: [
    { speaker: 'BLUE', expr: 'sweat', text: 'Caraca... Acho que o treino com a Undyne valeu a pena.' },
    { speaker: 'BLUE', expr: 'neutral', text: 'Certo. Respira fundo, Blue... Vamos fazer isso direito.' },
  ] as BlueDialogueLine[],

  flavorTexts: [
    '* Blue observa seus movimentos com olhos atentos.',
    '* O ar no corredor parece pesado e estático.',
    '* As orelhas de Blue se movem ao menor sinal de perigo.',
    '* Blue ajusta a postura. Ele parece estar economizando energia.',
    '* Um brilho azulado escapa levemente do olhar de Blue.',
    '* Blue boceja discretamente, mas não baixa a guarda.',
    '* Blue começa a suar frio. O ritmo da batalha está cobrando seu preço.',
    '* Blue respira pesado. Ele está perto do limite!',
  ],

  checkDescriptions: {
    early: '* BLUE — ATK 1 / DEF 1. Metade humano, metade monstro. Consegue criar armas mágicas e se lembra de tudo.',
    mid: '* BLUE — ATK 1 / DEF 1. Seus reflexos são rápidos como os de um lobo, mas sua energia não é infinita.',
    late: '* BLUE — ATK 1 / DEF 1. Visivelmente exausto! Seus movimentos de esquiva estão ficando mais lentos.',
  },

  talkDialogues: [
    {
      flavor: '* Você tenta conversar com Blue sobre os resets.',
      bossReply: 'Não adianta tentar me distrair com conversa. Eu já vi esse truque.',
    },
    {
      flavor: '* Você menciona o irmão dele.',
      bossReply: '...Não ouse colocar o nome do Zack no meio disso.',
    },
    {
      flavor: '* Você diz que ainda pode resetar tudo.',
      bossReply: 'Você pode resetar o mundo, mas não apaga o que escolheu fazer.',
    },
    {
      flavor: '* Blue parece cansado demais para responder com piadas.',
      bossReply: '*Arf*... *Arf*... Cala a boca e termina logo o que começou.',
    },
  ],

  mercyReactions: [
    {
      flavor: '* Você tentou poupar Blue.',
      bossReply: 'Poupar? Depois de tudo? Desculpa, mas eu não caio nessa.',
    },
    {
      flavor: '* Você abaixa sua arma por um segundo.',
      bossReply: 'Olha, eu até gostaria de voltar a tirar um cochilo... mas não com você solto.',
    },
    {
      flavor: '* Você insiste em oferecer piedade.',
      bossReply: 'Se você quer mesmo parar... basta fechar o jogo e ir embora.',
    },
  ],

  roundTaunts: {
    1: 'Vamos começar devagar. Não quero gastar tudo no primeiro minuto.',
    3: 'Você desvia bem. Pena que eu não vou facilitar.',
    5: 'Sabe, eu preferia estar jogando xadrez agora.',
    8: 'Cuidado com as lâminas. Elas não pedem licença.',
    11: 'Por que você continua insistindo nisso?',
    14: 'A Undyne diria que eu estou me segurando demais...',
    17: '*Arf*... Nada mal para quem só sabe apertar botões.',
    20: 'Chega de aquecimento. Preste atenção!',
    23: 'Eu não vou deixar você passar por essa porta!',
    25: 'Isso vai exigir tudo o que eu tenho... aguente firme se puder!',
    26: 'É o fim da linha! Vamos acabar com isso AGORA!',
  } as Record<number, string>,

  victoryEnding: [
    { speaker: 'BLUE', expr: 'hurt', text: '...Heh. Então... no fim das contas... você conseguiu.' },
    { speaker: 'BLUE', expr: 'tired', text: 'Eu sabia que minha energia não duraria para sempre...' },
    { speaker: 'BLUE', expr: 'sad', text: 'Me desculpa, Zack... parece que eu falhei de novo.' },
    { speaker: 'BLUE', expr: 'tired', text: 'Mas... não acabou...' },
  ] as BlueDialogueLine[],
};

export const BLUE_RESET_INTROS = BLUE_DIALOGUES.deathReencounterDialogues.map(
  (seq) => seq[0].text
);
export const BLUE_SHATTERED_FLAVORS = BLUE_DIALOGUES.flavorTexts;
export const BLUE_SHATTERED_DODGE_QUIPS = BLUE_DIALOGUES.dodgeDialogues;

export function recordBlueDeath(): BlueMemoryState {
  const prev = readBlueMemoryRaw();
  const totalVariations = BLUE_DIALOGUES.deathReencounterDialogues.length;
  const nextIdx = (prev.lastIntroIdx + 1) % totalVariations;
  const next: BlueMemoryState = {
    deaths: prev.deaths + 1,
    clears: prev.clears,
    lastIntroIdx: nextIdx,
  };
  writeBlueMemoryRaw(next);
  return next;
}

export function recordBlueClear(): BlueMemoryState {
  const prev = readBlueMemoryRaw();
  const next: BlueMemoryState = {
    ...prev,
    clears: prev.clears + 1,
  };
  writeBlueMemoryRaw(next);
  return next;
}

export function resetBlueMemoryForTest(): void {
  writeBlueMemoryRaw({ deaths: 0, clears: 0, lastIntroIdx: -1 });
}

export function getBlueDeathSequence(deathCount: number, lastIntroIdx = -1): BlueDialogueLine[] {
  const list = BLUE_DIALOGUES.deathReencounterDialogues;
  if (lastIntroIdx >= 0) {
    return list[lastIntroIdx % list.length];
  }
  const idx = Math.max(0, Math.min(deathCount - 1, list.length - 1));
  return list[idx];
}

export function getBlueCheckDescription(round: number): string {
  if (round >= 20) return BLUE_DIALOGUES.checkDescriptions.late;
  if (round >= 10) return BLUE_DIALOGUES.checkDescriptions.mid;
  return BLUE_DIALOGUES.checkDescriptions.early;
}

export function getBlueDodgeQuip(round: number, lastQuip?: string, seed = 0): string {
  const pool =
    round >= 20
      ? BLUE_DIALOGUES.dodgeDialogues.late
      : round >= 10
      ? BLUE_DIALOGUES.dodgeDialogues.mid
      : BLUE_DIALOGUES.dodgeDialogues.early;
  const candidates = pool.filter((q) => q !== lastQuip);
  const src = candidates.length > 0 ? candidates : pool;
  return src[(round + seed) % src.length];
}

export function getBlueFlavorText(round: number, _deathCount = 0): string {
  if (round > BLUE_TOTAL_ROUNDS) {
    return BLUE_DIALOGUES.flavorTexts[7];
  }
  const idx = Math.min(
    BLUE_DIALOGUES.flavorTexts.length - 2,
    Math.floor((Math.max(0, round) / BLUE_TOTAL_ROUNDS) * 6)
  );
  return BLUE_DIALOGUES.flavorTexts[idx];
}

export function getBlueRoundSpeech(
  round: number,
  _zackKilled = false,
  deathCount = 0,
  lastIntroIdx = -1
): string | null {
  if (round === 0) {
    if (deathCount >= 1) {
      const seq = getBlueDeathSequence(deathCount, lastIntroIdx);
      return seq[0]?.text ?? null;
    }
    return BLUE_DIALOGUES.preBattleSpeech[BLUE_DIALOGUES.preBattleSpeech.length - 1].text;
  }
  if (round === 1) {
    return BLUE_ROUND_1_OVERRIDE;
  }
  if (round > BLUE_TOTAL_ROUNDS) {
    return null;
  }
  return BLUE_DIALOGUES.roundTaunts[round] ?? null;
}

export function scaleBlueBox(bw: number, bh: number): BlueBox {
  const w = Math.round(bw * BLUE_SCALE);
  const h = Math.round(bh * BLUE_SCALE);
  const y = Math.min(189 - h, Math.round(145 - h / 2));
  return {
    x: Math.round(160 - w / 2),
    y,
    w,
    h,
  };
}

export class BlueProjectileManager {
  public items: BlueProjItem[] = [];
  public beams: BlueBeam[] = [];
  public shields: BlueShieldBarrier[] = [];
  public platforms: BluePlatform[] = [];
  public bladeTelegraphs: BlueBladeTelegraph[] = [];
  public wallSlams: BlueWallSlam[] = [];
  public curKind: BlueAttackKind = 'white';
  public lastHit: BlueHitSource | null = null;
  public playAudio = true;

  public clear(): void {
    this.items = [];
    this.beams = [];
    this.shields = [];
    this.platforms = [];
    this.bladeTelegraphs = [];
    this.wallSlams = [];
    this.curKind = 'white';
    this.lastHit = null;
  }

  private normalizeKind(kind?: string | null): BlueAttackKind {
    if (!kind) return 'white';
    const low = kind.toLowerCase();
    if (low === 'blue' || low === 'orange') return low;
    return 'white';
  }

  public spawnBone(
    x: number,
    y: number,
    w: number,
    h: number,
    vx: number,
    vy: number,
    damage = 5,
    kindOverride: BlueAttackKind | null = null
  ): void {
    this.items.push({
      type: 'bone',
      x,
      y,
      w: Math.max(3.5, w),
      h: Math.max(3.5, h),
      vx,
      vy,
      angle: 0,
      rotSpeed: 0,
      damage,
      kind: this.normalizeKind(kindOverride ?? this.curKind),
    });
  }

  public spawnBlade(
    x: number,
    y: number,
    length: number,
    vx: number,
    vy: number,
    angle = 0,
    rotSpeed = 0,
    damage = 6,
    kindOverride: BlueAttackKind = 'white'
  ): void {
    this.items.push({
      type: 'blade',
      x,
      y,
      w: length,
      h: 8 * BLUE_SCALE,
      vx,
      vy,
      angle,
      rotSpeed,
      damage,
      kind: this.normalizeKind(kindOverride),
    });
    if (this.playAudio) audio.playMagicSpawn();
  }

  public spawnTelegraphedBlade(
    x: number,
    y: number,
    length: number,
    speed: number,
    angle: number,
    warnTime = 0.42,
    rotSpeed = 0,
    damage = 6
  ): void {
    this.bladeTelegraphs.push({
      x,
      y,
      length,
      speed,
      angle,
      warnTime,
      timer: 0,
      rotSpeed,
      damage,
    });
    if (this.playAudio) audio.playMagicSpawn();
  }

  public spawnBeam(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    warnTime = 0.65,
    activeTime = 0.3,
    damage = 7
  ): void {
    this.beams.push({
      x1,
      y1,
      x2,
      y2,
      thickness,
      warnTime,
      activeTime,
      timer: 0,
      damage,
      soundPlayed: false,
    });
    if (this.playAudio) audio.playMagicSpawn();
  }

  public spawnPlatform(
    x: number,
    y: number,
    w: number,
    vx = 0,
    vy = 0,
    duration = 6,
    color = '#22c55e'
  ): BluePlatform {
    const plat: BluePlatform = {
      x,
      y,
      w,
      h: 3.5,
      vx,
      vy,
      timer: 0,
      duration,
      color,
    };
    this.platforms.push(plat);
    return plat;
  }

  public spawnWallSlam(
    dir: BlueWallDir,
    warnTime = 0.42,
    activeTime = 0.28,
    spikeDepth = 36 * BLUE_SCALE,
    damage = 6
  ): void {
    this.wallSlams.push({
      dir,
      warnTime: Math.max(0.38, warnTime),
      activeTime: Math.max(0.24, activeTime),
      spikeDepth: Math.min(38 * BLUE_SCALE, spikeDepth),
      damage,
      timer: 0,
      slammed: false,
    });
    if (this.playAudio) audio.playMagicSpawn();
  }

  public update(dt: number, box: BlueBox, soul: BlueSoulState, cb: BlueRoundCallbacks): void {
    for (let i = this.bladeTelegraphs.length - 1; i >= 0; i--) {
      const bt = this.bladeTelegraphs[i];
      bt.timer += dt;
      if (bt.timer >= bt.warnTime) {
        cb.onAttackAnim?.(0.2);
        this.spawnBlade(
          bt.x,
          bt.y,
          bt.length,
          Math.cos(bt.angle) * bt.speed,
          Math.sin(bt.angle) * bt.speed,
          bt.angle,
          bt.rotSpeed,
          bt.damage
        );
        this.bladeTelegraphs.splice(i, 1);
      }
    }

    for (let i = this.wallSlams.length - 1; i >= 0; i--) {
      const ws = this.wallSlams[i];
      ws.timer += dt;

      if (ws.timer < ws.warnTime) {
        const warnRatio = Math.min(1, ws.timer / ws.warnTime);
        const pullForce = (210 + warnRatio * 390) * BLUE_SCALE;
        if (ws.dir === 'down') {
          soul.y += pullForce * dt;
          soul.vy = Math.max(soul.vy, 140 * BLUE_SCALE);
          if (soul.y >= box.y + box.h - BLUE_MARGIN) {
            soul.y = box.y + box.h - BLUE_MARGIN;
            soul.vy = 0;
            soul.grounded = true;
          }
        } else if (ws.dir === 'up') {
          soul.y -= pullForce * dt;
          soul.vy = Math.min(soul.vy, -140 * BLUE_SCALE);
          if (soul.y <= box.y + BLUE_MARGIN) {
            soul.y = box.y + BLUE_MARGIN;
            soul.vy = 0;
          }
        } else if (ws.dir === 'left') {
          soul.x -= pullForce * dt;
          if (soul.x <= box.x + BLUE_MARGIN) soul.x = box.x + BLUE_MARGIN;
        } else if (ws.dir === 'right') {
          soul.x += pullForce * dt;
          if (soul.x >= box.x + box.w - BLUE_MARGIN) soul.x = box.x + box.w - BLUE_MARGIN;
        }
      }

      if (ws.timer >= ws.warnTime && !ws.slammed) {
        ws.slammed = true;
        if (this.playAudio) audio.playBlueSlam();
        cb.onShake?.(0.16);
        cb.onAttackAnim?.(0.22);

        if (ws.dir === 'down') {
          if (soul.y > box.y + box.h - BLUE_MARGIN - 26 * BLUE_SCALE) {
            soul.y = box.y + box.h - BLUE_MARGIN - 0.5;
            soul.vy = 0;
            soul.grounded = true;
          }
        } else if (ws.dir === 'up') {
          if (soul.y < box.y + BLUE_MARGIN + 26 * BLUE_SCALE) {
            soul.y = box.y + BLUE_MARGIN + 2.5;
          }
          soul.vy = Math.max(soul.vy, BLUE_WALL_SLAM_UP_IMPULSE);
          soul.grounded = false;
        } else if (ws.dir === 'left') {
          if (soul.x < box.x + BLUE_MARGIN + 24 * BLUE_SCALE) {
            soul.x = box.x + BLUE_MARGIN + 4.0;
          }
          soul.wallVx = BLUE_WALL_SLAM_SIDE_IMPULSE;
        } else if (ws.dir === 'right') {
          if (soul.x > box.x + box.w - BLUE_MARGIN - 24 * BLUE_SCALE) {
            soul.x = box.x + box.w - BLUE_MARGIN - 4.0;
          }
          soul.wallVx = -BLUE_WALL_SLAM_SIDE_IMPULSE;
        }
      }

      if (ws.timer >= ws.warnTime + ws.activeTime) {
        this.wallSlams.splice(i, 1);
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.rotSpeed * dt;
      if (p.x < -120 || p.x > 440 || p.y < -120 || p.y > 360) {
        this.items.splice(i, 1);
      }
    }

    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.timer += dt;
      if (b.timer >= b.warnTime && !b.soundPlayed) {
        b.soundPlayed = true;
        if (this.playAudio) audio.playBlueBlaster();
      }
      if (b.timer >= b.warnTime + b.activeTime) {
        this.beams.splice(i, 1);
      }
    }

    for (let i = this.shields.length - 1; i >= 0; i--) {
      const s = this.shields[i];
      s.timer += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.timer >= s.duration) {
        this.shields.splice(i, 1);
      }
    }

    for (let i = this.platforms.length - 1; i >= 0; i--) {
      const pl = this.platforms[i];
      pl.timer += dt;
      pl.x += pl.vx * dt;
      pl.y += pl.vy * dt;
      if (pl.timer >= pl.duration) {
        this.platforms.splice(i, 1);
      }
    }
  }

  public checkCollisions(soul: BlueSoulState, box: BlueBox): number {
    const r = BLUE_HIT_RADIUS;

    for (const s of this.shields) {
      if (
        soul.x + r > s.x &&
        soul.x - r < s.x + s.w &&
        soul.y + r > s.y &&
        soul.y - r < s.y + s.h
      ) {
        const overlapLeft = soul.x + r - s.x;
        const overlapRight = s.x + s.w - (soul.x - r);
        const overlapTop = soul.y + r - s.y;
        const overlapBottom = s.y + s.h - (soul.y - r);
        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
        if (minOverlap === overlapLeft) soul.x = s.x - r;
        else if (minOverlap === overlapRight) soul.x = s.x + s.w + r;
        else if (minOverlap === overlapTop) soul.y = s.y - r;
        else soul.y = s.y + s.h + r;
      }
    }

    for (const ws of this.wallSlams) {
      if (ws.timer >= ws.warnTime) {
        const progress = (ws.timer - ws.warnTime) / ws.activeTime;
        const effectiveProg = Math.max(0, (progress - BLUE_WALL_SLAM_SPIKE_DELAY) / (1 - BLUE_WALL_SLAM_SPIKE_DELAY));
        const ext = Math.sin(Math.min(1, effectiveProg) * Math.PI) * ws.spikeDepth;
        if (ext > 3.6) {
          let hit = false;
          if (ws.dir === 'down' && soul.y + r > box.y + box.h - ext + 1) hit = true;
          if (ws.dir === 'up' && soul.y - r < box.y + ext - 1) hit = true;
          if (ws.dir === 'left' && soul.x - r < box.x + ext - 1) hit = true;
          if (ws.dir === 'right' && soul.x + r > box.x + box.w - ext + 1) hit = true;
          if (hit) {
            this.lastHit = { source: 'wallSlam', damage: ws.damage };
            return ws.damage;
          }
        }
      }
    }

    for (const p of this.items) {
      if (p.kind === 'blue' && !soul.moving) continue;
      if (p.kind === 'orange' && soul.moving) continue;

      if (p.angle === 0) {
        const halfW = p.w / 2 - 0.75;
        const halfH = p.h / 2 - 0.75;
        if (Math.abs(soul.x - p.x) < halfW + r && Math.abs(soul.y - p.y) < halfH + r) {
          this.lastHit = { source: p.type === 'blade' ? 'blade' : 'bone', damage: p.damage };
          return p.damage;
        }
      } else {
        const cos = Math.cos(-p.angle);
        const sin = Math.sin(-p.angle);
        const dx = soul.x - p.x;
        const dy = soul.y - p.y;
        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;
        const halfW = p.w / 2 - 1.25;
        const halfH = p.h / 2 - 0.75;
        if (Math.abs(localX) < halfW + r && Math.abs(localY) < halfH + r) {
          this.lastHit = { source: p.type === 'blade' ? 'blade' : 'bone', damage: p.damage };
          return p.damage;
        }
      }
    }

    for (const b of this.beams) {
      if (b.timer >= b.warnTime) {
        const dist = pointToSegmentDist(soul.x, soul.y, b.x1, b.y1, b.x2, b.y2);
        const wS = Math.sin(Math.min(1, (b.timer - b.warnTime) / b.activeTime) * Math.PI);
        if (wS > 0.38 && dist < (b.thickness * 0.38 + r) * wS) {
          this.lastHit = { source: 'beam', damage: b.damage };
          return b.damage;
        }
      }
    }

    return 0;
  }

  public draw(ctx: CanvasRenderingContext2D, box: BlueBox): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x - 8, box.y - 8, box.w + 16, box.h + 16);
    ctx.clip();

    for (const pl of this.platforms) {
      ctx.fillStyle = pl.color || '#22c55e';
      ctx.fillRect(pl.x - pl.w / 2, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(pl.x - pl.w / 2, pl.y, pl.w, 1.2);
    }

    for (const s of this.shields) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(s.x, s.y, s.w, s.h);
    }

    for (const ws of this.wallSlams) {
      if (ws.timer < ws.warnTime) {
        const pulse = 0.45 + 0.45 * Math.sin(ws.timer * 35);
        ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.fillStyle = `rgba(239, 68, 68, ${pulse * 0.28})`;
        ctx.lineWidth = 1.5;
        const d = ws.spikeDepth;
        if (ws.dir === 'down') {
          ctx.fillRect(box.x, box.y + box.h - d, box.w, d);
          ctx.strokeRect(box.x + 1, box.y + box.h - d, box.w - 2, d - 1);
        } else if (ws.dir === 'up') {
          ctx.fillRect(box.x, box.y, box.w, d);
          ctx.strokeRect(box.x + 1, box.y + 1, box.w - 2, d - 1);
        } else if (ws.dir === 'left') {
          ctx.fillRect(box.x, box.y, d, box.h);
          ctx.strokeRect(box.x + 1, box.y + 1, d - 1, box.h - 2);
        } else {
          ctx.fillRect(box.x + box.w - d, box.y, d, box.h);
          ctx.strokeRect(box.x + box.w - d, box.y + 1, d - 1, box.h - 2);
        }
      } else {
        const progress = (ws.timer - ws.warnTime) / ws.activeTime;
        const effectiveProg = Math.max(0, (progress - 0.14) / 0.86);
        const ext = Math.sin(Math.min(1, effectiveProg) * Math.PI) * ws.spikeDepth;
        ctx.fillStyle = '#ffffff';
        const step = 7.5;
        if (ws.dir === 'down') {
          for (let sx = box.x; sx < box.x + box.w; sx += step) {
            ctx.beginPath();
            ctx.moveTo(sx, box.y + box.h);
            ctx.lineTo(sx + step / 2, box.y + box.h - ext);
            ctx.lineTo(sx + step, box.y + box.h);
            ctx.fill();
          }
        } else if (ws.dir === 'up') {
          for (let sx = box.x; sx < box.x + box.w; sx += step) {
            ctx.beginPath();
            ctx.moveTo(sx, box.y);
            ctx.lineTo(sx + step / 2, box.y + ext);
            ctx.lineTo(sx + step, box.y);
            ctx.fill();
          }
        } else if (ws.dir === 'left') {
          for (let sy = box.y; sy < box.y + box.h; sy += step) {
            ctx.beginPath();
            ctx.moveTo(box.x, sy);
            ctx.lineTo(box.x + ext, sy + step / 2);
            ctx.lineTo(box.x, sy + step);
            ctx.fill();
          }
        } else {
          for (let sy = box.y; sy < box.y + box.h; sy += step) {
            ctx.beginPath();
            ctx.moveTo(box.x + box.w, sy);
            ctx.lineTo(box.x + box.w - ext, sy + step / 2);
            ctx.lineTo(box.x + box.w, sy + step);
            ctx.fill();
          }
        }
      }
    }

    for (const bt of this.bladeTelegraphs) {
      const ratio = Math.min(1, bt.timer / bt.warnTime);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + ratio * 0.55})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(bt.x, bt.y);
      ctx.lineTo(bt.x + Math.cos(bt.angle) * 190, bt.y + Math.sin(bt.angle) * 190);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.items) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const col = p.kind === 'blue' ? '#38b6ff' : p.kind === 'orange' ? '#ffa040' : '#ffffff';

      if (p.type === 'bone') {
        ctx.fillStyle = col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        if (p.h > p.w) {
          ctx.fillRect(-p.w / 2 - 1, -p.h / 2, p.w + 2, 2);
          ctx.fillRect(-p.w / 2 - 1, p.h / 2 - 2, p.w + 2, 2);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2 - 1, 2, p.h + 2);
          ctx.fillRect(p.w / 2 - 2, -p.h / 2 - 1, 2, p.h + 2);
        }
      } else if (p.type === 'blade') {
        ctx.fillStyle = p.kind === 'white' ? '#38bdf8' : col;
        ctx.beginPath();
        ctx.moveTo(-p.w / 2, -1.8);
        ctx.lineTo(p.w / 2 - 4.5, -2.3);
        ctx.lineTo(p.w / 2, 0);
        ctx.lineTo(p.w / 2 - 4.5, 2.3);
        ctx.lineTo(-p.w / 2, 1.8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-p.w / 2 + 2, -0.5, Math.max(2, p.w - 7.5), 1);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-p.w / 2 + 2, -4, 1.5, 8);
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const b of this.beams) {
      ctx.save();
      if (b.timer < b.warnTime) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      } else {
        const progress = (b.timer - b.warnTime) / b.activeTime;
        const widthScale = Math.sin(progress * Math.PI);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = b.thickness * widthScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = b.thickness * 0.45 * widthScale;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();

    // Telegrafos de espadas fora da caixa
    for (const bt of this.bladeTelegraphs) {
      const ratio = Math.min(1, bt.timer / bt.warnTime);
      ctx.save();
      ctx.globalAlpha = 0.4 + ratio * 0.6;
      ctx.translate(bt.x, bt.y);
      ctx.rotate(bt.angle);
      ctx.scale(0.6 + ratio * 0.4, 0.6 + ratio * 0.4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-bt.length / 2, -1.8);
      ctx.lineTo(bt.length / 2 - 4.5, -2.3);
      ctx.lineTo(bt.length / 2, 0);
      ctx.lineTo(bt.length / 2 - 4.5, 2.3);
      ctx.lineTo(-bt.length / 2, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-bt.length / 2 + 2, -4, 1.5, 8);
      ctx.restore();
    }

    // Crânios dos Gaster Blasters (fora do clip)
    for (const b of this.beams) {
      drawBlueBlasterSkull(ctx, b);
    }
  }
}

export function drawBlueBlasterSkull(ctx: CanvasRenderingContext2D, b: BlueBeam): void {
  const ang = Math.atan2(b.y2 - b.y1, b.x2 - b.x1);
  const fire = b.timer >= b.warnTime;
  const pre = Math.min(1, b.timer / Math.max(0.01, b.warnTime));
  const sc = Math.min(1, b.timer / 0.18) * BLUE_SCALE;
  const open = fire ? 10 : pre * 6;
  const glow = fire || pre > 0.45;

  ctx.save();
  ctx.translate(b.x1 - Math.cos(ang) * 13.5, b.y1 - Math.sin(ang) * 13.5);
  ctx.rotate(ang);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(-16, -13, 20, 26);
  ctx.fillRect(4, -11, 14, 9);
  ctx.fillRect(4, 3 + open, 14, 8);
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(-16, -13, 4, 26);
  ctx.fillRect(-16, 9, 20, 4);
  ctx.fillStyle = '#111827';
  ctx.fillRect(-4, -8, 7, 8);
  ctx.fillRect(-9, 1, 3, 5);
  ctx.fillStyle = '#e5e7eb';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(6 + i * 4, -2, 2, 3);
    ctx.fillRect(6 + i * 4, 3 + open - 2, 2, 3);
  }
  if (glow) {
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-2, -6, 4, 4);
    ctx.fillStyle = 'rgba(34,211,238,0.8)';
    ctx.fillRect(16, -1, 3, 4 + open);
  }
  ctx.restore();
}

function pointToSegmentDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

export function stepBlueSoulPhysics(
  dt: number,
  box: BlueBox,
  soul: BlueSoulState,
  soulMode: BlueSoulMode,
  input: { moveX: number; moveY: number; jumpHeld: boolean; focusing: boolean }
): void {
  const spd = input.focusing ? BLUE_SOUL_FOCUS_SPEED : BLUE_SOUL_SPEED;

  if (soulMode === 'blue') {
    const fl = box.y + box.h - BLUE_MARGIN;
    soul.x += input.moveX * spd * dt;
    soul.vy = (soul.vy || 0) + BLUE_GRAVITY * dt;
    if (input.jumpHeld && soul.grounded) {
      soul.vy = BLUE_JUMP_VEL;
      soul.grounded = false;
    }
    if (!input.jumpHeld && soul.vy < BLUE_JUMP_CUT) {
      soul.vy = BLUE_JUMP_CUT;
    }
    const prevY = soul.y;
    soul.y += soul.vy * dt;
    soul.grounded = false;
    // platforms will be checked by caller via stepBlueSoulWithPlatforms
    if (soul.y >= fl) {
      soul.y = fl;
      soul.vy = 0;
      soul.grounded = true;
    }
    if (soul.y <= box.y + BLUE_MARGIN && soul.vy < 0) {
      soul.vy = 0;
    }
    soul.moving = Math.abs(input.moveX) > 0.01 || !soul.grounded;
    void prevY;
  } else {
    soul.x += input.moveX * spd * dt;
    soul.y += input.moveY * spd * dt;
    soul.moving = Math.hypot(input.moveX, input.moveY) > 0.01;
  }

  soul.x = Math.max(box.x + BLUE_MARGIN, Math.min(box.x + box.w - BLUE_MARGIN, soul.x));
  soul.y = Math.max(box.y + BLUE_MARGIN, Math.min(box.y + box.h - BLUE_MARGIN, soul.y));
}

export function stepBlueSoulWithManager(
  dt: number,
  box: BlueBox,
  soul: BlueSoulState,
  soulMode: BlueSoulMode,
  pm: BlueProjectileManager,
  input: { moveX: number; moveY: number; jumpHeld: boolean; focusing: boolean }
): void {
  const spd = input.focusing ? BLUE_SOUL_FOCUS_SPEED : BLUE_SOUL_SPEED;
  const activeUpPull = pm.wallSlams.some((ws) => ws.dir === 'up' && ws.timer < ws.warnTime);
  const wallVx = soul.wallVx ?? 0;

  if (Math.abs(wallVx) > 0.01) {
    soul.x += wallVx * dt;
    const decel = BLUE_WALL_SLAM_SIDE_DECAY * dt;
    soul.wallVx = Math.abs(wallVx) <= decel ? 0 : wallVx - Math.sign(wallVx) * decel;
  } else {
    soul.wallVx = 0;
  }

  if (soulMode === 'blue') {
    const fl = box.y + box.h - BLUE_MARGIN;
    const justPressedJump = input.jumpHeld && !soul.prevJumpHeld;
    soul.prevJumpHeld = input.jumpHeld;

    if (soul.grounded) {
      soul.coyoteTimer = BLUE_COYOTE_TIME;
    } else {
      soul.coyoteTimer = Math.max(0, (soul.coyoteTimer ?? 0) - dt);
    }
    if (justPressedJump) {
      soul.jumpBufferTimer = BLUE_JUMP_BUFFER_TIME;
    } else {
      soul.jumpBufferTimer = Math.max(0, (soul.jumpBufferTimer ?? 0) - dt);
    }

    soul.x += input.moveX * spd * dt;
    if (!activeUpPull) {
      soul.vy = (soul.vy || 0) + BLUE_GRAVITY * dt;
      const canJump = soul.grounded || (soul.coyoteTimer ?? 0) > 0;
      const wantsJump = input.jumpHeld && soul.grounded ? true : (soul.jumpBufferTimer ?? 0) > 0;
      if (canJump && wantsJump) {
        soul.vy = BLUE_JUMP_VEL;
        soul.grounded = false;
        soul.coyoteTimer = 0;
        soul.jumpBufferTimer = 0;
      }
      if (!input.jumpHeld && soul.vy < BLUE_JUMP_CUT) {
        soul.vy = BLUE_JUMP_CUT;
      }
    }
    const prevY = soul.y;
    soul.y += soul.vy * dt;
    soul.grounded = false;

    if (soul.vy >= 0) {
      for (const pl of pm.platforms) {
        if (
          soul.x >= pl.x - pl.w / 2 - 2.2 &&
          soul.x <= pl.x + pl.w / 2 + 2.2 &&
          prevY + BLUE_MARGIN <= pl.y + 2.5 &&
          soul.y + BLUE_MARGIN >= pl.y
        ) {
          soul.y = pl.y - BLUE_MARGIN;
          soul.vy = 0;
          soul.grounded = true;
          soul.x += pl.vx * dt;
          soul.y += pl.vy * dt;
          break;
        }
      }
    }

    if (soul.y >= fl) {
      soul.y = fl;
      soul.vy = 0;
      soul.grounded = true;
    }
    if (soul.y <= box.y + BLUE_MARGIN && soul.vy < 0) {
      soul.vy = 0;
    }
    soul.moving = Math.abs(input.moveX) > 0.01 || !soul.grounded;
  } else {
    soul.prevJumpHeld = input.jumpHeld;
    soul.coyoteTimer = 0;
    soul.jumpBufferTimer = 0;
    soul.x += input.moveX * spd * dt;
    soul.y += input.moveY * spd * dt;
    soul.moving = Math.hypot(input.moveX, input.moveY) > 0.01;
  }

  soul.x = Math.max(box.x + BLUE_MARGIN, Math.min(box.x + box.w - BLUE_MARGIN, soul.x));
  soul.y = Math.max(box.y + BLUE_MARGIN, Math.min(box.y + box.h - BLUE_MARGIN, soul.y));
}

/**
 * Helper determinístico para todos os 26 rounds + Round 0 de BLB Fase 1
 * com toda geometria e velocidade escalada por BLUE_SCALE (0.52).
 */
export function createBlueRoundPattern(roundNumber: number): BlueRoundPattern {
  const S = BLUE_SCALE;
  const EPS = 1e-9;
  const every = (timer: number, dt: number, interval: number) =>
    Math.floor((timer + EPS) / interval) > Math.floor((timer - dt + EPS) / interval);
  const idxOf = (timer: number, interval: number) => Math.floor((timer + EPS) / interval);
  const at = (timer: number, dt: number, target: number) =>
    timer + EPS >= target && timer - dt + EPS < target;

  const spawnVerticalGapBones = (
    box: BlueBox,
    pm: BlueProjectileManager,
    x: number,
    vx: number,
    gapY: number,
    gapH: number,
    kind: BlueAttackKind = 'white',
    w = 10 * S,
    dmg = 5
  ) => {
    const safeGap = Math.max(48 * S, gapH);
    const topH = Math.max(3, gapY - safeGap / 2 - box.y);
    const botY = gapY + safeGap / 2;
    const botH = Math.max(3, box.y + box.h - botY);
    if (topH > 3) pm.spawnBone(x, box.y + topH / 2, w, topH, vx, 0, dmg, kind);
    if (botH > 3) pm.spawnBone(x, botY + botH / 2, w, botH, vx, 0, dmg, kind);
  };

  const spawnHorizontalGapBones = (
    box: BlueBox,
    pm: BlueProjectileManager,
    y: number,
    vy: number,
    gapX: number,
    gapW: number,
    kind: BlueAttackKind = 'white',
    h = 10 * S,
    dmg = 5
  ) => {
    const safeGap = Math.max(50 * S, gapW);
    const leftW = Math.max(3, gapX - safeGap / 2 - box.x);
    const rightX = gapX + safeGap / 2;
    const rightW = Math.max(3, box.x + box.w - rightX);
    if (leftW > 3) pm.spawnBone(box.x + leftW / 2, y, leftW, h, 0, vy, dmg, kind);
    if (rightW > 3) pm.spawnBone(rightX + rightW / 2, y, rightW, h, 0, vy, dmg, kind);
  };

  if (roundNumber === 0) {
    return {
      duration: 9.2,
      boxSize: { w: 230, h: 165 },
      soulMode: 'red',
      init(box, pm) {
        for (let x = box.x + 12 * S; x <= box.x + box.w - 12 * S; x += 18 * S) {
          if (Math.abs(x - (box.x + box.w / 2)) > 30 * S) {
            pm.spawnBone(x, box.y + box.h + 38 * S, 9 * S, 70 * S, 0, -210 * S, 5, 'white');
          }
        }
      },
      update(dt, t, box, pm, soul, cb) {
        if (t < 3.0 && every(t, dt, 0.6)) {
          const idx = idxOf(t, 0.6);
          const fromLeft = idx % 2 === 0;
          const gapY = box.y + 40 * S + ((idx * 41 * S) % Math.max(10, box.h - 80 * S));
          spawnVerticalGapBones(
            box,
            pm,
            fromLeft ? box.x - 16 * S : box.x + box.w + 16 * S,
            (fromLeft ? 190 : -190) * S,
            gapY,
            58 * S,
            'white',
            9 * S,
            5
          );
        }
        if (t >= 3.1 && t < 6.1 && every(t, dt, 0.66)) {
          cb.onAttackAnim?.(0.25);
          const idx = idxOf(t - 3.1, 0.66);
          const angle = idx * 1.15;
          const sx = box.x + box.w / 2 + Math.cos(angle) * 145 * S;
          const sy = box.y + box.h / 2 + Math.sin(angle) * 145 * S;
          const aim = Math.atan2(soul.y - sy, soul.x - sx);
          pm.spawnTelegraphedBlade(sx, sy, 38 * S, 225 * S, aim, 0.46, 0, 6);
        }
        if (t >= 6.2 && t < 8.4 && every(t, dt, 0.9)) {
          const idx = idxOf(t - 6.2, 0.9);
          if (idx === 0) {
            pm.spawnBeam(box.x - 18 * S, box.y + 34 * S, box.x + box.w + 18 * S, box.y + 34 * S, 26 * S, 0.66, 0.28, 6);
            pm.spawnBeam(box.x - 18 * S, box.y + box.h - 34 * S, box.x + box.w + 18 * S, box.y + box.h - 34 * S, 26 * S, 0.66, 0.28, 6);
          } else {
            pm.spawnBeam(box.x + box.w / 2, box.y - 18 * S, box.x + box.w / 2, box.y + box.h + 18 * S, 32 * S, 0.64, 0.28, 6);
          }
        }
      },
    };
  }

  switch (roundNumber) {
    case 1: {
      const times: number[] = [];
      let acc = 0.55;
      for (let i = 0; i < 14; i++) {
        times.push(acc);
        acc += Math.max(0.58, 0.72 - i * 0.011);
      }
      const gapPattern = [44, 30, 48, 28, 46, 32, 42, 26, 48, 30, 44, 26, 46, 30];
      return {
        duration: acc + 0.8,
        boxSize: { w: 280, h: 150 },
        soulMode: 'blue',
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          for (let i = 0; i < times.length; i++) {
            if (at(t, dt, times[i])) {
              const fromLeft = i % 2 === 0;
              const spd = (fromLeft ? 1 : -1) * (195 + i * 4.5) * S;
              const x = fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S;
              const lowH = gapPattern[i] * S;
              pm.spawnBone(x, fl - lowH / 2, 10 * S, lowH, spd, 0, 5, 'white');
              pm.spawnBone(x, box.y + 21 * S, 10 * S, 42 * S, spd, 0, 5, 'white');
            }
          }
        },
      };
    }

    case 2: {
      const seq: Array<{ dir: 1 | -1; kind: BlueAttackKind; spd: number; dt: number }> = [
        { dir: 1, kind: 'blue', spd: 205, dt: 0.68 },
        { dir: -1, kind: 'orange', spd: 210, dt: 0.66 },
        { dir: 1, kind: 'white', spd: 215, dt: 0.64 },
        { dir: -1, kind: 'blue', spd: 220, dt: 0.62 },
        { dir: 1, kind: 'orange', spd: 225, dt: 0.6 },
        { dir: -1, kind: 'orange', spd: 230, dt: 0.58 },
        { dir: 1, kind: 'blue', spd: 235, dt: 0.58 },
        { dir: -1, kind: 'white', spd: 235, dt: 0.56 },
        { dir: 1, kind: 'blue', spd: 240, dt: 0.54 },
        { dir: -1, kind: 'orange', spd: 245, dt: 0.54 },
        { dir: 1, kind: 'orange', spd: 250, dt: 0.52 },
        { dir: -1, kind: 'blue', spd: 255, dt: 0.52 },
      ];
      let acc = 0.5;
      const times = seq.map((s) => {
        const cur = acc;
        acc += s.dt;
        return cur;
      });
      return {
        duration: acc + 0.85,
        boxSize: { w: 235, h: 155 },
        soulMode: 'red',
        update(dt, t, box, pm) {
          for (let i = 0; i < seq.length; i++) {
            if (at(t, dt, times[i])) {
              const s = seq[i];
              const x = s.dir === 1 ? box.x - 14 * S : box.x + box.w + 14 * S;
              if (s.kind === 'white') {
                const gapY = i % 2 === 0 ? box.y + 44 * S : box.y + box.h - 44 * S;
                spawnVerticalGapBones(box, pm, x, s.dir * s.spd * S, gapY, 58 * S, 'white', 11 * S, 5);
              } else {
                pm.spawnBone(x, box.y + box.h / 2, 11 * S, box.h - 6 * S, s.dir * s.spd * S, 0, 5, s.kind);
              }
            }
          }
        },
      };
    }

    case 3: {
      const gaps = [0.25, 0.72, 0.45, 0.22, 0.75, 0.5, 0.28, 0.68, 0.35, 0.74, 0.24, 0.5, 0.72, 0.3];
      return {
        duration: 8.6,
        boxSize: { w: 230, h: 165 },
        soulMode: 'red',
        update(dt, t, box, pm) {
          if (t >= 0.45 && t < 7.8 && every(t - 0.45, dt, 0.56)) {
            const idx = idxOf(t - 0.45, 0.56);
            const ratio = gaps[idx % gaps.length];
            const gapY = box.y + 28 * S + ratio * (box.h - 56 * S);
            const fromRight = idx % 3 === 1;
            const x = fromRight ? box.x + box.w + 14 * S : box.x - 14 * S;
            const vx = (fromRight ? -215 : 215) * S;
            spawnVerticalGapBones(box, pm, x, vx, gapY, 56 * S, 'white', 10 * S, 5);
          }
        },
      };
    }

    case 4: {
      return {
        duration: 9.0,
        boxSize: { w: 290, h: 160 },
        soulMode: 'blue',
        init(box, pm, soul) {
          pm.spawnPlatform(box.x + 55 * S, box.y + 108 * S, 72 * S, 0, 0, 9.2, '#22c55e');
          pm.spawnPlatform(box.x + 145 * S, box.y + 76 * S, 72 * S, 0, 0, 9.2, '#22c55e');
          pm.spawnPlatform(box.x + 235 * S, box.y + 108 * S, 72 * S, 0, 0, 9.2, '#22c55e');
          soul.y = box.y + 98 * S;
        },
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          if (every(t, dt, 0.58)) {
            pm.spawnBone(box.x - 14 * S, fl - 15 * S, 12 * S, 30 * S, 205 * S, 0, 5, 'white');
          }
          if (t >= 0.8 && every(t - 0.8, dt, 0.78)) {
            const idx = idxOf(t - 0.8, 0.78);
            const tier = idx % 3;
            if (tier === 0) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 98 * S, 10 * S, 20 * S, -195 * S, 0, 5, 'white');
            } else if (tier === 1) {
              pm.spawnBone(box.x - 14 * S, box.y + 66 * S, 10 * S, 20 * S, 195 * S, 0, 5, 'white');
            } else {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 85 * S, 10 * S, 70 * S, -215 * S, 0, 5, 'orange');
            }
          }
        },
      };
    }

    case 5: {
      const steps = [
        { x: 0.2, y: 112, dt: 0.88, spd: -175 },
        { x: 0.52, y: 82, dt: 0.82, spd: -182 },
        { x: 0.8, y: 110, dt: 0.78, spd: -190 },
        { x: 0.48, y: 76, dt: 0.74, spd: -196 },
        { x: 0.22, y: 105, dt: 0.72, spd: -202 },
        { x: 0.55, y: 80, dt: 0.7, spd: -208 },
        { x: 0.82, y: 108, dt: 0.68, spd: -215 },
      ];
      let acc = 0.25;
      const times = steps.map((s) => {
        const cur = acc;
        acc += s.dt;
        return cur;
      });
      return {
        duration: acc + 1.35,
        boxSize: { w: 295, h: 165 },
        soulMode: 'blue',
        init(box, pm, soul) {
          pm.spawnPlatform(box.x + 58 * S, box.y + 112 * S, 74 * S, 0, 0, 1.55, '#22c55e');
          soul.x = box.x + 58 * S;
          soul.y = box.y + 102 * S;
        },
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          if (every(t, dt, 0.58)) {
            pm.spawnBone(box.x + box.w + 14 * S, fl - 16 * S, 12 * S, 32 * S, -205 * S, 0, 5, 'white');
          }
          for (let i = 0; i < steps.length; i++) {
            if (at(t, dt, times[i])) {
              const s = steps[i];
              pm.spawnPlatform(box.x + box.w * s.x, box.y + s.y * S, 70 * S, 0, 0, 1.55, '#22c55e');
              if (i > 0) {
                pm.spawnBone(box.x + box.w + 14 * S, box.y + 38 * S, 10 * S, 58 * S, s.spd * S, 0, 5, 'white');
              }
            }
          }
        },
      };
    }

    case 6: {
      return {
        duration: 9.2,
        boxSize: { w: 300, h: 165 },
        soulMode: 'blue',
        init(box, pm, soul) {
          pm.spawnPlatform(box.x + 70 * S, box.y + 112 * S, 76 * S, 62 * S, 0, 4.4, '#22c55e');
          pm.spawnPlatform(box.x + 230 * S, box.y + 72 * S, 76 * S, -62 * S, 0, 4.4, '#38bdf8');
          soul.x = box.x + 70 * S;
          soul.y = box.y + 102 * S;
        },
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          if (every(t, dt, 2.0)) {
            pm.spawnPlatform(box.x - 28 * S, box.y + 112 * S, 76 * S, 64 * S, 0, 4.9, '#22c55e');
            pm.spawnPlatform(box.x + box.w + 28 * S, box.y + 72 * S, 76 * S, -64 * S, 0, 4.9, '#38bdf8');
          }
          if (every(t, dt, 0.58)) {
            pm.spawnBone(box.x - 14 * S, fl - 15 * S, 12 * S, 30 * S, 200 * S, 0, 5, 'white');
          }
          if (t >= 0.95 && every(t - 0.95, dt, 0.96)) {
            const idx = idxOf(t - 0.95, 0.96);
            if (idx % 2 === 0) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 28 * S, 10 * S, 44 * S, -185 * S, 0, 5, 'white');
            } else {
              pm.spawnBone(box.x - 14 * S, box.y + 96 * S, 10 * S, 26 * S, 185 * S, 0, 5, 'white');
            }
          }
        },
      };
    }

    case 7: {
      return {
        duration: 9.4,
        boxSize: { w: 295, h: 165 },
        soulMode: 'blue',
        init(box, pm) {
          pm.spawnPlatform(box.x + 65 * S, box.y + 118 * S, 76 * S, 58 * S, 0, 4.8, '#22c55e');
          pm.spawnPlatform(box.x + 230 * S, box.y + 80 * S, 76 * S, -58 * S, 0, 4.8, '#38bdf8');
        },
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          if (every(t, dt, 2.3)) {
            pm.spawnPlatform(box.x - 25 * S, box.y + 118 * S, 76 * S, 60 * S, 0, 5.2, '#22c55e');
            pm.spawnPlatform(box.x + box.w + 25 * S, box.y + 80 * S, 76 * S, -60 * S, 0, 5.2, '#38bdf8');
          }
          if (t >= 0.6 && every(t - 0.6, dt, 0.8)) {
            const idx = idxOf(t - 0.6, 0.8);
            const fromLeft = idx % 2 === 0;
            const x = fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S;
            const vx = (fromLeft ? 200 : -200) * S;
            if (idx % 3 === 1) {
              pm.spawnBone(x, box.y + 26 * S, 11 * S, 52 * S, vx, 0, 5, 'white');
            } else {
              pm.spawnBone(x, fl - 21 * S, 11 * S, 42 * S, vx, 0, 5, 'white');
            }
          }
        },
      };
    }

    case 8: {
      return {
        duration: 9.2,
        boxSize: { w: 245, h: 160 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          if (every(t, dt, 0.52)) {
            const idx = idxOf(t, 0.52);
            const yTop = box.y + (26 + (idx % 2) * 28) * S;
            const yBot = box.y + box.h - (26 + (idx % 2) * 28) * S;
            pm.spawnBone(box.x - 16 * S, yTop, 34 * S, 10 * S, 220 * S, 0, 5, 'white');
            pm.spawnBone(box.x + box.w + 16 * S, yBot, 34 * S, 10 * S, -220 * S, 0, 5, 'white');
          }
          if (t >= 1.0 && every(t - 1.0, dt, 1.05)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t - 1.0, 1.05);
            const fromLeft = idx % 2 === 0;
            const sx = fromLeft ? box.x - 26 * S : box.x + box.w + 26 * S;
            const sy = Math.max(box.y + 20 * S, Math.min(box.y + box.h - 20 * S, soul.y));
            pm.spawnTelegraphedBlade(sx, sy, 44 * S, 275 * S, fromLeft ? 0 : Math.PI, 0.44, 0, 6);
          }
        },
      };
    }

    case 9: {
      return {
        duration: 9.8,
        boxSize: { w: 295, h: 165 },
        soulMode: 'blue',
        init(box, pm, soul) {
          pm.spawnPlatform(box.x + 65 * S, box.y + 108 * S, 72 * S, 0, 0, 10.0, '#22c55e');
          pm.spawnPlatform(box.x + 148 * S, box.y + 68 * S, 72 * S, 0, 0, 10.0, '#22c55e');
          pm.spawnPlatform(box.x + 230 * S, box.y + 108 * S, 72 * S, 0, 0, 10.0, '#22c55e');
          soul.x = box.x + 148 * S;
          soul.y = box.y + 58 * S;
        },
        update(dt, t, box, pm, _soul, cb) {
          const fl = box.y + box.h;
          if (every(t, dt, 0.6)) {
            pm.spawnBone(box.x - 14 * S, fl - 14 * S, 10 * S, 28 * S, 195 * S, 0, 5, 'white');
          }
          if (t >= 0.7 && every(t - 0.7, dt, 0.94)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t - 0.7, 0.94);
            const mod = idx % 4;
            if (mod === 0) {
              pm.spawnBeam(box.x - 15 * S, box.y + 102 * S, box.x + box.w + 15 * S, box.y + 102 * S, 26 * S, 0.6, 0.26, 6);
            } else if (mod === 1) {
              pm.spawnBeam(box.x + 148 * S, box.y - 15 * S, box.x + 148 * S, box.y + box.h + 15 * S, 34 * S, 0.6, 0.26, 6);
            } else if (mod === 2) {
              pm.spawnBeam(box.x - 15 * S, box.y + 58 * S, box.x + box.w + 15 * S, box.y + 58 * S, 28 * S, 0.6, 0.26, 6);
            } else {
              pm.spawnBeam(box.x + 65 * S, box.y - 15 * S, box.x + 65 * S, box.y + box.h + 15 * S, 28 * S, 0.62, 0.26, 6);
              pm.spawnBeam(box.x + 230 * S, box.y - 15 * S, box.x + 230 * S, box.y + box.h + 15 * S, 28 * S, 0.62, 0.26, 6);
            }
          }
        },
      };
    }

    case 10: {
      const slotProfiles = [
        [0.24, 0.68, 0.26],
        [0.72, 0.26, 0.72],
        [0.52, 0.22, 0.7],
        [0.22, 0.66, 0.24],
        [0.76, 0.4, 0.22],
        [0.26, 0.74, 0.42],
        [0.72, 0.24, 0.7],
        [0.24, 0.66, 0.24],
      ];
      let acc = 0.5;
      const times = slotProfiles.map((_, i) => {
        const cur = acc;
        acc += Math.max(1.24, 1.5 - i * 0.035);
        return cur;
      });
      return {
        duration: acc + 1.0,
        boxSize: { w: 260, h: 165 },
        soulMode: 'red',
        update(dt, t, box, pm) {
          for (let i = 0; i < times.length; i++) {
            if (at(t, dt, times[i])) {
              const prof = slotProfiles[i];
              const fromRight = i % 2 === 1;
              const spd = (fromRight ? -1 : 1) * (195 + i * 6) * S;
              const baseX = fromRight ? box.x + box.w + 16 * S : box.x - 16 * S;
              for (let p = 0; p < 3; p++) {
                const offsetX = (fromRight ? 1 : -1) * p * 95 * S;
                const gapY = box.y + 26 * S + prof[p] * (box.h - 52 * S);
                spawnVerticalGapBones(box, pm, baseX + offsetX, spd, gapY, 50 * S, 'white', 11 * S, 5);
              }
            }
          }
        },
      };
    }

    case 11: {
      const heights = [26, 36, 22, 38, 26, 40, 24, 34, 22, 38, 28, 36, 24, 36, 26, 38, 22];
      return {
        duration: 9.2,
        boxSize: { w: 285, h: 150 },
        soulMode: 'blue',
        update(dt, t, box, pm) {
          const fl = box.y + box.h;
          if (t >= 0.45 && t < 8.4 && every(t - 0.45, dt, 0.62)) {
            const idx = idxOf(t - 0.45, 0.62);
            const fromLeft = idx % 2 === 0;
            const vx = (fromLeft ? 1 : -1) * 195 * S;
            const x = fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S;
            const lowH = heights[idx % heights.length] * S;
            pm.spawnBone(x, fl - lowH / 2, 10 * S, lowH, vx, 0, 5, 'white');
            pm.spawnBone(x, box.y + 29 * S, 10 * S, 58 * S, vx, 0, 5, 'white');
          }
        },
      };
    }

    case 12: {
      const waypoints = [
        { gx: 0.25, gy: 0.28 },
        { gx: 0.72, gy: 0.3 },
        { gx: 0.72, gy: 0.72 },
        { gx: 0.28, gy: 0.72 },
        { gx: 0.5, gy: 0.5 },
        { gx: 0.28, gy: 0.32 },
        { gx: 0.62, gy: 0.64 },
        { gx: 0.28, gy: 0.68 },
        { gx: 0.68, gy: 0.32 },
      ];
      const interval = 1.08;
      const travelTime = 0.84;
      return {
        duration: 10.6,
        boxSize: { w: 245, h: 175 },
        soulMode: 'red',
        update(dt, t, box, pm) {
          if (t >= 0.5 && t < 9.4 && every(t - 0.5, dt, interval)) {
            const idx = idxOf(t - 0.5, interval);
            const wp = waypoints[idx % waypoints.length];
            const safeX = box.x + wp.gx * box.w;
            const safeY = box.y + wp.gy * box.h;
            const spawnX = box.x - 14 * S;
            const spawnY = box.y - 14 * S;
            const vx = (safeX - spawnX) / travelTime;
            const vy = (safeY - spawnY) / travelTime;
            spawnVerticalGapBones(box, pm, spawnX, vx, safeY, 60 * S, 'white', 10 * S, 5);
            spawnHorizontalGapBones(box, pm, spawnY, vy, safeX, 62 * S, 'white', 10 * S, 5);
          }
        },
      };
    }

    case 13: {
      return {
        duration: 11.2,
        boxSize: { w: 295, h: 165 },
        soulMode: 'blue',
        init(box, pm, soul) {
          pm.spawnPlatform(box.x + 75 * S, box.y + 104 * S, 76 * S, 0, 0, 11.4, '#22c55e');
          pm.spawnPlatform(box.x + 220 * S, box.y + 104 * S, 76 * S, 0, 0, 11.4, '#22c55e');
          soul.x = box.x + 75 * S;
          soul.y = box.y + 94 * S;
        },
        update(dt, t, box, pm, soul, cb) {
          const fl = box.y + box.h;
          if (every(t, dt, 0.72)) {
            pm.spawnBone(box.x - 14 * S, fl - 14 * S, 11 * S, 28 * S, 190 * S, 0, 5, 'white');
          }
          if (t >= 0.85 && every(t - 0.85, dt, 1.35)) {
            const idx = idxOf(t - 0.85, 1.35);
            const step = idx % 4;
            if (step === 0) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 75 * S, 11 * S, 105 * S, -195 * S, 0, 5, 'blue');
            } else if (step === 1) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 75 * S, 11 * S, 105 * S, -200 * S, 0, 5, 'orange');
            } else if (step === 2) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 92 * S, 10 * S, 24 * S, -185 * S, 0, 5, 'white');
            } else {
              cb.onAttackAnim?.(0.25);
              const aim = Math.atan2(soul.y - (box.y - 24 * S), soul.x - (box.x + box.w / 2));
              pm.spawnTelegraphedBlade(box.x + box.w / 2, box.y - 24 * S, 38 * S, 230 * S, aim, 0.5, 0, 6);
            }
          }
        },
      };
    }

    case 14: {
      return {
        duration: 10.5,
        boxSize: { w: 235, h: 165 },
        soulMode: 'red',
        update(dt, t, box, pm, _soul, cb) {
          const seg = Math.min(4, Math.floor(t / 2.1));
          const localT = t - seg * 2.1;
          if (at(t, dt, seg * 2.1) && seg > 0) {
            cb.onFlash?.(0.55);
            if (cb.playAudio) audio.playMagicSpawn();
          }
          if (seg === 0) {
            if (every(localT, dt, 0.56)) {
              const idx = idxOf(localT, 0.56);
              const fromLeft = idx % 2 === 0;
              spawnVerticalGapBones(
                box,
                pm,
                fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S,
                (fromLeft ? 200 : -200) * S,
                box.y + 46 * S,
                56 * S,
                'white',
                10 * S,
                5
              );
            }
          } else if (seg === 1) {
            if (every(localT, dt, 0.58)) {
              const idx = idxOf(localT, 0.58);
              const gapXs = [box.x + box.w - 46 * S, box.x + box.w / 2, box.x + 46 * S, box.x + box.w / 2];
              const gx = gapXs[idx % gapXs.length];
              spawnHorizontalGapBones(box, pm, box.y - 14 * S, 185 * S, gx, 60 * S, 'white', 10 * S, 5);
            }
          } else if (seg === 2) {
            if (every(localT, dt, 0.58)) {
              const idx = idxOf(localT, 0.58);
              const kind: BlueAttackKind = idx % 2 === 0 ? 'blue' : 'orange';
              pm.spawnBone(box.x + box.w + 14 * S, box.y + box.h / 2, 11 * S, box.h - 6 * S, -215 * S, 0, 5, kind);
            }
          } else if (seg === 3) {
            if (every(localT, dt, 0.48)) {
              const idx = idxOf(localT, 0.48);
              const gapY = box.y + box.h - 34 * S - idx * 14 * S;
              spawnVerticalGapBones(box, pm, box.x - 14 * S, 205 * S, gapY, 56 * S, 'white', 10 * S, 5);
            }
          } else {
            if (every(localT, dt, 0.56)) {
              const idx = idxOf(localT, 0.56);
              const gy = idx % 2 === 0 ? box.y + 38 * S : box.y + box.h - 38 * S;
              spawnVerticalGapBones(box, pm, box.x + box.w + 14 * S, -215 * S, gy, 56 * S, 'white', 10 * S, 5);
            }
          }
        },
      };
    }

    case 15: {
      return {
        duration: 10.8,
        boxSize: { w: 225, h: 175 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const cx = box.x + box.w / 2;
          const cy = box.y + box.h / 2;
          if (t < 3.4 && every(t, dt, 0.78)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t, 0.78);
            if (idx % 2 === 0) {
              pm.spawnBeam(box.x, box.y, box.x + box.w, box.y + box.h, 28 * S, 0.62, 0.26, 6);
              pm.spawnBeam(box.x + box.w, box.y, box.x, box.y + box.h, 28 * S, 0.62, 0.26, 6);
            } else {
              pm.spawnBeam(cx, box.y - 12 * S, cx, box.y + box.h + 12 * S, 30 * S, 0.62, 0.26, 6);
              pm.spawnBeam(box.x - 12 * S, cy, box.x + box.w + 12 * S, cy, 30 * S, 0.62, 0.26, 6);
            }
          }
          if (t >= 3.6 && t < 5.8 && every(t - 3.6, dt, 0.56)) {
            cb.onAttackAnim?.(0.2);
            const idx = idxOf(t - 3.6, 0.56);
            const side = idx % 2 === 0 ? -1 : 1;
            const sx = cx + side * 140 * S;
            const sy = box.y + 24 * S + ((idx * 37 * S) % Math.max(10, box.h - 48 * S));
            const aim = Math.atan2(soul.y - sy, soul.x - sx);
            pm.spawnTelegraphedBlade(sx, sy, 40 * S, 240 * S, aim, 0.46, 0, 6);
          }
          if (t >= 6.0 && every(t - 6.0, dt, 0.74)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t - 6.0, 0.74);
            if (idx % 3 === 0) {
              pm.spawnBeam(box.x + 24 * S, box.y - 12 * S, box.x + 24 * S, box.y + box.h + 12 * S, 26 * S, 0.6, 0.25, 6);
              pm.spawnBeam(box.x + box.w - 24 * S, box.y - 12 * S, box.x + box.w - 24 * S, box.y + box.h + 12 * S, 26 * S, 0.6, 0.25, 6);
            } else if (idx % 3 === 1) {
              pm.spawnBeam(box.x - 12 * S, box.y + 24 * S, box.x + box.w + 12 * S, box.y + 24 * S, 26 * S, 0.6, 0.25, 6);
              pm.spawnBeam(box.x - 12 * S, box.y + box.h - 24 * S, box.x + box.w + 12 * S, box.y + box.h - 24 * S, 26 * S, 0.6, 0.25, 6);
            } else {
              pm.spawnBeam(box.x - 12 * S, soul.y, box.x + box.w + 12 * S, soul.y, 26 * S, 0.6, 0.24, 6);
            }
          }
        },
      };
    }

    case 16: {
      return {
        duration: 10.5,
        boxSize: { w: 255, h: 165 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const seg = Math.min(4, Math.floor(t / 2.1));
          const localT = t - seg * 2.1;
          if (at(t, dt, seg * 2.1)) {
            cb.onFlash?.(0.6);
            if (cb.playAudio) audio.playMagicSpawn();
            if (seg === 1 || seg === 3) {
              cb.setSoulMode?.('blue');
              soul.vy = 0;
              pm.spawnPlatform(box.x + box.w / 2, box.y + 102 * S, 82 * S, 0, 0, 2.05, '#22c55e');
            } else {
              cb.setSoulMode?.('red');
            }
          }
          if (seg === 0) {
            if (localT < 1.5 && every(localT, dt, 0.5)) {
              const idx = idxOf(localT, 0.5);
              const gy = box.y + (42 + (idx % 2) * 52) * S;
              spawnVerticalGapBones(box, pm, box.x - 14 * S, 210 * S, gy, 58 * S, 'white', 10 * S, 5);
            }
          } else if (seg === 1) {
            if (localT >= 0.3 && every(localT - 0.3, dt, 0.6)) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + box.h - 17 * S, 12 * S, 34 * S, -190 * S, 0, 5, 'white');
            }
            if (at(localT, dt, 0.85)) {
              pm.spawnBeam(box.x - 12 * S, box.y + 52 * S, box.x + box.w + 12 * S, box.y + 52 * S, 26 * S, 0.6, 0.25, 6);
            }
          } else if (seg === 2) {
            if (every(localT, dt, 0.68)) {
              const idx = idxOf(localT, 0.68);
              if (idx % 2 === 0) {
                pm.spawnBeam(box.x, box.y, box.x + box.w, box.y + box.h, 26 * S, 0.6, 0.24, 6);
              } else {
                pm.spawnBeam(box.x + box.w, box.y, box.x, box.y + box.h, 26 * S, 0.6, 0.24, 6);
              }
            }
          } else if (seg === 3) {
            if (localT >= 0.3 && every(localT - 0.3, dt, 0.6)) {
              pm.spawnBone(box.x - 14 * S, box.y + box.h - 17 * S, 12 * S, 34 * S, 190 * S, 0, 5, 'white');
            }
            if (localT >= 0.4 && every(localT - 0.4, dt, 0.78)) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + 72 * S, 10 * S, 86 * S, -200 * S, 0, 5, 'orange');
            }
          } else {
            if (every(localT, dt, 0.52)) {
              const idx = idxOf(localT, 0.52);
              const gapXs = [box.x + 48 * S, box.x + box.w / 2, box.x + box.w - 48 * S, box.x + box.w / 2];
              const gx = gapXs[idx % gapXs.length];
              spawnHorizontalGapBones(box, pm, box.y - 14 * S, 195 * S, gx, 60 * S, 'white', 10 * S, 5);
            }
          }
        },
      };
    }

    case 17: {
      const seq: Array<{ dir: BlueWallDir; dt: number }> = [
        { dir: 'left', dt: 0.9 },
        { dir: 'right', dt: 0.88 },
        { dir: 'up', dt: 0.88 },
        { dir: 'down', dt: 0.86 },
        { dir: 'right', dt: 0.86 },
        { dir: 'up', dt: 0.86 },
        { dir: 'right', dt: 0.86 },
        { dir: 'down', dt: 0.86 },
      ];
      let acc = 0.5;
      const times = seq.map((s) => {
        const cur = acc;
        acc += s.dt;
        return cur;
      });
      return {
        duration: acc + 0.95,
        boxSize: { w: 230, h: 175 },
        soulMode: 'blue',
        update(dt, t, _box, pm) {
          for (let i = 0; i < seq.length; i++) {
            if (at(t, dt, times[i])) {
              pm.spawnWallSlam(seq[i].dir, 0.44, 0.25, 35 * S, 6);
            }
          }
        },
      };
    }

    case 18: {
      const seq: Array<{ dir: BlueWallDir; dt: number; blade: boolean }> = [
        { dir: 'right', dt: 0.88, blade: false },
        { dir: 'left', dt: 0.88, blade: true },
        { dir: 'right', dt: 0.86, blade: false },
        { dir: 'right', dt: 0.86, blade: true },
        { dir: 'up', dt: 0.88, blade: false },
        { dir: 'up', dt: 0.88, blade: true },
        { dir: 'down', dt: 0.86, blade: false },
        { dir: 'right', dt: 0.86, blade: true },
        { dir: 'left', dt: 0.86, blade: false },
      ];
      let acc = 0.5;
      const times = seq.map((s) => {
        const cur = acc;
        acc += s.dt;
        return cur;
      });
      return {
        duration: acc + 0.95,
        boxSize: { w: 235, h: 175 },
        soulMode: 'blue',
        update(dt, t, box, pm) {
          for (let i = 0; i < seq.length; i++) {
            if (at(t, dt, times[i])) {
              const item = seq[i];
              pm.spawnWallSlam(item.dir, 0.44, 0.24, 34 * S, 6);
              if (item.blade) {
                if (item.dir === 'left' || item.dir === 'right') {
                  const sx = item.dir === 'left' ? box.x + 56 * S : box.x + box.w - 56 * S;
                  pm.spawnTelegraphedBlade(sx, box.y - 24 * S, 38 * S, 230 * S, Math.PI / 2, 0.5, 0, 6);
                } else {
                  const sy = item.dir === 'up' ? box.y + 56 * S : box.y + box.h - 56 * S;
                  pm.spawnTelegraphedBlade(box.x - 24 * S, sy, 38 * S, 230 * S, 0, 0.5, 0, 6);
                }
              }
            }
          }
        },
      };
    }

    case 19: {
      return {
        duration: 11.0,
        boxSize: { w: 245, h: 175 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const cx = box.x + box.w / 2;
          const cy = box.y + box.h / 2;
          if (t >= 0.45 && every(t - 0.45, dt, 0.9)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t - 0.45, 0.9);
            const pat = idx % 5;
            if (pat === 0) {
              pm.spawnBeam(box.x - 14 * S, box.y + 32 * S, box.x + box.w + 14 * S, box.y + 32 * S, 34 * S, 0.62, 0.25, 7);
              pm.spawnBeam(box.x - 14 * S, box.y + box.h - 32 * S, box.x + box.w + 14 * S, box.y + box.h - 32 * S, 34 * S, 0.62, 0.25, 7);
            } else if (pat === 1) {
              pm.spawnBeam(cx, box.y - 14 * S, cx, box.y + box.h + 14 * S, 40 * S, 0.62, 0.25, 7);
            } else if (pat === 2) {
              pm.spawnBeam(box.x - 8 * S, box.y - 8 * S, box.x + box.w + 8 * S, box.y + box.h + 8 * S, 30 * S, 0.64, 0.25, 7);
              pm.spawnBeam(box.x + box.w + 8 * S, box.y - 8 * S, box.x - 8 * S, box.y + box.h + 8 * S, 30 * S, 0.64, 0.25, 7);
            } else if (pat === 3) {
              pm.spawnBeam(box.x - 14 * S, soul.y, box.x + box.w + 14 * S, soul.y, 32 * S, 0.62, 0.24, 7);
            } else {
              pm.spawnBeam(cx, box.y - 14 * S, cx, box.y + box.h + 14 * S, 32 * S, 0.62, 0.25, 7);
              pm.spawnBeam(box.x - 14 * S, cy, box.x + box.w + 14 * S, cy, 32 * S, 0.62, 0.25, 7);
            }
          }
        },
      };
    }

    case 20: {
      const cycleX = [0.25, 0.5, 0.75, 0.5, 0.25, 0.75];
      return {
        duration: 10.8,
        boxSize: { w: 245, h: 170 },
        soulMode: 'red',
        update(dt, t, box, pm, _soul, cb) {
          if (t >= 0.45 && every(t - 0.45, dt, 0.6)) {
            const idx = idxOf(t - 0.45, 0.6);
            const ratio = cycleX[idx % cycleX.length];
            const gapX = box.x + 28 * S + ratio * (box.w - 56 * S);
            spawnHorizontalGapBones(box, pm, box.y - 14 * S, 200 * S, gapX, 58 * S, 'white', 10 * S, 6);
          }
          if (t >= 1.1 && every(t - 1.1, dt, 1.15)) {
            cb.onAttackAnim?.(0.25);
            const idx = idxOf(t - 1.1, 1.15);
            const fromTopLeft = idx % 2 === 0;
            const sx = fromTopLeft ? box.x - 22 * S : box.x + box.w + 22 * S;
            const sy = box.y - 22 * S;
            const tx = fromTopLeft ? box.x + box.w - 30 * S : box.x + 30 * S;
            const ty = box.y + box.h - 24 * S;
            const ang = Math.atan2(ty - sy, tx - sx);
            pm.spawnTelegraphedBlade(sx, sy, 42 * S, 245 * S, ang, 0.48, 0, 6);
          }
        },
      };
    }

    case 21: {
      return {
        duration: 11.4,
        boxSize: { w: 265, h: 170 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const seq = Math.min(2, Math.floor(t / 3.8));
          const localT = t - seq * 3.8;
          if (at(t, dt, seq * 3.8)) {
            cb.onFlash?.(0.65);
            if (cb.playAudio) audio.playMagicSpawn();
            if (seq === 1) {
              cb.setSoulMode?.('blue');
              soul.vy = 0;
              pm.spawnPlatform(box.x + 70 * S, box.y + 104 * S, 74 * S, 38 * S, 0, 3.7, '#22c55e');
              pm.spawnPlatform(box.x + 195 * S, box.y + 72 * S, 74 * S, -38 * S, 0, 3.7, '#38bdf8');
            } else {
              cb.setSoulMode?.('red');
            }
          }
          if (seq === 0) {
            if (localT < 3.05 && every(localT, dt, 0.54)) {
              const idx = idxOf(localT, 0.54);
              const gy = box.y + (42 + (idx % 3) * 40) * S;
              spawnVerticalGapBones(box, pm, box.x - 14 * S, 215 * S, gy, 58 * S, 'white', 10 * S, 6);
            }
            if (localT < 3.05 && every(localT, dt, 1.12)) {
              const aim = Math.atan2(soul.y - (box.y - 22 * S), soul.x - (box.x + box.w + 22 * S));
              pm.spawnTelegraphedBlade(box.x + box.w + 22 * S, box.y - 22 * S, 42 * S, 240 * S, aim, 0.46, 0, 6);
            }
          } else if (seq === 1) {
            if (localT >= 0.4 && every(localT - 0.4, dt, 0.6)) {
              pm.spawnBone(box.x + box.w + 14 * S, box.y + box.h - 17 * S, 12 * S, 34 * S, -195 * S, 0, 6, 'white');
            }
            if (at(localT, dt, 1.15) || at(localT, dt, 2.45)) {
              pm.spawnBeam(box.x - 14 * S, box.y + 98 * S, box.x + box.w + 14 * S, box.y + 98 * S, 26 * S, 0.6, 0.24, 6);
            }
          } else {
            if (every(localT, dt, 0.58)) {
              const idx = idxOf(localT, 0.58);
              pm.spawnBone(box.x - 14 * S, box.y + box.h / 2, 11 * S, box.h - 6 * S, 215 * S, 0, 6, idx % 2 === 0 ? 'blue' : 'orange');
            }
            if (at(localT, dt, 1.2) || at(localT, dt, 2.5)) {
              pm.spawnBeam(box.x, box.y, box.x + box.w, box.y + box.h, 26 * S, 0.6, 0.24, 6);
              pm.spawnBeam(box.x + box.w, box.y, box.x, box.y + box.h, 26 * S, 0.6, 0.24, 6);
            }
          }
        },
      };
    }

    case 22: {
      const slams: Array<{ dir: BlueWallDir; t: number; comp: 'bladeH' | 'bladeV' | 'boneV' | 'boneH' | 'beam' | 'none' }> = [
        { dir: 'up', t: 0.4, comp: 'bladeH' },
        { dir: 'left', t: 1.36, comp: 'boneV' },
        { dir: 'down', t: 2.32, comp: 'bladeV' },
        { dir: 'up', t: 3.28, comp: 'none' },
        { dir: 'right', t: 4.24, comp: 'bladeH' },
        { dir: 'down', t: 5.2, comp: 'boneH' },
        { dir: 'left', t: 6.16, comp: 'bladeV' },
        { dir: 'right', t: 7.12, comp: 'none' },
        { dir: 'up', t: 8.08, comp: 'bladeH' },
        { dir: 'down', t: 9.04, comp: 'beam' },
      ];
      return {
        duration: 10.2,
        boxSize: { w: 235, h: 175 },
        soulMode: 'blue',
        update(dt, t, box, pm) {
          for (let i = 0; i < slams.length; i++) {
            const s = slams[i];
            if (at(t, dt, s.t)) {
              pm.spawnWallSlam(s.dir, 0.38, 0.22, 34 * S, 6);
              if (s.comp === 'bladeH') {
                const sy = s.dir === 'up' ? box.y + 56 * S : box.y + box.h - 56 * S;
                pm.spawnTelegraphedBlade(box.x + box.w + 24 * S, sy, 38 * S, 240 * S, Math.PI, 0.48, 0, 6);
              } else if (s.comp === 'bladeV') {
                const sx = s.dir === 'left' ? box.x + 56 * S : box.x + box.w - 56 * S;
                pm.spawnTelegraphedBlade(sx, box.y - 24 * S, 38 * S, 240 * S, Math.PI / 2, 0.48, 0, 6);
              } else if (s.comp === 'boneV') {
                pm.spawnBone(box.x + 56 * S, box.y - 16 * S, 32 * S, 10 * S, 0, 200 * S, 6, 'white');
              } else if (s.comp === 'boneH') {
                pm.spawnBone(box.x - 16 * S, box.y + box.h - 56 * S, 10 * S, 32 * S, 200 * S, 0, 6, 'white');
              } else if (s.comp === 'beam') {
                pm.spawnBeam(box.x - 12 * S, box.y + 38 * S, box.x + box.w + 12 * S, box.y + 38 * S, 24 * S, 0.6, 0.24, 6);
              }
            }
          }
        },
      };
    }

    case 23: {
      return {
        duration: 17.6,
        boxSize: { w: 250, h: 175 },
        soulMode: 'blue',
        update(dt, t, box, pm, soul, cb) {
          if (t < 4.55) {
            const dirs: BlueWallDir[] = ['down', 'right', 'up', 'left', 'down'];
            for (let i = 0; i < dirs.length; i++) {
              if (at(t, dt, 0.3 + i * 0.86)) {
                pm.spawnWallSlam(dirs[i], 0.44, 0.24, 34 * S, 6);
              }
            }
            return;
          }

          const postT = t - 4.55;
          const phaseIdx = Math.min(4, Math.floor(postT / 2.6));
          const localT = postT - phaseIdx * 2.6;
          if (at(postT, dt, phaseIdx * 2.6)) {
            cb.onFlash?.(0.5);
            cb.setSoulMode?.('red');
          }

          if (phaseIdx === 0) {
            if (every(localT, dt, 0.54)) {
              const idx = idxOf(localT, 0.54);
              const gapXs = [box.x + 48 * S, box.x + box.w / 2, box.x + box.w - 48 * S, box.x + box.w / 2];
              const gx = gapXs[idx % gapXs.length];
              spawnHorizontalGapBones(box, pm, box.y - 14 * S, 200 * S, gx, 58 * S, 'white', 10 * S, 6);
            }
          } else if (phaseIdx === 1) {
            if (every(localT, dt, 0.36)) {
              const gy = box.y + box.h / 2 + Math.sin(localT * 3.8) * 42 * S;
              spawnVerticalGapBones(box, pm, box.x - 14 * S, 210 * S, gy, 56 * S, 'white', 10 * S, 6);
            }
          } else if (phaseIdx === 2) {
            if (every(localT, dt, 0.86)) {
              const idx = idxOf(localT, 0.86);
              const gy = idx % 2 === 0 ? box.y + 44 * S : box.y + box.h - 44 * S;
              spawnVerticalGapBones(box, pm, box.x + box.w + 14 * S, -205 * S, gy, 56 * S, 'white', 14 * S, 6);
            }
          } else if (phaseIdx === 3) {
            if (every(localT, dt, 0.66)) {
              const idx = idxOf(localT, 0.66);
              const kind: BlueAttackKind = idx % 2 === 0 ? 'blue' : 'orange';
              pm.spawnBone(box.x - 14 * S, box.y + box.h / 2, 10 * S, box.h - 6 * S, 210 * S, 0, 6, kind);
            }
            if (every(localT, dt, 1.05)) {
              const aim = Math.atan2(soul.y - (box.y - 24 * S), soul.x - (box.x + box.w / 2));
              pm.spawnTelegraphedBlade(box.x + box.w / 2, box.y - 24 * S, 40 * S, 240 * S, aim, 0.48, 0, 6);
            }
          } else {
            if (every(localT, dt, 0.78)) {
              const idx = idxOf(localT, 0.78);
              if (idx % 2 === 0) {
                pm.spawnBeam(box.x, box.y, box.x + box.w, box.y + box.h, 28 * S, 0.6, 0.24, 7);
                pm.spawnBeam(box.x + box.w, box.y, box.x, box.y + box.h, 28 * S, 0.6, 0.24, 7);
              } else {
                pm.spawnBeam(box.x + box.w / 2, box.y - 12 * S, box.x + box.w / 2, box.y + box.h + 12 * S, 30 * S, 0.6, 0.24, 7);
                pm.spawnBeam(box.x - 12 * S, box.y + box.h / 2, box.x + box.w + 12 * S, box.y + box.h / 2, 30 * S, 0.6, 0.24, 7);
              }
            }
          }
        },
      };
    }

    case 24: {
      return {
        duration: 11.2,
        boxSize: { w: 245, h: 175 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const seq = Math.min(3, Math.floor(t / 2.8));
          const localT = t - seq * 2.8;
          if (at(t, dt, seq * 2.8)) {
            cb.onFlash?.(0.65);
            if (cb.playAudio) audio.playMagicSpawn();
          }
          if (seq === 0) {
            if (every(localT, dt, 0.52)) {
              const idx = idxOf(localT, 0.52);
              const fromLeft = idx % 2 === 0;
              const gapYs = [box.y + 42 * S, box.y + box.h / 2, box.y + box.h - 42 * S, box.y + box.h / 2];
              const gy = gapYs[idx % gapYs.length];
              spawnVerticalGapBones(
                box,
                pm,
                fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S,
                (fromLeft ? 215 : -215) * S,
                gy,
                58 * S,
                'white',
                10 * S,
                6
              );
            }
            if (at(localT, dt, 1.25)) {
              pm.spawnTelegraphedBlade(box.x + box.w / 2, box.y - 24 * S, 42 * S, 245 * S, Math.PI / 2, 0.46, 0, 6);
            }
          } else if (seq === 1) {
            if (every(localT, dt, 0.56)) {
              const idx = idxOf(localT, 0.56);
              const left = idx % 2 === 0;
              const sx = left ? box.x - 24 * S : box.x + box.w + 24 * S;
              const sy = box.y + 24 * S + ((idx * 41 * S) % Math.max(10, box.h - 48 * S));
              const aim = Math.atan2(soul.y - sy, soul.x - sx);
              pm.spawnTelegraphedBlade(sx, sy, 40 * S, 245 * S, aim, 0.46, 0, 6);
            }
            if (at(localT, dt, 1.3)) {
              pm.spawnBeam(box.x - 14 * S, soul.y, box.x + box.w + 14 * S, soul.y, 28 * S, 0.6, 0.24, 7);
            }
          } else if (seq === 2) {
            if (every(localT, dt, 0.6)) {
              const idx = idxOf(localT, 0.6);
              pm.spawnBone(box.x + box.w + 14 * S, box.y + box.h / 2, 11 * S, box.h - 6 * S, -215 * S, 0, 6, idx % 2 === 0 ? 'orange' : 'blue');
            }
            if (at(localT, dt, 1.1) || at(localT, dt, 2.0)) {
              pm.spawnBeam(soul.x, box.y - 14 * S, soul.x, box.y + box.h + 14 * S, 26 * S, 0.6, 0.24, 7);
            }
          } else {
            if (every(localT, dt, 0.54)) {
              const idx = idxOf(localT, 0.54);
              const gapOffsets = [box.x + 48 * S, box.x + box.w / 2, box.x + box.w - 48 * S, box.x + box.w / 2];
              const gx = gapOffsets[idx % gapOffsets.length];
              spawnHorizontalGapBones(box, pm, box.y - 14 * S, 205 * S, gx, 58 * S, 'white', 10 * S, 6);
            }
            if (at(localT, dt, 1.35)) {
              pm.spawnBeam(box.x, box.y, box.x + box.w, box.y + box.h, 28 * S, 0.6, 0.24, 7);
            }
          }
        },
      };
    }

    case 25: {
      return {
        duration: 14.5,
        boxSize: { w: 235, h: 185 },
        soulMode: 'red',
        update(dt, t, box, pm, soul, cb) {
          const cx = box.x + box.w / 2;
          const cy = box.y + box.h / 2;
          const cycle = Math.min(4, Math.floor(t / 2.8));
          const dir = cycle % 2 === 0 ? 1 : -1;
          if (t < 13.8 && every(t, dt, 0.46)) {
            cb.onAttackAnim?.(0.22);
            const step = idxOf(t, 0.46);
            const angle = cycle * 0.7 + step * 0.5 * dir;
            const sx1 = cx + Math.cos(angle) * 145 * S;
            const sy1 = cy + Math.sin(angle) * 145 * S;
            const tx1 = cx + Math.cos(angle) * 32 * S;
            const ty1 = cy + Math.sin(angle) * 32 * S;
            pm.spawnBeam(sx1, sy1, tx1 - Math.cos(angle) * 180 * S, ty1 - Math.sin(angle) * 180 * S, 23 * S, 0.62, 0.22, 6);
          }
          if (t >= 1.2 && every(t - 1.2, dt, 1.75)) {
            const aim = Math.atan2(soul.y - cy, soul.x - cx);
            const sx = cx - Math.cos(aim) * 145 * S;
            const sy = cy - Math.sin(aim) * 145 * S;
            pm.spawnTelegraphedBlade(sx, sy, 40 * S, 240 * S, aim, 0.48, 0, 6);
          }
        },
      };
    }

    case 26:
    default: {
      return {
        duration: 27.2,
        boxSize: { w: 245, h: 180 },
        soulMode: 'blue',
        update(dt, t, box, pm, soul, cb) {
          const cx = box.x + box.w / 2;
          const cy = box.y + box.h / 2;

          if (t < 6.3) {
            cb.setSoulMode?.('blue');
            const slams: BlueWallDir[] = ['down', 'right', 'up', 'left', 'right', 'down', 'up'];
            for (let i = 0; i < slams.length; i++) {
              if (at(t, dt, 0.3 + i * 0.86)) {
                pm.spawnWallSlam(slams[i], 0.44, 0.24, 34 * S, 6);
              }
            }
          } else if (t < 9.7) {
            if (at(t, dt, 6.3)) {
              cb.onFlash?.(0.5);
              cb.setSoulMode?.('red');
            }
            if (every(t - 6.3, dt, 0.52)) {
              const idx = idxOf(t - 6.3, 0.52);
              const gapXs = [box.x + 48 * S, cx, box.x + box.w - 48 * S, cx];
              const gx = gapXs[idx % gapXs.length];
              spawnHorizontalGapBones(box, pm, box.y - 14 * S, 210 * S, gx, 58 * S, 'white', 10 * S, 6);
            }
          } else if (t < 13.1) {
            if (every(t - 9.7, dt, 0.58)) {
              const idx = idxOf(t - 9.7, 0.58);
              const kind: BlueAttackKind = idx % 2 === 0 ? 'blue' : 'orange';
              const fromLeft = idx % 2 === 0;
              pm.spawnBone(
                fromLeft ? box.x - 14 * S : box.x + box.w + 14 * S,
                cy,
                11 * S,
                box.h - 6 * S,
                (fromLeft ? 220 : -220) * S,
                0,
                6,
                kind
              );
            }
          } else if (t < 16.7) {
            if (every(t - 13.1, dt, 0.36)) {
              const lt = t - 13.1;
              const gy = cy + Math.sin(lt * 3.8) * 42 * S;
              spawnVerticalGapBones(box, pm, box.x + box.w + 14 * S, -215 * S, gy, 56 * S, 'white', 10 * S, 6);
            }
          } else if (t < 20.3) {
            if (at(t, dt, 16.7)) {
              cb.onFlash?.(0.55);
              cb.onExpr?.('glow');
            }
            if (every(t - 16.7, dt, 0.48)) {
              cb.onAttackAnim?.(0.22);
              const idx = idxOf(t - 16.7, 0.48);
              const ang = idx * 0.85;
              const sx = cx + Math.cos(ang) * 150 * S;
              const sy = cy + Math.sin(ang) * 150 * S;
              const aim = Math.atan2(soul.y - sy, soul.x - sx);
              pm.spawnTelegraphedBlade(sx, sy, 42 * S, 245 * S, aim, 0.46, 0, 6);
            }
          } else if (t < 23.7) {
            if (every(t - 20.3, dt, 0.5)) {
              cb.onAttackAnim?.(0.22);
              const lt = t - 20.3;
              const a = lt * 3.6;
              pm.spawnBeam(
                cx - Math.cos(a) * 150 * S,
                cy - Math.sin(a) * 150 * S,
                cx + Math.cos(a) * 150 * S,
                cy + Math.sin(a) * 150 * S,
                25 * S,
                0.6,
                0.22,
                6
              );
            }
          } else {
            cb.onExpr?.('tired');
            if (t < 25.5 && every(t - 23.7, dt, 0.56)) {
              const idx = idxOf(t - 23.7, 0.56);
              const gapYs = [box.y + 44 * S, cy, box.y + box.h - 44 * S, cy];
              const gy = gapYs[idx % gapYs.length];
              spawnVerticalGapBones(box, pm, box.x - 14 * S, 225 * S, gy, 58 * S, 'white', 10 * S, 6);
              const sx = box.x + box.w + 24 * S;
              const sy =
                gy < cy
                  ? box.y + box.h - 36 * S
                  : gy > cy
                  ? box.y + 36 * S
                  : idx % 4 === 1
                  ? box.y + box.h - 28 * S
                  : box.y + 28 * S;
              pm.spawnTelegraphedBlade(sx, sy, 40 * S, 245 * S, Math.PI, 0.46, 0, 6);
            }
            if (at(t, dt, 26.0)) {
              cb.setSoulMode?.('blue');
              pm.spawnWallSlam('down', 0.44, 0.24, 34 * S, 6);
            }
          }
        },
      };
    }
  }
}

/** Calcula dano de Karma aplicado ao atingir o jogador na batalha Blue Phase 1 */
export function computeBlueKarmaHit(
  hp: number,
  maxHp: number,
  currentKarma: number,
  lastHit: BlueHitSource | null
): { nextHp: number; nextKarma: number } {
  const nextHp = Math.max(0, hp - BLUE_DIRECT_DAMAGE);
  if (nextHp <= 0) {
    return { nextHp: 0, nextKarma: 0 };
  }
  const poolCap = Math.min(BLUE_KARMA_MAX_POOL, Math.max(10, Math.floor(maxHp * 0.45)));
  const krGain = !lastHit
    ? BLUE_BASE_KARMA_PER_HIT
    : lastHit.source === 'beam'
    ? BLUE_BASE_KARMA_PER_HIT + 4
    : lastHit.source === 'blade'
    ? BLUE_BASE_KARMA_PER_HIT + 1
    : lastHit.source === 'wallSlam'
    ? BLUE_BASE_KARMA_PER_HIT
    : BLUE_BASE_KARMA_PER_HIT - 1;

  const nextKarma = Math.min(Math.min(nextHp - 1, poolCap), currentKarma + krGain);
  return { nextHp, nextKarma };
}

/** Gera amostra de projéteis (BattleBullet[]) para compatibilidade de testes legados */
export function previewBlueBulletsForRound(round: number, box: BlueBox): BattleBullet[] {
  const pat = createBlueRoundPattern(round);
  const pm = new BlueProjectileManager();
  pm.playAudio = false;
  const soul: BlueSoulState = { x: box.x + box.w / 2, y: box.y + box.h / 2, vy: 0, grounded: false, moving: false };
  pat.init?.(box, pm, soul);
  const seenItems = new Set<object>();
  const seenBeams = new Set<object>();
  const seenShields = new Set<object>();
  const seenTelegraphs = new Set<object>();
  const seenSlams = new Set<object>();
  const out: BattleBullet[] = [];

  const capture = () => {
    for (const it of pm.items) {
      if (seenItems.has(it)) continue;
      seenItems.add(it);
      out.push({
        kind: it.type === 'blade' ? 'knife' : 'bone',
        shape: it.type === 'bone' ? 'bone' : undefined,
        x: it.x,
        y: it.y,
        vx: it.vx,
        vy: it.vy,
        w: it.w,
        h: it.h,
        radius: Math.max(3, Math.min(it.w, it.h) / 2),
        damage: it.damage,
        rule: it.kind === 'white' ? 'normal' : it.kind,
        age: 0,
        maxAge: 2,
        color: it.kind === 'blue' ? '#38b6ff' : it.kind === 'orange' ? '#ffa040' : '#ffffff',
      });
    }
    for (const bt of pm.bladeTelegraphs) {
      if (seenTelegraphs.has(bt)) continue;
      seenTelegraphs.add(bt);
      out.push({
        kind: 'knife',
        x: bt.x,
        y: bt.y,
        vx: Math.cos(bt.angle) * bt.speed,
        vy: Math.sin(bt.angle) * bt.speed,
        radius: 4,
        damage: bt.damage,
        delay: bt.warnTime,
        age: 0,
        maxAge: bt.warnTime + 1.8,
        color: '#38bdf8',
      });
    }
    for (const bm of pm.beams) {
      if (seenBeams.has(bm)) continue;
      seenBeams.add(bm);
      out.push({
        kind: 'gaster_blaster',
        x: bm.x1,
        y: bm.y1,
        vx: bm.x2 - bm.x1,
        vy: bm.y2 - bm.y1,
        w: bm.thickness,
        h: bm.thickness,
        radius: bm.thickness / 2,
        damage: bm.damage,
        delay: bm.warnTime,
        age: 0,
        maxAge: bm.warnTime + bm.activeTime,
        color: '#38bdf8',
      });
    }
    for (const s of pm.shields) {
      if (seenShields.has(s)) continue;
      seenShields.add(s);
      out.push({
        kind: 'shield_wall',
        x: s.x + s.w / 2,
        y: s.y + s.h / 2,
        vx: s.vx,
        vy: s.vy,
        w: s.w,
        h: s.h,
        radius: 4,
        damage: 4,
        gravityPull: { gx: 0, gy: 40 },
        age: 0,
        maxAge: s.duration,
        color: '#38bdf8',
      });
    }
    for (const ws of pm.wallSlams) {
      if (seenSlams.has(ws)) continue;
      seenSlams.add(ws);
      out.push({
        kind: 'bone',
        shape: 'bone',
        x: box.x + box.w / 2,
        y: box.y + box.h / 2,
        vx: 0,
        vy: 0,
        w: ws.dir === 'up' || ws.dir === 'down' ? box.w : ws.spikeDepth,
        h: ws.dir === 'left' || ws.dir === 'right' ? box.h : ws.spikeDepth,
        radius: 5,
        damage: ws.damage,
        delay: ws.warnTime,
        age: 0,
        maxAge: ws.warnTime + ws.activeTime,
        color: '#ef4444',
      });
    }
  };

  capture();
  const step = 1 / 60;
  for (let t = 0; t < Math.min(4.6, pat.duration); t += step) {
    pat.update(step, t, box, pm, soul, { playAudio: false });
    pm.update(step, box, soul, { playAudio: false });
    capture();
  }
  return out;
}
