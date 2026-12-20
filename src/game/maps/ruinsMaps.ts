import { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { getRuinsChainState } from '../vilaFds';
import { buildVilaFdsRooms } from './vilaFdsMaps';

function makeGrid(w: number, h: number, fill: TileType = 0, border: TileType = 1): TileType[][] {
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

export function buildRuinsRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  // 1. ruins_start
  const startGrid = makeGrid(20, 15, 0, 1);
  paintRect(startGrid, 8, 0, 4, 2, 0); // North doorway
  paintRect(startGrid, 7, 7, 6, 4, 3); // Golden flowers bed
  paintRect(startGrid, 15, 11, 2, 2, 11); // Subtle reality fissure

  // 2. ruins_flowey
  const floweyGrid = makeGrid(20, 15, 0, 1);
  paintRect(floweyGrid, 8, 13, 4, 2, 0); // South doorway
  paintRect(floweyGrid, 8, 0, 4, 2, 0); // North doorway
  paintRect(floweyGrid, 8, 6, 4, 3, 2); // Patch around Flowey

  // 3. ruins_entrance
  const entranceGrid = makeGrid(22, 17, 0, 1);
  paintRect(entranceGrid, 9, 15, 4, 2, 0); // South door
  paintRect(entranceGrid, 9, 0, 4, 2, 0); // North door
  paintRect(entranceGrid, 3, 4, 4, 3, 2); // Leaves left
  paintRect(entranceGrid, 15, 4, 4, 3, 2); // Leaves right
  paintRect(entranceGrid, 9, 7, 4, 3, 2); // Center leaves
  paintRect(entranceGrid, 1, 5, 1, 7, 5); // Decorative side water edge

  // 4. ruins_switches
  const switchGrid = makeGrid(22, 15, 0, 1);
  paintRect(switchGrid, 9, 13, 4, 2, 0); // South door
  paintRect(switchGrid, 20, 6, 2, 3, 0); // East door
  // Wall dividing room except spike passage
  paintRect(switchGrid, 15, 1, 1, 13, 1);
  paintRect(switchGrid, 15, 6, 1, 3, flags.switchesSolved ? 7 : 6);
  paintRect(switchGrid, 3, 3, 3, 2, 2);

  // 5. ruins_dummy
  const dummyGrid = makeGrid(20, 15, 0, 1);
  paintRect(dummyGrid, 0, 6, 2, 3, 0); // West door
  paintRect(dummyGrid, 18, 6, 2, 3, 0); // East door
  paintRect(dummyGrid, 8, 4, 4, 4, 2);

  // 6. ruins_froggit_hall
  const froggitGrid = makeGrid(28, 15, 0, 1);
  paintRect(froggitGrid, 0, 6, 2, 3, 0); // West door
  paintRect(froggitGrid, 26, 6, 2, 3, 0); // East door
  paintRect(froggitGrid, 8, 5, 4, 5, 2);
  paintRect(froggitGrid, 14, 1, 2, 5, 5); // Water hazard top
  paintRect(froggitGrid, 14, 9, 2, 5, 5); // Water hazard bottom
  paintRect(froggitGrid, 19, 3, 3, 2, 2);

  // 7. ruins_plaza
  const plazaGrid = makeGrid(24, 18, 0, 1);
  paintRect(plazaGrid, 0, 7, 2, 3, 0); // West door
  paintRect(plazaGrid, 22, 7, 2, 3, 0); // East door
  paintRect(plazaGrid, 10, 0, 4, 2, 0); // North alcove door
  paintRect(plazaGrid, 5, 4, 5, 4, 2);
  paintRect(plazaGrid, 15, 11, 5, 4, 2);
  paintRect(plazaGrid, 4, 13, 2, 2, 11); // Reality crack

  // 8. ruins_side_alcove
  const alcoveGrid = makeGrid(18, 14, 0, 1);
  paintRect(alcoveGrid, 7, 12, 4, 2, 0); // South door
  paintRect(alcoveGrid, 3, 3, 4, 3, 2);
  paintRect(alcoveGrid, 11, 3, 4, 3, 2);

  // 9. ruins_napstablook
  const blookGrid = makeGrid(22, 16, 0, 1);
  paintRect(blookGrid, 0, 7, 2, 3, 0); // West door
  paintRect(blookGrid, 20, 7, 2, 3, 0); // East door
  paintRect(blookGrid, 7, 1, 2, 6, 5); // Chasm/water north (rows 1..6)
  paintRect(blookGrid, 7, 9, 2, 6, 5); // Chasm/water south (rows 9..14, leaving 32px bridge at rows 7..8)
  paintRect(blookGrid, 13, 4, 5, 6, 2); // Leaves around Napstablook

  // 9b. ruins_leaf_fall (24x16) — Original leaf-memory stepping rune puzzle
  const leafGrid = makeGrid(24, 16, 0, 1);
  paintRect(leafGrid, 0, 7, 2, 3, 0); // West door from Napstablook
  paintRect(leafGrid, 22, 7, 2, 3, 0); // East door to Perspective
  paintRect(leafGrid, 5, 3, 12, 10, 2); // Red/gold leaf carpet
  paintRect(leafGrid, 19, 1, 1, 14, 1); // Stone barrier wall
  paintRect(leafGrid, 19, 7, 1, 3, flags.ruinsLeafSolved ? 7 : 6); // Spike gate
  paintRect(leafGrid, 6, 4, 2, 2, 3); // Hint trail flowers

  // 10. ruins_perspective
  const perspGrid = makeGrid(24, 16, 0, 1);
  paintRect(perspGrid, 0, 7, 2, 3, 0); // West door
  paintRect(perspGrid, 10, 0, 4, 2, 0); // North door
  paintRect(perspGrid, 22, 7, 2, 3, 0); // East door to Old Capital Overlook
  // Internal stone partitions with spike gate
  paintRect(perspGrid, 8, 1, 1, 10, 1);
  paintRect(perspGrid, 15, 5, 1, 10, 1);
  paintRect(perspGrid, 10, 3, 4, 1, flags.perspectiveSolved ? 7 : 6);
  paintRect(perspGrid, 3, 11, 3, 2, 11);

  // 10b. ruins_pillars (24x16) — Hidden switches behind ancient pillars
  const pillarsGrid = makeGrid(24, 16, 0, 1);
  paintRect(pillarsGrid, 10, 14, 4, 2, 0); // South door from Perspective
  paintRect(pillarsGrid, 10, 0, 4, 2, 0); // North door to Courtyard
  paintRect(pillarsGrid, 22, 7, 2, 3, 0); // East door to Mosaic Hall
  paintRect(pillarsGrid, 4, 4, 4, 4, 2);
  paintRect(pillarsGrid, 16, 4, 4, 4, 2);
  paintRect(pillarsGrid, 10, 3, 4, 1, flags.ruinsPillarsSolved ? 7 : 6); // Spike barrier
  paintRect(pillarsGrid, 2, 11, 2, 2, 11);

  // 10c. ruins_mosaic_hall (20x15) — Salão do Mosaico (enigma de observação + recompensa)
  const mosaicGrid = makeGrid(20, 15, 0, 1);
  paintRect(mosaicGrid, 0, 6, 2, 4, 0); // West door back to Pillars
  paintRect(mosaicGrid, 4, 3, 12, 9, 2); // Leaf carpet around ancient mosaic
  paintRect(mosaicGrid, 8, 5, 4, 5, 11); // Sacred mosaic center

  // 11. ruins_tree_courtyard
  const treeGrid = makeGrid(22, 16, 0, 1);
  paintRect(treeGrid, 9, 14, 4, 2, 0); // South door
  paintRect(treeGrid, 9, 0, 4, 2, 0); // North door into Toriel's Home
  paintRect(treeGrid, 0, 7, 2, 3, 50); // West cobblestone path to Vila FDS
  paintRect(treeGrid, 6, 5, 10, 5, 2);

  // 12. toriel_home_foyer (22x15)
  const foyerGrid = makeGrid(22, 15, 8, 9);
  paintRect(foyerGrid, 9, 13, 4, 2, 8); // South exit
  paintRect(foyerGrid, 0, 6, 2, 3, 8); // West to kitchen
  paintRect(foyerGrid, 20, 6, 2, 3, 8); // East to hallway
  paintRect(foyerGrid, 10, 2, 2, 2, 12); // Stairs down to basement
  paintRect(foyerGrid, 6, 5, 10, 6, 10); // Warm crimson rug

  // 13. toriel_home_kitchen (20x15)
  const kitchenGrid = makeGrid(20, 15, 8, 9);
  paintRect(kitchenGrid, 18, 6, 2, 3, 8); // East to foyer
  paintRect(kitchenGrid, 8, 13, 4, 2, 8); // South to conservatory garden
  paintRect(kitchenGrid, 5, 5, 10, 5, 10); // Dining rug

  // 14. toriel_home_hallway (24x12)
  const hallwayGrid = makeGrid(24, 12, 8, 9);
  paintRect(hallwayGrid, 0, 5, 2, 3, 8); // West to foyer
  paintRect(hallwayGrid, 8, 0, 4, 2, 8); // North to child's bedroom
  paintRect(hallwayGrid, 22, 5, 2, 3, 8); // East to Toriel's bedroom
  paintRect(hallwayGrid, 2, 5, 20, 3, 10); // Long crimson runner rug

  // 15. toriel_home_bedroom (20x14)
  const bedroomGrid = makeGrid(20, 14, 8, 9);
  paintRect(bedroomGrid, 8, 12, 4, 2, 8); // South to hallway
  paintRect(bedroomGrid, 5, 4, 10, 6, 10); // Soft bedroom rug

  // 16. toriel_home_toriel_room (20x15)
  const torielRoomGrid = makeGrid(20, 15, 8, 9);
  paintRect(torielRoomGrid, 0, 6, 2, 3, 8); // West to hallway
  paintRect(torielRoomGrid, 5, 5, 10, 6, 10); // Royal plum/crimson rug

  // 17. toriel_home_garden (20x14)
  const gardenGrid = makeGrid(20, 14, 2, 9);
  paintRect(gardenGrid, 8, 0, 4, 2, 8); // North back to kitchen
  paintRect(gardenGrid, 7, 2, 6, 9, 8); // Warm garden walkway
  paintRect(gardenGrid, 2, 3, 4, 8, 3); // West golden flower bed
  paintRect(gardenGrid, 14, 3, 4, 8, 3); // East golden flower bed
  paintRect(gardenGrid, 5, 11, 10, 2, 3); // South golden flower border

  // 15. ruins_basement
  const basementGrid = makeGrid(30, 13, 0, 1);
  paintRect(basementGrid, 0, 5, 2, 3, 0); // West back to foyer stairs
  paintRect(basementGrid, 28, 5, 2, 3, 0); // East to exit gate
  paintRect(basementGrid, 12, 5, 6, 3, 12);

  // 16. ruins_exit_gate
  const gateGrid = makeGrid(20, 16, 12, 1);
  paintRect(gateGrid, 0, 6, 2, 3, 12); // West back to basement
  paintRect(gateGrid, 8, 0, 4, 2, 12); // Grand exit gate north

  // 17. ruins_end_flowey
  const endGrid = makeGrid(20, 15, 0, 1);
  paintRect(endGrid, 8, 13, 4, 2, 0);
  paintRect(endGrid, 8, 0, 4, 2, flags.ruinsCompleted ? 13 : 0);
  paintRect(endGrid, 8, 6, 4, 3, 11);

  return {
    ruins_start: {
      id: 'ruins_start',
      name: 'As Ruínas — Cama de Flores',
      width: 20,
      height: 15,
      tiles: startGrid,
      music: 'none',
      doors: [
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_flowey',
          spawnX: 152,
          spawnY: 196,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'start_flowers',
          x: 112,
          y: 112,
          w: 96,
          h: 64,
          solid: false,
          sprite: 'none',
          onInteractId: 'inspect_start_flowers',
        },
        {
          id: 'start_crack',
          x: 240,
          y: 176,
          w: 32,
          h: 32,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_start_crack',
        },
      ],
      triggers: [
        {
          id: 'start_chara_whisper',
          x: 112,
          y: 96,
          w: 96,
          h: 48,
          onceFlag: 'introSeen',
          eventId: 'start_room_intro',
        },
      ],
    },

    ruins_flowey: {
      id: 'ruins_flowey',
      name: 'As Ruínas — Portão Inicial',
      width: 20,
      height: 15,
      tiles: floweyGrid,
      music: flags.torielMet ? 'ruins' : 'none',
      doors: [
        {
          x: 128,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'ruins_start',
          spawnX: 152,
          spawnY: 26,
          spawnFacing: 'down',
        },
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_entrance',
          spawnX: 168,
          spawnY: 226,
          spawnFacing: 'up',
          requiredFlag: 'torielMet',
          lockedMessage: 'Uma flor dourada bloqueia o caminho à frente...',
        },
      ],
      objects: [
        {
          id: 'flowey_npc',
          x: 152,
          y: 104,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flowey',
          hiddenIfFlag: 'floweyMet',
          onInteractId: 'flowey_first_encounter',
        },
      ],
      triggers: [
        {
          id: 'flowey_trigger',
          x: 96,
          y: 112,
          w: 128,
          h: 44,
          onceFlag: 'floweyMet',
          eventId: 'flowey_first_encounter',
        },
      ],
    },

    ruins_entrance: {
      id: 'ruins_entrance',
      name: 'As Ruínas — Entrada',
      width: 22,
      height: 17,
      tiles: entranceGrid,
      music: 'ruins',
      hasTorielFollower: !flags.torielPhoneReceived,
      torielAnchor: { x: 168, y: 120 },
      doors: [
        {
          x: 144,
          y: 254,
          w: 64,
          h: 18,
          targetRoom: 'ruins_flowey',
          spawnX: 152,
          spawnY: 26,
          spawnFacing: 'down',
        },
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_switches',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_entrance',
          x: 168,
          y: 168,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_point_entrance',
        },
        {
          id: 'entrance_sign',
          x: 96,
          y: 48,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_ruins_entrance',
        },
      ],
      triggers: [],
    },

    ruins_switches: {
      id: 'ruins_switches',
      name: 'As Ruínas — Sala dos Interruptores',
      width: 22,
      height: 15,
      tiles: switchGrid,
      music: 'ruins',
      hasTorielFollower: !flags.torielPhoneReceived,
      torielAnchor: { x: 128, y: 80 },
      doors: [
        {
          x: 144,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'ruins_entrance',
          spawnX: 168,
          spawnY: 26,
          spawnFacing: 'down',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_dummy',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'switchesSolved',
          lockedMessage: 'Os espinhos ainda bloqueiam o corredor. Pressione os dois interruptores marcados!',
        },
      ],
      objects: [
        {
          id: 'switch_1',
          x: 64,
          y: 96,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.switch1Pressed ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'press_switch_1',
        },
        {
          id: 'switch_2',
          x: 176,
          y: 160,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.switch2Pressed ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'press_switch_2',
        },
        {
          id: 'switch_decoy',
          x: 176,
          y: 48,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'switch_off',
          onInteractId: 'press_switch_decoy',
        },
        {
          id: 'switch_sign',
          x: 112,
          y: 32,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_switches',
        },
      ],
      triggers: [],
    },

    ruins_dummy: {
      id: 'ruins_dummy',
      name: 'As Ruínas — Boneco de Treino',
      width: 20,
      height: 15,
      tiles: dummyGrid,
      music: 'ruins',
      hasTorielFollower: !flags.torielPhoneReceived,
      torielAnchor: { x: 80, y: 110 },
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_switches',
          spawnX: 304,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 302,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_froggit_hall',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'dummyDone',
          lockedMessage: 'Toriel gostaria que você praticasse com o boneco primeiro.',
        },
      ],
      objects: [
        {
          id: 'dummy_obj',
          x: 152,
          y: 88,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'dummy',
          onInteractId: 'interact_dummy',
        },
      ],
      triggers: [],
    },

    ruins_froggit_hall: {
      id: 'ruins_froggit_hall',
      name: 'As Ruínas — Corredor da Prova',
      width: 28,
      height: 15,
      tiles: froggitGrid,
      music: 'ruins',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_dummy',
          spawnX: 276,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_plaza',
          spawnX: 28,
          spawnY: 120,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'candy_pedestal',
          x: 152,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'candy_pedestal',
          onInteractId: 'interact_candy_pedestal',
        },
        {
          id: 'froggit_guide',
          x: 96,
          y: 64,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'froggit_npc',
          onInteractId: 'talk_froggit_1',
        },
        {
          id: 'pillar_toriel',
          x: 352,
          y: 84,
          w: 16,
          h: 44,
          solid: true,
          sprite: 'pillar',
          onInteractId: 'inspect_pillar_toriel',
        },
      ],
      triggers: [
        {
          id: 'hall_froggit_battle',
          x: 168,
          y: 84,
          w: 44,
          h: 64,
          onceFlag: 'froggitHallDone',
          eventId: 'scripted_froggit_encounter',
        },
        {
          id: 'hall_toriel_phone',
          x: 320,
          y: 80,
          w: 48,
          h: 80,
          onceFlag: 'torielPhoneReceived',
          eventId: 'toriel_phone_reveal',
        },
      ],
    },

    ruins_plaza: {
      id: 'ruins_plaza',
      name: 'As Ruínas — Praça das Folhas',
      width: 24,
      height: 18,
      tiles: plazaGrid,
      music: 'ruins',
      encounterPool: ['froggit', 'whimsun', 'moldsmal', 'froggit_whimsun'],
      encounterRate: 0.0055,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_froggit_hall',
          spawnX: 400,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_napstablook',
          spawnX: 28,
          spawnY: 120,
          spawnFacing: 'right',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_side_alcove',
          spawnX: 136,
          spawnY: 176,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_plaza',
          x: 184,
          y: 128,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_point_plaza',
        },
        {
          id: 'spider_shop',
          x: 80,
          y: 56,
          w: 32,
          h: 24,
          solid: true,
          sprite: 'spider_web',
          onInteractId: 'interact_spider_bake_sale',
        },
        {
          id: 'spider_jar',
          x: 122,
          y: 62,
          w: 14,
          h: 14,
          solid: true,
          sprite: 'spider_jar',
          onInteractId: 'inspect_spider_jar',
        },
        {
          id: 'spider_notice',
          x: 50,
          y: 62,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'spider_notice',
          onInteractId: 'inspect_spider_notice',
        },
        {
          id: 'froggit_mercy_hint',
          x: 256,
          y: 192,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'froggit_npc',
          onInteractId: 'talk_froggit_2',
        },
        {
          id: 'plaza_crack',
          x: 64,
          y: 208,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_plaza_crack',
        },
      ],
      triggers: [],
    },

    ruins_side_alcove: {
      id: 'ruins_side_alcove',
      name: 'As Ruínas — Alcova Esquecida',
      width: 18,
      height: 14,
      tiles: alcoveGrid,
      music: 'ruins',
      encounterPool: ['whimsun', 'loox'],
      encounterRate: 0.006,
      doors: [
        {
          x: 112,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'ruins_plaza',
          spawnX: 184,
          spawnY: 28,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'ribbon_item',
          x: 64,
          y: 56,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'ribbonTaken',
          onInteractId: 'pickup_faded_ribbon',
        },
        {
          id: 'knife_item',
          x: 192,
          y: 56,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'knife_sparkle',
          hiddenIfFlag: 'knifeTaken',
          onInteractId: 'pickup_toy_knife',
        },
      ],
      triggers: [],
    },

    ruins_napstablook: {
      id: 'ruins_napstablook',
      name: 'As Ruínas — Ponte e Napstablook',
      width: 22,
      height: 16,
      tiles: blookGrid,
      music: 'ruins',
      encounterPool: ['moldsmal', 'vegetoid'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_plaza',
          spawnX: 336,
          spawnY: 120,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_leaf_fall',
          spawnX: 28,
          spawnY: 120,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'push_rock',
          x: flags.rockPushed ? 148 : 120,
          y: flags.rockPushed ? 96 : 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'rock',
          onInteractId: 'interact_push_rock',
        },
        {
          id: 'napstablook_npc',
          x: 240,
          y: 116,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'napstablook',
          hiddenIfFlag: 'napstablookDone',
          onInteractId: 'interact_napstablook',
        },
      ],
      triggers: [],
    },

    ruins_leaf_fall: {
      id: 'ruins_leaf_fall',
      name: 'As Ruínas — Clareira das Folhas',
      width: 24,
      height: 16,
      tiles: leafGrid,
      music: 'ruins',
      encounterPool: ['froggit', 'whimsun', 'moldsmal', 'froggit_whimsun'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_napstablook',
          spawnX: 304,
          spawnY: 120,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_perspective',
          spawnX: 28,
          spawnY: 120,
          spawnFacing: 'right',
          requiredFlag: 'ruinsLeafSolved',
          lockedMessage: 'Os espinhos aguardam a ordem das quatro pedras de folhas!',
        },
      ],
      objects: [
        {
          id: 'leaf_sign',
          x: 52,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_ruins_leaf',
        },
        {
          id: 'leaf_rune_1',
          x: 160,
          y: 56,
          w: 16,
          h: 16,
          solid: false,
          sprite: Number(flags.ruinsLeafStep ?? 0) >= 1 || flags.ruinsLeafSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'leaf_rune_north',
        },
        {
          id: 'leaf_rune_2',
          x: 236,
          y: 116,
          w: 16,
          h: 16,
          solid: false,
          sprite: Number(flags.ruinsLeafStep ?? 0) >= 2 || flags.ruinsLeafSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'leaf_rune_east',
        },
        {
          id: 'leaf_rune_3',
          x: 160,
          y: 176,
          w: 16,
          h: 16,
          solid: false,
          sprite: Number(flags.ruinsLeafStep ?? 0) >= 3 || flags.ruinsLeafSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'leaf_rune_south',
        },
        {
          id: 'leaf_rune_4',
          x: 160,
          y: 116,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.ruinsLeafSolved ? 'switch_on' : 'switch_off',
          onInteractId: 'leaf_rune_center',
        },
      ],
      triggers: [
        {
          id: 'toriel_call_1_trigger',
          x: 92,
          y: 64,
          w: 28,
          h: 120,
          onceFlag: 'ruinsTorielCall1',
          eventId: 'ruins_toriel_call_1',
        },
      ],
    },

    ruins_perspective: {
      id: 'ruins_perspective',
      name: 'As Ruínas — Alavancas das Sombras',
      width: 24,
      height: 16,
      tiles: perspGrid,
      music: 'ruins',
      encounterPool: ['loox', 'vegetoid', 'froggit'],
      encounterRate: 0.0055,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_leaf_fall',
          spawnX: 334,
          spawnY: 120,
          spawnFacing: 'left',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_pillars',
          spawnX: 184,
          spawnY: 214,
          spawnFacing: 'up',
          requiredFlag: 'perspectiveSolved',
          lockedMessage: 'Ative as duas alavancas para abrir a passagem ao norte!',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_overlook',
          spawnX: 28,
          spawnY: 120,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'lever_a',
          x: 64,
          y: 48,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.perspectiveLeverA ? 'lever_on' : 'lever_off',
          onInteractId: 'pull_lever_a',
        },
        {
          id: 'lever_b',
          x: 304,
          y: 176,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.perspectiveLeverB ? 'lever_on' : 'lever_off',
          onInteractId: 'pull_lever_b',
        },
        {
          id: 'persp_sign',
          x: 176,
          y: 96,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_perspective',
        },
      ],
      triggers: [],
    },

    ruins_pillars: {
      id: 'ruins_pillars',
      name: 'As Ruínas — Salão dos Pilares',
      width: 24,
      height: 16,
      tiles: pillarsGrid,
      music: 'ruins',
      encounterPool: ['loox', 'vegetoid', 'whimsun'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'ruins_perspective',
          spawnX: 184,
          spawnY: 28,
          spawnFacing: 'down',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_tree_courtyard',
          spawnX: 168,
          spawnY: 214,
          spawnFacing: 'up',
          requiredFlag: 'ruinsPillarsSolved',
          lockedMessage: 'Três selos escondidos atrás dos pilares guardam o portão para a casa.',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_mosaic_hall',
          spawnX: 30,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'pillar_sign',
          x: 184,
          y: 180,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_ruins_pillars',
        },
        {
          id: 'rp_pillar_1',
          x: 72,
          y: 86,
          w: 16,
          h: 40,
          solid: true,
          sprite: 'pillar',
          onInteractId: 'inspect_ruins_pillar_1',
        },
        {
          id: 'rp_switch_blue',
          x: 72,
          y: 66,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.ruinsPillarBlue ? 'zp_blue_on' : 'zp_blue',
          onInteractId: 'press_pillar_blue',
        },
        {
          id: 'rp_pillar_2',
          x: 184,
          y: 86,
          w: 16,
          h: 40,
          solid: true,
          sprite: 'pillar',
          onInteractId: 'inspect_ruins_pillar_2',
        },
        {
          id: 'rp_switch_red',
          x: 184,
          y: 66,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.ruinsPillarRed ? 'zp_orange_on' : 'zp_orange',
          onInteractId: 'press_pillar_red',
        },
        {
          id: 'rp_pillar_3',
          x: 296,
          y: 86,
          w: 16,
          h: 40,
          solid: true,
          sprite: 'pillar',
          onInteractId: 'inspect_ruins_pillar_3',
        },
        {
          id: 'rp_switch_green',
          x: 296,
          y: 66,
          w: 16,
          h: 16,
          solid: false,
          sprite: flags.ruinsPillarGreen ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'press_pillar_green',
        },
        {
          id: 'ruins_pillars_crack',
          x: 34,
          y: 176,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_ruins_pillars_crack',
        },
      ],
      triggers: [
        {
          id: 'toriel_call_2_trigger',
          x: 120,
          y: 140,
          w: 144,
          h: 28,
          onceFlag: 'ruinsTorielCall2',
          eventId: 'ruins_toriel_call_2',
        },
      ],
    },

    ruins_tree_courtyard: {
      id: 'ruins_tree_courtyard',
      name: 'Pátio da Casa de Toriel',
      width: 22,
      height: 16,
      tiles: treeGrid,
      music: 'ruins',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'ruins_pillars',
          spawnX: 184,
          spawnY: 28,
          spawnFacing: 'down',
        },
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'toriel_home_foyer',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
        },
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'vila_fds',
          spawnX: 528,
          spawnY: 168,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'dead_tree',
          x: 160,
          y: 72,
          w: 32,
          h: 40,
          solid: true,
          sprite: 'dead_tree',
          onInteractId: 'inspect_dead_tree',
        },
        {
          id: 'save_home_yard',
          x: 80,
          y: 176,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_point_courtyard',
        },
        {
          id: 'vila_signpost',
          x: 32,
          y: 82,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_courtyard_vila_sign',
        },
        ...(getRuinsChainState(flags) !== 'unlocked'
          ? [
              {
                id: 'courtyard_chain_obj',
                x: 152,
                y: 18,
                w: 48,
                h: 14,
                solid: false,
                sprite: (getRuinsChainState(flags) === 'broken' ? 'chain_broken' : 'chain_lock') as RoomDef['objects'][number]['sprite'],
                onInteractId: 'inspect_courtyard_chain',
              },
            ]
          : []),
        {
          id: 'toriel_courtyard',
          x: 168,
          y: 136,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'toriel',
          hiddenIfFlag: 'torielHomeArrived',
          onInteractId: 'toriel_courtyard_arrival',
        },
      ],
      triggers: [
        {
          id: 'courtyard_toriel_trigger',
          x: 112,
          y: 144,
          w: 128,
          h: 40,
          onceFlag: 'torielHomeArrived',
          eventId: 'toriel_courtyard_arrival',
        },
      ],
    },

    toriel_home_foyer: {
      id: 'toriel_home_foyer',
      name: 'Casa de Toriel — Sala de Estar',
      width: 22,
      height: 15,
      tiles: foyerGrid,
      music: 'home',
      doors: [
        {
          x: 144,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'ruins_tree_courtyard',
          spawnX: 168,
          spawnY: 28,
          spawnFacing: 'down',
        },
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_kitchen',
          spawnX: 276,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_hallway',
          spawnX: 28,
          spawnY: 96,
          spawnFacing: 'right',
        },
        {
          x: 160,
          y: 32,
          w: 32,
          h: 32,
          targetRoom: 'ruins_basement',
          spawnX: 28,
          spawnY: 92,
          spawnFacing: 'right',
          requiredFlag: 'askedToLeave',
          lockedMessage: 'Escadas escuras levam ao porão. Melhor conversar com Toriel antes.',
        },
      ],
      objects: [
        {
          id: 'foyer_fireplace',
          x: 64,
          y: 16,
          w: 36,
          h: 24,
          solid: true,
          sprite: 'fireplace',
          onInteractId: 'inspect_fireplace',
        },
        {
          id: 'foyer_family_frame',
          x: 120,
          y: 16,
          w: 20,
          h: 16,
          solid: true,
          sprite: 'family_frame',
          onInteractId: 'inspect_foyer_frame',
        },
        {
          id: 'foyer_window',
          x: 204,
          y: 16,
          w: 24,
          h: 16,
          solid: true,
          sprite: 'window_ruins',
          onInteractId: 'inspect_home_window',
        },
        {
          id: 'foyer_bookshelf',
          x: 240,
          y: 16,
          w: 40,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_bookshelf',
        },
        {
          id: 'foyer_vase',
          x: 296,
          y: 26,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_flower_vase',
        },
        {
          id: 'foyer_chair',
          x: 64,
          y: 64,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'chair',
          onInteractId: 'inspect_chair',
        },
        {
          id: 'foyer_lamp',
          x: 34,
          y: 164,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_home_lamp',
        },
        {
          id: 'toriel_home_npc',
          x: 92,
          y: 64,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'toriel',
          hiddenIfFlag: 'askedToLeave',
          onInteractId: 'talk_toriel_home',
        },
        {
          id: 'toriel_postgame_ruins_npc',
          x: 112,
          y: 64,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'toriel',
          shownIfFlag: 'postGameUnlocked',
          onInteractId: 'talk_postgame_toriel',
        },
      ],
      triggers: [],
    },

    toriel_home_kitchen: {
      id: 'toriel_home_kitchen',
      name: 'Casa de Toriel — Cozinha',
      width: 20,
      height: 15,
      tiles: kitchenGrid,
      music: 'home',
      doors: [
        {
          x: 302,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_foyer',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
        {
          x: 128,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'toriel_home_garden',
          spawnX: 152,
          spawnY: 30,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'kitchen_stove',
          x: 42,
          y: 18,
          w: 20,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'inspect_stove',
        },
        {
          id: 'kitchen_fridge',
          x: 74,
          y: 18,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_fridge',
        },
        {
          id: 'kitchen_sink',
          x: 106,
          y: 18,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'sink',
          onInteractId: 'inspect_sink',
        },
        {
          id: 'kitchen_pantry',
          x: 148,
          y: 18,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'pantry',
          onInteractId: 'inspect_kitchen_pantry',
        },
        {
          id: 'kitchen_window',
          x: 196,
          y: 16,
          w: 24,
          h: 16,
          solid: true,
          sprite: 'window_ruins',
          onInteractId: 'inspect_kitchen_window',
        },
        {
          id: 'kitchen_vase',
          x: 244,
          y: 28,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_flower_vase',
        },
        {
          id: 'kitchen_table',
          x: 144,
          y: 106,
          w: 26,
          h: 18,
          solid: true,
          sprite: 'table_pie',
          onInteractId: 'inspect_pie_table',
        },
      ],
      triggers: [],
    },

    toriel_home_hallway: {
      id: 'toriel_home_hallway',
      name: 'Casa de Toriel — Corredor dos Quartos',
      width: 24,
      height: 12,
      tiles: hallwayGrid,
      music: 'home',
      doors: [
        {
          x: 0,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_foyer',
          spawnX: 304,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'toriel_home_bedroom',
          spawnX: 152,
          spawnY: 184,
          spawnFacing: 'up',
        },
        {
          x: 366,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_toriel_room',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'hallway_mirror',
          x: 232,
          y: 18,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'mirror',
          onInteractId: 'inspect_home_mirror',
        },
        {
          id: 'hallway_frame',
          x: 68,
          y: 18,
          w: 20,
          h: 16,
          solid: true,
          sprite: 'family_frame',
          onInteractId: 'inspect_hallway_painting',
        },
        {
          id: 'hallway_lamp',
          x: 292,
          y: 26,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_home_lamp',
        },
        {
          id: 'hallway_cactus',
          x: 324,
          y: 132,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'cactus',
          onInteractId: 'inspect_hallway_plant',
        },
      ],
      triggers: [],
    },

    toriel_home_bedroom: {
      id: 'toriel_home_bedroom',
      name: 'Casa de Toriel — Seu Quarto',
      width: 20,
      height: 14,
      tiles: bedroomGrid,
      music: 'home',
      doors: [
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'toriel_home_hallway',
          spawnX: 152,
          spawnY: 30,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'bedroom_bed',
          x: 212,
          y: 42,
          w: 26,
          h: 34,
          solid: true,
          sprite: 'bed',
          onInteractId: 'interact_bed',
        },
        {
          id: 'bedroom_books',
          x: 78,
          y: 18,
          w: 36,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_bedroom_books',
        },
        {
          id: 'bedroom_wardrobe',
          x: 36,
          y: 22,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'wardrobe',
          onInteractId: 'inspect_bedroom_wardrobe',
        },
        {
          id: 'bedroom_toy_chest',
          x: 52,
          y: 132,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'toy_chest',
          onInteractId: 'inspect_toy_chest',
        },
        {
          id: 'bedroom_lamp',
          x: 254,
          y: 44,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_bedroom_crayons',
        },
      ],
      triggers: [],
    },

    toriel_home_toriel_room: {
      id: 'toriel_home_toriel_room',
      name: 'Casa de Toriel — Quarto da Toriel',
      width: 20,
      height: 15,
      tiles: torielRoomGrid,
      music: 'home',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_hallway',
          spawnX: 338,
          spawnY: 96,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'toriel_room_bed',
          x: 204,
          y: 38,
          w: 36,
          h: 40,
          solid: true,
          sprite: 'toriel_bed',
          onInteractId: 'inspect_toriel_bed',
        },
        {
          id: 'toriel_room_diary',
          x: 82,
          y: 22,
          w: 26,
          h: 18,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'inspect_toriel_diary',
        },
        {
          id: 'toriel_room_cactus',
          x: 264,
          y: 158,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'cactus',
          onInteractId: 'inspect_toriel_cactus',
        },
        {
          id: 'toriel_room_wardrobe',
          x: 40,
          y: 22,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'wardrobe',
          onInteractId: 'inspect_toriel_wardrobe',
        },
        {
          id: 'toriel_room_frame',
          x: 132,
          y: 16,
          w: 20,
          h: 16,
          solid: true,
          sprite: 'family_frame',
          onInteractId: 'inspect_toriel_family_frame',
        },
        {
          id: 'toriel_room_vase',
          x: 262,
          y: 38,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_flower_vase',
        },
      ],
      triggers: [],
    },

    toriel_home_garden: {
      id: 'toriel_home_garden',
      name: 'Casa de Toriel — Jardim Interno',
      width: 20,
      height: 14,
      tiles: gardenGrid,
      music: 'home',
      doors: [
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'toriel_home_kitchen',
          spawnX: 152,
          spawnY: 192,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'garden_bench_obj',
          x: 142,
          y: 92,
          w: 36,
          h: 18,
          solid: true,
          sprite: 'garden_bench',
          onInteractId: 'inspect_garden_bench',
        },
        {
          id: 'garden_watering_can',
          x: 78,
          y: 118,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'watering_can',
          onInteractId: 'inspect_watering_can',
        },
        {
          id: 'garden_plaque',
          x: 68,
          y: 44,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'stone_plaque',
          onInteractId: 'inspect_garden_plaque',
        },
        {
          id: 'garden_secret_sparkle',
          x: 256,
          y: 132,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'torielHomeSecretFound',
          onInteractId: 'inspect_garden_secret',
        },
      ],
      triggers: [],
    },

    ruins_basement: {
      id: 'ruins_basement',
      name: 'Porão das Ruínas',
      width: 30,
      height: 13,
      tiles: basementGrid,
      music: 'tense',
      doors: [
        {
          x: 0,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_foyer',
          spawnX: 168,
          spawnY: 72,
          spawnFacing: 'down',
        },
        {
          x: 462,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'ruins_exit_gate',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'basement_plaque_1',
          x: 158,
          y: 42,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_basement_plaque_1',
        },
        {
          id: 'basement_plaque_2',
          x: 312,
          y: 132,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_basement_plaque_2',
        },
        {
          id: 'basement_loose_brick',
          x: 206,
          y: 16,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'loose_brick',
          onInteractId: 'inspect_basement_loose_brick',
        },
      ],
      triggers: [
        {
          id: 'base_warn_1',
          x: 110,
          y: 48,
          w: 24,
          h: 96,
          onceFlag: 'basementWarn1',
          eventId: 'basement_warning_1',
        },
        {
          id: 'base_warn_2',
          x: 240,
          y: 48,
          w: 24,
          h: 96,
          onceFlag: 'basementWarn2',
          eventId: 'basement_warning_2',
        },
        {
          id: 'base_warn_3',
          x: 370,
          y: 48,
          w: 24,
          h: 96,
          onceFlag: 'basementWarn3',
          eventId: 'basement_warning_3',
        },
      ],
    },

    ruins_exit_gate: {
      id: 'ruins_exit_gate',
      name: 'Saída das Ruínas',
      width: 20,
      height: 16,
      tiles: gateGrid,
      music: 'tense',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'ruins_basement',
          spawnX: 432,
          spawnY: 96,
          spawnFacing: 'left',
        },
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'ruins_end_flowey',
          spawnX: 152,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'torielBossDone',
          lockedMessage: 'Toriel está diante da saída.',
        },
      ],
      objects: [
        {
          id: 'save_exit',
          x: 64,
          y: 144,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_point_exit',
        },
        {
          id: 'toriel_boss_npc',
          x: 150,
          y: 48,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'toriel',
          hiddenIfFlag: 'torielBossDone',
          onInteractId: 'toriel_final_confrontation',
        },
      ],
      triggers: [],
    },

    ruins_end_flowey: {
      id: 'ruins_end_flowey',
      name: 'Além do Portão',
      width: 20,
      height: 15,
      tiles: endGrid,
      music: 'none',
      doors: [
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_forest_entry',
          spawnX: 152,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'ruinsCompleted',
          lockedMessage: 'Flowey bloqueia o portão com um sorriso sarcástico...',
        },
      ],
      objects: [
        {
          id: 'flowey_epilogue',
          x: 152,
          y: 100,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flowey',
          hiddenIfFlag: 'ruinsCompleted',
          onInteractId: 'flowey_chapter_epilogue',
        },
      ],
      triggers: [
        {
          id: 'flowey_epilogue_trigger',
          x: 96,
          y: 96,
          w: 128,
          h: 64,
          onceFlag: 'ruinsCompleted',
          eventId: 'flowey_chapter_epilogue',
        },
      ],
    },

    ruins_mosaic_hall: {
      id: 'ruins_mosaic_hall',
      name: 'As Ruínas — Salão do Mosaico',
      width: 20,
      height: 15,
      tiles: mosaicGrid,
      music: 'ruins',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'ruins_pillars',
          spawnX: 332,
          spawnY: 120,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'mosaic_plaque',
          x: 148,
          y: 36,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_ruins_mosaic_plaque',
        },
        {
          id: 'mosaic_rune_sun',
          x: 78,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.ruinsMosaicSun ? 'switch_on' : 'switch_off',
          onInteractId: 'touch_mosaic_sun',
        },
        {
          id: 'mosaic_rune_moon',
          x: 224,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.ruinsMosaicMoon ? 'switch_on' : 'switch_off',
          onInteractId: 'touch_mosaic_moon',
        },
        {
          id: 'mosaic_rune_star',
          x: 152,
          y: 164,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.ruinsMosaicSolved ? 'switch_on' : 'switch_off',
          onInteractId: 'touch_mosaic_star',
        },
        {
          id: 'mosaic_reward_candy',
          x: 256,
          y: 124,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          shownIfFlag: 'ruinsMosaicSolved',
          hiddenIfFlag: 'ruinsMosaicRewardTaken',
          onInteractId: 'pickup_ruins_mosaic_reward',
        },
      ],
      triggers: [],
    },

    ...buildVilaFdsRooms(flags),
  };
}
