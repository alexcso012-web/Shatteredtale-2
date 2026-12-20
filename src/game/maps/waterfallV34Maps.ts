import { getStoryRouteTone } from '../rules';
import {
  buildMushroomMazeGrid,
  isBlookAcresEvacuated,
  isSecretChamberPuzzleComplete,
  isUndyneHousePostVisitBlueZackPresent,
  isUndyneHouseUnlocked,
  isWaterfallGenocide,
  MAZE_KEY_BITS,
  MAZE_MUSHROOMS,
  MUSHROOM_MAZE_H,
  MUSHROOM_MAZE_W,
  RIVER_MAP_H,
  RIVER_MAP_W,
} from '../waterfallV34';
import type { RoomDef, StoryFlags, TileType } from '../types';

function makeGrid(w: number, h: number, fill: TileType = 21, border: TileType = 22): TileType[][] {
  const grid: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      if (y === 0 || y === h - 1 || x === 0 || x === w - 1) row.push(border);
      else row.push(fill);
    }
    grid.push(row);
  }
  return grid;
}

function paintRect(grid: TileType[][], x: number, y: number, w: number, h: number, tile: TileType): void {
  for (let ty = y; ty < y + h; ty++) {
    if (!grid[ty]) continue;
    for (let tx = x; tx < x + w; tx++) {
      if (grid[ty][tx] !== undefined) grid[ty][tx] = tile;
    }
  }
}

export type WaterfallV34RoomId =
  | 'waterfall_shyren_stage'
  | 'waterfall_river_crossing'
  | 'waterfall_mushroom_maze'
  | 'waterfall_secret_chamber'
  | 'waterfall_chase_crystals'
  | 'waterfall_chase_platforms'
  | 'waterfall_chase_bridge'
  | 'waterfall_chase_ravine'
  | 'waterfall_blook_acres'
  | 'waterfall_snail_farm'
  | 'waterfall_undyne_house';

export function buildWaterfallV34Rooms(flags: StoryFlags): Record<WaterfallV34RoomId, RoomDef> {
  const tone = getStoryRouteTone(flags);
  const genocide = isWaterfallGenocide(flags);
  const evacuated = isBlookAcresEvacuated(flags);
  const undyneHouseOpen = isUndyneHouseUnlocked(flags);
  const showBlueZackInHouse = isUndyneHousePostVisitBlueZackPresent(flags);
  const mazeMask = Number(flags.wfMazeLitMask ?? 0);
  const mazeOpen = Boolean(flags.wfMazeSolved || (mazeMask & MAZE_KEY_BITS) === MAZE_KEY_BITS);
  const secretSolved = Boolean(flags.wfSecretPuzzleSolved || isSecretChamberPuzzleComplete(flags));

  // 1. waterfall_shyren_stage (22x15) — Palco do Eco da Shyren
  const shyrenGrid = makeGrid(22, 15, 21, 22);
  paintRect(shyrenGrid, 0, 6, 2, 4, 21);
  paintRect(shyrenGrid, 6, 2, 10, 4, 23);
  paintRect(shyrenGrid, 8, 5, 6, 4, 27);
  paintRect(shyrenGrid, 2, 7, 18, 2, 25);

  // 2. waterfall_river_crossing (30x20) — Travessia Navegável REAL pelo Rio Subterrâneo
  const riverGrid = makeGrid(RIVER_MAP_W, RIVER_MAP_H, 24, 22);
  paintRect(riverGrid, 2, 2, 26, 13, 24); // Ampla superfície navegável do rio
  paintRect(riverGrid, 2, 15, 26, 3, 25); // Cais sul amplo de madeira
  paintRect(riverGrid, 12, 14, 6, 2, 25); // Píer de embarque / desembarque
  paintRect(riverGrid, 13, 18, 4, 2, 21); // Saída sul de volta à ponte de sementes
  paintRect(riverGrid, 3, 4, 3, 3, 23); // Ilhota oeste (POI 1)
  paintRect(riverGrid, 23, 3, 4, 3, 23); // Margem da enseada leste (POI 3)
  paintRect(riverGrid, 13, 1, 4, 1, 23); // Arco do Eco ao norte (POI 2)

  // 3. waterfall_mushroom_maze (30x20) — LABIRINTO REAL com bifurcações, becos e alcova secreta
  const mazeGrid = buildMushroomMazeGrid();
  if (mazeOpen) {
    // Destaca o trecho final próximo da saída nordeste quando os 3 cogumelos-chave estão acesos
    paintRect(mazeGrid, 23, 0, 2, 3, 27);
  }

  // 4. waterfall_secret_chamber (22x15) — Câmara Atrás da Cachoeira com mecanismo de 3 runas
  const secretGrid = makeGrid(22, 15, 21, 22);
  paintRect(secretGrid, 9, 13, 4, 2, 21); // Cortina sul de volta para waterfall_entry
  paintRect(secretGrid, 2, 2, 18, 2, 24); // Bacia atrás da cortina d'água
  paintRect(secretGrid, 3, 4, 16, 9, 25); // Santuário antigo de pedra seca
  paintRect(secretGrid, 9, 5, 4, 3, secretSolved ? 27 : 23); // Altar selado -> iluminado

  // 5. waterfall_chase_crystals (28x16) — Perseguição Segmento 2: Corredor dos Cristais
  const chaseCrystalsGrid = makeGrid(28, 16, 21, 22);
  paintRect(chaseCrystalsGrid, 0, 6, 2, 4, 21); // Oeste <- waterfall_crystal_puzzle
  paintRect(chaseCrystalsGrid, 26, 6, 2, 4, 21); // Leste -> waterfall_chase_platforms
  paintRect(chaseCrystalsGrid, 2, 7, 24, 2, 25); // Passarela principal
  paintRect(chaseCrystalsGrid, 4, 3, 4, 4, 26); // Abrigo de juncos norte
  paintRect(chaseCrystalsGrid, 11, 9, 5, 4, 26); // Abrigo de juncos sul
  paintRect(chaseCrystalsGrid, 18, 3, 4, 4, 26); // Abrigo de juncos leste
  paintRect(chaseCrystalsGrid, 8, 2, 2, 3, 22); // Pilar de cristal
  paintRect(chaseCrystalsGrid, 16, 11, 2, 3, 22); // Pilar de cristal

  // 6. waterfall_chase_platforms (28x16) — Perseguição Segmento 3: Plataformas Instáveis
  const chasePlatGrid = makeGrid(28, 16, 24, 22);
  paintRect(chasePlatGrid, 0, 6, 2, 4, 21); // Oeste <- waterfall_chase_crystals
  paintRect(chasePlatGrid, 26, 6, 2, 4, 21); // Leste -> waterfall_chase_bridge
  paintRect(chasePlatGrid, 2, 5, 4, 6, 21); // Borda segura inicial
  paintRect(chasePlatGrid, 22, 5, 4, 6, 21); // Borda segura final
  paintRect(chasePlatGrid, 6, 7, 16, 2, 25); // Passarela central instável (visualmente pulsa no engine!)
  paintRect(chasePlatGrid, 5, 3, 18, 1, 25); // Rota alternativa elevada estreita
  paintRect(chasePlatGrid, 12, 12, 4, 2, 23); // Plataforma secreta sul
  paintRect(chasePlatGrid, 13, 9, 2, 3, 25); // Acesso à plataforma secreta

  // 7. waterfall_chase_bridge (30x16) — Perseguição Segmento 4: Ponte Estreita sobre a Queda
  const chaseBridgeGrid = makeGrid(30, 16, 24, 22);
  paintRect(chaseBridgeGrid, 0, 6, 2, 4, 21); // Oeste <- waterfall_chase_platforms
  paintRect(chaseBridgeGrid, 28, 6, 2, 4, 21); // Leste -> waterfall_chase_ravine
  paintRect(chaseBridgeGrid, 2, 6, 26, 4, 25); // Ponte suspensa estreita
  paintRect(chaseBridgeGrid, 7, 4, 3, 2, 26); // Bolsão lateral de juncos
  paintRect(chaseBridgeGrid, 14, 10, 4, 2, 26); // Bolsão lateral de juncos
  paintRect(chaseBridgeGrid, 21, 4, 3, 2, 26); // Bolsão lateral de juncos

  // 8. waterfall_chase_ravine (28x16) — Perseguição Segmento 5: Desfiladeiro (Aproximação ao Pico)
  const chaseGrid = makeGrid(28, 16, 21, 22);
  paintRect(chaseGrid, 0, 6, 2, 4, 21); // Oeste <- waterfall_chase_bridge
  paintRect(chaseGrid, 26, 6, 2, 4, 21); // Leste -> waterfall_quiet_bridge -> waterfall_undyne_peak
  paintRect(chaseGrid, 2, 7, 24, 2, 25);
  paintRect(chaseGrid, 5, 2, 4, 4, 26);
  paintRect(chaseGrid, 13, 10, 5, 4, 26);
  paintRect(chaseGrid, 19, 2, 4, 4, 24);

  // 9. waterfall_blook_acres (26x18) — Blook Acres (Comunidade + Casa de Undyne)
  const acresGrid = makeGrid(26, 18, 21, 22);
  paintRect(acresGrid, 0, 8, 2, 4, 21);
  paintRect(acresGrid, 11, 16, 4, 2, 21);
  paintRect(acresGrid, 18, 0, 4, 2, 21);
  paintRect(acresGrid, 5, 0, 4, 2, 21);
  paintRect(acresGrid, 2, 9, 22, 2, 25);
  paintRect(acresGrid, 6, 2, 2, 7, 25);
  paintRect(acresGrid, 19, 2, 2, 7, 25);
  paintRect(acresGrid, 12, 11, 2, 5, 25);
  paintRect(acresGrid, 2, 12, 7, 4, 23);
  paintRect(acresGrid, 17, 12, 6, 4, 26); // Jardim úmido perto da descida para os caracóis

  // 10. waterfall_snail_farm (24x16) — Fazenda de Caracóis com cercados e pistas de corrida
  const snailGrid = makeGrid(24, 16, 21, 22);
  paintRect(snailGrid, 10, 0, 4, 2, 21); // Norte <- Blook Acres
  paintRect(snailGrid, 10, 2, 4, 3, 25); // Deck de entrada
  paintRect(snailGrid, 3, 5, 18, 6, 26); // Pista ampla de musgo das corridas
  paintRect(snailGrid, 2, 12, 7, 2, 23); // Cercado molhado esquerdo
  paintRect(snailGrid, 15, 12, 7, 2, 23); // Cercado molhado direito
  paintRect(snailGrid, 9, 12, 6, 2, 25); // Passarela entre cercados

  // 11. waterfall_undyne_house (30x20) — Casa de Undyne (6 ZONAS INTERNAS!)
  //   1. Sala de estar (centro-sul)
  //   2. Cozinha (norte-oeste)
  //   3. Área de jantar (norte-centro)
  //   4. Corredor de transição (centro-leste)
  //   5. Quarto de Undyne (leste-sul)
  //   6. Espaço da Guarda Real (leste-norte)
  const undyneGrid = makeGrid(30, 20, 20, 19);
  paintRect(undyneGrid, 13, 18, 4, 2, 20); // Saída sul para Blook Acres
  paintRect(undyneGrid, 3, 9, 13, 7, 10); // Tapete carmesim da Sala de Estar
  paintRect(undyneGrid, 2, 1, 10, 5, 25); // Piso da Cozinha
  paintRect(undyneGrid, 12, 1, 6, 5, 20); // Área de Jantar
  paintRect(undyneGrid, 19, 1, 1, 7, 19); // Divisória superior
  paintRect(undyneGrid, 19, 11, 1, 8, 19); // Divisória inferior (corredor em y=8..10!)
  paintRect(undyneGrid, 18, 8, 4, 3, 25); // Corredor de transição
  paintRect(undyneGrid, 21, 1, 8, 7, 25); // Espaço da Guarda Real (norte-leste)
  paintRect(undyneGrid, 21, 11, 7, 7, 10); // Quarto de Undyne (sul-leste)

  return {
    waterfall_shyren_stage: {
      id: 'waterfall_shyren_stage',
      name: 'Waterfall — Palco do Eco (Shyren)',
      width: 22,
      height: 15,
      tiles: shyrenGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'waterfall_echo_grotto', spawnX: 28, spawnY: 112, spawnFacing: 'right' },
      ],
      objects: [
        {
          id: 'shyren_stage_npc',
          x: 168,
          y: 72,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'town_kid',
          hiddenIfFlag: 'wfShyrenSpecialDone',
          onInteractId: 'wf_shyren_special_event',
        },
        ...(flags.wfShyrenSpecialDone && !genocide && flags.wfShyrenOutcome !== 'killed'
          ? [
              {
                id: 'shyren_stage_post_npc',
                x: 168,
                y: 72,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'town_kid' as const,
                onInteractId: 'wf_shyren_post_talk',
              },
            ]
          : []),
        ...(!genocide && flags.wfShyrenOutcome === 'harmonized'
          ? [
              {
                id: 'shyren_stage_napsta_guest',
                x: 120,
                y: 92,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'napstablook' as const,
                onInteractId: 'wf_shyren_napsta_talk',
              },
            ]
          : []),
        { id: 'shyren_stage_echo', x: 248, y: 110, w: 16, h: 18, solid: true, sprite: 'echo_flower', onInteractId: 'wf_echo_memory_shyren' },
        { id: 'shyren_stage_crystal_l', x: 68, y: 64, w: 18, h: 24, solid: true, sprite: 'crystal_pillar', onInteractId: 'wf_shyren_inspect_acoustics' },
      ],
      triggers: [],
    },

    waterfall_river_crossing: {
      id: 'waterfall_river_crossing',
      name: 'Waterfall — Travessia do Rio',
      width: RIVER_MAP_W,
      height: RIVER_MAP_H,
      tiles: riverGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        { x: 208, y: 298, w: 64, h: 20, targetRoom: 'waterfall_bridge_seeds', spawnX: 120, spawnY: 36, spawnFacing: 'down' },
      ],
      objects: [
        {
          id: 'wf_river_raft_npc',
          x: 232,
          y: 250,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'river_person_npc',
          onInteractId: 'wf_river_crossing_ride',
        },
        {
          id: 'wf_river_sign',
          x: 164,
          y: 256,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_river_sign_guide',
        },
        {
          id: 'wf_river_pearl_obj',
          x: 348,
          y: 252,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          shownIfFlag: 'wfRiverSecretFound',
          hiddenIfFlag: 'wfRiverPearlTaken',
          onInteractId: 'wf_river_pickup_pearl',
        },
        {
          id: 'wf_river_echo',
          x: 84,
          y: 258,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_river',
        },
      ],
      triggers: [],
    },

    waterfall_mushroom_maze: {
      id: 'waterfall_mushroom_maze',
      name: 'Waterfall — Labirinto dos Cogumelos Luminosos',
      width: MUSHROOM_MAZE_W,
      height: MUSHROOM_MAZE_H,
      tiles: mazeGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        {
          x: 0,
          y: 160,
          w: 18,
          h: 32,
          targetRoom: 'waterfall_caverns',
          spawnX: 348,
          spawnY: 168,
          spawnFacing: 'left',
        },
        {
          x: 368,
          y: 0,
          w: 32,
          h: 18,
          targetRoom: 'waterfall_temmie_village',
          spawnX: 280,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'wfMazeSolved',
          lockedMessage: 'A neblina esconde a saída nordeste. Acenda os cogumelos-lanterna que ressoam em ritmo (Norte-Oeste, Centro e Leste-Norte)!',
        },
      ],
      objects: [
        ...MAZE_MUSHROOMS.map((m) => ({
          id: `wf_maze_mush_${m.bit}`,
          x: m.x,
          y: m.y,
          w: 16,
          h: 16,
          solid: false,
          sprite: (mazeMask & (1 << m.bit) ? 'switch_on' : 'glowing_mushroom') as 'switch_on' | 'glowing_mushroom',
          onInteractId: `wf_maze_toggle_${m.bit}`,
        })),
        {
          id: 'wf_maze_inscription',
          x: 224,
          y: 80,
          w: 18,
          h: 18,
          solid: false,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_history',
        },
        {
          id: 'wf_maze_secret_relic',
          x: 432,
          y: 48,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'wfMazeSecretFound',
          onInteractId: 'wf_maze_secret_alcove',
        },
        {
          id: 'wf_maze_sign',
          x: 34,
          y: 176,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'sign',
          onInteractId: 'wf_maze_hint_sign',
        },
      ],
      triggers: [],
    },

    waterfall_secret_chamber: {
      id: 'waterfall_secret_chamber',
      name: 'Waterfall — Câmara Atrás da Cachoeira',
      width: 22,
      height: 15,
      tiles: secretGrid,
      music: 'tense',
      doors: [
        {
          x: 144,
          y: 220,
          w: 64,
          h: 20,
          targetRoom: 'waterfall_entry',
          spawnX: 120,
          spawnY: 112,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'wf_secret_sw_1',
          x: 84,
          y: 122,
          w: 18,
          h: 20,
          solid: true,
          sprite: flags.wfSecretSwitch1 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'wf_secret_toggle_1',
        },
        {
          id: 'wf_secret_sw_2',
          x: 166,
          y: 146,
          w: 18,
          h: 20,
          solid: true,
          sprite: flags.wfSecretSwitch2 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'wf_secret_toggle_2',
        },
        {
          id: 'wf_secret_sw_3',
          x: 248,
          y: 122,
          w: 18,
          h: 20,
          solid: true,
          sprite: flags.wfSecretSwitch3 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'wf_secret_toggle_3',
        },
        {
          id: 'wf_secret_tea_obj',
          x: 166,
          y: 94,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          shownIfFlag: 'wfSecretPuzzleSolved',
          hiddenIfFlag: 'wfSecretTeaTaken',
          onInteractId: 'wf_secret_pickup_tea',
        },
        {
          id: 'wf_secret_plaque',
          x: 112,
          y: 74,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_barrier',
        },
        {
          id: 'wf_secret_echo',
          x: 236,
          y: 78,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_secret',
        },
        {
          id: 'wf_secret_crack',
          x: 68,
          y: 166,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'wf_secret_inspect_crack',
        },
      ],
      triggers: [],
    },

    // Segmento 2 da Perseguição de Undyne
    waterfall_chase_crystals: {
      id: 'waterfall_chase_crystals',
      name: 'Waterfall — Corredor da Perseguição (2/5)',
      width: 28,
      height: 16,
      tiles: chaseCrystalsGrid,
      music: flags.wfChaseRavineDone ? 'waterfall' : 'undyne',
      hasKidFollower: !genocide && !flags.kidCliffEventDone,
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'waterfall_crystal_puzzle', spawnX: 368, spawnY: 112, spawnFacing: 'left' },
        { x: 430, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_platforms', spawnX: 32, spawnY: 112, spawnFacing: 'right' },
      ],
      objects: [
        { id: 'wf_c2_reeds_1', x: 84, y: 64, w: 22, h: 20, solid: false, sprite: 'echo_flower', onInteractId: 'wf_chase_hide_reeds' },
        { id: 'wf_c2_reeds_2', x: 196, y: 164, w: 22, h: 20, solid: false, sprite: 'echo_flower', onInteractId: 'wf_chase_hide_reeds' },
        { id: 'wf_c2_crystal', x: 316, y: 64, w: 18, h: 22, solid: false, sprite: 'crystal_pillar', onInteractId: 'wf_chase_crystals_note' },
      ],
      triggers: [
        { id: 'wf_c2_trigger', x: 240, y: 24, w: 40, h: 200, onceFlag: 'wfChaseSeg2Done', eventId: 'wf_chase_seg2_event' },
      ],
    },

    // Segmento 3 da Perseguição de Undyne
    waterfall_chase_platforms: {
      id: 'waterfall_chase_platforms',
      name: 'Waterfall — Passarela Instável (3/5)',
      width: 28,
      height: 16,
      tiles: chasePlatGrid,
      music: flags.wfChaseRavineDone ? 'waterfall' : 'undyne',
      hasKidFollower: !genocide && !flags.kidCliffEventDone,
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_crystals', spawnX: 396, spawnY: 112, spawnFacing: 'left' },
        { x: 430, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_bridge', spawnX: 32, spawnY: 112, spawnFacing: 'right' },
      ],
      objects: [
        { id: 'wf_c3_secret', x: 216, y: 196, w: 16, h: 16, solid: false, sprite: 'ribbon_sparkle', hiddenIfFlag: 'wfChaseSecretFound', onInteractId: 'wf_chase_secret_pickup' },
        { id: 'wf_c3_sign', x: 52, y: 88, w: 16, h: 16, solid: true, sprite: 'sign', onInteractId: 'wf_chase_plat_hint' },
      ],
      triggers: [
        { id: 'wf_c3_trigger', x: 356, y: 80, w: 36, h: 80, onceFlag: 'wfChaseSeg3Done', eventId: 'wf_chase_seg3_event' },
      ],
    },

    // Segmento 4 da Perseguição de Undyne
    waterfall_chase_bridge: {
      id: 'waterfall_chase_bridge',
      name: 'Waterfall — Ponte sob Lanças (4/5)',
      width: 30,
      height: 16,
      tiles: chaseBridgeGrid,
      music: flags.wfChaseRavineDone ? 'waterfall' : 'undyne',
      hasKidFollower: !genocide && !flags.kidCliffEventDone,
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_platforms', spawnX: 396, spawnY: 112, spawnFacing: 'left' },
        { x: 462, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_ravine', spawnX: 28, spawnY: 112, spawnFacing: 'right' },
      ],
      objects: [
        { id: 'wf_c4_reed_1', x: 128, y: 72, w: 18, h: 18, solid: false, sprite: 'echo_flower', onInteractId: 'wf_chase_hide_reeds' },
        { id: 'wf_c4_reed_2', x: 244, y: 168, w: 18, h: 18, solid: false, sprite: 'echo_flower', onInteractId: 'wf_chase_hide_reeds' },
        { id: 'wf_c4_undyne_far', x: 400, y: 100, w: 18, h: 24, solid: false, sprite: 'undyne_npc', hiddenIfFlag: 'wfChaseSeg4Done', onInteractId: 'wf_chase_seg4_event' },
      ],
      triggers: [
        { id: 'wf_c4_trigger', x: 340, y: 80, w: 40, h: 90, onceFlag: 'wfChaseSeg4Done', eventId: 'wf_chase_seg4_event' },
      ],
    },

    // Segmento 5 da Perseguição de Undyne (Aproximação ao Pico)
    waterfall_chase_ravine: {
      id: 'waterfall_chase_ravine',
      name: 'Waterfall — Desfiladeiro Final (5/5)',
      width: 28,
      height: 16,
      tiles: chaseGrid,
      music: flags.wfChaseRavineDone ? 'waterfall' : 'undyne',
      hasKidFollower: !genocide && !flags.kidCliffEventDone,
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'waterfall_chase_bridge', spawnX: 430, spawnY: 112, spawnFacing: 'left' },
        { x: 430, y: 96, w: 18, h: 64, targetRoom: 'waterfall_quiet_bridge', spawnX: 28, spawnY: 112, spawnFacing: 'right' },
      ],
      objects: [
        { id: 'wf_chase_reeds_1', x: 96, y: 52, w: 24, h: 20, solid: false, sprite: 'echo_flower', onInteractId: 'wf_chase_hide_reeds' },
        { id: 'wf_chase_rock', x: 244, y: 108, w: 18, h: 18, solid: true, sprite: 'crystal_pillar', onInteractId: 'wf_chase_inspect_rock' },
        { id: 'wf_chase_undyne_shadow', x: 344, y: 66, w: 18, h: 24, solid: true, sprite: 'undyne_npc', hiddenIfFlag: 'wfChaseRavineDone', onInteractId: 'wf_chase_ravine_event' },
        { id: 'wf_chase_echo_blue', x: 222, y: 186, w: 16, h: 18, solid: true, sprite: 'echo_flower', onInteractId: 'wf_echo_memory_blue_undyne' },
      ],
      triggers: [
        { id: 'wf_chase_trigger', x: 196, y: 24, w: 44, h: 200, onceFlag: 'wfChaseRavineDone', eventId: 'wf_chase_ravine_event' },
      ],
    },

    waterfall_blook_acres: {
      id: 'waterfall_blook_acres',
      name: 'Waterfall — Blook Acres',
      width: 26,
      height: 18,
      tiles: acresGrid,
      music: genocide ? 'tense' : 'town',
      doors: [
        { x: 0, y: 128, w: 18, h: 64, targetRoom: 'waterfall_garbage_shore', spawnX: 332, spawnY: 168, spawnFacing: 'left' },
        { x: 80, y: 0, w: 64, h: 18, targetRoom: 'waterfall_napsta_house', spawnX: 160, spawnY: 160, spawnFacing: 'up' },
        { x: 176, y: 270, w: 64, h: 18, targetRoom: 'waterfall_snail_farm', spawnX: 184, spawnY: 36, spawnFacing: 'down' },
        {
          x: 288,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_undyne_house',
          spawnX: 232,
          spawnY: 256,
          spawnFacing: 'up',
          requiredFlag: undyneHouseOpen ? undefined : 'wfUndyneHouseUnlocked',
          lockedMessage: genocide
            ? 'A porta em forma de peixe está trancada e fria. Não há ninguém aqui.'
            : tone === 'neutral'
            ? 'A casa de Undyne está fechada. Parece que você ainda não ganhou a confiança total dela.'
            : 'A casa de Undyne está fechada! Depois de fazer amizade com ela no Pico da Undyne, Blue e Zack vão te trazer aqui.',
        },
      ],
      objects: [
        { id: 'blook_mailbox_napsta', x: 148, y: 44, w: 16, h: 20, solid: true, sprite: 'mailbox_ghost', onInteractId: 'wf_blook_inspect_napsta_mail' },
        { id: 'blook_sign_undyne', x: 256, y: 44, w: 16, h: 16, solid: true, sprite: 'sign', onInteractId: 'wf_blook_sign_undyne_house' },
        { id: 'blook_lantern', x: 204, y: 120, w: 14, h: 24, solid: true, sprite: 'lantern_post', onInteractId: 'wf_blook_inspect_lantern' },
        ...(!evacuated
          ? [
              { id: 'blook_neighbor_npc', x: 120, y: 176, w: 16, h: 18, solid: true, sprite: 'town_kid' as const, onInteractId: 'wf_blook_talk_neighbor' },
              { id: 'blook_bench', x: 268, y: 178, w: 28, h: 16, solid: true, sprite: 'village_bench' as const, onInteractId: 'wf_blook_inspect_bench' },
            ]
          : []),
        ...(undyneHouseOpen && !flags.wfUndyneHouseVisited
          ? [
              { id: 'blook_blue_escort_npc', x: 294, y: 92, w: 16, h: 20, solid: true, sprite: 'blue_npc' as const, onInteractId: 'wf_undyne_house_invite' },
              { id: 'blook_zack_escort_npc', x: 332, y: 92, w: 16, h: 20, solid: true, sprite: 'zack_npc' as const, onInteractId: 'wf_undyne_house_invite' },
            ]
          : []),
        { id: 'blook_echo_flower', x: 68, y: 224, w: 16, h: 18, solid: true, sprite: 'echo_flower', onInteractId: 'wf_echo_memory_blook' },
      ],
      triggers: [],
    },

    waterfall_snail_farm: {
      id: 'waterfall_snail_farm',
      name: 'Waterfall — Fazenda de Caracóis',
      width: 24,
      height: 16,
      tiles: snailGrid,
      music: genocide ? 'tense' : 'town',
      doors: [
        { x: 160, y: 0, w: 64, h: 18, targetRoom: 'waterfall_blook_acres', spawnX: 200, spawnY: 228, spawnFacing: 'up' },
      ],
      objects: [
        ...(!evacuated
          ? [
              { id: 'snail_caretaker_npc', x: 184, y: 58, w: 16, h: 18, solid: true, sprite: 'town_kid' as const, onInteractId: 'wf_snail_farm_race' },
            ]
          : []),
        { id: 'snail_sign_board', x: 120, y: 58, w: 16, h: 16, solid: true, sprite: 'sign', onInteractId: 'wf_snail_farm_sign' },
        { id: 'snail_trough_obj', x: 184, y: 196, w: 18, h: 18, solid: true, sprite: 'tackle_bucket', onInteractId: 'wf_snail_inspect_track' },
        { id: 'snail_pen_l', x: 64, y: 172, w: 28, h: 16, solid: true, sprite: 'village_bench', onInteractId: 'wf_snail_inspect_pens' },
      ],
      triggers: [],
    },

    waterfall_undyne_house: {
      id: 'waterfall_undyne_house',
      name: 'Casa de Undyne — Blook Acres',
      width: 30,
      height: 20,
      tiles: undyneGrid,
      music: 'town',
      doors: [
        { x: 208, y: 288, w: 64, h: 20, targetRoom: 'waterfall_blook_acres', spawnX: 312, spawnY: 36, spawnFacing: 'down' },
      ],
      objects: [
        // Cozinha (norte-oeste)
        { id: 'wf_uh_stove', x: 56, y: 24, w: 22, h: 20, solid: true, sprite: 'stove', onInteractId: 'wf_undyne_house_stove' },
        { id: 'wf_uh_pot', x: 94, y: 26, w: 18, h: 18, solid: true, sprite: 'cooking_pot', onInteractId: 'inspect_undyne_cooking_pot' },
        { id: 'wf_uh_fridge', x: 136, y: 24, w: 20, h: 24, solid: true, sprite: 'fridge', onInteractId: 'wf_undyne_house_fridge' },
        // Área de jantar (norte-centro)
        { id: 'wf_uh_dining_table', x: 208, y: 40, w: 44, h: 22, solid: true, sprite: 'dining_table', onInteractId: 'wf_undyne_house_dining' },
        // Sala de estar (centro-sul)
        { id: 'wf_uh_couch', x: 92, y: 174, w: 36, h: 18, solid: true, sprite: 'sofa_cozy', onInteractId: 'wf_undyne_house_couch' },
        { id: 'wf_uh_photo', x: 164, y: 112, w: 18, h: 16, solid: true, sprite: 'wall_photo', onInteractId: 'inspect_undyne_brothers_photo' },
        // Espaço da Guarda Real (norte-leste)
        { id: 'wf_uh_spear_rack', x: 356, y: 28, w: 24, h: 22, solid: true, sprite: 'bookshelf', onInteractId: 'wf_undyne_house_guard_corner' },
        { id: 'wf_uh_dummy', x: 408, y: 48, w: 18, h: 22, solid: true, sprite: 'dummy', onInteractId: 'inspect_undyne_training_dummy' },
        { id: 'wf_uh_guard_board', x: 356, y: 80, w: 18, h: 18, solid: true, sprite: 'bulletin_board', onInteractId: 'wf_undyne_house_guard_log' },
        // Quarto de Undyne (sul-leste)
        { id: 'wf_uh_bed', x: 404, y: 192, w: 24, h: 32, solid: true, sprite: 'bed', onInteractId: 'wf_undyne_house_bed' },
        { id: 'wf_uh_trophy_shelf', x: 356, y: 224, w: 24, h: 20, solid: true, sprite: 'bookshelf_small', onInteractId: 'wf_undyne_house_bedroom_note' },
        // Personagens
        ...(undyneHouseOpen
          ? [
              {
                id: 'wf_uh_undyne_npc',
                x: 212,
                y: 168,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'undyne_npc' as const,
                onInteractId: flags.wfUndyneHouseVisited ? 'talk_undyne_house' : 'wf_undyne_house_first_visit',
              },
            ]
          : []),
        ...(undyneHouseOpen && (!flags.wfUndyneHouseVisited || showBlueZackInHouse)
          ? [
              {
                id: 'wf_uh_blue_npc',
                x: 164,
                y: 200,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: flags.wfUndyneHouseVisited ? 'wf_undyne_house_talk_blue' : 'wf_undyne_house_first_visit',
              },
              {
                id: 'wf_uh_zack_npc',
                x: 262,
                y: 200,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'zack_npc' as const,
                onInteractId: flags.wfUndyneHouseVisited ? 'wf_undyne_house_talk_zack' : 'wf_undyne_house_first_visit',
              },
            ]
          : []),
      ],
      triggers: undyneHouseOpen && !flags.wfUndyneHouseVisited
        ? [
            {
              id: 'wf_undyne_house_first_visit_trigger',
              x: 160,
              y: 220,
              w: 128,
              h: 52,
              onceFlag: 'wfUndyneHouseVisited',
              eventId: 'wf_undyne_house_first_visit',
            },
          ]
        : [],
    },
  };
}
