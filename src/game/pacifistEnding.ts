import { classifyAct5Route } from './rules';
import { BattleBullet, EnemyId, StoryFlags } from './types';

/** Fonte única da verdade para exclusividade da Rota Verdadeira Pacifista. */
export function isTruePacifistEnding(flags: StoryFlags): boolean {
  return classifyAct5Route(flags) === 'true_pacifist';
}

// =============================================================================
// 1. NEW HOME — ENCONTROS NARRATIVOS EM FORMATO DE BATALHA (SEM COMBATE!)
// =============================================================================

export interface StoryEncounterBeat {
  speaker: string;
  text: string;
  mood?: 'normal' | 'sad' | 'happy' | 'shocked' | 'warm';
  pauseSec?: number;
}

export interface NewHomeStoryEncounterDef {
  id: string;
  bit: number;
  enemySprite: EnemyId;
  secondarySprite?: EnemyId;
  title: string;
  roomId: 'new_home_entry' | 'new_home_house' | 'new_home_basement_coffins';
  beats: StoryEncounterBeat[];
}

/**
 * 6 encontros narrativos distribuídos por New Home cobrindo os 13 momentos da
 * história de Asriel, da primeira criança humana, Asgore e Toriel.
 * Exclusivo da Verdadeira Pacifista. Nenhum dano, projétil, EXP, GOLD ou abate.
 */
export const NEW_HOME_STORY_ENCOUNTERS: NewHomeStoryEncounterDef[] = [
  {
    id: 'nh_story_1',
    bit: 1,
    enemySprite: 'froggit',
    secondarySprite: 'whimsun',
    title: 'Froggit & Whimsun',
    roomId: 'new_home_entry',
    beats: [
      {
        speaker: '',
        text: '* Um Froggit e um Whimsun surgem no meio do corredor dourado... mas guardam distância e sorriem com calma.',
        mood: 'normal',
      },
      {
        speaker: 'Froggit',
        text: '* "Ribbit... não viemos brigar, humana. É que faz muito tempo desde a última vez que alguém andou por aqui com esse olhar."',
        mood: 'warm',
      },
      {
        speaker: 'Whimsun',
        text: '* "S-se não for incomodar... a gente queria contar uma história antiga. Antes de tudo ficar tão quieto nesta cidade."',
        mood: 'normal',
      },
      {
        speaker: 'Froggit',
        text: '* "Há muito tempo, uma primeira criança humana caiu do céu lá nas Ruínas. Ninguém sabia o que fazer quando ela gritou por socorro."',
        mood: 'sad',
      },
      {
        speaker: 'Whimsun',
        text: '* "Quem ouviu primeiro foi o jovem príncipe Asriel. Ele correu até ela... e em vez de ter medo, ofereceu a própria mão."',
        mood: 'warm',
      },
    ],
  },
  {
    id: 'nh_story_2',
    bit: 2,
    enemySprite: 'moldsmal',
    secondarySprite: 'loox',
    title: 'Moldsmal & Loox',
    roomId: 'new_home_entry',
    beats: [
      {
        speaker: '',
        text: '* Moldsmal balança devagar sob a luz suave enquanto Loox observa você sem nenhuma hostilidade.',
        mood: 'normal',
      },
      {
        speaker: 'Loox',
        text: '* "Olha só pra você, escutando até um velho olho gigante. Então presta atenção: quando o príncipe trouxe aquela criança ao castelo..."',
        mood: 'normal',
      },
      {
        speaker: 'Moldsmal',
        text: '* "(Blorb... caloroso. A rainha e o rei acolheram a criança como se fosse da própria família.)"',
        mood: 'warm',
      },
      {
        speaker: 'Loox',
        text: '* "Asriel e o humano viraram inseparáveis. Corriam pelos jardins, riam das mesmas bobagens... parecia que o Subsolo inteiro tinha aprendido a sorrir de novo."',
        mood: 'happy',
      },
    ],
  },
  {
    id: 'nh_story_3',
    bit: 4,
    enemySprite: 'vegetoid',
    title: 'Vegetoid',
    roomId: 'new_home_house',
    beats: [
      {
        speaker: '',
        text: '* Perto da sala de estar, um Vegetoid ergue duas folhas cansadas, com um silêncio pesado no rosto.',
        mood: 'normal',
      },
      {
        speaker: 'Vegetoid',
        text: '* "Naquela época, a casa do rei vivia cheia de cheiro de chá, risadas e duas crianças aprontando pela cozinha..."',
        mood: 'happy',
      },
      {
        speaker: 'Vegetoid',
        text: '* "Até o dia em que a criança humana adoeceu de repente. Nenhuma erva, nenhuma magia, nada conseguia fazê-la melhorar."',
        mood: 'sad',
      },
      {
        speaker: 'Vegetoid',
        text: '* "No último suspiro, ela só fez um pedido bem baixinho: queria ver uma última vez as flores douradas da sua aldeia, lá na superfície."',
        mood: 'sad',
      },
    ],
  },
  {
    id: 'nh_story_4',
    bit: 8,
    enemySprite: 'snowdrake',
    secondarySprite: 'icecap',
    title: 'Snowdrake & Ice Cap',
    roomId: 'new_home_house',
    beats: [
      {
        speaker: '',
        text: '* Dois rostos familiares de Snowdin esperam no corredor dos quartos — sem piadas frias desta vez.',
        mood: 'normal',
      },
      {
        speaker: 'Ice Cap',
        text: '* "...Sem graça nenhum hoje. Até meu chapéu parece pesado perto desta parte da história."',
        mood: 'sad',
      },
      {
        speaker: 'Snowdrake',
        text: '* "Quando a criança partiu, o coração de Asriel se partiu junto. Ele absorveu a ALMA humana para realizar aquele último desejo."',
        mood: 'sad',
      },
      {
        speaker: 'Snowdrake',
        text: '* "Aquele novo ser atravessou a Barreira carregando o corpo do amigo... e pisou na superfície, sob o sol de verdade, até encontrar um campo de flores douradas."',
        mood: 'warm',
      },
    ],
  },
  {
    id: 'nh_story_5',
    bit: 16,
    enemySprite: 'vulkin',
    title: 'Vulkin',
    roomId: 'new_home_basement_coffins',
    beats: [
      {
        speaker: '',
        text: '* Vulkin permanece quieto diante da fileira de caixões. Suas faíscas brilham num tom laranja bem baixo.',
        mood: 'sad',
      },
      {
        speaker: 'Vulkin',
        text: '* "Os humanos da vila olharam para o monstro segurando a criança... e acharam que ele a tinha machucado."',
        mood: 'sad',
      },
      {
        speaker: 'Vulkin',
        text: '* "Eles atacaram com tudo o que tinham. Golpe atrás de golpe. Asriel tinha poder pra destruir a vila inteira num piscar de olhos..."',
        mood: 'shocked',
      },
      {
        speaker: 'Vulkin',
        text: '* "...mas ele só sorriu com tristeza, não revidou uma única vez, e voltou ferido para casa carregando o amigo até o jardim do rei."',
        mood: 'sad',
      },
      {
        speaker: 'Vulkin',
        text: '* "Foi ali, sobre as flores douradas, que o pequeno príncipe virou poeira."',
        mood: 'sad',
      },
    ],
  },
  {
    id: 'nh_story_6',
    bit: 32,
    enemySprite: 'froggit',
    secondarySprite: 'loox',
    title: 'Moradores de New Home',
    roomId: 'new_home_basement_coffins',
    beats: [
      {
        speaker: '',
        text: '* Froggit e Loox reaparecem juntos perto da passagem dourada para encerrar a memória que todo o Subsolo carrega.',
        mood: 'sad',
      },
      {
        speaker: 'Loox',
        text: '* "Naquela noite, o reino perdeu dois filhos ao mesmo tempo. A dor virou desespero... e o desespero virou lei."',
        mood: 'sad',
      },
      {
        speaker: 'Froggit',
        text: '* "Tomado pelo luto, o rei Asgore declarou guerra aos humanos e jurou que reuniria sete ALMAS para quebrar a Barreira."',
        mood: 'sad',
      },
      {
        speaker: 'Loox',
        text: '* "Mas a rainha Toriel não suportou aquele decreto. Em silêncio, ela deixou o trono e partiu para as Ruínas, esperando proteger qualquer criança que caísse."',
        mood: 'sad',
      },
      {
        speaker: 'Froggit',
        text: '* "...Você é a primeira humana que fez o Subsolo acreditar que talvez exista outro final. Obrigado por nos ouvir, criança."',
        mood: 'warm',
      },
    ],
  },
];

export function getNewHomeStoryEncounter(id: string): NewHomeStoryEncounterDef | null {
  return NEW_HOME_STORY_ENCOUNTERS.find((e) => e.id === id) ?? null;
}

// =============================================================================
// 2. ASGORE PACIFISTA — TELEGRÁFICOS, PADRÕES ESCALONADOS & MURALHA DE CHAMAS
// =============================================================================

export type AsgoreTelegraphKind = 'none' | 'cyan_sweep' | 'orange_sweep' | 'fire_hand' | 'flame_wall';

export interface AsgorePatternMeta {
  phase: 1 | 2 | 3;
  telegraphKind: AsgoreTelegraphKind;
  telegraphLabel: string;
  pose: 'hesitant' | 'calm' | 'fierce' | 'wall';
  isFlameWall: boolean;
  bullets: BattleBullet[];
}

/**
 * Gera padrões exclusivos para a luta Pacifista contra Asgore.
 * A rota Neutra continua utilizando spawnEnemyBullets('asgore_boss', ...) intacto.
 */
export function spawnAsgorePacifistBullets(
  box: { x: number; y: number; w: number; h: number },
  turnNumber: number,
  asgoreTalkCount: number,
  hpRatio: number,
  lastSoulX: number,
  lastSoulY: number
): AsgorePatternMeta {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const bullets: BattleBullet[] = [];
  const softened = asgoreTalkCount >= 2;
  const dmg = softened ? 7 : 10;

  // Progressão emocional: início hesitante -> intermediário variado -> final desesperado (Muralha de Chamas)
  const phase: 1 | 2 | 3 =
    turnNumber >= 6 || hpRatio <= 0.42 ? 3 : turnNumber >= 3 || hpRatio <= 0.72 ? 2 : 1;

  if (phase === 1) {
    const sub = turnNumber % 3;
    if (sub === 0) {
      // Fileiras curvas gentis de bolas de fogo vindas das mãos
      for (let i = 0; i < 8; i++) {
        const fromLeft = i % 2 === 0;
        const startX = fromLeft ? box.x + 4 : box.x + box.w - 4;
        const startY = box.y + 6 + Math.floor(i / 2) * 18;
        const dx = lastSoulX - startX;
        const dy = lastSoulY - startY;
        const len = Math.max(1, Math.hypot(dx, dy));
        const speed = 42;
        bullets.push({
          x: startX,
          y: startY,
          vx: (dx / len) * speed,
          vy: (dy / len) * speed,
          waveAmp: 12,
          waveFreq: 3.2,
          waveAxis: 'y',
          delay: 0.3 + Math.floor(i / 2) * 0.28,
          radius: 4.2,
          damage: dmg,
          kind: 'fire',
          age: 0,
          maxAge: 3.8,
          color: '#ffb84d',
        });
      }
      return {
        phase,
        telegraphKind: 'fire_hand',
        telegraphLabel: 'CHAMAS CURVAS',
        pose: 'hesitant',
        isFlameWall: false,
        bullets,
      };
    }

    if (sub === 1) {
      // Telegráfico azul: permaneça imóvel durante a varredura do tridente
      for (let i = 0; i < 2; i++) {
        bullets.push({
          x: box.x + box.w + 26 + i * 58,
          y: cy,
          vx: -58,
          vy: 0,
          delay: 0.45,
          radius: 6,
          w: 12,
          h: box.h - 6,
          shape: 'bone',
          rule: 'blue',
          damage: dmg,
          kind: 'trident_sweep',
          age: 0,
          maxAge: 3.9,
          color: '#38b6ff',
        });
      }
      return {
        phase,
        telegraphKind: 'cyan_sweep',
        telegraphLabel: 'AZUL — FIQUE PARADO!',
        pose: 'calm',
        isFlameWall: false,
        bullets,
      };
    }

    // Arcos de mão direcionados à posição anterior do jogador com margem justa
    for (let i = 0; i < 7; i++) {
      const ox = (i - 3) * 16;
      const sx = cx + ox;
      const sy = box.y - 6;
      const dx = lastSoulX - sx;
      const dy = lastSoulY - sy;
      const len = Math.max(1, Math.hypot(dx, dy));
      bullets.push({
        x: sx,
        y: sy,
        vx: (dx / len) * 44,
        vy: Math.max(28, (dy / len) * 44),
        delay: 0.25 + i * 0.14,
        radius: 4.2,
        damage: dmg,
        kind: 'fire_spiral',
        age: 0,
        maxAge: 3.8,
        color: '#ff9632',
      });
    }
    return {
      phase,
      telegraphKind: 'fire_hand',
      telegraphLabel: 'MÃOS EM CHAMAS',
      pose: 'hesitant',
      isFlameWall: false,
      bullets,
    };
  }

  if (phase === 2) {
    const sub = turnNumber % 3;
    if (sub === 0) {
      // Alternância clara: Azul (parado) -> Laranja (em movimento)
      bullets.push(
        {
          x: box.x + box.w + 22,
          y: cy,
          vx: -64,
          vy: 0,
          delay: 0.45,
          radius: 6,
          w: 12,
          h: box.h - 6,
          shape: 'bone',
          rule: 'blue',
          damage: dmg,
          kind: 'trident_sweep',
          age: 0,
          maxAge: 3.8,
          color: '#38b6ff',
        },
        {
          x: box.x - 22,
          y: cy,
          vx: 64,
          vy: 0,
          delay: 1.55,
          radius: 6,
          w: 12,
          h: box.h - 6,
          shape: 'bone',
          rule: 'orange',
          damage: dmg,
          kind: 'trident_sweep',
          age: 0,
          maxAge: 4.1,
          color: '#ff9632',
        }
      );
      return {
        phase,
        telegraphKind: 'orange_sweep',
        telegraphLabel: 'AZUL: PARAR | LARANJA: MOVER',
        pose: 'fierce',
        isFlameWall: false,
        bullets,
      };
    }

    if (sub === 1) {
      // Formação em espiral que se fecha com brecha clara
      const arms = 2;
      const perArm = 6;
      for (let aIdx = 0; aIdx < arms; aIdx++) {
        for (let i = 0; i < perArm; i++) {
          const angle = aIdx * Math.PI + i * 0.48 + turnNumber * 0.4;
          const r = 64;
          bullets.push({
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * (r * 0.8),
            vx: -Math.cos(angle) * 32,
            vy: -Math.sin(angle) * 26,
            accelX: Math.sin(angle) * 10,
            accelY: -Math.cos(angle) * 8,
            delay: i * 0.16,
            radius: 4.2,
            damage: dmg,
            kind: 'fire_spiral',
            age: 0,
            maxAge: 3.8,
            color: i % 2 === 0 ? '#ffcf66' : '#ff7b29',
          });
        }
      }
      return {
        phase,
        telegraphKind: 'fire_hand',
        telegraphLabel: 'ESPIRAL REAL',
        pose: 'fierce',
        isFlameWall: false,
        bullets,
      };
    }

    // Anéis de fogo que avançam pelo campo
    for (let ring = 0; ring < 2; ring++) {
      const gap = (turnNumber + ring * 4) % 8;
      for (let i = 0; i < 8; i++) {
        if (i === gap || i === (gap + 1) % 8) continue;
        const a = (i / 8) * Math.PI * 2 + ring * 0.35;
        bullets.push({
          x: cx + Math.cos(a) * 62,
          y: cy + Math.sin(a) * 48,
          vx: -Math.cos(a) * 33,
          vy: -Math.sin(a) * 28,
          delay: ring * 0.85,
          radius: 4.4,
          damage: dmg,
          kind: 'fire',
          age: 0,
          maxAge: 3.8,
          color: ring === 0 ? '#ffe44d' : '#ff5f2e',
        });
      }
    }
    return {
      phase,
      telegraphKind: 'fire_hand',
      telegraphLabel: 'ANÉIS DE FOGO',
      pose: 'fierce',
      isFlameWall: false,
      bullets,
    };
  }

  // FASE 3 — Desespero do Rei: inclui o ataque especial original "Muralha de Chamas"!
  const isWallTurn = turnNumber % 2 === 0;
  if (isWallTurn) {
    // MURALHA DE CHAMAS (progressiva em 3 ondas com corredores seguros claros)
    const lanes = 7;
    const laneH = (box.h - 14) / lanes;
    const safeLanes = [1 + (turnNumber % 3), 4 - (turnNumber % 2), 2 + ((turnNumber + 1) % 3)];
    for (let wave = 0; wave < 3; wave++) {
      const fromLeft = wave % 2 === 0;
      const safe = safeLanes[wave];
      for (let l = 0; l < lanes; l++) {
        if (l === safe || l === safe + 1) continue; // corredor seguro duplo (justo e legível!)
        const ly = box.y + 10 + l * laneH + laneH * 0.5;
        for (let col = 0; col < 2; col++) {
          bullets.push({
            x: fromLeft ? box.x - 14 - col * 11 : box.x + box.w + 14 + col * 11,
            y: ly,
            vx: fromLeft ? 54 + wave * 6 : -(54 + wave * 6),
            vy: 0,
            waveAmp: 2.2,
            waveFreq: 7,
            waveAxis: 'y',
            delay: 0.65 + wave * 0.92 + col * 0.08,
            radius: 4.8,
            damage: dmg + 1,
            kind: 'fire',
            age: 0,
            maxAge: 4.5,
            color: col === 0 ? '#ffe44d' : '#ff4d2e',
          });
        }
      }
    }
    return {
      phase,
      telegraphKind: 'flame_wall',
      telegraphLabel: 'MURALHA DE CHAMAS!',
      pose: 'wall',
      isFlameWall: true,
      bullets,
    };
  }

  // Sequência combinada final: cortina de fogo + varredura laranja + faíscas ascendentes
  const safeCol = 2 + (turnNumber % 3);
  for (let i = 0; i < 8; i++) {
    if (i === safeCol || i === safeCol + 1) continue;
    bullets.push({
      x: box.x + 10 + i * 15,
      y: box.y - 6 - (i % 2) * 10,
      vx: 0,
      vy: 48,
      delay: 0.35 + (i % 3) * 0.14,
      radius: 4.2,
      damage: dmg,
      kind: 'fire',
      age: 0,
      maxAge: 3.9,
      color: '#ff9632',
    });
  }
  bullets.push({
    x: box.x + box.w + 20,
    y: cy,
    vx: -66,
    vy: 0,
    delay: 1.15,
    radius: 6,
    w: 11,
    h: box.h - 6,
    shape: 'bone',
    rule: 'orange',
    damage: dmg,
    kind: 'trident_sweep',
    age: 0,
    maxAge: 4.0,
    color: '#ff9632',
  });
  return {
    phase,
    telegraphKind: 'orange_sweep',
    telegraphLabel: 'LARANJA — MOVA-SE!',
    pose: 'fierce',
    isFlameWall: false,
    bullets,
  };
}

// =============================================================================
// 3. ASRIEL — ATAQUES EXPANDIDOS (FASE 1, FASE 2, SEQUÊNCIA FINAL)
// =============================================================================

export interface AsrielBurstSeed {
  x: number;
  y: number;
  explodeAt: number;
  color: string;
}

export function spawnAsrielExpandedBullets(
  phase: 1 | 2 | 3 | 4,
  box: { x: number; y: number; w: number; h: number },
  turnNumber: number,
  finalSeqStep: number
): { bullets: BattleBullet[]; label: string; finalSubMode?: 'comets_big' | 'comets_weak' | 'fire_miss' | 'hyper_beam' } {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const palette = ['#ff66b2', '#ffe44d', '#5cf2ff', '#a8ff78', '#d699ff'];
  const bullets: BattleBullet[] = [];

  if (phase === 1) {
    const sub = turnNumber % 5;
    if (sub === 0) {
      // Star Blazing — grandes estrelas que entram e explodem em padrões radiais
      for (let i = 0; i < 4; i++) {
        const sx = box.x + 22 + ((i * 34 + turnNumber * 13) % (box.w - 40));
        const sy = box.y - 8 - i * 8;
        const col = palette[i % palette.length];
        bullets.push({
          x: sx,
          y: sy,
          vx: (i % 2 === 0 ? 12 : -12),
          vy: 42,
          delay: i * 0.28,
          radius: 5.5,
          damage: 7,
          kind: 'star_blazing',
          age: 0,
          maxAge: 1.5 + i * 0.28,
          color: col,
        });
        // Explosão radial de mini-estrelas
        const ex = sx + (i % 2 === 0 ? 12 : -12) * 0.9;
        const ey = Math.min(box.y + box.h - 14, sy + 42 * 0.95);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + i * 0.3;
          bullets.push({
            x: ex,
            y: ey,
            vx: Math.cos(ang) * 44,
            vy: Math.sin(ang) * 38,
            delay: 0.95 + i * 0.28,
            radius: 3.4,
            damage: 6,
            kind: 'star_blazing',
            age: 0,
            maxAge: 3.4 + i * 0.28,
            color: palette[(i + k) % palette.length],
          });
        }
      }
      return { bullets, label: 'STAR BLAZING' };
    }
    if (sub === 1) {
      // Magia de Fogo Celestial
      for (let i = 0; i < 10; i++) {
        const left = i % 2 === 0;
        bullets.push({
          x: left ? box.x - 8 : box.x + box.w + 8,
          y: box.y + 8 + i * 6.8,
          vx: left ? 54 : -54,
          vy: Math.sin(i * 1.1) * 18,
          delay: i * 0.14,
          radius: 4.2,
          damage: 7,
          kind: 'fire_spiral',
          age: 0,
          maxAge: 3.9,
          color: i % 2 === 0 ? '#ffe44d' : '#ff66b2',
        });
      }
      return { bullets, label: 'CHAMA DO CAOS' };
    }
    if (sub === 2) {
      // Shocker Breaker — raios telegráficos coloridos
      for (let i = 0; i < 6; i++) {
        const rx = box.x + 14 + ((i * 23 + turnNumber * 17) % (box.w - 28));
        bullets.push({
          x: rx,
          y: box.y - 16,
          vx: 0,
          vy: 124,
          delay: 0.45 + i * 0.3,
          radius: 5.5,
          w: 11,
          h: 36,
          shape: 'bone',
          damage: 8,
          kind: 'lightning',
          age: 0,
          maxAge: 3.9,
          color: palette[i % palette.length],
        });
      }
      return { bullets, label: 'SHOCKER BREAKER' };
    }
    if (sub === 3) {
      // Projéteis em forma de diamante cruzando a arena
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + turnNumber * 0.5;
        bullets.push({
          x: cx + Math.cos(a) * 62,
          y: cy + Math.sin(a) * 48,
          vx: -Math.cos(a) * 34,
          vy: -Math.sin(a) * 28,
          accelX: Math.sin(a) * 16,
          accelY: -Math.cos(a) * 12,
          delay: i * 0.08,
          radius: 4.5,
          damage: 7,
          kind: 'crystal',
          age: 0,
          maxAge: 3.8,
          color: palette[i % palette.length],
        });
      }
      return { bullets, label: 'PRISMA ESTELAR' };
    }
    // Chaos Saber — cortes de espada alternados
    for (let s = 0; s < 5; s++) {
      const fromLeft = s % 2 === 0;
      bullets.push({
        x: fromLeft ? box.x - 16 : box.x + box.w + 16,
        y: box.y + 12 + s * 14,
        vx: fromLeft ? 78 : -78,
        vy: 0,
        delay: 0.3 + s * 0.32,
        radius: 5,
        w: 22,
        h: 6,
        shape: 'bone',
        damage: 8,
        kind: 'sword_slash',
        age: 0,
        maxAge: 3.9,
        color: s % 2 === 0 ? '#d699ff' : '#ffffff',
      });
    }
    return { bullets, label: 'CHAOS SABER' };
  }

  if (phase === 2) {
    const sub = turnNumber % 3;
    if (sub === 0) {
      // Ondas de cometas coloridos atravessando a arena em arco
      for (let i = 0; i < 12; i++) {
        bullets.push({
          x: box.x - 14 - (i % 4) * 14,
          y: box.y + 6 + (i % 6) * 12,
          vx: 66 + (i % 3) * 8,
          vy: 14,
          waveAmp: 8,
          waveFreq: 4,
          waveAxis: 'y',
          delay: Math.floor(i / 2) * 0.24,
          radius: 4.8,
          damage: 8,
          kind: 'star_blazing',
          age: 0,
          maxAge: 4.0,
          color: palette[i % palette.length],
        });
      }
      return { bullets, label: 'ONDA DE COMETAS' };
    }
    if (sub === 1) {
      // Padrões prismáticos + raios alternados
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + turnNumber * 0.3;
        bullets.push({
          x: cx + Math.cos(a) * 64,
          y: cy + Math.sin(a) * 50,
          vx: -Math.cos(a) * 40,
          vy: -Math.sin(a) * 34,
          radius: 4.6,
          damage: 8,
          kind: 'crystal',
          age: 0,
          maxAge: 3.8,
          color: palette[i % palette.length],
        });
      }
      for (let l = 0; l < 4; l++) {
        bullets.push({
          x: box.x + 18 + l * 30,
          y: box.y - 18,
          vx: 0,
          vy: 120,
          delay: 0.7 + l * 0.34,
          radius: 5.5,
          w: 10,
          h: 36,
          shape: 'bone',
          damage: 8,
          kind: 'lightning',
          age: 0,
          maxAge: 3.9,
          color: '#ffe44d',
        });
      }
      return { bullets, label: 'JUÍZO PRISMÁTICO' };
    }
    // Cortes de energia diagonais + rajada celestial
    for (let s = 0; s < 4; s++) {
      const left = s % 2 === 0;
      bullets.push({
        x: left ? box.x - 16 : box.x + box.w + 16,
        y: box.y + 14 + s * 18,
        vx: left ? 82 : -82,
        vy: left ? 8 : -8,
        delay: 0.25 + s * 0.28,
        radius: 5,
        w: 24,
        h: 7,
        shape: 'bone',
        damage: 8,
        kind: 'sword_slash',
        age: 0,
        maxAge: 3.9,
        color: palette[s % palette.length],
      });
    }
    for (let e = 0; e < 6; e++) {
      bullets.push({
        x: box.x + 16 + e * 22,
        y: box.y - 8,
        vx: 0,
        vy: 50,
        delay: 0.5 + e * 0.14,
        radius: 4.2,
        damage: 7,
        kind: 'star_blazing',
        age: 0,
        maxAge: 3.9,
        color: palette[(e + 2) % palette.length],
      });
    }
    return { bullets, label: 'TEMPESTADE CELESTIAL' };
  }

  if (phase === 3) {
    // Anel das Almas Perdidas (enquanto o jogador seleciona cada grupo)
    const gap = turnNumber % 9;
    for (let i = 0; i < 9; i++) {
      if (i === gap) continue;
      const a = (i / 9) * Math.PI * 2 + turnNumber * 0.35;
      bullets.push({
        x: cx + Math.cos(a) * 58,
        y: cy + Math.sin(a) * 46,
        vx: -Math.cos(a) * 33,
        vy: -Math.sin(a) * 29,
        radius: 4.4,
        damage: 7,
        kind: 'star_blazing',
        age: 0,
        maxAge: 3.8,
        color: palette[i % palette.length],
      });
    }
    bullets.push({
      x: box.x + 20 + ((turnNumber * 29) % (box.w - 40)),
      y: box.y - 8,
      vx: 0,
      vy: 34,
      radius: 5,
      damage: 0,
      kind: 'heal_pellet',
      age: 0,
      maxAge: 4.0,
      color: '#44e064',
    });
    return { bullets, label: 'ECOS DAS ALMAS PERDIDAS' };
  }

  // FASE 4 — Sequência final de 4 atos dramáticos (sem Game Over possível!)
  if (finalSeqStep === 0) {
    // 1. Grande onda de cometas
    for (let i = 0; i < 14; i++) {
      bullets.push({
        x: box.x - 16 - (i % 5) * 14,
        y: box.y + 8 + ((i * 11) % (box.h - 16)),
        vx: 72,
        vy: (i % 2 === 0 ? 1 : -1) * 10,
        delay: Math.floor(i / 2) * 0.18,
        radius: 4.8,
        damage: 6,
        kind: 'star_blazing',
        age: 0,
        maxAge: 4.0,
        color: palette[i % palette.length],
      });
    }
    return { bullets, label: 'ÚLTIMA ONDA DE COMETAS', finalSubMode: 'comets_big' };
  }

  if (finalSeqStep === 1) {
    // 2. Segunda onda mais fraca / hesitante
    for (let i = 0; i < 7; i++) {
      bullets.push({
        x: box.x + box.w + 12 + i * 16,
        y: box.y + 12 + ((i * 19) % (box.h - 24)),
        vx: -34,
        vy: 0,
        delay: i * 0.25,
        radius: 4,
        damage: 4,
        kind: 'star_blazing',
        age: 0,
        maxAge: 4.0,
        color: '#b8dcff',
      });
    }
    return { bullets, label: 'COMETAS EXAUSTOS', finalSubMode: 'comets_weak' };
  }

  if (finalSeqStep === 2) {
    // 3. Magia de fogo que deliberadamente desvia e erra a alma do jogador
    for (let i = 0; i < 10; i++) {
      const upper = i % 2 === 0;
      bullets.push({
        x: box.x + 12 + i * 12,
        y: upper ? box.y + 6 : box.y + box.h - 6,
        vx: (i % 2 === 0 ? 1 : -1) * 14,
        vy: upper ? -18 : 18,
        delay: i * 0.14,
        radius: 4.2,
        damage: 0,
        kind: 'fire',
        age: 0,
        maxAge: 3.4,
        color: '#ffe0b8',
      });
    }
    return { bullets, label: 'ELE NÃO CONSEGUE MAIS ATACAR...', finalSubMode: 'fire_miss' };
  }

  // 4. Ataque final de energia gigantesca — sequência controlada cinematográfica (zero Game Over!)
  return { bullets: [], label: 'TODO O PODER RESTANTE', finalSubMode: 'hyper_beam' };
}

// =============================================================================
// 4. AS ALMAS PERDIDAS — QUATRO MINI-BATALHAS JOGÁVEIS
// =============================================================================

export type LostSoulGroupId = 'toriel_asgore' | 'undyne' | 'alphys' | 'blue_zack';

export interface LostSoulActDef {
  id: string;
  label: string;
  reply: string;
  progress: number;
}

export interface LostSoulGroupDef {
  id: LostSoulGroupId;
  bit: number;
  name: string;
  introLines: string[];
  acts: LostSoulActDef[];
  rescuedLines: string[];
  themeColor: string;
  soulMode: 'red' | 'green' | 'blue';
}

export const LOST_SOUL_GROUPS: Record<LostSoulGroupId, LostSoulGroupDef> = {
  toriel_asgore: {
    id: 'toriel_asgore',
    bit: 1,
    name: 'Toriel & Asgore',
    themeColor: '#ff9e4a',
    soulMode: 'red',
    introLines: [
      '* Duas silhuetas sombrias erguem labaredas entrelaçadas: o rosto de Toriel e o de Asgore estão cobertos por nuvens de memória.',
      '* "...Criança, fique longe... / ...Não há outro jeito para o nosso povo..."',
    ],
    acts: [
      {
        id: 'recall_pie',
        label: 'Lembrar o Chá e a Torta',
        reply: '* Você fala sobre o cheiro de canela na lareira e as xícaras de chá dourado. As chamas baixam um pouco.',
        progress: 1,
      },
      {
        id: 'recall_mercy',
        label: 'Segurar as Mãos Deles',
        reply: '* Você lembra que nenhum dos dois precisa carregar a dor de ontem sozinho. Um brilho quente dissipa a sombra!',
        progress: 1,
      },
    ],
    rescuedLines: [
      '* Toriel: "...Minha pequena...?! Eu me lembro! Você nos mostrou a paz!"',
      '* Asgore: "Criança... obrigado por lembrar meu coração de quem eu realmente sou."',
    ],
  },
  undyne: {
    id: 'undyne',
    bit: 2,
    name: 'Undyne',
    themeColor: '#38d8ff',
    soulMode: 'green',
    introLines: [
      '* Uma sombra armada de lanças azuis bate o pé no chão com fúria!',
      '* "Sai da frente, humana!! Eu não lembro seu nome, mas sei que tenho que te deter!"',
    ],
    acts: [
      {
        id: 'recall_spaghetti',
        label: 'Citar a Aula de Cozinha',
        reply: '* Você lembra a cozinha pegando fogo e o entusiasmo absurdo dela com macarrão! Undyne hesita: "H-hã...?"',
        progress: 1,
      },
      {
        id: 'recall_friends',
        label: 'Gritar: "SOMOS AMIGAS!"',
        reply: '* Você levanta a voz com toda a coragem que aprendeu com ela. As lanças param no ar e viram luz!',
        progress: 1,
      },
    ],
    rescuedLines: [
      '* Undyne: "GAH!! MINHA MELHOR AMIGA!! Eu quase acertei você — valeu por nunca fugir!"',
    ],
  },
  alphys: {
    id: 'alphys',
    bit: 4,
    name: 'Alphys',
    themeColor: '#ffe44d',
    soulMode: 'red',
    introLines: [
      '* Drones trêmulos sobrevoam uma silhueta curvada atrás de monitores piscantes!',
      '* "E-eu estraguei tudo... n-não olha pra mim! É mais seguro se eu ficar aqui no escuro!"',
    ],
    acts: [
      {
        id: 'listen_truth',
        label: 'Dizer que Você Perdoa',
        reply: '* Você avisa que a verdade no laboratório não mudou o carinho que todos sentem por ela. Um drone para de atirar.',
        progress: 1,
      },
      {
        id: 'remind_hero',
        label: 'Agradecer pela Ajuda',
        reply: '* Você lembra cada ligação, cada guia e a coragem dela de reunir os amigos. A luz dourada volta aos óculos de Alphys!',
        progress: 1,
      },
    ],
    rescuedLines: [
      '* Alphys: "F-Frisk... você não foi embora mesmo sabendo de tudo. Obrigada por me puxar de volta!"',
    ],
  },
  blue_zack: {
    id: 'blue_zack',
    bit: 8,
    name: 'Blue & Zack',
    themeColor: '#5cf2ff',
    soulMode: 'blue',
    introLines: [
      '* Duas sombras ficam lado a lado: um cachecol vermelho ao vento e dois olhos azuis cansados.',
      '* Zack: "E-eu devia capturar você... não?" / Blue: "...esquece o roteiro. só não dá mais um passo."',
    ],
    acts: [
      {
        id: 'recall_zack',
        label: 'Imitar a Pose do Zack',
        reply: '* Você faz a pose heroica mais exagerada de Snowdin! Zack solta um suspiro surpreso: "Ei... esse é o MEU estilo!!"',
        progress: 1,
      },
      {
        id: 'recall_blue',
        label: 'Falar das Piadas do Blue',
        reply: '* Você lembra dos cookies em Hotland e das conversas no Grillby\'s. Blue pisca devagar: "...heh. é, a gente lembra disso."',
        progress: 1,
      },
      {
        id: 'hug_brothers',
        label: 'Reunir os Dois Irmãos',
        reply: '* Você coloca o cachecol de Zack e o capuz de Blue lado a lado! A energia azul e laranja se desfaz em brilho quente!',
        progress: 1,
      },
    ],
    rescuedLines: [
      '* Zack: "EU SABIA!! NINGUÉM VENCE O PODER DA AMIZADE DE VERDADE!!"',
      '* Blue Natsuki: "...boa, pirralha. agora só falta puxar aquele garoto de volta pra gente."',
    ],
  },
};

export const LOST_SOUL_ORDER: LostSoulGroupId[] = ['toriel_asgore', 'undyne', 'alphys', 'blue_zack'];

export function getLostSoulIdForAct(actId: string): LostSoulGroupId | null {
  if (actId === 'save_toriel_asgore') return 'toriel_asgore';
  if (actId === 'save_undyne') return 'undyne';
  if (actId === 'save_alphys') return 'alphys';
  if (actId === 'save_blue_zack') return 'blue_zack';
  return null;
}

export function spawnLostSoulBullets(
  groupId: LostSoulGroupId,
  box: { x: number; y: number; w: number; h: number },
  step: number
): BattleBullet[] {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const bullets: BattleBullet[] = [];

  if (groupId === 'toriel_asgore') {
    // Magia de fogo dupla: ondas douradas e laranjas que se cruzam com clareza
    for (let i = 0; i < 8; i++) {
      const fromLeft = i % 2 === 0;
      bullets.push({
        x: fromLeft ? box.x - 8 : box.x + box.w + 8,
        y: box.y + 10 + i * 7.5,
        vx: fromLeft ? 48 : -48,
        vy: Math.sin(i + step) * 14,
        delay: Math.floor(i / 2) * 0.24,
        radius: 4.2,
        damage: 6,
        kind: 'fire',
        age: 0,
        maxAge: 3.6,
        color: fromLeft ? '#ffe44d' : '#ff7b29',
      });
    }
    return bullets;
  }

  if (groupId === 'undyne') {
    // Lanças rítmicas vindas de 4 direções (sensação da alma verde)
    const dirs = [
      { x: cx, y: box.y - 12, vx: 0, vy: 58 },
      { x: cx, y: box.y + box.h + 12, vx: 0, vy: -58 },
      { x: box.x - 12, y: cy, vx: 58, vy: 0 },
      { x: box.x + box.w + 12, y: cy, vx: -58, vy: 0 },
    ];
    for (let i = 0; i < 6; i++) {
      const d = dirs[(i + step) % dirs.length];
      bullets.push({
        x: d.x,
        y: d.y,
        vx: d.vx,
        vy: d.vy,
        delay: 0.28 + i * 0.36,
        radius: 4.5,
        damage: 6,
        kind: 'spear',
        age: 0,
        maxAge: 3.8,
        color: i % 2 === 0 ? '#38d8ff' : '#ffe44d',
      });
    }
    return bullets;
  }

  if (groupId === 'alphys') {
    // Ataques tecnológicos próprios: drones com rajadas diagonais & varreduras de scanner
    for (let i = 0; i < 3; i++) {
      const dx = box.x + 24 + i * 44;
      bullets.push({
        x: dx,
        y: box.y - 6,
        vx: (i - 1) * 14,
        vy: 38,
        delay: i * 0.26,
        radius: 4.5,
        damage: 5,
        kind: 'orb',
        age: 0,
        maxAge: 3.6,
        color: '#ffe44d',
      });
    }
    // Pulsos horizontais de scanner (não é cópia de Mettaton!)
    for (let j = 0; j < 4; j++) {
      const left = j % 2 === 0;
      bullets.push({
        x: left ? box.x - 10 : box.x + box.w + 10,
        y: box.y + 18 + j * 14,
        vx: left ? 52 : -52,
        vy: 0,
        delay: 0.45 + j * 0.34,
        radius: 4,
        w: 18,
        h: 4,
        shape: 'bone',
        damage: 5,
        kind: 'lightning',
        age: 0,
        maxAge: 3.8,
        color: j % 2 === 0 ? '#78f5ff' : '#ffcf66',
      });
    }
    return bullets;
  }

  // Blue & Zack: identidades distintas — Zack lança ossos brancos saltáveis; Blue adiciona ossos azuis e laranjas!
  const floorY = box.y + box.h - 11;
  // Ossos brancos baixos (pulo de Zack)
  for (let i = 0; i < 2; i++) {
    bullets.push({
      x: box.x + box.w + 16 + i * 54,
      y: floorY,
      vx: -54,
      vy: 0,
      delay: 0.2 + i * 0.2,
      radius: 4,
      w: 8,
      h: 18,
      shape: 'bone',
      damage: 5,
      kind: 'bone',
      age: 0,
      maxAge: 4.0,
      color: '#ffffff',
    });
  }
  // Osso azul (parar!) e osso laranja (mover!) característicos do estilo tático de Blue
  bullets.push(
    {
      x: box.x - 18,
      y: cy + 8,
      vx: 56,
      vy: 0,
      delay: 0.9,
      radius: 5,
      w: 9,
      h: box.h - 10,
      shape: 'bone',
      rule: 'blue',
      damage: 5,
      kind: 'bone',
      age: 0,
      maxAge: 4.2,
      color: '#38b6ff',
    },
    {
      x: box.x + box.w + 18,
      y: cy + 8,
      vx: -56,
      vy: 0,
      delay: 1.85,
      radius: 5,
      w: 9,
      h: box.h - 10,
      shape: 'bone',
      rule: 'orange',
      damage: 5,
      kind: 'bone',
      age: 0,
      maxAge: 4.2,
      color: '#ff9632',
    }
  );
  return bullets;
}

// =============================================================================
// 5. DIÁLOGOS DO DESFECHO VERDADEIRO (INTERVENÇÃO, ASRIEL KID, REENCONTRO,
//    BLUE & TORIEL, PÔR DO SOL E CRÉDITOS)
// =============================================================================

export interface ReunionBeat {
  speaker: string;
  text: string;
  focus: 'all' | 'toriel_asgore' | 'undyne_alphys' | 'blue_toriel' | 'blue_undyne' | 'zack_frisk';
  gesture?: 'approach' | 'hand_on_shoulder' | 'hug' | 'laugh' | 'wave' | 'blush';
}

export function getAsrielChildFarewellLines(): Array<{ speaker: string; text: string; expr: 'sad' | 'cry' | 'warm' | 'bye' }> {
  return [
    {
      speaker: 'Asriel Dreemurr',
      text: '* "...Frisk... eu não sei nem como olhar nos seus olhos depois de tudo o que eu fiz."',
      expr: 'sad',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Eu... eu achei que você era Chara. Por um tempo, eu só queria continuar lutando para nunca mais ter que dizer adeus..."',
      expr: 'cry',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Mas você não é Chara. Chara se foi há muito tempo... e você é quem ainda ficou do meu lado."',
      expr: 'sad',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "O mais estranho... é que com todas as almas dos monstros dentro de mim, eu pude sentir de novo. O carinho deles por você. O amor que eles têm uns pelos outros."',
      expr: 'warm',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Eu fiz tanta coisa horrível como Flowey... e mesmo assim você me deu um abraço? ...Obrigado por ser uma amiga de verdade."',
      expr: 'cry',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Logo eu não vou conseguir mais manter essa forma. Eu tenho tanto medo de voltar a ficar vazio... de esquecer como se ama alguém..."',
      expr: 'cry',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Mas agora eu sei o que é certo. Vou devolver todas as almas e usar o resto desse poder para quebrar a Barreira de uma vez por todas."',
      expr: 'warm',
    },
    {
      speaker: 'Asriel Dreemurr',
      text: '* "Quando eu voltar a ser uma flor... talvez seja melhor não dizer aos meus pais sobre mim. Cuida bem da mamãe e do papai por mim, Frisk."',
      expr: 'bye',
    },
  ];
}

/**
 * Reencontro animado após a destruição da Barreira + o PRIMEIRO encontro pessoal
 * entre Blue e Toriel (dinâmica estritamente maternal!) + reação positiva de Asgore
 * + coexistência da variação Blue & Undyne conforme flags.blueUndyneDateDone.
 */
export function getReunionAwakeningBeats(flags: StoryFlags): ReunionBeat[] {
  const dated = Boolean(flags.blueUndyneDateDone);
  return [
    {
      speaker: '',
      text: '* A luz quente da Sala do Trono desperta você devagar. Todos os seus amigos estão ajoelhados em volta, aliviados.',
      focus: 'all',
      gesture: 'approach',
    },
    {
      speaker: 'Toriel',
      text: '* "Frisk...! Graças aos céus, você acordou! Você está sentindo alguma dor? Tem certeza de que está bem mesmo?"',
      focus: 'toriel_asgore',
      gesture: 'approach',
    },
    {
      speaker: 'Asgore',
      text: '* "Que alívio imenso, criança... A Barreira finalmente se foi. O céu está esperando por todos nós."',
      focus: 'toriel_asgore',
      gesture: 'wave',
    },
    {
      speaker: 'Zack',
      text: '* "FRISK!! Você dormiu só por uns minutos, mas pareceu uma eternidade inteira! Eu quase fiz outro espaguete só pra te acordar pelo cheiro!"',
      focus: 'zack_frisk',
      gesture: 'laugh',
    },
    {
      speaker: 'Undyne',
      text: '* "NGAHHH! É isso aí!! Ninguém segura a gente agora! Quando chegarmos lá fora, vou comemorar levantando um pedregulho!"',
      focus: 'undyne_alphys',
      gesture: 'laugh',
    },
    {
      speaker: 'Alphys',
      text: '* "E-eu fiquei tão preocupada... mas funcionou, Frisk! A gente... a gente conseguiu mesmo!"',
      focus: 'undyne_alphys',
      gesture: 'wave',
    },
    // CENA ESSENCIAL: PRIMEIRO ENCONTRO PESSOAL ENTRE BLUE E TORIEL (DINÂMICA MATERNAL)
    {
      speaker: '',
      text: '* Por um segundo, a sala inteira fica um pouco mais calma. Toriel vira o olhar devagar... e para diante de Blue Natsuki.',
      focus: 'blue_toriel',
      gesture: 'approach',
    },
    {
      speaker: 'Toriel',
      text: '* "Espere um pouco... você é a voz por trás da porta das Ruínas, não é? Meu jovem amigo das piadas de \'toc-toc\'?"',
      focus: 'blue_toriel',
      gesture: 'approach',
    },
    {
      speaker: 'Blue Natsuki',
      text: '* "...e-eh. oi, senhora da porta. ou... rainha toriel. enfim, ao vivo a senhora é bem mais alta do que parecia pelo eco."',
      focus: 'blue_toriel',
      gesture: 'blush',
    },
    {
      speaker: 'Toriel',
      text: '* "Oh, céus... finalmente posso conhecer você pessoalmente! Ouvi tanto sobre como você ajudou a cuidar desta criança pelo caminho."',
      focus: 'blue_toriel',
      gesture: 'hand_on_shoulder',
    },
    {
      speaker: 'Toriel',
      text: '* "Venha cá, querido. Você também parece tão cansado... está se alimentando direito? Alguém precisa lembrar você de descansar às vezes!"',
      focus: 'blue_toriel',
      gesture: 'hug',
    },
    {
      speaker: 'Blue Natsuki',
      text: '* "...heh. calma lá, eu tô acostumado a improvisar... mas obrigado. sério. foi bom finalmente ver você fora de trás daquela pedra."',
      focus: 'blue_toriel',
      gesture: 'blush',
    },
    {
      speaker: 'Asgore',
      text: '* (Observando de perto com um sorriso tranquilo e feliz) "Faz tanto tempo desde que vi Tori sorrir com esse calor maternal... fico realmente feliz por vocês dois."',
      focus: 'toriel_asgore',
      gesture: 'wave',
    },
    // Variação coexistente de Blue & Undyne (respeita blueUndyneDateDone!)
    dated
      ? {
          speaker: 'Undyne',
          text: '* "EI, Blue! Nem tenta fingir que não ficou todo vermelho com o abraço da rainha! ...Mas sério, foi legal demais ver você sorrindo assim."',
          focus: 'blue_undyne',
          gesture: 'blush',
        }
      : {
          speaker: 'Undyne',
          text: '* "HA! Não sabia que você ficava sem piada na frente da rainha, velho amigo! Guarda um fôlego pro ar livre!"',
          focus: 'blue_undyne',
          gesture: 'laugh',
        },
    dated
      ? {
          speaker: 'Blue Natsuki',
          text: '* "...olha só quem fala, capitã. você quase chorou quando a barreira quebrou. vem cá, bora ver o sol juntos antes que eu mude de ideia."',
          focus: 'blue_undyne',
          gesture: 'blush',
        }
      : {
          speaker: 'Blue Natsuki',
          text: '* "heh, pode deixar. depois de tantos anos dentro dessa montanha, eu até topo uma caminhada de verdade lá fora."',
          focus: 'blue_undyne',
          gesture: 'wave',
        },
  ];
}

export interface SunsetLine {
  speaker: string;
  text: string;
  focus: 'all' | 'zack' | 'blue' | 'undyne' | 'alphys' | 'asgore' | 'toriel';
}

export function getSunsetDialogueLines(flags: StoryFlags): SunsetLine[] {
  const dated = Boolean(flags.blueUndyneDateDone);
  return [
    {
      speaker: '',
      text: '* O vento fresco da superfície move a grama dourada. Pela primeira vez em gerações, ninguém tem teto sobre a cabeça.',
      focus: 'all',
    },
    {
      speaker: 'Zack',
      text: '* "Blue!! OLHA ISSO! O Sol inteiro é gigante e não desliga nunca! Eu preciso contar pra todo mundo da Guarda — quer dizer, ex-Guarda!"',
      focus: 'zack',
    },
    {
      speaker: 'Blue Natsuki',
      text: '* "tecnicamente ele desliga à noite, zack. mas não esquenta... agora você vai ter todo o tempo do mundo pra aprender a dirigir aquele conversível vermelho."',
      focus: 'blue',
    },
    {
      speaker: 'Zack',
      text: '* "SÉRIO?! Mas eu só vou dirigir devagar quando você estiver tirando um cochilo no banco do lado, prometo!"',
      focus: 'zack',
    },
    dated
      ? {
          speaker: 'Undyne',
          text: '* "Ei, Blue... eu ainda não acredito que a gente saiu daquele terraço em Hotland direto pra ver o horizonte de verdade. Da próxima vez a gente leva um cobertor e vê o mar."',
          focus: 'undyne',
        }
      : {
          speaker: 'Undyne',
          text: '* "Ei, Blue! Ainda tá de pé nossa corrida até o oceano de verdade, né? Sem reclamar que o vento tá cansativo!"',
          focus: 'undyne',
        },
    dated
      ? {
          speaker: 'Blue Natsuki',
          text: '* "...só se você prometer não me jogar dentro da onda na primeira foto, capitã. ...mas é. eu vou junto."',
          focus: 'blue',
        }
      : {
          speaker: 'Blue Natsuki',
          text: '* "se você me deixar parar pra comer batata frita no caminho, eu penso no seu caso."',
          focus: 'blue',
        },
    {
      speaker: 'Alphys',
      text: '* "E-eu estava com tanto medo de que os humanos lá embaixo nos rejeitassem... mas ouvir vocês planejando o futuro faz meu coração acalmar."',
      focus: 'alphys',
    },
    {
      speaker: 'Undyne',
      text: '* "Ei, doutora! Se alguém torcer o nariz lá fora, vai ter que discutir comigo primeiro! E olha só — você já é a pessoa mais corajosa que eu conheço."',
      focus: 'undyne',
    },
    {
      speaker: 'Toriel',
      text: '* "Blue, querido... você continua bem aí na ponta? Se precisar de um lugar calmo para dormir quando chegarmos à cidade, há sempre uma cama pronta e torta no forno."',
      focus: 'toriel',
    },
    {
      speaker: 'Blue Natsuki',
      text: '* "...valeu mesmo, toriel. parece que conhecer você de verdade foi o melhor final que eu poderia ter imaginado."',
      focus: 'blue',
    },
    {
      speaker: 'Asgore',
      text: '* "O passado não pode ser apagado, Tori... mas olhar para todos vocês sob esta luz me dá esperança de recomeçarmos como amigos do mundo inteiro."',
      focus: 'asgore',
    },
    {
      speaker: 'Toriel',
      text: '* "Concordo, Asgore. Temos muito trabalho e muita gentileza para ensinar — e finalmente podemos fazer isso sem medo."',
      focus: 'toriel',
    },
    {
      speaker: 'Zack',
      text: '* "E antes de descer a colina... ei, Frisk! Todo mundo aqui quer saber o que você vai fazer agora!"',
      focus: 'zack',
    },
  ];
}

export interface CreditsCardDef {
  title: string;
  body: string;
  bubbleX: number;
  bubbleY: number;
  bubble: string;
}

export function getCreditsCards(flags: StoryFlags): CreditsCardDef[] {
  const dated = Boolean(flags.blueUndyneDateDone);
  const stayed = flags.torielStayChoice === 'stay';
  return [
    {
      title: 'ZACK & BLUE — ESTRADA ABERTA',
      body: 'Zack realizou o sonho de dirigir um conversível vermelho pela costa enquanto humanos acenam da calçada e Blue tira um cochilo satisfeito ao lado.',
      bubbleX: 196,
      bubbleY: 66,
      bubble: 'OI, SUPERFÍCIE!!',
    },
    {
      title: 'UNDYNE, ALPHYS & BLUE — PRAIA DO SOL',
      body: dated
        ? 'Depois do encontro em Hotland, os três vivem marcando fins de tarde na praia. Undyne impressiona as crianças humanas enquanto Blue e ela dividem um sorvete.'
        : 'Undyne enfim mostrou o oceano de verdade para Alphys e Blue — e ninguém quis ir embora antes do anoitecer.',
      bubbleX: 84,
      bubbleY: 56,
      bubble: 'OLHA ESSA ONDA!',
    },
    {
      title: 'TORIEL & ASGORE — ESCOLA E JARDIM',
      body: stayed
        ? 'Abriram uma escola cercada por flores douradas onde crianças humanas e monstros estudam juntas — com Frisk ajudando sempre que pode.'
        : 'Recomeçaram construindo uma escola cheia de flores e cheiro de torta, mantendo as portas sempre abertas caso Frisk queira visitar.',
      bubbleX: 70,
      bubbleY: 22,
      bubble: 'PROFESSORA TORIEL!',
    },
    {
      title: 'GERSON — LIVRARIA AO SOL',
      body: 'Gerson aproveita a liberdade lendo lendas do Subsolo numa praça arborizada para crianças humanas fascinadas por cada capítulo.',
      bubbleX: 170,
      bubbleY: 42,
      bubble: 'UAHA! OUTRA HISTÓRIA!',
    },
    {
      title: 'MONSTER KID — NOVOS AMIGOS',
      body: 'No campinho do bairro, Monster Kid finalmente descobriu o futebol com uma turma de crianças humanas — e cai rindo toda hora.',
      bubbleX: 140,
      bubbleY: 52,
      bubble: 'PASSA A BOLA!',
    },
    {
      title: 'RG 01 & RG 02 — SALVA-VIDAS E GUIA',
      body: 'A dupla da Guarda Real trocou a armadura quente por uniformes de faixa de pedestre e salva-vidas, guiando humanos e monstros em segurança.',
      bubbleX: 112,
      bubbleY: 42,
      bubble: 'TRÂNSITO LIVRE!',
    },
    {
      title: 'METTATON EX — TURNÊ MUNDIAL',
      body: 'Os palcos ao ar livre lotaram de fãs humanos e monstros balançando bastões luminosos sob o céu estrelado da superfície.',
      bubbleX: 186,
      bubbleY: 36,
      bubble: 'ARRASOU, METTATON!',
    },
    {
      title: 'GRILLBY & MUFFET — CAFÉS DA PRAÇA',
      body: 'Os dois abriram lojas frente a frente disputando clientes humanos... até todos rirem e pedirem para juntarem o cardápio num só lugar.',
      bubbleX: 102,
      bubbleY: 22,
      bubble: 'MELHOR LANCHE!',
    },
    {
      title: 'NAPSTABLOOK & SHYREN — FESTIVAL',
      body: 'A voz doce de Shyren e as batidas eletrônicas de Napstablook transformaram o parque noturno num festival onde todos dançam juntos.',
      bubbleX: 114,
      bubbleY: 22,
      bubble: 'ENCORE!!',
    },
    {
      title: 'FAMÍLIA CANINA — PARQUE DA CIDADE',
      body: 'Doggo, Dogamy, Dogaressa e Greater Dog conquistaram o bairro — e o pescoço de Lesser Dog cresceu até as nuvens de tanto cafuné humano!',
      bubbleX: 52,
      bubbleY: 64,
      bubble: 'QUE FOFO! +CAFUNÉ!',
    },
    {
      title: 'TEMMIE, NICE CREAM & BURGERPANTS',
      body: 'A feira de fim de semana virou sensação: flocos Temmie, picolés com elogio e hambúrgueres servidos a turistas humanos sem parar.',
      bubbleX: 44,
      bubbleY: 38,
      bubble: 'hOI! QUER FLOCO?',
    },
    {
      title: 'BRATTY, CATTY & MAD DUMMY',
      body: 'A boutique mais animada do shopping abriu com fila de adolescentes humanos querendo o mesmo estilo das duas amigas.',
      bubbleX: 104,
      bubbleY: 20,
      bubble: 'ARRASOU, MIGAS!',
    },
    {
      title: 'SNOWDRAKE & ICE CAP — COMÉDIA',
      body: 'Pela primeira vez, as piadas geladas de Snowdrake arrancaram gargalhadas de uma plateia cheia de humanos e monstros.',
      bubbleX: 120,
      bubbleY: 118,
      bubble: 'HAHAHA! MAIS UMA!',
    },
    {
      title: 'SHATTEREDTALE — FIM VERDADEIRO',
      body: stayed
        ? 'Você escolheu ficar com Toriel e seus amigos. Uma nova história começa agora, sob o mesmo sol dourado!'
        : 'Você seguiu seu próprio caminho levando no coração cada amigo que libertou. Até a próxima jornada!',
      bubbleX: 128,
      bubbleY: 28,
      bubble: 'DIGAM XIS!!',
    },
  ];
}
