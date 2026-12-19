import { RoomDef, RoomId, StoryFlags, TileType } from '../types';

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

  // 10. ruins_perspective
  const perspGrid = makeGrid(24, 16, 0, 1);
  paintRect(perspGrid, 0, 7, 2, 3, 0); // West door
  paintRect(perspGrid, 10, 0, 4, 2, 0); // North door
  // Internal stone partitions with spike gate
  paintRect(perspGrid, 8, 1, 1, 10, 1);
  paintRect(perspGrid, 15, 5, 1, 10, 1);
  paintRect(perspGrid, 10, 3, 4, 1, flags.perspectiveSolved ? 7 : 6);
  paintRect(perspGrid, 3, 11, 3, 2, 11);

  // 11. ruins_tree_courtyard
  const treeGrid = makeGrid(22, 16, 0, 1);
  paintRect(treeGrid, 9, 14, 4, 2, 0); // South door
  paintRect(treeGrid, 9, 0, 4, 2, 0); // North door into Toriel's Home
  paintRect(treeGrid, 6, 5, 10, 5, 2);

  // 12. toriel_home_foyer
  const foyerGrid = makeGrid(22, 15, 8, 9);
  paintRect(foyerGrid, 9, 13, 4, 2, 8); // South exit
  paintRect(foyerGrid, 0, 6, 2, 3, 8); // West to kitchen
  paintRect(foyerGrid, 20, 6, 2, 3, 8); // East to bedroom
  paintRect(foyerGrid, 10, 2, 2, 2, 12); // Stairs down to basement
  paintRect(foyerGrid, 7, 5, 8, 6, 10); // Crimson rug

  // 13. toriel_home_kitchen
  const kitchenGrid = makeGrid(18, 14, 8, 9);
  paintRect(kitchenGrid, 16, 6, 2, 3, 8); // East to foyer
  paintRect(kitchenGrid, 5, 5, 8, 5, 10);

  // 14. toriel_home_bedroom
  const bedroomGrid = makeGrid(18, 14, 8, 9);
  paintRect(bedroomGrid, 0, 6, 2, 3, 8); // West to foyer
  paintRect(bedroomGrid, 5, 5, 8, 5, 10);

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
      encounterPool: ['froggit', 'whimsun', 'moldsmal'],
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
          targetRoom: 'ruins_perspective',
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
          targetRoom: 'ruins_napstablook',
          spawnX: 304,
          spawnY: 120,
          spawnFacing: 'left',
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
          targetRoom: 'ruins_perspective',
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
          spawnX: 244,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_bedroom',
          spawnX: 28,
          spawnY: 108,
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
      width: 18,
      height: 14,
      tiles: kitchenGrid,
      music: 'home',
      doors: [
        {
          x: 270,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_foyer',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'kitchen_stove',
          x: 48,
          y: 18,
          w: 20,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'inspect_stove',
        },
        {
          id: 'kitchen_fridge',
          x: 80,
          y: 18,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_fridge',
        },
        {
          id: 'kitchen_sink',
          x: 112,
          y: 18,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'sink',
          onInteractId: 'inspect_sink',
        },
        {
          id: 'kitchen_table',
          x: 120,
          y: 104,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'table_pie',
          onInteractId: 'inspect_pie_table',
        },
      ],
      triggers: [],
    },

    toriel_home_bedroom: {
      id: 'toriel_home_bedroom',
      name: 'Casa de Toriel — Seu Quarto',
      width: 18,
      height: 14,
      tiles: bedroomGrid,
      music: 'home',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'toriel_home_foyer',
          spawnX: 304,
          spawnY: 108,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'bedroom_bed',
          x: 184,
          y: 44,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'interact_bed',
        },
        {
          id: 'bedroom_books',
          x: 80,
          y: 18,
          w: 36,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_bedroom_books',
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
      objects: [],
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
  };
}
