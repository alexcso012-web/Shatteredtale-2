import { zackObjects } from '../zackPuzzles';
import { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { buildRuinsRooms } from './ruinsMaps';
import {
  buildBrothersHouseRoom,
  buildGasterLimboRoom,
  buildWaterfallRooms,
} from './waterfallMaps';
import { buildHotlandRooms } from './hotlandMaps';
import { canUnlockSnowdinTraining, getStoryRouteTone } from '../rules';
import { buildSnowdinV32Rooms } from './snowdinV32Maps';

function makeGrid(w: number, h: number, fill: TileType = 13, border: TileType = 16): TileType[][] {
  const grid: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      if (y === 0 || y === h - 1 || x === 0 || x === w - 1) {
        row.push(border);
      } else {
        row.push(fill);
      }
    }
    grid.push(row);
  }
  return grid;
}

function paintRect(
  grid: TileType[][],
  x: number,
  y: number,
  w: number,
  h: number,
  tile: TileType
): void {
  for (let ty = y; ty < y + h; ty++) {
    if (!grid[ty]) continue;
    for (let tx = x; tx < x + w; tx++) {
      if (grid[ty][tx] !== undefined) {
        grid[ty][tx] = tile;
      }
    }
  }
}

export function buildSnowdinRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  // 1. snowdin_forest_entry
  const entryGrid = makeGrid(22, 16, 13, 16);
  paintRect(entryGrid, 8, 14, 4, 2, 14); // South back to Ruins Exit Gate
  paintRect(entryGrid, 20, 6, 2, 4, 14); // East to bridge path
  paintRect(entryGrid, 9, 4, 2, 10, 14);
  paintRect(entryGrid, 9, 7, 11, 2, 14);
  // Keep snow floor under dimensional crack sprite

  // 2. snowdin_bridge_path
  const bridgeGrid = makeGrid(28, 15, 13, 16);
  paintRect(bridgeGrid, 0, 6, 2, 4, 14); // West door
  paintRect(bridgeGrid, 26, 6, 2, 4, 14); // East door
  paintRect(bridgeGrid, 11, 1, 5, 13, 17); // Frozen gorge
  paintRect(bridgeGrid, 2, 7, 9, 2, 14);
  paintRect(bridgeGrid, 11, 6, 5, 3, 18); // Wooden bridge
  paintRect(bridgeGrid, 16, 7, 10, 2, 14);

  // 3. snowdin_doggo_post
  const doggoGrid = makeGrid(24, 16, 13, 16);
  paintRect(doggoGrid, 0, 6, 2, 4, 14); // West
  paintRect(doggoGrid, 22, 6, 2, 4, 14); // East
  paintRect(doggoGrid, 2, 7, 20, 2, 14);
  paintRect(doggoGrid, 6, 3, 4, 3, 15); // Ice patch
  paintRect(doggoGrid, 14, 10, 4, 3, 15);

  // 4. snowdin_ice_puzzle
  const puzzleGrid = makeGrid(26, 16, 13, 16);
  paintRect(puzzleGrid, 0, 6, 2, 4, 14); // West
  paintRect(puzzleGrid, 24, 6, 2, 4, 14); // East
  paintRect(puzzleGrid, 6, 3, 11, 10, 15); // Reflective ice floor
  paintRect(puzzleGrid, 19, 1, 1, 14, 16); // Pine barrier
  paintRect(puzzleGrid, 19, 6, 1, 4, flags.icePuzzleSolved ? 7 : 6); // Retractable ice spikes!
  paintRect(puzzleGrid, 2, 7, 4, 2, 14);
  paintRect(puzzleGrid, 20, 7, 4, 2, 14);

  // 4b. snowdin_zack_gauntlet (26x16) — Zack's mandatory guard beacon & bone-gate puzzle
  const gauntletGrid = makeGrid(26, 16, 13, 16);
  paintRect(gauntletGrid, 0, 6, 2, 4, 14); // West from ice puzzle
  paintRect(gauntletGrid, 24, 6, 2, 4, 14); // East to dogs trail
  paintRect(gauntletGrid, 5, 3, 13, 10, 15); // Ice-marked patrol arena
  paintRect(gauntletGrid, 20, 1, 1, 14, 16); // Pine barricade
  paintRect(gauntletGrid, 20, 6, 1, 4, flags.zackGauntletSolved ? 7 : 6); // Retractable gate
  paintRect(gauntletGrid, 2, 7, 3, 2, 14);
  paintRect(gauntletGrid, 21, 7, 3, 2, 14);

  // 5. snowdin_dogs_trail
  const dogsGrid = makeGrid(26, 17, 13, 16);
  paintRect(dogsGrid, 0, 7, 2, 4, 14); // West
  paintRect(dogsGrid, 24, 7, 2, 4, 14); // East
  paintRect(dogsGrid, 2, 8, 22, 2, 14);
  paintRect(dogsGrid, 15, 2, 5, 5, 13); // Snowman nook

  // 6. snowdin_greater_bridge
  const greaterGrid = makeGrid(28, 15, 13, 16);
  paintRect(greaterGrid, 0, 6, 2, 4, 14); // West
  paintRect(greaterGrid, 26, 6, 2, 4, 14); // East to Snowdin Town
  paintRect(greaterGrid, 8, 1, 10, 13, 17); // Wide frozen river
  paintRect(greaterGrid, 8, 6, 10, 3, 18); // Wide wooden bridge
  paintRect(greaterGrid, 2, 7, 6, 2, 14);
  paintRect(greaterGrid, 18, 7, 8, 2, 14);

  // 7. snowdin_town
  const townGrid = makeGrid(32, 22, 13, 16);
  paintRect(townGrid, 0, 10, 2, 4, 14); // West entrance
  paintRect(townGrid, 30, 10, 2, 4, 14); // East exit to Zack Arena
  paintRect(townGrid, 2, 11, 28, 2, 14); // Main snowy avenue
  paintRect(townGrid, 14, 6, 4, 12, 14); // Plaza cross street
  // Cabin facades along north & south blocks
  paintRect(townGrid, 4, 3, 6, 5, 19); // Snowdin Inn building
  paintRect(townGrid, 6, 7, 2, 1, 14); // Inn doorway
  paintRect(townGrid, 12, 3, 6, 5, 19); // Snowdin Shop building
  paintRect(townGrid, 14, 7, 2, 1, 14); // Shop doorway
  paintRect(townGrid, 22, 3, 6, 5, 19); // Grillby's tavern
  paintRect(townGrid, 24, 7, 2, 1, 14); // Grillby's doorway
  paintRect(entryGrid, 4, 0, 2, 2, 14); // Discreet north opening to snowdin_secret_glade
  paintRect(bridgeGrid, 5, 13, 3, 2, 14); // South path to snowdin_frozen_river
  paintRect(puzzleGrid, 10, 0, 3, 3, 14); // North path to snowdin_zack_atelier
  paintRect(greaterGrid, 3, 0, 3, 7, 14); // North path to snowdin_zack_outpost
  paintRect(townGrid, 5, 15, 6, 4, 19); // Librarby exterior
  paintRect(townGrid, 7, 15, 2, 1, 14); // Librarby doorway (snowdin_library)
  paintRect(townGrid, 21, 15, 6, 4, 19); // Blue & Zack's House exterior
  paintRect(townGrid, 23, 15, 2, 1, 14); // Brothers' House doorway
  paintRect(townGrid, 14, 18, 4, 4, 14); // South path to Undyne's House (training yard)

  // 10b. snowdin_undyne_house (24x16) — Casa de Undyne & Pátio de Treino
  const undyneHouseGrid = makeGrid(24, 16, 20, 19);
  paintRect(undyneHouseGrid, 10, 0, 4, 2, 20); // North exit back to Snowdin Town
  paintRect(undyneHouseGrid, 5, 5, 14, 7, 10); // Bold crimson/warm rug

  // 8. snowdin_shop
  const shopGrid = makeGrid(18, 14, 20, 19);
  paintRect(shopGrid, 7, 12, 4, 2, 20); // South exit
  paintRect(shopGrid, 4, 6, 10, 4, 10); // Warm rug

  // 9. snowdin_inn
  const innGrid = makeGrid(18, 14, 20, 19);
  paintRect(innGrid, 7, 12, 4, 2, 20); // South exit
  paintRect(innGrid, 4, 5, 10, 5, 10);

  // 10. snowdin_grillbys
  const grillbyGrid = makeGrid(22, 15, 20, 19);
  paintRect(grillbyGrid, 9, 13, 4, 2, 20); // South exit
  paintRect(grillbyGrid, 5, 6, 12, 5, 10);

  // 11. snowdin_zack_arena
  const zackGrid = makeGrid(26, 15, 13, 16);
  paintRect(zackGrid, 0, 6, 2, 4, 14); // West back to town
  paintRect(zackGrid, 24, 6, 2, 4, 14); // East to Waterfall gate
  paintRect(zackGrid, 2, 7, 22, 2, 14);

  // 12. snowdin_waterfall_gate
  const wfGrid = makeGrid(20, 15, 13, 16);
  paintRect(wfGrid, 0, 6, 2, 4, 14); // West back to Zack arena
  paintRect(wfGrid, 8, 0, 4, 2, 15); // North crystal gate toward Waterfall
  paintRect(wfGrid, 8, 2, 4, 6, 14);
  paintRect(wfGrid, 2, 7, 8, 2, 14);

  return {
    snowdin_forest_entry: {
      id: 'snowdin_forest_entry',
      name: 'Snowdin — Floresta Nevada',
      width: 22,
      height: 16,
      tiles: entryGrid,
      music: 'snowdin',
      doors: [
        {
          x: 128,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'ruins_end_flowey',
          spawnX: 152,
          spawnY: 30,
          spawnFacing: 'down',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_bridge_path',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 64,
          y: 0,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_secret_glade',
          spawnX: 136,
          spawnY: 180,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_snow_entry',
          x: 120,
          y: 176,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_snowdin_entry',
        },
        {
          id: 'snowdin_twig_obj',
          x: 144,
          y: 144,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'twig',
          hiddenIfFlag: 'snowdinTwigBroken',
          onInteractId: 'inspect_snowdin_twig',
        },
        {
          id: 'snow_entry_crack',
          x: 64,
          y: 176,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_snowdin_crack',
        },
        {
          id: 'blue_entry_npc',
          x: 268,
          y: 96,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          shownIfFlag: 'blueFirstMet',
          hiddenIfFlag: 'bridgeBrothersMet',
          onInteractId: 'talk_blue_entry_followup',
        },
        {
          id: 'nicecream_entry_npc',
          x: 212,
          y: 174,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'nicecream_npc',
          onInteractId: 'talk_nicecream_guy',
        },
      ],
      triggers: [
        {
          id: 'twig_snap_trigger',
          x: 132,
          y: 132,
          w: 44,
          h: 36,
          onceFlag: 'snowdinTwigBroken',
          eventId: 'snowdin_twig_snap',
        },
        {
          id: 'blue_entry_trigger',
          x: 244,
          y: 16,
          w: 36,
          h: 200,
          onceFlag: 'blueFirstMet',
          eventId: 'blue_first_encounter',
        },
      ],
    },

    snowdin_bridge_path: {
      id: 'snowdin_bridge_path',
      name: 'Snowdin — Ponte da Floresta',
      width: 28,
      height: 15,
      tiles: bridgeGrid,
      music: 'snowdin',
      encounterPool: ['snowdrake', 'icecap', 'snowdrake_icecap'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_forest_entry',
          spawnX: 304,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_doggo_post',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 80,
          y: 222,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_frozen_river',
          spawnX: 96,
          spawnY: 32,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'blue_sentry_booth',
          x: 96,
          y: 68,
          w: 28,
          h: 26,
          solid: true,
          sprite: 'sentry_booth',
          onInteractId: 'inspect_blue_sentry',
        },
        {
          id: 'bridge_patrol_note',
          x: 134,
          y: 78,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'patrol_crate',
          onInteractId: 'inspect_bridge_patrol_note',
        },
        {
          id: 'bridge_sign',
          x: 276,
          y: 64,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_bridge_zack',
        },
        {
          id: 'blue_bridge_npc',
          x: 312,
          y: 88,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          hiddenIfFlag: 'bridgeBrothersMet',
          onInteractId: 'brothers_bridge_cutscene',
        },
        {
          id: 'zack_bridge_npc',
          x: 340,
          y: 88,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'zack_npc',
          hiddenIfFlag: 'bridgeBrothersMet',
          onInteractId: 'brothers_bridge_cutscene',
        },
      ],
      triggers: [
        {
          id: 'brothers_bridge_trigger',
          x: 262,
          y: 20,
          w: 48,
          h: 190,
          onceFlag: 'bridgeBrothersMet',
          eventId: 'brothers_bridge_cutscene',
        },
      ],
    },

    snowdin_doggo_post: {
      id: 'snowdin_doggo_post',
      name: 'Snowdin — Posto do Doggo',
      width: 24,
      height: 16,
      tiles: doggoGrid,
      music: 'snowdin',
      encounterPool: ['snowdrake', 'icecap', 'snowdrake_icecap'],
      encounterRate: 0.005,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_bridge_path',
          spawnX: 400,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_ice_puzzle',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'doggoDone',
          lockedMessage: 'O sentinela da cabine ainda está vigiando o caminho.',
        },
      ],
      objects: [
        {
          id: 'doggo_booth',
          x: 168,
          y: 64,
          w: 28,
          h: 26,
          solid: true,
          sprite: 'sentry_booth',
          onInteractId: 'inspect_doggo_booth',
        },
        {
          id: 'doggo_npc',
          x: 176,
          y: 102,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'doggo_npc',
          hiddenIfFlag: 'doggoDone',
          onInteractId: 'doggo_encounter_dialogue',
        },
        {
          id: 'doggo_sign',
          x: 84,
          y: 88,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_blue_magic_hint',
        },
        {
          id: 'doggo_bowls',
          x: 212,
          y: 74,
          w: 16,
          h: 14,
          solid: true,
          sprite: 'dog_bowl',
          onInteractId: 'inspect_doggo_bowls',
        },
      ],
      triggers: [
        {
          id: 'doggo_trigger',
          x: 156,
          y: 20,
          w: 40,
          h: 200,
          onceFlag: 'doggoDone',
          eventId: 'doggo_encounter_dialogue',
        },
      ],
    },

    snowdin_ice_puzzle: {
      id: 'snowdin_ice_puzzle',
      name: 'Snowdin — Desafio de Gelo do Zack',
      width: 26,
      height: 16,
      tiles: puzzleGrid,
      music: 'snowdin',
      encounterPool: ['icecap', 'chilldrake'],
      encounterRate: 0.005,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_doggo_post',
          spawnX: 336,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_zack_gauntlet',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: flags.zackSeqSolved ? 'icePuzzleSolved' : 'zackSeqSolved',
          lockedMessage: flags.zackSeqSolved
            ? 'Os espinhos de gelo bloqueiam o caminho! Puxe as duas alavancas do Zack!'
            : 'Complete primeiro a ronda das três placas do Zack!',
        },
        {
          x: 160,
          y: 0,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_zack_atelier',
          spawnX: 176,
          spawnY: 204,
          spawnFacing: 'up',
        },
      ],
      objects: [
        ...zackObjects(flags, 1),
        {
          id: 'snow_lever_1',
          x: 112,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.snowLever1 ? 'snow_lever_on' : 'snow_lever_off',
          onInteractId: 'pull_snow_lever_1',
        },
        {
          id: 'snow_lever_2',
          x: 240,
          y: 180,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.snowLever2 ? 'snow_lever_on' : 'snow_lever_off',
          onInteractId: 'pull_snow_lever_2',
        },
        {
          id: 'zack_puzzle_npc',
          x: 336,
          y: 56,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'zack_npc',
          hiddenIfFlag: 'icePuzzleSolved',
          onInteractId: 'talk_zack_puzzle',
        },
        {
          id: 'blue_puzzle_npc',
          x: 56,
          y: 192,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'talk_blue_puzzle',
        },
        {
          id: 'ice_puzzle_sign',
          x: 52,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_zack_puzzle',
        },
      ],
      triggers: [],
    },

    snowdin_zack_gauntlet: {
      id: 'snowdin_zack_gauntlet',
      name: 'Snowdin — Circuito de Patrulha do Zack',
      width: 26,
      height: 16,
      tiles: gauntletGrid,
      music: 'snowdin',
      encounterPool: ['snowdrake', 'chilldrake', 'icecap'],
      encounterRate: 0.004,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_ice_puzzle',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_dogs_trail',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
          requiredFlag: 'zackGauntletSolved',
          lockedMessage: 'O portão de patrulha do Zack só abre quando os três selos de neve estiverem acesos!',
        },
      ],
      objects: [
        {
          id: 'zack_gauntlet_sign',
          x: 48,
          y: 68,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'zp_sign',
          onInteractId: 'sign_zack_gauntlet',
        },
        {
          id: 'zg_node_blue',
          x: 112,
          y: 64,
          w: 16,
          h: 16,
          solid: false,
          sprite: (Number(flags.zackGauntletMask ?? 0) & 1) || flags.zackGauntletSolved ? 'zp_blue_on' : 'zp_blue',
          onInteractId: 'press_zg_blue',
        },
        {
          id: 'zg_node_orange',
          x: 188,
          y: 112,
          w: 16,
          h: 16,
          solid: false,
          sprite: (Number(flags.zackGauntletMask ?? 0) & 2) || flags.zackGauntletSolved ? 'zp_orange_on' : 'zp_orange',
          onInteractId: 'press_zg_orange',
        },
        {
          id: 'zg_node_white',
          x: 248,
          y: 164,
          w: 16,
          h: 16,
          solid: false,
          sprite: (Number(flags.zackGauntletMask ?? 0) & 4) || flags.zackGauntletSolved ? 'zp_white_on' : 'zp_white',
          onInteractId: 'press_zg_white',
        },
        {
          id: 'zack_gauntlet_npc',
          x: 344,
          y: 56,
          w: 16,
          h: 22,
          solid: true,
          sprite: 'zack_npc',
          hiddenIfFlag: 'zackGauntletSolved',
          onInteractId: 'talk_zack_gauntlet',
        },
        {
          id: 'blue_gauntlet_npc',
          x: 56,
          y: 184,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'talk_blue_gauntlet',
        },
      ],
      triggers: [],
    },

    snowdin_dogs_trail: {
      id: 'snowdin_dogs_trail',
      name: 'Snowdin — Trilha da Guarda Real',
      width: 26,
      height: 17,
      tiles: dogsGrid,
      music: 'snowdin',
      encounterPool: ['snowdrake', 'chilldrake', 'icecap'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_zack_gauntlet',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_greater_bridge',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: !flags.dogsCoupleDone
            ? 'dogsCoupleDone'
            : !flags.zackLampsSolved
            ? 'zackLampsSolved'
            : 'lesserDogDone',
          lockedMessage: !flags.dogsCoupleDone
            ? 'Dogamy e Dogaressa patrulham esta passagem e não deixam ninguém cruzar!'
            : !flags.zackLampsSolved
            ? 'Acenda as quatro lanternas do Zack para iluminar a trilha até a cidade!'
            : 'Lesser Dog está abanando o rabo no meio da ponte!',
        },
      ],
      objects: [
        ...zackObjects(flags, 2),
        {
          id: 'save_dogs_trail',
          x: 72,
          y: 172,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_snowdin_trail',
        },
        {
          id: 'dogs_couple_npc',
          x: 164,
          y: 120,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'dogs_couple_npc',
          hiddenIfFlag: 'dogsCoupleDone',
          onInteractId: 'dogs_couple_encounter',
        },
        {
          id: 'snowman_npc',
          x: 264,
          y: 56,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'snowman',
          onInteractId: 'interact_snowman',
        },
        {
          id: 'lesser_dog_npc',
          x: 320,
          y: 124,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'lesser_dog_npc',
          hiddenIfFlag: 'lesserDogDone',
          onInteractId: 'lesser_dog_encounter',
        },
        {
          id: 'dogs_trail_crate',
          x: 108,
          y: 62,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'patrol_crate',
          onInteractId: 'inspect_dogs_trail_crate',
        },
      ],
      triggers: [
        {
          id: 'dogs_couple_trigger',
          x: 146,
          y: 20,
          w: 44,
          h: 230,
          onceFlag: 'dogsCoupleDone',
          eventId: 'dogs_couple_encounter',
        },
        {
          id: 'lesser_dog_trigger',
          x: 304,
          y: 20,
          w: 44,
          h: 230,
          onceFlag: 'lesserDogDone',
          eventId: 'lesser_dog_encounter',
        },
      ],
    },

    snowdin_greater_bridge: {
      id: 'snowdin_greater_bridge',
      name: 'Snowdin — Ponte do Grande Cão',
      width: 28,
      height: 15,
      tiles: greaterGrid,
      music: 'snowdin',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_dogs_trail',
          spawnX: 368,
          spawnY: 128,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_town',
          spawnX: 28,
          spawnY: 176,
          spawnFacing: 'right',
          requiredFlag: 'greaterDogDone',
          lockedMessage: 'Uma armadura gigante e fofa está bloqueando a ponte!',
        },
        {
          x: 48,
          y: 0,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_zack_outpost',
          spawnX: 192,
          spawnY: 204,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'greater_dog_npc',
          x: 204,
          y: 102,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'greater_dog_npc',
          hiddenIfFlag: 'greaterDogDone',
          onInteractId: 'greater_dog_encounter',
        },
        {
          id: 'greater_polish',
          x: 78,
          y: 162,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'patrol_crate',
          onInteractId: 'inspect_greater_polish',
        },
        {
          id: 'greater_crack',
          x: 336,
          y: 176,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_bridge_crack',
        },
      ],
      triggers: [
        {
          id: 'greater_dog_trigger',
          x: 176,
          y: 24,
          w: 48,
          h: 180,
          onceFlag: 'greaterDogDone',
          eventId: 'greater_dog_encounter',
        },
      ],
    },

    snowdin_town: {
      id: 'snowdin_town',
      name: 'Cidade de Snowdin',
      width: 32,
      height: 22,
      tiles: townGrid,
      music: 'town',
      doors: [
        {
          x: 0,
          y: 160,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_greater_bridge',
          spawnX: 400,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 96,
          y: 110,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_inn',
          spawnX: 136,
          spawnY: 172,
          spawnFacing: 'up',
        },
        {
          x: 224,
          y: 110,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_shop',
          spawnX: 136,
          spawnY: 172,
          spawnFacing: 'up',
        },
        {
          x: 384,
          y: 110,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_grillbys',
          spawnX: 168,
          spawnY: 190,
          spawnFacing: 'up',
        },
        {
          x: 494,
          y: 160,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_zack_arena',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 368,
          y: 238,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_brothers_house',
          spawnX: 176,
          spawnY: 204,
          spawnFacing: 'up',
        },
        {
          x: 224,
          y: 334,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_undyne_house',
          spawnX: 184,
          spawnY: 36,
          spawnFacing: 'down',
        },
        {
          x: 112,
          y: 238,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_library',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_town',
          x: 184,
          y: 152,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_snowdin_town',
        },
        {
          id: 'town_holiday_tree',
          x: 304,
          y: 128,
          w: 28,
          h: 36,
          solid: true,
          sprite: 'holiday_tree',
          onInteractId: 'inspect_holiday_tree',
        },
        {
          id: 'town_inn_sign',
          x: 76,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_town_inn',
        },
        {
          id: 'town_shop_sign',
          x: 204,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_town_shop',
        },
        {
          id: 'town_grillby_sign',
          x: 364,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_town_grillbys',
        },
        {
          id: 'town_librarby_sign',
          x: 76,
          y: 224,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_town_librarby',
        },
        {
          id: 'town_bulletin_board',
          x: 268,
          y: 152,
          w: 20,
          h: 18,
          solid: true,
          sprite: 'bulletin_board',
          onInteractId: 'inspect_town_bulletin',
        },
        {
          id: 'town_mitten_box',
          x: 200,
          y: 236,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'patrol_crate',
          onInteractId: 'inspect_town_mitten_box',
        },
        {
          id: 'town_bunny_npc',
          x: 152,
          y: 208,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'town_bunny',
          onInteractId: 'talk_town_bunny',
        },
        {
          id: 'town_bear_npc',
          x: 304,
          y: 208,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'town_bear',
          onInteractId: 'talk_town_bear',
        },
        {
          id: 'town_kid_npc',
          x: 432,
          y: 204,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'town_kid',
          onInteractId: 'talk_town_kid',
        },
        {
          id: 'town_brothers_sign',
          x: 344,
          y: 230,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_town_brothers_house',
        },
      ],
      triggers: [],
    },

    snowdin_shop: {
      id: 'snowdin_shop',
      name: 'Loja de Snowdin',
      width: 18,
      height: 14,
      tiles: shopGrid,
      music: 'town',
      doors: [
        {
          x: 112,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 232,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'shop_counter',
          x: 80,
          y: 60,
          w: 128,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'talk_snowdin_shopkeeper',
        },
        {
          id: 'shopkeeper_npc',
          x: 136,
          y: 38,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'shopkeeper_npc',
          onInteractId: 'talk_snowdin_shopkeeper',
        },
        {
          id: 'shop_shelf',
          x: 28,
          y: 38,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'display_shelf',
          onInteractId: 'inspect_shop_shelf',
        },
        {
          id: 'shop_rack',
          x: 232,
          y: 44,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'patrol_crate',
          onInteractId: 'inspect_shop_rack',
        },
      ],
      triggers: [],
    },

    snowdin_inn: {
      id: 'snowdin_inn',
      name: 'Pousada Nevado',
      width: 18,
      height: 14,
      tiles: innGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 104,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'innkeeper_npc',
          x: 72,
          y: 52,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'innkeeper_npc',
          onInteractId: 'talk_snowdin_innkeeper',
        },
        {
          id: 'inn_guestbook',
          x: 116,
          y: 58,
          w: 20,
          h: 18,
          solid: true,
          sprite: 'guest_book',
          onInteractId: 'inspect_inn_guestbook',
        },
        {
          id: 'inn_frame',
          x: 152,
          y: 34,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'wall_photo',
          onInteractId: 'inspect_inn_frame',
        },
        {
          id: 'inn_bed',
          x: 200,
          y: 52,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'interact_inn_bed',
        },
      ],
      triggers: [],
    },

    snowdin_grillbys: {
      id: 'snowdin_grillbys',
      name: "Grillby's",
      width: 22,
      height: 15,
      tiles: grillbyGrid,
      music: 'grillbys',
      doors: [
        {
          x: 144,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 392,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'grillby_counter',
          x: 64,
          y: 56,
          w: 160,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'talk_grillby_bartender',
        },
        {
          id: 'grillby_npc',
          x: 136,
          y: 32,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'grillby_npc',
          onInteractId: 'talk_grillby_bartender',
        },
        {
          id: 'blue_grillbys_npc',
          x: 96,
          y: 80,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'talk_blue_grillbys',
        },
        // Bug fix: never show Doggo alive at Grillby's if Doggo was killed!
        ...(flags.doggoDone && flags.doggoOutcome !== 'killed' && getStoryRouteTone(flags) !== 'genocide'
          ? [
              {
                id: 'grillbys_dog_patron',
                x: 248,
                y: 120,
                w: 18,
                h: 18,
                solid: true,
                sprite: 'doggo_npc' as const,
                onInteractId: 'talk_doggo_grillbys',
              },
            ]
          : []),
        ...(getStoryRouteTone(flags) !== 'genocide'
          ? [
              {
                id: 'grillbys_bear_patron',
                x: 248,
                y: 168,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'town_bear' as const,
                onInteractId: 'talk_patron_grillbys',
              },
              {
                id: 'grillbys_fuku_patron',
                x: 68,
                y: 132,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'fuku_fire_npc' as const,
                onInteractId: 'talk_fuku_grillbys',
              },
              {
                id: 'grillbys_villager_patron',
                x: 68,
                y: 174,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'town_bunny' as const,
                onInteractId: 'talk_grillbys_villager',
              },
              {
                id: 'grillbys_musician_patron',
                x: 208,
                y: 120,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'heats_npc' as const,
                onInteractId: 'grillbys_musician_patron',
              },
              {
                id: 'grillbys_pair_a',
                x: 196,
                y: 174,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'snowdin_villager_npc' as const,
                onInteractId: 'grillbys_pair_a',
              },
              {
                id: 'grillbys_pair_b',
                x: 222,
                y: 174,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'resort_npc' as const,
                onInteractId: 'grillbys_pair_b',
              },
            ]
          : []),
        {
          id: 'grillbys_candle',
          x: 158,
          y: 140,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_grillbys_candle',
        },
        {
          id: 'grillbys_table_chat',
          x: 118,
          y: 174,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'cafe_table',
          onInteractId: 'grillbys_table_chat',
        },
        {
          id: 'grillbys_jukebox',
          x: 288,
          y: 44,
          w: 22,
          h: 24,
          solid: true,
          sprite: 'jukebox_fancy',
          onInteractId: 'grillbys_jukebox',
        },
        {
          id: 'grillbys_menu_board',
          x: 240,
          y: 30,
          w: 24,
          h: 16,
          solid: true,
          sprite: 'menu_board',
          onInteractId: 'inspect_grillbys_menu',
        },
        {
          id: 'grillbys_ketchup_rack',
          x: 34,
          y: 44,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_grillbys_ketchup',
        },
      ],
      triggers: [],
    },

    snowdin_zack_arena: {
      id: 'snowdin_zack_arena',
      name: 'Saída de Snowdin — Névoa Branca',
      width: 26,
      height: 15,
      tiles: zackGrid,
      music: flags.zackBossDone ? 'snowdin' : 'tense',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_town',
          spawnX: 462,
          spawnY: 176,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_waterfall_gate',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'zackBossDone',
          lockedMessage: 'Zack aguarda no centro da névoa!',
        },
      ],
      objects: [
        {
          id: 'zack_boss_npc',
          x: 248,
          y: 108,
          w: 16,
          h: 22,
          solid: true,
          sprite: 'zack_npc',
          hiddenIfFlag: 'zackBossDone',
          onInteractId: 'zack_boss_confrontation',
        },
        {
          id: 'blue_arena_npc',
          x: 296,
          y: 78,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          shownIfFlag: 'zackBossDone',
          onInteractId: 'talk_brothers_post_zack',
        },
      ],
      triggers: [
        {
          id: 'zack_boss_trigger',
          x: 212,
          y: 20,
          w: 44,
          h: 200,
          onceFlag: 'zackBossDone',
          eventId: 'zack_boss_confrontation',
        },
      ],
    },

    snowdin_waterfall_gate: {
      id: 'snowdin_waterfall_gate',
      name: 'Fronteira de Waterfall',
      width: 20,
      height: 15,
      tiles: wfGrid,
      music: 'tense',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'snowdin_zack_arena',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 128,
          y: 0,
          w: 64,
          h: 20,
          targetRoom: 'waterfall_entry',
          spawnX: 176,
          spawnY: 204,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_waterfall_gate',
          x: 112,
          y: 140,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_waterfall_border',
        },
        {
          id: 'waterfall_gate_crack',
          x: 224,
          y: 160,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_waterfall_crack',
        },
        {
          id: 'waterfall_exit_sign',
          x: 108,
          y: 44,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_waterfall_gate_sign',
        },
        {
          id: 'river_person_snowdin_npc',
          x: 224,
          y: 102,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'river_person_npc',
          onInteractId: 'talk_river_person',
        },
      ],
      triggers: [
        {
          id: 'waterfall_finish_trigger',
          x: 128,
          y: 44,
          w: 64,
          h: 24,
          onceFlag: 'snowdinCompleted',
          eventId: 'finish_snowdin_gate',
        },
      ],
    },

    snowdin_undyne_house: {
      id: 'snowdin_undyne_house',
      name: 'Posto de Treino da Guarda — Snowdin',
      width: 24,
      height: 16,
      tiles: undyneHouseGrid,
      music: 'town',
      doors: [
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 248,
          spawnY: 302,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'undyne_house_dummy',
          x: 68,
          y: 108,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'dummy',
          onInteractId: 'inspect_undyne_training_dummy',
        },
        {
          id: 'undyne_house_spear_rack',
          x: 52,
          y: 40,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_undyne_spear_rack',
        },
        {
          id: 'snowdin_guard_post_notice',
          x: 268,
          y: 46,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bulletin_board',
          onInteractId: 'inspect_snowdin_guard_post_notice',
        },
        ...(canUnlockSnowdinTraining(flags)
          ? [
              {
                id: 'undyne_house_npc',
                x: 184,
                y: 112,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'undyne_npc' as const,
                onInteractId: 'talk_undyne_house',
              },
              {
                id: 'blue_training_npc',
                x: 140,
                y: 148,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: 'start_snowdin_training_event',
              },
              {
                id: 'zack_training_npc',
                x: 228,
                y: 148,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'zack_npc' as const,
                onInteractId: 'start_snowdin_training_event',
              },
            ]
          : []),
      ],
      triggers: [],
    },
    ...buildSnowdinV32Rooms(flags),
  };
}

import { buildNewHomeRooms } from './newHomeMaps';

export function buildAllRooms(flags: StoryFlags): Record<RoomId, RoomDef> {
  return {
    ...buildRuinsRooms(flags),
    ...buildSnowdinRooms(flags),
    ...buildBrothersHouseRoom(flags),
    ...buildWaterfallRooms(flags),
    ...buildGasterLimboRoom(flags),
    ...buildHotlandRooms(flags),
    ...buildNewHomeRooms(flags),
  } as Record<RoomId, RoomDef>;
}
