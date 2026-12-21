import type { BattleBullet, DialogueLine } from './types';

// =============================================================================
// SHATTEREDTALE V4.0 — MÓDULO DEDICADO DA ROTA GENOCIDA
// =============================================================================
// Centraliza dados, diálogos obrigatórios, padrões exclusivos e máquinas de
// estado puras para:
//   - Toriel Genocida (10 rounds distintos + sequência de morte de 14 falas)
//   - Undyne Genocida Fase 1 (monólogo de 33 falas + 12 rounds exatos)
//   - Undyne the Undying Fase 2 (23.000 HP, ATK 12, DEF 5, padrões variáveis A–J, 15–30 rounds)
//   - Morte de Undyne (27 falas + determinação se desfazendo)
//   - Encerramento pós-golpe final de Blue (alucinação com Zack + 20 falas)
//   - Diálogos de Kid Monster na Genocida
//   - Lojas abandonadas saqueáveis (QC Snowdin & Bratty/Catty Hotland)
//   - Diálogos de Gerson e Burgerpants na Genocida
//   - Mensagem protegida da porta de My Lady na Vila FDS
//
// NÃO altera Pacifista, Neutra, blueBattle.ts nem newHomeDialogues.ts.
// =============================================================================

// Arena padrão usada nos combates principais (x: 102–218, y: 104–188)
const L = 102;
const T = 104;
const W = 116;
const H = 84;
const R = L + W;
const B = T + H;
const CX = L + W / 2;
const CY = T + H / 2;

export const MY_LADY_GENOCIDE_DOOR_MESSAGE =
  'Minha esposa disse para não abrir a porta para pessoas horríveis que nem você.';

// =============================================================================
// 1. TORIEL GENOCIDA — 10 ROUNDS DISTINTOS + MORTE EMOCIONAL
// =============================================================================
export const TORIEL_GENOCIDE_STATS = {
  hp: 340,
  maxHp: 340,
  atk: 9,
  def: 3,
  rounds: 10,
} as const;

export interface TorielGenocideRound {
  number: number; // 1..10
  title: string;
  intro: string;
  dialogues: string[];
  duration: number;
  anim: 'gentle_wave' | 'side_guard' | 'ring_closing' | 'pillars' | 'homing_memory' | 'combo_circle' | 'cross_fire' | 'wide_wave' | 'stagger_barrage' | 'final_shelter';
  reactionHit: string;
  reactionDodge: string;
  buildBullets: (soulX: number, soulY: number) => BattleBullet[];
}

function flame(
  x: number,
  y: number,
  vx: number,
  vy: number,
  delay: number,
  life: number,
  damage = 7,
  radius = 4,
  extra: Partial<BattleBullet> = {}
): BattleBullet {
  return {
    kind: extra.kind ?? 'fire',
    x,
    y,
    vx,
    vy,
    delay,
    radius,
    damage,
    age: 0,
    maxAge: delay + life,
    color: extra.color ?? '#ffb84d',
    ...extra,
  };
}

export const TORIEL_GENOCIDE_ROUNDS: readonly TorielGenocideRound[] = [
  {
    number: 1,
    title: 'A última advertência',
    intro: 'Toriel tenta manter a calma enquanto ergue chamas cuidadosas.',
    dialogues: [
      '...',
      'Eu pedi para você parar.',
      'Eu tentei explicar.',
      'Tentei encontrar uma maneira de impedir que você se machucasse.',
      'Mas você continua avançando.',
      'Por favor... não me obrigue a fazer isso.',
    ],
    duration: 4.8,
    anim: 'gentle_wave',
    reactionHit: 'Não se aproxime assim... eu não queria ferir você.',
    reactionDodge: 'Você sabe desviar... então ainda pode dar meia-volta.',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const fromLeft = i % 2 === 0;
        out.push(
          flame(fromLeft ? L - 6 : R + 6, T + 14 + i * 11, fromLeft ? 34 : -34, 4, 0.25 + i * 0.42, 3.6, 6, 4, {
            color: '#ffd080',
          })
        );
      }
      return out;
    },
  },
  {
    number: 2,
    title: 'Proteção',
    intro: 'As chamas cercam os flancos para impedir sua passagem.',
    dialogues: [
      'Eu não vou deixar você passar.',
      'Não importa o que tenha acontecido antes de chegar aqui.',
      'Não importa quantas pessoas você tenha machucado.',
      'Enquanto eu estiver aqui, você não vai alcançar os outros.',
    ],
    duration: 5.0,
    anim: 'side_guard',
    reactionHit: 'Fique longe daquela porta!',
    reactionDodge: 'Tão decidida... mesmo vendo o medo nos meus olhos.',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      for (let i = 0; i < 4; i++) {
        out.push(flame(L - 6, T + 12 + i * 18, 48, 0, 0.2 + i * 0.35, 3.2, 7, 4.5, { color: '#ff9a3c' }));
        out.push(flame(R + 6, T + 21 + i * 18, -48, 0, 0.7 + i * 0.35, 3.2, 7, 4.5, { color: '#ff9a3c' }));
      }
      // Pequenas zonas de perigo no topo e base forçando reposicionamento
      out.push(flame(CX - 28, T + 10, 0, 12, 0.9, 2.5, 6, 5.5, { color: '#ff6d3f' }));
      out.push(flame(CX + 28, B - 10, 0, -12, 1.3, 2.5, 6, 5.5, { color: '#ff6d3f' }));
      return out;
    },
  },
  {
    number: 3,
    title: 'Desespero',
    intro: 'Anéis de fogo se fecham deixando frestas fugazes.',
    dialogues: [
      'Por que você não para?',
      'Você não precisa continuar...',
      'Ainda existe uma saída.',
      'Eu sei que existe.',
      'Eu só preciso... conseguir fazer você enxergar.',
    ],
    duration: 5.3,
    anim: 'ring_closing',
    reactionHit: 'Pare... por favor, olhe para o que está fazendo!',
    reactionDodge: 'Eu estou implorando... escute!',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      // Dois anéis com aberturas claras em ângulos opostos
      for (let r = 0; r < 2; r++) {
        const skip = r === 0 ? 2 : 6;
        for (let i = 0; i < 8; i++) {
          if (i === skip || i === (skip + 1) % 8) continue;
          const a = (i / 8) * Math.PI * 2 + r * 0.3;
          out.push(
            flame(
              CX + Math.cos(a) * 56,
              CY + Math.sin(a) * 44,
              -Math.cos(a) * 26,
              -Math.sin(a) * 22,
              0.3 + r * 1.65,
              2.6,
              7,
              4,
              { kind: 'fire_spiral', color: '#ffae42' }
            )
          );
        }
      }
      // Cortinas cruzadas horizontal e vertical leves
      out.push(flame(CX, T - 6, 0, 50, 1.2, 2.4, 7, 4));
      out.push(flame(L - 6, CY, 52, 0, 2.7, 2.4, 7, 4));
      return out;
    },
  },
  {
    number: 4,
    title: 'Não vou deixar',
    intro: 'Colunas ardentes dividem a caixa de batalha em faixas alternadas.',
    dialogues: [
      'Chega.',
      'Eu já perdi demais.',
      'Não vou permitir que outra criança seja destruída diante de mim.',
      'Mesmo que você me odeie por isso.',
    ],
    duration: 5.4,
    anim: 'pillars',
    reactionHit: 'Eu prefiro que você me odeie a ver outra alma cair!',
    reactionDodge: 'Continue desviando se quiser... eu não vou recuar!',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      // 3 ondas alternadas de colunas deixando sempre 1 faixa segura larga
      const safeCols = [1, 3, 0];
      safeCols.forEach((safeCol, wave) => {
        for (let col = 0; col < 4; col++) {
          if (col === safeCol) continue;
          const px = L + 15 + col * 28;
          for (let row = 0; row < 3; row++) {
            out.push(
              flame(px, T - 8 - row * 12, 0, 56, 0.25 + wave * 1.35 + row * 0.14, 2.2, 8, 4.5, {
                color: '#ff7d3b',
              })
            );
          }
        }
      });
      return out;
    },
  },
  {
    number: 5,
    title: 'A criança que ela queria proteger',
    intro: 'As chamas convergem para onde sua alma acabou de estar.',
    dialogues: [
      'Você ainda é tão jovem...',
      'Eu não consigo compreender.',
      'Como alguém tão pequeno pode carregar tanta crueldade?',
      'O que aconteceu com você?',
      'Quem fez você acreditar que isso era necessário?',
    ],
    duration: 5.6,
    anim: 'homing_memory',
    reactionHit: 'Dói olhar para você sabendo que é só uma criança...',
    reactionDodge: 'Mesmo assim, suas mãos não tremem nem um segundo.',
    buildBullets: (sx, sy) => {
      const out: BattleBullet[] = [];
      const origins = [
        [L + 10, T + 10],
        [R - 10, T + 10],
        [L + 10, B - 10],
        [R - 10, B - 10],
        [CX, T - 6],
        [CX, B + 6],
      ];
      origins.forEach(([ox, oy], i) => {
        const tx = i % 2 === 0 ? sx : CX + (sx - CX) * 0.65;
        const ty = i % 2 === 0 ? sy : CY + (sy - CY) * 0.65;
        const dx = tx - ox;
        const dy = ty - oy;
        const d = Math.hypot(dx, dy) || 1;
        out.push(
          flame(ox, oy, (dx / d) * 44, (dy / d) * 44, 0.35 + i * 0.55, 2.8, 8, 4.5, {
            kind: 'fire_spiral',
            color: '#ff6644',
          })
        );
      });
      // Barreiras laterais lentas que fecham caminhos mas deixam centro aberto
      out.push(flame(L - 6, T + 18, 36, 0, 1.5, 3.0, 6, 4, { color: '#ffc266' }));
      out.push(flame(R + 6, B - 18, -36, 0, 2.2, 3.0, 6, 4, { color: '#ffc266' }));
      return out;
    },
  },
  {
    number: 6,
    title: 'A última esperança',
    intro: 'Círculos e colunas se alternam em ritmos desencontrados.',
    dialogues: [
      'Eu deveria ter percebido antes...',
      'Talvez eu tenha esperado demais.',
      'Talvez tenha acreditado que poderia proteger todos apenas pedindo que ficassem.',
      'Mas eu não vou desistir.',
      'Ainda não.',
    ],
    duration: 5.8,
    anim: 'combo_circle',
    reactionHit: 'Eu não vou deixar esse lugar ruir em silêncio.',
    reactionDodge: 'Enquanto minhas mãos queimarem, eu fico aqui.',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        out.push(
          flame(CX + Math.cos(a) * 58, CY + Math.sin(a) * 44, -Math.cos(a) * 32, -Math.sin(a) * 26, 0.3, 2.8, 8, 4, {
            kind: 'fire_spiral',
            color: '#ffaa44',
          })
        );
      }
      // Colunas rápidas e lentas alternadas
      for (let i = 0; i < 4; i++) {
        const x = L + 18 + i * 26;
        out.push(flame(x, T - 8, 0, i % 2 === 0 ? 64 : 38, 1.6 + i * 0.25, 2.8, 8, 4.2, { color: '#ff8533' }));
      }
      // Retorno de meio-arco pela base
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + (i / 4) * Math.PI;
        out.push(flame(CX + Math.cos(a) * 52, B + 6, -Math.cos(a) * 24, -40, 3.2 + i * 0.15, 2.3, 8, 4, { color: '#ffd066' }));
      }
      return out;
    },
  },
  {
    number: 7,
    title: 'A mãe',
    intro: 'O peso da memória arde em cada labareda cruzada.',
    dialogues: [
      'Eu já tive uma família.',
      'Já tive crianças para cuidar...',
      'E precisei assistir tudo aquilo desaparecer.',
      'Eu prometi a mim mesma que nunca mais deixaria outra criança sofrer assim.',
      'Não posso perder mais alguém.',
      'Não posso...',
    ],
    duration: 6.0,
    anim: 'cross_fire',
    reactionHit: '...Não... de novo não...',
    reactionDodge: 'Por favor... eu só não quero dizer adeus outra vez.',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      for (let i = 0; i < 5; i++) {
        const off = (i - 2) * 18;
        // Feixes diagonais que se cruzam com mudança de direção
        out.push(
          flame(L - 6, T + 10 + i * 15, 52, off > 0 ? -12 : 12, 0.25 + i * 0.35, 3.2, 8, 4, {
            accelY: off > 0 ? 20 : -20,
            color: '#ff6e40',
          })
        );
        out.push(
          flame(R + 6, B - 10 - i * 15, -52, off > 0 ? 12 : -12, 0.55 + i * 0.35, 3.2, 8, 4, {
            accelY: off > 0 ? -20 : 20,
            color: '#ffb74d',
          })
        );
      }
      return out;
    },
  },
  {
    number: 8,
    title: 'Não se aproxime',
    intro: 'Chamas maiores varrem a arena em ondas que exigem leitura.',
    dialogues: [
      'Fique longe!',
      'Eu não quero machucar você...',
      'Mas não vou deixar que continue.',
      'Mesmo que seja a última coisa que eu faça.',
    ],
    duration: 6.1,
    anim: 'wide_wave',
    reactionHit: 'Afaste-se! Não me faça escolher entre você e todos eles!',
    reactionDodge: 'Mesmo se eu tremer, não vou baixar a mão!',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      // Duas ondas largas senoidais horizontais com abertura central móvel
      for (let w = 0; w < 2; w++) {
        const fromLeft = w === 0;
        for (let row = 0; row < 4; row++) {
          if (row === (w === 0 ? 1 : 2)) continue;
          out.push(
            flame(fromLeft ? L - 8 : R + 8, T + 14 + row * 18, fromLeft ? 58 : -58, 0, 0.2 + w * 2.1 + row * 0.12, 3.1, 9, 6, {
              waveAmp: 10,
              waveFreq: 4.5,
              waveAxis: 'y',
              color: '#ff5c33',
            })
          );
        }
      }
      // Chamas grandes verticais intercaladas
      out.push(flame(CX - 34, T - 10, 0, 52, 1.4, 2.5, 9, 6.5, { color: '#ff9632' }));
      out.push(flame(CX + 34, B + 10, 0, -52, 2.8, 2.5, 9, 6.5, { color: '#ff9632' }));
      return out;
    },
  },
  {
    number: 9,
    title: 'Despedida antecipada',
    intro: 'Toriel vacila por um segundo, mas se recompõe com um último suspiro.',
    dialogues: [
      '...',
      'Eu estou ficando sem forças.',
      'Mas... ainda consigo ficar de pé.',
      'Se eu cair, você vai continuar.',
      'E eu não posso permitir isso.',
      'Por favor... me perdoe.',
    ],
    duration: 6.4,
    anim: 'stagger_barrage',
    reactionHit: 'Me perdoe... por não conseguir parar você de um jeito gentil.',
    reactionDodge: 'Minhas pernas pesam... mas eu ainda estou aqui.',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      // Sequência longa alternando laterais, topo e base
      for (let i = 0; i < 4; i++) {
        const y = T + 14 + i * 18;
        out.push(flame(L - 6, y, 60, 0, 0.2 + i * 0.45, 2.8, 9, 4.2, { color: '#ffa94d' }));
        out.push(flame(R + 6, y + 6, -60, 0, 1.2 + i * 0.45, 2.8, 9, 4.2, { color: '#ff7043' }));
      }
      for (let j = 0; j < 4; j++) {
        const x = L + 18 + j * 26;
        out.push(flame(x, T - 8, 0, 54, 2.6 + j * 0.35, 2.6, 9, 4.2, { color: '#ffe082' }));
      }
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.5;
        out.push(flame(CX + Math.cos(a) * 56, CY + Math.sin(a) * 42, -Math.cos(a) * 32, -Math.sin(a) * 26, 4.1, 2.2, 9, 5, { kind: 'fire_spiral', color: '#ff5233' }));
      }
      return out;
    },
  },
  {
    number: 10,
    title: 'O último abrigo',
    intro: 'O ar inteiro aquece com o último esforço de Toriel.',
    dialogues: [
      'Então é assim que termina...',
      'Eu queria ter conseguido mostrar outro caminho.',
      'Queria que você tivesse encontrado alguém que pudesse ajudar.',
      'Mas agora...',
      'Eu só posso tentar impedir você mais uma vez.',
      'Desculpe...',
    ],
    duration: 6.8,
    anim: 'final_shelter',
    reactionHit: '...Desculpe...',
    reactionDodge: '...',
    buildBullets: () => {
      const out: BattleBullet[] = [];
      // 1) Chamas de diferentes direções fechando com aberturas justas
      const dirs: Array<[number, number, number, number]> = [
        [L - 6, T + 18, 56, 8],
        [R + 6, T + 18, -56, 8],
        [L - 6, B - 18, 56, -8],
        [R + 6, B - 18, -56, -8],
      ];
      dirs.forEach(([x, y, vx, vy], i) => {
        out.push(flame(x, y, vx, vy, 0.25 + i * 0.22, 3.0, 9, 4.5, { color: '#ff9632' }));
      });
      // 2) Grande onda de fogo horizontal com fresta única precisa
      const gapRow = 2;
      for (let r = 0; r < 5; r++) {
        if (r === gapRow) continue;
        out.push(flame(L - 10, T + 10 + r * 16, 62, 0, 1.85, 3.0, 10, 5.8, { color: '#ff5722' }));
      }
      // 3) Segunda onda oposta deixando abertura superior
      for (let r = 0; r < 5; r++) {
        if (r === 1) continue;
        out.push(flame(R + 10, T + 10 + r * 16, -62, 0, 3.3, 3.0, 10, 5.8, { color: '#ff7043' }));
      }
      // 4) Abertura final precisa: par de chamas descendo nas bordas
      out.push(flame(CX - 30, T - 8, 8, 52, 4.65, 2.1, 9, 5, { color: '#ffd54f' }));
      out.push(flame(CX + 30, T - 8, -8, 52, 4.65, 2.1, 9, 5, { color: '#ffd54f' }));
      return out;
    },
  },
];

export interface ChoreographedDeathLine {
  text: string;
  speaker: 'Toriel' | 'Undyne' | 'Blue' | 'Zack' | 'Narrator';
  phase: string;
  pause?: number;
}

export const TORIEL_GENOCIDE_DEATH_LINES: readonly ChoreographedDeathLine[] = [
  { text: '...Ah...', speaker: 'Toriel', phase: 'stagger' },
  { text: 'Então... eu não consegui...', speaker: 'Toriel', phase: 'stagger' },
  { text: 'Eu realmente pensei...', speaker: 'Toriel', phase: 'fade_magic' },
  { text: 'Pensei que desta vez poderia proteger alguém.', speaker: 'Toriel', phase: 'fade_magic' },
  { text: 'Você é apenas uma criança...', speaker: 'Toriel', phase: 'pause' },
  { text: 'Eu não consigo deixar de me perguntar...', speaker: 'Toriel', phase: 'memory' },
  { text: 'O que aconteceu para você chegar a esse ponto?', speaker: 'Toriel', phase: 'memory' },
  { text: 'Será que alguém tentou ajudar você?', speaker: 'Toriel', phase: 'question' },
  { text: 'Será que alguém percebeu que estava sofrendo?', speaker: 'Toriel', phase: 'question' },
  { text: '...', speaker: 'Toriel', phase: 'pause', pause: 0.7 },
  { text: 'Eu sinto muito.', speaker: 'Toriel', phase: 'last_words' },
  { text: 'Eu queria ter conseguido fazer diferente.', speaker: 'Toriel', phase: 'last_words' },
  { text: 'Por favor...', speaker: 'Toriel', phase: 'dissolve' },
  { text: 'Não deixe que isso seja tudo o que você se torne...', speaker: 'Toriel', phase: 'dissolve' },
];

// =============================================================================
// 2. UNDYNE GENOCIDA — MONÓLOGO (33 FALAS), FASE 1 (12 ROUNDS), UNDYING (23.000 HP)
// =============================================================================
export const UNDYNE_GENOCIDE_INTRO_LINES: readonly DialogueLine[] = [
  '...',
  'Olhe ao seu redor.',
  'Não existe mais ninguém aqui.',
  'Sabe por quê?',
  'Porque eu mandei todos fugirem.',
  'Alphys está ajudando a evacuar o povo.',
  'Ela está fazendo tudo o que pode para manter todos vivos.',
  'Crianças, famílias, idosos...',
  'Todos estão tentando encontrar um lugar seguro.',
  'E eu fiquei.',
  'Porque alguém precisava ficar.',
  'Eu sou a líder da Guarda Real.',
  'Essa é minha responsabilidade.',
  '...',
  'Blue também deveria estar aqui.',
  'Mas ele desapareceu.',
  'Eu não sei onde ele está.',
  'Não sei se está vivo.',
  'E agora...',
  'Você também levou Zack.',
  '...',
  'Ele era meu melhor amigo.',
  'Ele queria ser um herói.',
  'Ele queria proteger todo mundo.',
  'Ele confiava nas pessoas mesmo quando não havia motivo para isso.',
  'E você...',
  'Você tirou isso dele.',
  'Eu deveria ter estado lá.',
  'Deveria ter protegido ele.',
  'Mas não pude.',
  'Não vou cometer o mesmo erro outra vez.',
  'Meu povo ainda precisa de mim.',
  'Alphys ainda precisa de mim.',
  'E Zack...',
  'Zack merece que alguém continue lutando.',
  'Então venha.',
  'Eu vou mostrar a você o que significa enfrentar alguém que se recusa a desistir!',
].map((t) => ({
  text: `* ${t}`,
  speaker: 'Undyne',
  portrait: 'undyne_fierce' as const,
  voice: 'undyne' as const,
}));

export const UNDYNE_PHASE1_ROUND_LINES: readonly string[] = [
  'Vamos ver se você consegue enfrentar alguém de verdade!',
  'Eu não estou lutando apenas por mim!',
  'Alphys está levando todos para longe daqui!',
  'Eu prometi que protegeria esse povo!',
  'Zack também acreditava que podia mudar o mundo!',
  'Ele era teimoso. Irritante. E tinha um coração enorme!',
  'Ele não merecia terminar daquele jeito!',
  'Blue... onde quer que você esteja...',
  'Eu não vou deixar que o sacrifício dele seja esquecido!',
  'Meu corpo está cansado, mas minha determinação não!',
  'Você acha que pode simplesmente apagar tudo o que construímos?!',
  'NÃO! EU AINDA ESTOU AQUI!',
];

export const UNDYNE_PHASE1_GENOCIDE_ROUNDS = 12;

export const UNDYNE_UNDYING_STATS = {
  hp: 23000,
  maxHp: 23000,
  atk: 12,
  def: 5,
  minRounds: 15,
  maxRounds: 30,
} as const;

export const UNDYING_DAMAGE_MULTIPLIER = 21;
export const UNDYING_MIN_DAMAGE = 600;
export const UNDYING_MIN_DAMAGE_MAX = 666;

/**
 * Regra especial de dano de Undyne the Undying (Fase 2, Rota Genocida):
 * 1. Multiplica o dano normal final por 21.
 * 2. Se o resultado for inferior a 600, substitui por um inteiro aleatório entre 600 e 666 (inclusivo).
 * 3. Se o resultado for igual ou superior a 600, mantém exatamente o valor multiplicado por 21.
 */
export function applyUndyingDamageMultiplier(
  baseDamage: number,
  rng: () => number = Math.random
): number {
  const multiplied = baseDamage * UNDYING_DAMAGE_MULTIPLIER;
  if (multiplied < UNDYING_MIN_DAMAGE) {
    const r = Math.max(0, Math.min(0.999999, rng()));
    const span = UNDYING_MIN_DAMAGE_MAX - UNDYING_MIN_DAMAGE + 1;
    return UNDYING_MIN_DAMAGE + Math.floor(r * span);
  }
  return multiplied;
}

export type UndyingPatternId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';

export interface UndyingPatternDef {
  id: UndyingPatternId;
  name: string;
  difficulty: 1 | 2 | 3 | 4; // 1 = intro/médio, 4 = clímax
  soulMode: 'red' | 'green';
  hybrid?: boolean;
  duration: number;
  build: (intensity: number, turn: number) => BattleBullet[];
}

function spear(
  x: number,
  y: number,
  vx: number,
  vy: number,
  delay: number,
  life: number,
  damage = 12,
  extra: Partial<BattleBullet> & { green?: boolean } = {}
): BattleBullet {
  return {
    kind: 'spear',
    x,
    y,
    vx,
    vy,
    delay,
    radius: extra.radius ?? 4.5,
    damage,
    age: 0,
    maxAge: delay + life,
    color: extra.color ?? (extra.green ? '#7cff7c' : '#58f2ff'),
    ...extra,
  } as BattleBullet;
}

export const UNDYING_PATTERN_LIBRARY: Record<UndyingPatternId, UndyingPatternDef> = {
  A: {
    id: 'A',
    name: 'Lança frontal',
    difficulty: 1,
    soulMode: 'red',
    duration: 4.4,
    build: (intensity) => {
      const count = 6 + Math.min(4, Math.floor(intensity * 2));
      return Array.from({ length: count }, (_, i) => {
        const fromLeft = i % 2 === 0;
        const y = T + 12 + ((i * 21) % (H - 24));
        const spd = 82 + intensity * 16;
        return spear(fromLeft ? L - 10 : R + 10, y, fromLeft ? spd : -spd, 0, 0.25 + i * 0.34, 2.4, 12);
      });
    },
  },
  B: {
    id: 'B',
    name: 'Chuva de lanças',
    difficulty: 2,
    soulMode: 'red',
    duration: 4.8,
    build: (intensity, turn) => {
      const count = 8 + Math.min(4, Math.floor(intensity * 2));
      const spd = 84 + intensity * 14;
      return Array.from({ length: count }, (_, i) => {
        const side = (i + turn) % 3;
        if (side === 0) {
          return spear(L + 14 + ((i * 23) % (W - 28)), T - 10, 0, spd, 0.25 + i * 0.3, 2.4, 12);
        }
        if (side === 1) {
          return spear(L - 10, T + 14 + ((i * 19) % (H - 28)), spd, 0, 0.25 + i * 0.3, 2.4, 12);
        }
        return spear(R + 10, T + 14 + ((i * 17) % (H - 28)), -spd, 0, 0.25 + i * 0.3, 2.4, 12);
      });
    },
  },
  C: {
    id: 'C',
    name: 'Cerco',
    difficulty: 3,
    soulMode: 'red',
    duration: 5.0,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      const rings = intensity >= 1.2 ? 2 : 1;
      for (let r = 0; r < rings; r++) {
        const skip = (r * 3 + 1) % 8;
        for (let k = 0; k < 8; k++) {
          if (k === skip) continue; // sempre preserva abertura justa!
          const a = (k / 8) * Math.PI * 2 + r * 0.38;
          const spd = 62 + intensity * 14;
          out.push(
            spear(CX + Math.cos(a) * 74, CY + Math.sin(a) * 58, -Math.cos(a) * spd, -Math.sin(a) * spd, 0.45 + r * 1.65, 2.4, 12, {
              color: '#ffe066',
            })
          );
        }
      }
      return out;
    },
  },
  D: {
    id: 'D',
    name: 'Ataque cruzado',
    difficulty: 2,
    soulMode: 'red',
    duration: 4.8,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      const waves = 3 + (intensity >= 1.2 ? 1 : 0);
      const spd = 76 + intensity * 14;
      for (let i = 0; i < waves; i++) {
        const d = 0.25 + i * 0.85;
        out.push(spear(L - 8, T - 8, spd, spd * 0.72, d, 2.3, 12));
        out.push(spear(R + 8, T - 8, -spd, spd * 0.72, d + 0.22, 2.3, 12));
        out.push(spear(L - 8, B + 8, spd, -spd * 0.72, d + 0.44, 2.3, 12));
      }
      return out;
    },
  },
  E: {
    id: 'E',
    name: 'Pressão contínua',
    difficulty: 3,
    soulMode: 'red',
    duration: 5.2,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      const count = 9 + Math.min(3, Math.floor(intensity * 2));
      const spd = 92 + intensity * 16;
      for (let i = 0; i < count; i++) {
        const right = i % 2 === 0;
        const band = i % 4;
        const y = T + 12 + band * 19;
        out.push(spear(right ? R + 12 : L - 12, y, right ? -spd : spd, 0, 0.2 + i * 0.36, 2.2, 12));
      }
      return out;
    },
  },
  F: {
    id: 'F',
    name: 'Lança surpresa',
    difficulty: 3,
    soulMode: 'red',
    duration: 5.0,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      for (let i = 0; i < 6; i++) {
        const left = i % 2 === 0;
        const y = T + 14 + (i % 3) * 24;
        const spd = 66 + intensity * 12;
        out.push(
          spear(left ? L - 10 : R + 10, y, left ? spd : -spd, 0, 0.3 + i * 0.55, 2.8, 12, {
            accelX: left ? 42 : -42,
            accelY: i % 2 === 0 ? 18 : -18,
            color: '#ffd23a',
          })
        );
      }
      return out;
    },
  },
  G: {
    id: 'G',
    name: 'Alma verde',
    difficulty: 2,
    soulMode: 'green',
    duration: 4.8,
    build: (intensity, turn) => {
      const sides: Array<[number, number]> = [
        [-1, 0],
        [0, -1],
        [1, 0],
        [0, 1],
      ];
      const n = 8 + Math.min(4, Math.floor(intensity * 2));
      const spd = 88 + intensity * 16;
      return Array.from({ length: n }, (_, i) => {
        const [dx, dy] = sides[(i * 3 + turn) % 4];
        return spear(CX + dx * 78, CY + dy * 62, -dx * spd, -dy * spd, 0.45 + i * 0.38, 2.2, 12, {
          green: true,
          color: '#7cff7c',
        });
      });
    },
  },
  H: {
    id: 'H',
    name: 'Alma vermelha',
    difficulty: 2,
    soulMode: 'red',
    duration: 4.9,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      const cols = [0, 1, 2, 3];
      for (let w = 0; w < 3; w++) {
        const safe = (w * 2 + 1) % 4;
        for (const c of cols) {
          if (c === safe) continue;
          out.push(
            spear(L + 16 + c * 28, T - 10, 0, 74 + intensity * 14, 0.3 + w * 1.25, 2.2, 12, {
              color: '#ff6e7f',
            })
          );
        }
      }
      return out;
    },
  },
  I: {
    id: 'I',
    name: 'Combinação',
    difficulty: 4,
    soulMode: 'green',
    hybrid: true,
    duration: 5.5,
    build: (intensity, turn) => {
      const out: BattleBullet[] = [];
      const sides: Array<[number, number]> = [
        [-1, 0],
        [0, -1],
        [1, 0],
        [0, 1],
      ];
      const spd = 90 + intensity * 14;
      // Onda 1: setas verdes para o escudo
      for (let i = 0; i < 5; i++) {
        const [dx, dy] = sides[(i + turn) % 4];
        out.push(spear(CX + dx * 76, CY + dy * 60, -dx * spd, -dy * spd, 0.4 + i * 0.38, 2.1, 12, { green: true }));
      }
      // Onda 2: lanças diagonais/laterais (com intervalo justo de transição!)
      for (let i = 0; i < 5; i++) {
        const left = i % 2 === 0;
        out.push(spear(left ? L - 10 : R + 10, T + 12 + i * 14, left ? spd : -spd, 0, 2.75 + i * 0.32, 2.2, 12, { color: '#58f2ff' }));
      }
      return out;
    },
  },
  J: {
    id: 'J',
    name: 'Última determinação',
    difficulty: 4,
    soulMode: 'red',
    duration: 6.0,
    build: (intensity) => {
      const out: BattleBullet[] = [];
      const spd = 84 + intensity * 14;
      // Onda 1: anel com brecha dupla
      for (let k = 0; k < 8; k++) {
        if (k === 1 || k === 5) continue;
        const a = (k / 8) * Math.PI * 2;
        out.push(spear(CX + Math.cos(a) * 76, CY + Math.sin(a) * 60, -Math.cos(a) * 64, -Math.sin(a) * 56, 0.35, 2.6, 12, { color: '#ffd23a' }));
      }
      // Onda 2: varredura cruzada rápida
      for (let i = 0; i < 6; i++) {
        const right = i % 2 === 0;
        out.push(spear(right ? R + 10 : L - 10, T + 12 + i * 12, right ? -spd : spd, 0, 1.85 + i * 0.28, 2.2, 12, { color: '#ff5277' }));
      }
      // Onda 3: convergência final com abertura clara no centro-baixo
      for (let i = 0; i < 4; i++) {
        out.push(spear(L + 16 + i * 28, T - 10, 0, spd, 3.8 + i * 0.2, 2.2, 12, { color: '#ffffff' }));
      }
      return out;
    },
  },
};

export const UNDYING_ALL_PATTERN_IDS: readonly UndyingPatternId[] = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
];

export interface UndyingAdaptiveState {
  round: number; // 0-based count of Undying turns taken
  targetRounds: number; // dynamically bounded in [15, 30]
  history: UndyingPatternId[];
  lastDifficulty: number;
  lastSoulMode: 'red' | 'green';
}

export function isUndyingRoundLimitReached(state: UndyingAdaptiveState): boolean {
  const effectiveCap = Math.min(
    UNDYNE_UNDYING_STATS.maxRounds,
    Math.max(UNDYNE_UNDYING_STATS.minRounds, state.targetRounds)
  );
  return state.round >= effectiveCap;
}

export function createUndyingAdaptiveState(seed = 0): UndyingAdaptiveState {
  // Começa em uma meta intermediária [17..24] para que padrões simples aproximem de 15 e complexos cheguem até 30.
  const baseMin = 17;
  const baseMax = 24;
  const targetRounds =
    baseMin + (Math.abs(Math.floor(seed)) % (baseMax - baseMin + 1));
  return {
    round: 0,
    targetRounds,
    history: [],
    lastDifficulty: 0,
    lastSoulMode: 'red',
  };
}

/**
 * Seleciona de forma controlada e adaptativa o próximo padrão (A–J) para
 * Undyne the Undying:
 * - Respeita progressão de dificuldade conforme `round` e `hpRatio`.
 * - Evita repetição consecutiva excessiva (nunca repete o mesmo padrão 2x seguidas).
 * - Alterna alma verde / vermelha com equilíbrio.
 * - Reserva J ("Última determinação") para momentos de pressão alta ou clímax.
 * - V4.1: Respeita rigorosamente o limite real entre 15 e 30 rounds.
 */
export function selectNextUndyingPattern(
  state: UndyingAdaptiveState,
  hpRatio: number,
  rng: () => number = Math.random
): { pattern: UndyingPatternDef; bullets: BattleBullet[]; intensity: number; limitReached: boolean } {
  // Clampa targetRounds rigorosamente entre [15, 30]
  state.targetRounds = Math.min(
    UNDYNE_UNDYING_STATS.maxRounds,
    Math.max(UNDYNE_UNDYING_STATS.minRounds, state.targetRounds)
  );

  // Proteção contra qualquer turno fantasma além do limite real
  if (isUndyingRoundLimitReached(state)) {
    const p = UNDYING_PATTERN_LIBRARY.J;
    return {
      pattern: p,
      bullets: [],
      intensity: 1.5,
      limitReached: true,
    };
  }

  const progress = Math.min(1, state.round / Math.max(1, state.targetRounds - 1));
  const desperation = Math.max(0, 1 - Math.max(0, Math.min(1, hpRatio)));
  const intensity = 0.75 + progress * 0.55 + desperation * 0.45;

  let maxDiff: 1 | 2 | 3 | 4 = 2;
  if (state.round >= 2) maxDiff = 3;
  if (state.round >= 6 || hpRatio <= 0.45) maxDiff = 4;

  const last = state.history[state.history.length - 1];
  const prev2 = state.history[state.history.length - 2];

  // Força abertura icônica com Alma Verde no primeiro turno de Undying
  if (state.round === 0) {
    const p = UNDYING_PATTERN_LIBRARY.G;
    state.history.push(p.id);
    state.lastDifficulty = p.difficulty;
    state.lastSoulMode = p.soulMode;
    state.round += 1;
    return { pattern: p, bullets: p.build(intensity, 0), intensity, limitReached: false };
  }

  // Clímax quando HP está muito baixo ou exatamente no último round permitido
  if ((hpRatio <= 0.2 || state.round >= state.targetRounds - 1) && last !== 'J') {
    const p = UNDYING_PATTERN_LIBRARY.J;
    state.history.push(p.id);
    state.lastDifficulty = p.difficulty;
    state.lastSoulMode = p.soulMode;
    state.round += 1;
    const hitCap = isUndyingRoundLimitReached(state);
    return { pattern: p, bullets: p.build(intensity, state.round), intensity, limitReached: hitCap };
  }

  const candidates = UNDYING_ALL_PATTERN_IDS.filter((id) => {
    const def = UNDYING_PATTERN_LIBRARY[id];
    if (def.difficulty > maxDiff) return false;
    if (id === last) return false; // nunca repete 2x seguidas
    if (id === prev2 && state.round < 10) return false;
    if (id === 'J' && state.round < 8 && hpRatio > 0.35) return false;
    return true;
  });

  const pool = candidates.length > 0 ? candidates : UNDYING_ALL_PATTERN_IDS.filter((id) => id !== last);
  const pickIdx = Math.floor(Math.max(0, Math.min(0.9999, rng())) * pool.length);
  const chosenId = pool[pickIdx] ?? 'A';
  const pattern = UNDYING_PATTERN_LIBRARY[chosenId];

  const turnSeed = state.round;
  state.round += 1;

  // V4.1: Padrões mais complexos estendem (até 30); mais simples encurtam (nunca abaixo de 15 nem do round atual).
  if (pattern.difficulty >= 3 && state.targetRounds < UNDYNE_UNDYING_STATS.maxRounds) {
    state.targetRounds = Math.min(UNDYNE_UNDYING_STATS.maxRounds, state.targetRounds + 1);
  } else if (pattern.difficulty <= 1 && state.targetRounds > UNDYNE_UNDYING_STATS.minRounds) {
    state.targetRounds = Math.max(UNDYNE_UNDYING_STATS.minRounds, state.round, state.targetRounds - 1);
  }
  state.targetRounds = Math.min(
    UNDYNE_UNDYING_STATS.maxRounds,
    Math.max(UNDYNE_UNDYING_STATS.minRounds, state.targetRounds)
  );

  state.history.push(pattern.id);
  state.lastDifficulty = pattern.difficulty;
  state.lastSoulMode = pattern.soulMode;

  return {
    pattern,
    bullets: pattern.build(intensity, turnSeed),
    intensity,
    limitReached: isUndyingRoundLimitReached(state),
  };
}

export const UNDYNE_GENOCIDE_DEATH_LINES: readonly ChoreographedDeathLine[] = [
  { text: '...Hah...', speaker: 'Undyne', phase: 'stagger' },
  { text: 'Então... foi isso...', speaker: 'Undyne', phase: 'stagger' },
  { text: 'Eu realmente achei...', speaker: 'Undyne', phase: 'fade_magic' },
  { text: 'Achei que conseguiria proteger todo mundo.', speaker: 'Undyne', phase: 'fade_magic' },
  { text: 'Alphys...', speaker: 'Undyne', phase: 'memory' },
  { text: 'Você conseguiu levar todos para longe daqui?', speaker: 'Undyne', phase: 'memory' },
  { text: 'Espero que sim.', speaker: 'Undyne', phase: 'memory' },
  { text: 'Meu povo...', speaker: 'Undyne', phase: 'hope' },
  { text: 'Continuem vivendo.', speaker: 'Undyne', phase: 'hope' },
  { text: 'Não importa o que aconteça.', speaker: 'Undyne', phase: 'hope' },
  { text: 'Não deixem que esse monstro tire tudo de vocês.', speaker: 'Undyne', phase: 'hope' },
  { text: '...', speaker: 'Undyne', phase: 'pause', pause: 0.7 },
  { text: 'Zack...', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'Você teria tentado conversar com ele até o último segundo.', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'Provavelmente teria dito que ainda existia esperança.', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'Você era um idiota...', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'Um idiota muito bom.', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'Desculpa por não ter conseguido proteger você.', speaker: 'Undyne', phase: 'zack_memory' },
  { text: 'E Blue...', speaker: 'Undyne', phase: 'blue_memory' },
  { text: 'Eu ainda espero que esteja vivo.', speaker: 'Undyne', phase: 'blue_memory' },
  { text: 'Se estiver...', speaker: 'Undyne', phase: 'blue_memory' },
  { text: 'Continue em frente.', speaker: 'Undyne', phase: 'blue_memory' },
  { text: 'Não deixe que isso termine aqui.', speaker: 'Undyne', phase: 'blue_memory' },
  { text: '...', speaker: 'Undyne', phase: 'pause', pause: 0.7 },
  { text: 'Eu queria ter sido uma heroína.', speaker: 'Undyne', phase: 'dissolve' },
  { text: 'Talvez... por um instante...', speaker: 'Undyne', phase: 'dissolve' },
  { text: 'Eu tenha conseguido.', speaker: 'Undyne', phase: 'dissolve' },
];

// =============================================================================
// 3. BLUE GENOCIDA — NOVO ENCERRAMENTO PÓS-GOLPE FINAL (ALUCINAÇÃO COM ZACK)
// =============================================================================
export const BLUE_GENOCIDE_ENDING_LINES: readonly ChoreographedDeathLine[] = [
  { text: '...Hah...', speaker: 'Blue', phase: 'hit_stagger' },
  { text: 'Droga...', speaker: 'Blue', phase: 'hit_stagger' },
  { text: 'Eu... ainda estou de pé?', speaker: 'Blue', phase: 'steady' },
  { text: '...', speaker: 'Blue', phase: 'pause', pause: 0.75 },
  { text: 'Zack?', speaker: 'Blue', phase: 'hallucination_appear' },
  { text: '...', speaker: 'Blue', phase: 'hallucination_appear', pause: 0.65 },
  { text: 'Não...', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Você não está aqui.', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Eu só...', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Eu só queria...', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: '...', speaker: 'Blue', phase: 'pause', pause: 0.6 },
  { text: 'Você sempre dizia que eu pensava demais.', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Que eu devia parar de tentar resolver tudo sozinho.', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Acho que você estava certo.', speaker: 'Blue', phase: 'hallucination_hold' },
  { text: 'Eu devia ter ficado com você.', speaker: 'Blue', phase: 'reach' },
  { text: 'Devia ter feito alguma coisa.', speaker: 'Blue', phase: 'reach' },
  { text: '...', speaker: 'Blue', phase: 'hallucination_fade', pause: 0.65 },
  { text: 'Zack...', speaker: 'Blue', phase: 'hallucination_fade' },
  { text: 'Espera...', speaker: 'Blue', phase: 'collapse' },
  { text: 'Não vai embora de novo...', speaker: 'Blue', phase: 'collapse' },
  { text: '...', speaker: 'Blue', phase: 'done', pause: 0.9 },
];

// =============================================================================
// 4. KID MONSTER — DIÁLOGOS OBRIGATÓRIOS DA ROTA GENOCIDA
// =============================================================================
export const KID_MONSTER_GENOCIDE_FIRST_LINES: readonly DialogueLine[] = [
  '...',
  'Você...',
  'Não devia estar aqui.',
  'A Undyne disse para ninguém se aproximar da estrada.',
  'Ela mandou todo mundo ir embora.',
  'Então... por que você voltou?',
  'Por favor, não chegue mais perto.',
].map((t) => ({
  text: `* ${t}`,
  speaker: 'Kid Monster',
  portrait: 'kid_worried' as const,
  voice: 'kid' as const,
}));

export const KID_MONSTER_GENOCIDE_EXTRA_LINES: readonly DialogueLine[] = [
  'Todo mundo está com medo.',
  'Minha família também foi embora.',
  'A Undyne disse que ficaria para nos proteger.',
  'Ela sempre faz isso...',
  'Ela sempre fica para trás.',
].map((t) => ({
  text: `* ${t}`,
  speaker: 'Kid Monster',
  portrait: 'kid_worried' as const,
  voice: 'kid' as const,
}));

export const KID_MONSTER_GENOCIDE_ZACK_DEAD_LINES: readonly DialogueLine[] = [
  '...',
  'Eu ouvi o que aconteceu.',
  'O Zack...',
  'Ele era amigo da Undyne.',
  'Ele sempre dizia que um dia seria um grande herói.',
  '...',
  'Ela vai ficar muito triste quando souber.',
  'Ou talvez já saiba.',
  'Por favor... não faça isso com ela também.',
].map((t) => ({
  text: `* ${t}`,
  speaker: 'Kid Monster',
  portrait: 'kid_worried' as const,
  voice: 'kid' as const,
}));

export const KID_MONSTER_GENOCIDE_UNDYING_LINES: readonly DialogueLine[] = [
  'O que foi essa luz?',
  'A Undyne...',
  'Ela ainda está lutando?',
  'Mesmo depois de tudo?',
  '...',
  'Ela não vai desistir.',
  'Eu sei que não vai.',
].map((t) => ({
  text: `* ${t}`,
  speaker: 'Kid Monster',
  portrait: 'kid_worried' as const,
  voice: 'kid' as const,
}));

// =============================================================================
// 5. LOJAS ABANDONADAS & DIÁLOGOS DE VENDEDORES NA GENOCIDA
// =============================================================================
export const GENOCIDE_QC_SHOP = {
  note: '"Please don\'t hurt my family."',
  registerGold: 40,
  items: [
    { id: 'nice_cream', label: 'Picolé Bonito (GRÁTIS)' },
    { id: 'cinnamon_bun', label: 'Pãozinho Canela (GRÁTIS)' },
    { id: 'tough_glove', label: 'Luva Resistente (GRÁTIS)' },
    { id: 'manly_bandanna', label: 'Bandana Corajosa (GRÁTIS)' },
  ],
} as const;

export const GENOCIDE_ALLEY_SHOP = {
  noteLines: [
    '"Alphys disse que precisávamos sair daqui."',
    '"Não sabemos o que está acontecendo lá fora."',
    '"Esperamos que todos consigam ficar seguros."',
  ],
  registerGold: 55,
  items: [
    { id: 'empty_gun', label: 'Pistola Vazia (GRÁTIS)' },
    { id: 'cowboy_hat', label: 'Chapéu de Caubói (GRÁTIS)' },
    { id: 'glamburger', label: 'Glamburguer MTT (GRÁTIS)' },
    { id: 'legendary_hero', label: 'Herói Lendário (GRÁTIS)' },
  ],
} as const;

export const GERSON_GENOCIDE_DIALOGUE_LINES: readonly string[] = [
  'Heh heh...',
  'Então é você.',
  'Já ouvi falar bastante sobre o que está acontecendo.',
  'Não é todo dia que alguém consegue assustar o Subsolo inteiro.',
  'Mas negócios são negócios.',
  'Se veio comprar alguma coisa, estou aqui.',
  'Só não espere que eu vá fingir que não sei o que você fez.',
];

export const BURGERPANTS_GENOCIDE_DIALOGUE_LINES: readonly string[] = [
  '...',
  'Você de novo.',
  'Ótimo.',
  'Porque aparentemente trabalhar em um restaurante abandonado não era estressante o suficiente.',
  'Só faça o que precisa fazer.',
  'Eu não ganho o bastante para morrer por causa disso.',
];
