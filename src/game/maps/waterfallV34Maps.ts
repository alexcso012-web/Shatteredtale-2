import { getStoryRouteTone } from '../rules';
import {
  isBlookAcresEvacuated,
  isUndyneHousePostVisitBlueZackPresent,
  isUndyneHouseUnlocked,
  isWaterfallGenocide,
} from '../waterfallV34';
import type { RoomDef, RoomId, StoryFlags, TileType } from '../types';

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
  const mazeOpen = Boolean(flags.wfMazeSolved || (mazeMask & ((1 << 0) | (1 << 2) | (1 << 4))) === ((1 << 0) | (1 << 2) | (1 << 4)));

  // 1. waterfall_shyren_stage (22x15) — Palco do Eco da Shyren
  const shyrenGrid = makeGrid(22, 15, 21, 22);
  paintRect(shyrenGrid, 0, 6, 2, 4, 21); // West door back to echo grotto
  paintRect(shyrenGrid, 6, 2, 10, 4, 23); // Acoustic echo pool behind stage
  paintRect(shyrenGrid, 8, 5, 6, 4, 27); // Glowing stage lotus deck
  paintRect(shyrenGrid, 2, 7, 18, 2, 25); // Boardwalk

  // 2. waterfall_river_crossing (26x16) — Travessia do Rio Subterrâneo
  const riverGrid = makeGrid(26, 16, 21, 22);
  paintRect(riverGrid, 11, 14, 4, 2, 21); // South dock back to bridge seeds
  paintRect(riverGrid, 2, 2, 22, 7, 24); // Wide rushing subterranean river
  paintRect(riverGrid, 6, 3, 4, 5, 27); // Raft path west
  paintRect(riverGrid, 11, 3, 4, 5, 27); // Raft path center
  paintRect(riverGrid, 16, 3, 4, 5, 27); // Raft path east (secret cove)
  paintRect(riverGrid, 2, 9, 22, 5, 25); // South wooden dock boardwalk
  paintRect(riverGrid, 16, 1, 5, 2, 23); // Shimmering secret cove bank

  // 3. waterfall_mushroom_maze (26x16) — Labirinto dos Cogumelos Luminosos
  const mazeGrid = makeGrid(26, 16, 21, 22);
  paintRect(mazeGrid, 0, 6, 2, 4, 21); // West back to caverns
  paintRect(mazeGrid, 11, 0, 4, 2, 21); // North hidden shortcut to Temmie Village
  paintRect(mazeGrid, 2, 7, 22, 2, 25); // Main dim boardwalk
  paintRect(mazeGrid, 12, 2, 2, 6, mazeOpen ? 27 : 26); // Illuminated path to shortcut
  paintRect(mazeGrid, 4, 2, 4, 3, 23); // Bioluminescent pool
  paintRect(mazeGrid, 18, 11, 5, 3, 23); // Bioluminescent pool

  // 4. waterfall_secret_chamber (20x14) — Câmara Atrás da Cachoeira
  const secretGrid = makeGrid(20, 14, 21, 22);
  paintRect(secretGrid, 8, 12, 4, 2, 21); // South curtain back to waterfall_entry
  paintRect(secretGrid, 2, 2, 16, 2, 24); // Shimmering curtain pool
  paintRect(secretGrid, 4, 4, 12, 8, 25); // Dry ancient stone chamber floor

  // 5. waterfall_chase_ravine (28x16) — Desfiladeiro da Perseguição (Undyne)
  const chaseGrid = makeGrid(28, 16, 21, 22);
  paintRect(chaseGrid, 0, 6, 2, 4, 21); // West back to crystal puzzle
  paintRect(chaseGrid, 26, 6, 2, 4, 21); // East to quiet bridge
  paintRect(chaseGrid, 2, 7, 24, 2, 25); // Narrow chase boardwalk
  paintRect(chaseGrid, 5, 2, 4, 4, 26); // Reed hideout 1
  paintRect(chaseGrid, 13, 10, 5, 4, 26); // Reed hideout 2
  paintRect(chaseGrid, 19, 2, 4, 4, 24); // Precarious waterfall chasm

  // 6. waterfall_blook_acres (26x18) — Blook Acres (Comunidade + Casa de Undyne)
  const acresGrid = makeGrid(26, 18, 21, 22);
  paintRect(acresGrid, 0, 8, 2, 4, 21); // West back to garbage shore
  paintRect(acresGrid, 11, 16, 4, 2, 21); // South to snail farm
  paintRect(acresGrid, 18, 0, 4, 2, 21); // North door to Undyne's House!
  paintRect(acresGrid, 5, 0, 4, 2, 21); // North door to Napstablook's House!
  paintRect(acresGrid, 2, 9, 22, 2, 25); // Neighborhood boardwalk
  paintRect(acresGrid, 6, 2, 2, 7, 25); // Path to Napstablook's porch
  paintRect(acresGrid, 19, 2, 2, 7, 25); // Path to Undyne's porch
  paintRect(acresGrid, 12, 11, 2, 5, 25); // Path to Snail Farm
  paintRect(acresGrid, 2, 12, 7, 4, 23); // Calm garden pond

  // 7. waterfall_snail_farm (22x15) — Fazenda de Caracóis
  const snailGrid = makeGrid(22, 15, 21, 22);
  paintRect(snailGrid, 9, 0, 4, 2, 21); // North back to Blook Acres
  paintRect(snailGrid, 3, 5, 16, 5, 26); // Soft mossy snail racing track
  paintRect(snailGrid, 9, 2, 4, 3, 25); // Entry deck
  paintRect(snailGrid, 4, 11, 14, 2, 23); // Cool damp trough

  // 8. waterfall_undyne_house (28x18) — Casa de Undyne (RELOCALIZADA em Blook Acres!)
  // Zonas: Sala principal (centro-sul), Cozinha (norte-oeste), Área de refeições (norte-leste),
  //        Quarto de Undyne (leste).
  const undyneGrid = makeGrid(28, 18, 20, 19);
  paintRect(undyneGrid, 12, 16, 4, 2, 20); // South exit back to Blook Acres
  paintRect(undyneGrid, 4, 8, 12, 6, 10); // Bold crimson living room rug
  paintRect(undyneGrid, 18, 1, 1, 6, 19); // Bedroom partition top
  paintRect(undyneGrid, 18, 10, 1, 7, 19); // Bedroom partition bottom
  paintRect(undyneGrid, 20, 6, 6, 6, 10); // Bedroom rug
  paintRect(undyneGrid, 2, 1, 11, 4, 25); // Kitchen hardwood deck
  paintRect(undyneGrid, 12, 1, 5, 5, 20); // Dining nook

  return {
    waterfall_shyren_stage: {
      id: 'waterfall_shyren_stage',
      name: 'Waterfall — Palco do Eco (Shyren)',
      width: 22,
      height: 15,
      tiles: shyrenGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_echo_grotto',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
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
        ...(flags.wfShyrenSpecialDone && !genocide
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
        {
          id: 'shyren_stage_echo',
          x: 248,
          y: 110,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_shyren',
        },
        {
          id: 'shyren_stage_crystal_l',
          x: 68,
          y: 64,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'crystal_pillar',
          onInteractId: 'wf_shyren_inspect_acoustics',
        },
      ],
      triggers: [],
    },

    waterfall_river_crossing: {
      id: 'waterfall_river_crossing',
      name: 'Waterfall — Travessia do Rio',
      width: 26,
      height: 16,
      tiles: riverGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        {
          x: 176,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_bridge_seeds',
          spawnX: 120,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'wf_river_raft_npc',
          x: 196,
          y: 146,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'river_person_npc',
          onInteractId: 'wf_river_crossing_ride',
        },
        {
          id: 'wf_river_sign',
          x: 132,
          y: 168,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_river_sign_guide',
        },
        {
          id: 'wf_river_pearl_obj',
          x: 292,
          y: 148,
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
          x: 68,
          y: 184,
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
      width: 26,
      height: 16,
      tiles: mazeGrid,
      music: genocide ? 'tense' : 'waterfall',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_caverns',
          spawnX: 348,
          spawnY: 168,
          spawnFacing: 'left',
        },
        {
          x: 176,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_temmie_village',
          spawnX: 280,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'wfMazeSolved',
          lockedMessage: 'A neblina bioluminescente esconde a passagem. Acenda os cogumelos-lanterna que ressoam em ritmo (Norte, Centro e Leste)!',
        },
      ],
      objects: [
        { id: 'wf_maze_mush_0', x: 84, y: 80, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 0) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_0' },
        { id: 'wf_maze_mush_1', x: 148, y: 176, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 1) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_1' },
        { id: 'wf_maze_mush_2', x: 198, y: 108, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 2) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_2' },
        { id: 'wf_maze_mush_3', x: 256, y: 176, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 3) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_3' },
        { id: 'wf_maze_mush_4', x: 312, y: 84, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 4) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_4' },
        { id: 'wf_maze_mush_5', x: 342, y: 152, w: 16, h: 16, solid: true, sprite: mazeMask & (1 << 5) ? 'switch_on' : 'glowing_mushroom', onInteractId: 'wf_maze_toggle_5' },
        {
          id: 'wf_maze_inscription',
          x: 280,
          y: 44,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_history',
        },
        {
          id: 'wf_maze_sign',
          x: 52,
          y: 144,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_maze_hint_sign',
        },
      ],
      triggers: [],
    },

    waterfall_secret_chamber: {
      id: 'waterfall_secret_chamber',
      name: 'Waterfall — Câmara Atrás da Cachoeira',
      width: 20,
      height: 14,
      tiles: secretGrid,
      music: 'tense',
      doors: [
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_entry',
          spawnX: 120,
          spawnY: 112,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'wf_secret_tea_obj',
          x: 152,
          y: 96,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'wfSecretTeaTaken',
          onInteractId: 'wf_secret_pickup_tea',
        },
        {
          id: 'wf_secret_plaque',
          x: 100,
          y: 72,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_barrier',
        },
        {
          id: 'wf_secret_echo',
          x: 220,
          y: 88,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_secret',
        },
        {
          id: 'wf_secret_crack',
          x: 84,
          y: 140,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'wf_secret_inspect_crack',
        },
      ],
      triggers: [],
    },

    waterfall_chase_ravine: {
      id: 'waterfall_chase_ravine',
      name: 'Waterfall — Desfiladeiro da Perseguição',
      width: 28,
      height: 16,
      tiles: chaseGrid,
      music: flags.wfChaseRavineDone ? 'waterfall' : 'undyne',
      hasKidFollower: !genocide && !flags.kidCliffEventDone,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_crystal_puzzle',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_quiet_bridge',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'wf_chase_reeds_1',
          x: 96,
          y: 52,
          w: 24,
          h: 20,
          solid: false,
          sprite: 'echo_flower',
          onInteractId: 'wf_chase_hide_reeds',
        },
        {
          id: 'wf_chase_rock',
          x: 244,
          y: 108,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'crystal_pillar',
          onInteractId: 'wf_chase_inspect_rock',
        },
        {
          id: 'wf_chase_undyne_shadow',
          x: 344,
          y: 66,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          hiddenIfFlag: 'wfChaseRavineDone',
          onInteractId: 'wf_chase_ravine_event',
        },
        {
          id: 'wf_chase_echo_blue',
          x: 222,
          y: 186,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_blue_undyne',
        },
      ],
      triggers: [
        {
          id: 'wf_chase_trigger',
          x: 196,
          y: 24,
          w: 44,
          h: 200,
          onceFlag: 'wfChaseRavineDone',
          eventId: 'wf_chase_ravine_event',
        },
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
        {
          x: 0,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_garbage_shore',
          spawnX: 332,
          spawnY: 168,
          spawnFacing: 'left',
        },
        {
          x: 80,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_napsta_house',
          spawnX: 160,
          spawnY: 160,
          spawnFacing: 'up',
        },
        {
          x: 176,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_snail_farm',
          spawnX: 168,
          spawnY: 36,
          spawnFacing: 'down',
        },
        {
          x: 288,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_undyne_house',
          spawnX: 216,
          spawnY: 224,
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
        {
          id: 'blook_mailbox_napsta',
          x: 148,
          y: 44,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'mailbox_ghost',
          onInteractId: 'wf_blook_inspect_napsta_mail',
        },
        {
          id: 'blook_sign_undyne',
          x: 256,
          y: 44,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_blook_sign_undyne_house',
        },
        {
          id: 'blook_lantern',
          x: 204,
          y: 120,
          w: 14,
          h: 24,
          solid: true,
          sprite: 'lantern_post',
          onInteractId: 'wf_blook_inspect_lantern',
        },
        ...(!evacuated
          ? [
              {
                id: 'blook_neighbor_npc',
                x: 120,
                y: 176,
                w: 16,
                h: 18,
                solid: true,
                sprite: 'town_kid' as const,
                onInteractId: 'wf_blook_talk_neighbor',
              },
              {
                id: 'blook_bench',
                x: 268,
                y: 178,
                w: 28,
                h: 16,
                solid: true,
                sprite: 'village_bench' as const,
                onInteractId: 'wf_blook_inspect_bench',
              },
            ]
          : []),
        ...(undyneHouseOpen && !flags.wfUndyneHouseVisited
          ? [
              {
                id: 'blook_blue_escort_npc',
                x: 294,
                y: 92,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: 'wf_undyne_house_invite',
              },
              {
                id: 'blook_zack_escort_npc',
                x: 332,
                y: 92,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'zack_npc' as const,
                onInteractId: 'wf_undyne_house_invite',
              },
            ]
          : []),
        {
          id: 'blook_echo_flower',
          x: 68,
          y: 224,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'wf_echo_memory_blook',
        },
      ],
      triggers: [],
    },

    waterfall_snail_farm: {
      id: 'waterfall_snail_farm',
      name: 'Waterfall — Fazenda de Caracóis',
      width: 22,
      height: 15,
      tiles: snailGrid,
      music: genocide ? 'tense' : 'town',
      doors: [
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_blook_acres',
          spawnX: 200,
          spawnY: 228,
          spawnFacing: 'up',
        },
      ],
      objects: [
        ...(!evacuated
          ? [
              {
                id: 'snail_caretaker_npc',
                x: 168,
                y: 66,
                w: 16,
                h: 18,
                solid: true,
                sprite: 'town_kid' as const,
                onInteractId: 'wf_snail_farm_race',
              },
            ]
          : []),
        {
          id: 'snail_sign_board',
          x: 112,
          y: 66,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_snail_farm_sign',
        },
        {
          id: 'snail_trough_obj',
          x: 224,
          y: 166,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'tackle_bucket',
          onInteractId: 'wf_snail_inspect_track',
        },
      ],
      triggers: [],
    },

    waterfall_undyne_house: {
      id: 'waterfall_undyne_house',
      name: 'Casa de Undyne — Blook Acres',
      width: 28,
      height: 18,
      tiles: undyneGrid,
      music: 'town',
      doors: [
        {
          x: 192,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_blook_acres',
          spawnX: 312,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        // Cozinha (norte-oeste)
        {
          id: 'wf_uh_stove',
          x: 56,
          y: 24,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'wf_undyne_house_stove',
        },
        {
          id: 'wf_uh_pot',
          x: 92,
          y: 26,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'cooking_pot',
          onInteractId: 'inspect_undyne_cooking_pot',
        },
        {
          id: 'wf_uh_fridge',
          x: 132,
          y: 24,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'wf_undyne_house_fridge',
        },
        // Área de refeições (norte-leste da sala)
        {
          id: 'wf_uh_dining_table',
          x: 204,
          y: 44,
          w: 44,
          h: 22,
          solid: true,
          sprite: 'dining_table',
          onInteractId: 'wf_undyne_house_dining',
        },
        // Sala principal
        {
          id: 'wf_uh_couch',
          x: 96,
          y: 146,
          w: 36,
          h: 18,
          solid: true,
          sprite: 'sofa_cozy',
          onInteractId: 'wf_undyne_house_couch',
        },
        {
          id: 'wf_uh_spear_rack',
          x: 44,
          y: 108,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_undyne_spear_rack',
        },
        {
          id: 'wf_uh_dummy',
          x: 48,
          y: 178,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'dummy',
          onInteractId: 'inspect_undyne_training_dummy',
        },
        {
          id: 'wf_uh_photo',
          x: 172,
          y: 104,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'wall_photo',
          onInteractId: 'inspect_undyne_brothers_photo',
        },
        // Quarto de Undyne (leste)
        {
          id: 'wf_uh_bed',
          x: 344,
          y: 46,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'wf_undyne_house_bed',
        },
        {
          id: 'wf_uh_trophy_shelf',
          x: 332,
          y: 112,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'bookshelf_small',
          onInteractId: 'wf_undyne_house_bedroom_note',
        },
        // Personagens presentes
        ...(undyneHouseOpen
          ? [
              {
                id: 'wf_uh_undyne_npc',
                x: 200,
                y: 136,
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
                x: 152,
                y: 164,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: flags.wfUndyneHouseVisited ? 'wf_undyne_house_talk_blue' : 'wf_undyne_house_first_visit',
              },
              {
                id: 'wf_uh_zack_npc',
                x: 244,
                y: 164,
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
              x: 144,
              y: 184,
              w: 128,
              h: 48,
              onceFlag: 'wfUndyneHouseVisited',
              eventId: 'wf_undyne_house_first_visit',
            },
          ]
        : [],
    },
  };
}
