import { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { getVilaResidentStatus, isMyLadyEventActive } from '../vilaFds';
import { getStoryRouteTone } from '../rules';
import { MY_LADY_GENOCIDE_DOOR_MESSAGE } from '../genocideBattles';

function makeGrid(w: number, h: number, fill: TileType = 0, border: TileType = 1): TileType[][] {
  const grid: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? border : fill);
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
      if (grid[ty][tx] !== undefined) grid[ty][tx] = tile;
    }
  }
}

export function buildVilaFdsRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  // === 1. ruins_overlook (22x14) — Mirante da Antiga Capital ===
  const overlookGrid = makeGrid(22, 14, 0, 1);
  // Open northern cliff chasm (rows 0..4) showing panoramic distant Old Capital backdrop
  paintRect(overlookGrid, 0, 0, 22, 5, 4);
  // Low stone parapet wall along row 5
  paintRect(overlookGrid, 0, 5, 22, 1, 1);
  // West doorway back to ruins_perspective
  paintRect(overlookGrid, 0, 7, 2, 3, 0);
  // Scattered red/gold leaves on the balcony
  paintRect(overlookGrid, 4, 9, 4, 2, 2);
  paintRect(overlookGrid, 14, 10, 4, 2, 2);
  paintRect(overlookGrid, 9, 6, 4, 1, 12);
  paintRect(overlookGrid, 18, 6, 2, 1, 3);

  // === 2. ruins_crack_chamber (16x12) — Fenda Silenciosa ===
  const crackGrid = makeGrid(16, 12, 0, 1);
  paintRect(crackGrid, 6, 10, 4, 2, 0); // South exit back to ruins_pillars
  paintRect(crackGrid, 6, 4, 4, 3, 11); // Pulsing reality rift center
  paintRect(crackGrid, 2, 2, 2, 2, 11);
  paintRect(crackGrid, 12, 2, 2, 2, 11);
  paintRect(crackGrid, 2, 8, 1, 2, 11);
  paintRect(crackGrid, 13, 8, 1, 2, 11);

  // === 3. vila_fds (36x22) — Vila FDS (rua principal, canal, pontes e 6 casas) ===
  const vilaGrid = makeGrid(36, 22, 51, 1);
  // Main cobblestone avenue East-West (rows 10..12)
  paintRect(vilaGrid, 1, 10, 35, 3, 50);
  // East gate exit back to ruins_tree_courtyard
  paintRect(vilaGrid, 34, 10, 2, 3, 50);
  // Subterranean canal (cols 17..18)
  paintRect(vilaGrid, 17, 1, 2, 20, 52);
  // Decorative canal widens gently near north and south banks
  paintRect(vilaGrid, 16, 1, 1, 2, 52);
  paintRect(vilaGrid, 19, 1, 1, 2, 52);
  // Wooden footbridges (main avenue & southern crossing)
  paintRect(vilaGrid, 17, 10, 2, 3, 53);
  paintRect(vilaGrid, 17, 16, 2, 2, 53);
  // Connecting southern garden path across bridge
  paintRect(vilaGrid, 14, 16, 3, 2, 51);
  paintRect(vilaGrid, 19, 16, 3, 2, 51);

  // House 0 (Special): Casa de My Lady (NW human residence, cols 2..7, rows 2..6)
  paintRect(vilaGrid, 2, 2, 6, 5, 9);
  paintRect(vilaGrid, 4, 7, 2, 3, 50); // Front walkway to avenue
  paintRect(vilaGrid, 1, 7, 3, 2, 3); // Tiny golden flower border

  // House 1: Casa do Froggit (cols 10..14, rows 3..6)
  paintRect(vilaGrid, 10, 3, 5, 4, 9);
  paintRect(vilaGrid, 12, 7, 1, 3, 50);
  paintRect(vilaGrid, 10, 7, 1, 2, 2);

  // House 2: Casa da Whimsun (cols 21..25, rows 3..6)
  paintRect(vilaGrid, 21, 3, 5, 4, 9);
  paintRect(vilaGrid, 23, 7, 1, 3, 50);
  paintRect(vilaGrid, 24, 7, 2, 1, 3);

  // House 3: Casa do Loox (cols 28..32, rows 2..6)
  paintRect(vilaGrid, 28, 2, 5, 5, 9);
  paintRect(vilaGrid, 30, 7, 1, 3, 50);

  // House 4: Casa da Moldsmal (SW, cols 9..13, rows 15..18)
  paintRect(vilaGrid, 9, 15, 5, 4, 9);
  paintRect(vilaGrid, 11, 13, 1, 2, 50);
  paintRect(vilaGrid, 8, 15, 1, 3, 52); // Tiny grotto puddle beside Moldsmal's home

  // House 5: Casa do Vegetoid (SE, cols 22..26, rows 15..18)
  paintRect(vilaGrid, 22, 15, 5, 4, 9);
  paintRect(vilaGrid, 24, 13, 1, 2, 50);
  paintRect(vilaGrid, 27, 15, 3, 3, 3); // Garden beds beside Vegetoid's greenhouse

  // Small plaza paving around east-central fountain
  paintRect(vilaGrid, 25, 10, 4, 3, 50);
  // Decorative autumn leaves along village edges
  paintRect(vilaGrid, 2, 14, 4, 3, 2);
  paintRect(vilaGrid, 31, 14, 3, 3, 2);

  // === 4. vila_house_froggit (18x13) — compact mossy cottage ===
  const froggitHouseGrid = makeGrid(18, 13, 8, 9);
  paintRect(froggitHouseGrid, 7, 11, 4, 2, 8);
  paintRect(froggitHouseGrid, 5, 5, 8, 4, 2); // Cozy mossy rug

  // === 5. vila_house_whimsun (18x13) — airy pastel silk sanctuary ===
  const whimsunHouseGrid = makeGrid(18, 13, 54, 9);
  paintRect(whimsunHouseGrid, 7, 11, 4, 2, 54);
  paintRect(whimsunHouseGrid, 5, 4, 8, 5, 56); // Soft pastel woven rug

  // === 6. vila_house_moldsmal (18x13) — calm aquatic grotto dwelling ===
  const moldsmalHouseGrid = makeGrid(18, 13, 50, 1);
  paintRect(moldsmalHouseGrid, 7, 11, 4, 2, 50);
  paintRect(moldsmalHouseGrid, 2, 2, 4, 3, 52); // Indoor shimmering pool NW
  paintRect(moldsmalHouseGrid, 12, 2, 4, 3, 52); // Indoor shimmering pool NE
  paintRect(moldsmalHouseGrid, 6, 4, 6, 3, 53); // Driftwood boardwalk

  // === 7. vila_house_vegetoid (20x14) — rustic greenhouse cottage ===
  const vegetoidHouseGrid = makeGrid(20, 14, 8, 9);
  paintRect(vegetoidHouseGrid, 8, 12, 4, 2, 8);
  paintRect(vegetoidHouseGrid, 2, 3, 3, 7, 3); // West indoor sprout bed
  paintRect(vegetoidHouseGrid, 15, 3, 3, 7, 3); // East indoor sprout bed
  paintRect(vegetoidHouseGrid, 6, 5, 8, 5, 2); // Earthy leaf runner

  // === 8. vila_house_loox (18x14) — tall stone parlor with eye-window ===
  const looxHouseGrid = makeGrid(18, 14, 0, 1);
  paintRect(looxHouseGrid, 7, 12, 4, 2, 0);
  paintRect(looxHouseGrid, 4, 4, 10, 6, 10); // Deep velvet parlor rug

  // === 9. My Lady's Human Residence (6 distinct rooms) ===
  // 9a. mylady_living (22x15)
  const mlLivingGrid = makeGrid(22, 15, 54, 9);
  paintRect(mlLivingGrid, 9, 13, 4, 2, 54); // South exit to Vila FDS
  paintRect(mlLivingGrid, 0, 6, 2, 3, 54); // West to kitchen
  paintRect(mlLivingGrid, 20, 6, 2, 3, 54); // East to hallway
  paintRect(mlLivingGrid, 5, 5, 12, 6, 56); // Warm woven living room rug

  // 9b. mylady_kitchen (20x14)
  const mlKitchenGrid = makeGrid(20, 14, 55, 9);
  paintRect(mlKitchenGrid, 18, 6, 2, 3, 55); // East back to living room
  paintRect(mlKitchenGrid, 6, 6, 8, 4, 56); // Small woven dining mat

  // 9c. mylady_hallway (22x12)
  const mlHallGrid = makeGrid(22, 12, 54, 9);
  paintRect(mlHallGrid, 0, 5, 2, 3, 54); // West to living room
  paintRect(mlHallGrid, 9, 0, 4, 2, 54); // North to bedroom
  paintRect(mlHallGrid, 9, 10, 4, 2, 54); // South to bathroom
  paintRect(mlHallGrid, 20, 5, 2, 3, 54); // East to office
  paintRect(mlHallGrid, 2, 5, 18, 3, 56); // Warm hallway runner

  // 9d. mylady_bedroom (20x14)
  const mlBedGrid = makeGrid(20, 14, 54, 9);
  paintRect(mlBedGrid, 8, 12, 4, 2, 54); // South to hallway
  paintRect(mlBedGrid, 4, 4, 12, 6, 56); // Soft rose bedroom rug

  // 9e. mylady_bathroom (18x13)
  const mlBathGrid = makeGrid(18, 13, 55, 9);
  paintRect(mlBathGrid, 7, 0, 4, 2, 55); // North to hallway
  paintRect(mlBathGrid, 6, 5, 6, 4, 56); // Plush bath mat

  // 9f. mylady_office (20x14)
  const mlOfficeGrid = makeGrid(20, 14, 54, 9);
  paintRect(mlOfficeGrid, 0, 6, 2, 3, 54); // West to hallway
  paintRect(mlOfficeGrid, 4, 4, 12, 6, 10); // Cozy dark study rug

  const isGenocide = getStoryRouteTone(flags) === 'genocide';
  const residentDoorLock = (id: 'froggit' | 'whimsun' | 'moldsmal' | 'vegetoid' | 'loox') => {
    if (isGenocide) {
      return 'A porta está trancada por dentro. Não há sinal de vida.';
    }
    const status = getVilaResidentStatus(id, flags);
    if (status === 'killed') {
      return 'As janelas estão fechadas por dentro. Uma flor seca repousa no batente.';
    }
    if (status === 'not_met') {
      return 'A porta está encostada com um bilhete: "Fui dar uma volta pelas Ruínas — volto já!"';
    }
    return undefined;
  };

  const myLadyActive = !isGenocide && isMyLadyEventActive(flags);

  return {
    ruins_overlook: {
      id: 'ruins_overlook',
      name: 'As Ruínas — Mirante da Antiga Capital',
      width: 22,
      height: 14,
      tiles: overlookGrid,
      music: 'ruins',
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 48,
          targetRoom: 'ruins_perspective',
          spawnX: 334,
          spawnY: 120,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'overlook_telescope',
          x: 168,
          y: 96,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'telescope',
          onInteractId: 'inspect_overlook_view',
        },
        {
          id: 'overlook_bench',
          x: 238,
          y: 132,
          w: 36,
          h: 18,
          solid: true,
          sprite: 'village_bench',
          onInteractId: 'inspect_overlook_bench',
        },
        {
          id: 'overlook_plaque',
          x: 78,
          y: 98,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'stone_plaque',
          onInteractId: 'inspect_overlook_plaque',
        },
        {
          id: 'overlook_flowers',
          x: 288,
          y: 98,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'flower_vase',
          onInteractId: 'inspect_overlook_flowers',
        },
      ],
      triggers: [],
    },

    ruins_crack_chamber: {
      id: 'ruins_crack_chamber',
      name: 'As Ruínas — Fenda Silenciosa',
      width: 16,
      height: 12,
      tiles: crackGrid,
      music: 'tense',
      doors: [
        {
          x: 96,
          y: 174,
          w: 64,
          h: 18,
          targetRoom: 'ruins_pillars',
          spawnX: 60,
          spawnY: 164,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'crack_pedestal',
          x: 116,
          y: 52,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'crack_portal',
          onInteractId: 'inspect_crack_chamber_core',
        },
        {
          id: 'crack_mirror_shard',
          x: 44,
          y: 58,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'stone_plaque',
          onInteractId: 'inspect_crack_echo_note',
        },
        {
          id: 'crack_reward_sparkle',
          x: 190,
          y: 62,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'ruinsCrackSecretFound',
          onInteractId: 'collect_crack_secret',
        },
      ],
      triggers: [],
    },

    vila_fds: {
      id: 'vila_fds',
      name: 'Vila FDS',
      width: 36,
      height: 22,
      tiles: vilaGrid,
      music: myLadyActive ? 'ruins' : 'tense',
      doors: [
        {
          x: 558,
          y: 160,
          w: 18,
          h: 48,
          targetRoom: 'ruins_tree_courtyard',
          spawnX: 32,
          spawnY: 120,
          spawnFacing: 'right',
        },
        {
          x: 64,
          y: 108,
          w: 32,
          h: 18,
          targetRoom: 'mylady_living',
          spawnX: 168,
          spawnY: 188,
          spawnFacing: 'up',
          requiredFlag: isGenocide ? ('__vila_closed_mylady' as keyof StoryFlags) : undefined,
          lockedMessage: isGenocide ? MY_LADY_GENOCIDE_DOOR_MESSAGE : undefined,
        },
        {
          x: 184,
          y: 108,
          w: 32,
          h: 18,
          targetRoom: 'vila_house_froggit',
          spawnX: 136,
          spawnY: 158,
          spawnFacing: 'up',
          requiredFlag: getVilaResidentStatus('froggit', flags) === 'spared' ? undefined : ('__vila_closed_froggit' as keyof StoryFlags),
          lockedMessage: residentDoorLock('froggit'),
        },
        {
          x: 360,
          y: 108,
          w: 32,
          h: 18,
          targetRoom: 'vila_house_whimsun',
          spawnX: 136,
          spawnY: 158,
          spawnFacing: 'up',
          requiredFlag: getVilaResidentStatus('whimsun', flags) === 'spared' ? undefined : ('__vila_closed_whimsun' as keyof StoryFlags),
          lockedMessage: residentDoorLock('whimsun'),
        },
        {
          x: 472,
          y: 108,
          w: 32,
          h: 18,
          targetRoom: 'vila_house_loox',
          spawnX: 136,
          spawnY: 170,
          spawnFacing: 'up',
          requiredFlag: getVilaResidentStatus('loox', flags) === 'spared' ? undefined : ('__vila_closed_loox' as keyof StoryFlags),
          lockedMessage: residentDoorLock('loox'),
        },
        {
          x: 168,
          y: 224,
          w: 32,
          h: 18,
          targetRoom: 'vila_house_moldsmal',
          spawnX: 136,
          spawnY: 158,
          spawnFacing: 'up',
          requiredFlag: getVilaResidentStatus('moldsmal', flags) === 'spared' ? undefined : ('__vila_closed_moldsmal' as keyof StoryFlags),
          lockedMessage: residentDoorLock('moldsmal'),
        },
        {
          x: 376,
          y: 224,
          w: 32,
          h: 18,
          targetRoom: 'vila_house_vegetoid',
          spawnX: 152,
          spawnY: 170,
          spawnFacing: 'up',
          requiredFlag: getVilaResidentStatus('vegetoid', flags) === 'spared' ? undefined : ('__vila_closed_vegetoid' as keyof StoryFlags),
          lockedMessage: residentDoorLock('vegetoid'),
        },
      ],
      objects: [
        {
          id: 'vila_sign_main',
          x: 520,
          y: 138,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_vila_sign',
        },
        {
          id: 'vila_fountain',
          x: 424,
          y: 138,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'street_fountain',
          onInteractId: 'inspect_vila_fountain',
        },
        {
          id: 'vila_ghost_mailbox',
          x: 318,
          y: 136,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'mailbox_ghost',
          onInteractId: 'inspect_ghost_mailbox',
        },
        {
          id: 'vila_bench_west',
          x: 112,
          y: 214,
          w: 34,
          h: 16,
          solid: true,
          sprite: 'village_bench',
          onInteractId: 'inspect_vila_bench',
        },
        {
          id: 'vila_lantern_1',
          x: 146,
          y: 138,
          w: 12,
          h: 20,
          solid: true,
          sprite: 'lantern_post',
          onInteractId: 'inspect_vila_lantern',
        },
        {
          id: 'vila_lantern_2',
          x: 244,
          y: 138,
          w: 12,
          h: 20,
          solid: true,
          sprite: 'lantern_post',
          onInteractId: 'inspect_vila_lantern',
        },
        {
          id: 'vila_lantern_3',
          x: 314,
          y: 214,
          w: 12,
          h: 20,
          solid: true,
          sprite: 'lantern_post',
          onInteractId: 'inspect_vila_lantern',
        },
        {
          id: 'vila_lantern_4',
          x: 486,
          y: 214,
          w: 12,
          h: 20,
          solid: true,
          sprite: 'lantern_post',
          onInteractId: 'inspect_vila_lantern',
        },
        {
          id: 'vila_save_star',
          x: 214,
          y: 208,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_point_vila_fds',
        },
      ],
      triggers: [
        {
          id: 'vila_first_entry',
          x: 480,
          y: 158,
          w: 44,
          h: 50,
          onceFlag: 'vilaFdsVisited',
          eventId: 'vila_fds_arrival',
        },
      ],
    },

    vila_house_froggit: {
      id: 'vila_house_froggit',
      name: 'Vila FDS — Casa do Froggit',
      width: 18,
      height: 13,
      tiles: froggitHouseGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 190,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 192,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'fh_resident',
          x: 136,
          y: 94,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'froggit_npc',
          onInteractId: 'talk_vila_froggit',
        },
        {
          id: 'fh_hammock',
          x: 34,
          y: 42,
          w: 34,
          h: 20,
          solid: true,
          sprite: 'hammock_bed',
          onInteractId: 'inspect_froggit_hammock',
        },
        {
          id: 'fh_tea_table',
          x: 130,
          y: 122,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'tea_table',
          onInteractId: 'inspect_froggit_tea',
        },
        {
          id: 'fh_notes_board',
          x: 118,
          y: 18,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'whiteboard',
          onInteractId: 'inspect_froggit_notes',
        },
        {
          id: 'fh_jar',
          x: 222,
          y: 36,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'spider_jar',
          onInteractId: 'inspect_froggit_jar',
        },
        {
          id: 'fh_plant',
          x: 236,
          y: 138,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'cactus',
          onInteractId: 'inspect_froggit_plant',
        },
      ],
      triggers: [],
    },

    vila_house_whimsun: {
      id: 'vila_house_whimsun',
      name: 'Vila FDS — Casa da Whimsun',
      width: 18,
      height: 13,
      tiles: whimsunHouseGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 190,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 368,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'wh_resident',
          x: 136,
          y: 86,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'whimsun_npc',
          onInteractId: 'talk_vila_whimsun',
        },
        {
          id: 'wh_bed',
          x: 34,
          y: 38,
          w: 28,
          h: 34,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_whimsun_bed',
        },
        {
          id: 'wh_books',
          x: 114,
          y: 18,
          w: 36,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_whimsun_books',
        },
        {
          id: 'wh_vase',
          x: 222,
          y: 34,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_whimsun_vase',
        },
        {
          id: 'wh_lamp',
          x: 234,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_whimsun_lamp',
        },
        {
          id: 'wh_tea',
          x: 42,
          y: 126,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'tea_table',
          onInteractId: 'inspect_whimsun_tea',
        },
      ],
      triggers: [],
    },

    vila_house_moldsmal: {
      id: 'vila_house_moldsmal',
      name: 'Vila FDS — Gruta da Moldsmal',
      width: 18,
      height: 13,
      tiles: moldsmalHouseGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 190,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 176,
          spawnY: 206,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'mh_resident',
          x: 136,
          y: 108,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'moldsmal_npc',
          onInteractId: 'talk_vila_moldsmal',
        },
        {
          id: 'mh_vinyl',
          x: 128,
          y: 22,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'vinyl_player',
          onInteractId: 'inspect_moldsmal_vinyl',
        },
        {
          id: 'mh_bench',
          x: 34,
          y: 118,
          w: 34,
          h: 16,
          solid: true,
          sprite: 'village_bench',
          onInteractId: 'inspect_moldsmal_pebbles',
        },
        {
          id: 'mh_bubbles',
          x: 220,
          y: 118,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'spider_jar',
          onInteractId: 'inspect_moldsmal_bubbles',
        },
        {
          id: 'mh_vase',
          x: 220,
          y: 148,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'watering_can',
          onInteractId: 'inspect_moldsmal_water',
        },
      ],
      triggers: [],
    },

    vila_house_vegetoid: {
      id: 'vila_house_vegetoid',
      name: 'Vila FDS — Estufa do Vegetoid',
      width: 20,
      height: 14,
      tiles: vegetoidHouseGrid,
      music: 'home',
      doors: [
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 384,
          spawnY: 206,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'vh_resident',
          x: 152,
          y: 96,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'vegetoid_npc',
          onInteractId: 'talk_vila_vegetoid',
        },
        {
          id: 'vh_soup',
          x: 102,
          y: 24,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'soup_pot',
          onInteractId: 'inspect_vegetoid_soup',
        },
        {
          id: 'vh_pantry',
          x: 194,
          y: 20,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'pantry',
          onInteractId: 'inspect_vegetoid_pantry',
        },
        {
          id: 'vh_planter_w',
          x: 38,
          y: 78,
          w: 26,
          h: 18,
          solid: true,
          sprite: 'planter_box',
          onInteractId: 'inspect_vegetoid_planter',
        },
        {
          id: 'vh_planter_e',
          x: 246,
          y: 78,
          w: 26,
          h: 18,
          solid: true,
          sprite: 'planter_box',
          onInteractId: 'inspect_vegetoid_herbs',
        },
        {
          id: 'vh_can',
          x: 146,
          y: 26,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'watering_can',
          onInteractId: 'inspect_vegetoid_can',
        },
      ],
      triggers: [],
    },

    vila_house_loox: {
      id: 'vila_house_loox',
      name: 'Vila FDS — Torre de Loox',
      width: 18,
      height: 14,
      tiles: looxHouseGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 480,
          spawnY: 132,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'lh_resident',
          x: 134,
          y: 92,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'loox_npc',
          onInteractId: 'talk_vila_loox',
        },
        {
          id: 'lh_window',
          x: 130,
          y: 16,
          w: 28,
          h: 22,
          solid: true,
          sprite: 'eye_window',
          onInteractId: 'inspect_loox_window',
        },
        {
          id: 'lh_lens_shelf',
          x: 34,
          y: 22,
          w: 32,
          h: 20,
          solid: true,
          sprite: 'lens_shelf',
          onInteractId: 'inspect_loox_lenses',
        },
        {
          id: 'lh_books',
          x: 214,
          y: 22,
          w: 36,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_loox_books',
        },
        {
          id: 'lh_chair',
          x: 42,
          y: 118,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'chair',
          onInteractId: 'inspect_loox_chair',
        },
        {
          id: 'lh_chess',
          x: 218,
          y: 118,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'chess_table',
          onInteractId: 'inspect_loox_chess',
        },
      ],
      triggers: [],
    },

    mylady_living: {
      id: 'mylady_living',
      name: 'Casa de My Lady — Sala de Estar',
      width: 22,
      height: 15,
      tiles: mlLivingGrid,
      music: 'home',
      doors: [
        {
          x: 144,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'vila_fds',
          spawnX: 72,
          spawnY: 132,
          spawnFacing: 'down',
        },
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'mylady_kitchen',
          spawnX: 276,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'mylady_hallway',
          spawnX: 28,
          spawnY: 96,
          spawnFacing: 'right',
        },
      ],
      objects: [
        ...(myLadyActive
          ? [
              {
                id: 'mylady_npc_main',
                x: 164,
                y: 98,
                w: 18,
                h: 24,
                solid: true,
                sprite: 'mylady_npc' as const,
                onInteractId: 'talk_mylady',
              },
            ]
          : []),
        {
          id: 'ml_sofa',
          x: 144,
          y: 42,
          w: 44,
          h: 20,
          solid: true,
          sprite: 'sofa_cozy',
          onInteractId: 'inspect_mylady_sofa',
        },
        {
          id: 'ml_tv',
          x: 42,
          y: 20,
          w: 36,
          h: 22,
          solid: true,
          sprite: 'tv_stand',
          onInteractId: 'inspect_mylady_tv',
        },
        {
          id: 'ml_couple_photo',
          x: 102,
          y: 18,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'couple_frame',
          onInteractId: 'inspect_mylady_photo',
        },
        {
          id: 'ml_bookshelf',
          x: 240,
          y: 18,
          w: 40,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_mylady_books',
        },
        {
          id: 'ml_lamp',
          x: 298,
          y: 30,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_mylady_lamp',
        },
        {
          id: 'ml_tea_table',
          x: 156,
          y: 142,
          w: 28,
          h: 16,
          solid: true,
          sprite: 'tea_table',
          onInteractId: 'inspect_mylady_coffee_table',
        },
        {
          id: 'ml_plant',
          x: 34,
          y: 182,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'cactus',
          onInteractId: 'inspect_mylady_plant',
        },
      ],
      triggers: [],
    },

    mylady_kitchen: {
      id: 'mylady_kitchen',
      name: 'Casa de My Lady — Cozinha',
      width: 20,
      height: 14,
      tiles: mlKitchenGrid,
      music: 'home',
      doors: [
        {
          x: 302,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'mylady_living',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'mlk_stove',
          x: 38,
          y: 18,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'inspect_mylady_stove',
        },
        {
          id: 'mlk_fridge',
          x: 74,
          y: 18,
          w: 22,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_mylady_fridge',
        },
        {
          id: 'mlk_sink',
          x: 112,
          y: 18,
          w: 26,
          h: 20,
          solid: true,
          sprite: 'sink',
          onInteractId: 'inspect_mylady_kitchen_sink',
        },
        {
          id: 'mlk_pantry',
          x: 158,
          y: 18,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'pantry',
          onInteractId: 'inspect_mylady_pantry',
        },
        {
          id: 'mlk_window',
          x: 208,
          y: 16,
          w: 24,
          h: 16,
          solid: true,
          sprite: 'window_ruins',
          onInteractId: 'inspect_mylady_kitchen_window',
        },
        {
          id: 'mlk_table',
          x: 116,
          y: 110,
          w: 44,
          h: 22,
          solid: true,
          sprite: 'dining_table',
          onInteractId: 'inspect_mylady_dining_table',
        },
        {
          id: 'mlk_vase',
          x: 256,
          y: 30,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_mylady_kitchen_flowers',
        },
      ],
      triggers: [],
    },

    mylady_hallway: {
      id: 'mylady_hallway',
      name: 'Casa de My Lady — Corredor',
      width: 22,
      height: 12,
      tiles: mlHallGrid,
      music: 'home',
      doors: [
        {
          x: 0,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'mylady_living',
          spawnX: 304,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'mylady_bedroom',
          spawnX: 152,
          spawnY: 182,
          spawnFacing: 'up',
        },
        {
          x: 144,
          y: 174,
          w: 64,
          h: 18,
          targetRoom: 'mylady_bathroom',
          spawnX: 136,
          spawnY: 28,
          spawnFacing: 'down',
        },
        {
          x: 334,
          y: 80,
          w: 18,
          h: 48,
          targetRoom: 'mylady_office',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'mlh_mirror',
          x: 84,
          y: 18,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'mirror',
          onInteractId: 'inspect_mylady_hall_mirror',
        },
        {
          id: 'mlh_painting',
          x: 244,
          y: 18,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'family_frame',
          onInteractId: 'inspect_mylady_hall_painting',
        },
        {
          id: 'mlh_key_dish',
          x: 44,
          y: 138,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'key_dish',
          onInteractId: 'inspect_mylady_key_dish',
        },
        {
          id: 'mlh_plant',
          x: 286,
          y: 136,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'flower_vase',
          onInteractId: 'inspect_mylady_hall_vase',
        },
      ],
      triggers: [],
    },

    mylady_bedroom: {
      id: 'mylady_bedroom',
      name: 'Casa de My Lady — Quarto Principal',
      width: 20,
      height: 14,
      tiles: mlBedGrid,
      music: 'home',
      doors: [
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'mylady_hallway',
          spawnX: 168,
          spawnY: 28,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'mlb_bed',
          x: 132,
          y: 44,
          w: 52,
          h: 40,
          solid: true,
          sprite: 'double_bed',
          onInteractId: 'inspect_mylady_bed',
        },
        {
          id: 'mlb_wardrobe',
          x: 34,
          y: 22,
          w: 28,
          h: 24,
          solid: true,
          sprite: 'wardrobe',
          onInteractId: 'inspect_mylady_wardrobe',
        },
        {
          id: 'mlb_dresser',
          x: 78,
          y: 24,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'key_dish',
          onInteractId: 'inspect_mylady_dresser',
        },
        {
          id: 'mlb_nightstand',
          x: 200,
          y: 48,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'lamp_warm',
          onInteractId: 'inspect_mylady_nightstand',
        },
        {
          id: 'mlb_frame',
          x: 238,
          y: 18,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'couple_frame',
          onInteractId: 'inspect_mylady_bed_frame',
        },
        {
          id: 'mlb_chest',
          x: 38,
          y: 132,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'toy_chest',
          onInteractId: 'inspect_mylady_bed_chest',
        },
      ],
      triggers: [],
    },

    mylady_bathroom: {
      id: 'mylady_bathroom',
      name: 'Casa de My Lady — Banheiro',
      width: 18,
      height: 13,
      tiles: mlBathGrid,
      music: 'home',
      doors: [
        {
          x: 112,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'mylady_hallway',
          spawnX: 168,
          spawnY: 148,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'mlba_tub',
          x: 26,
          y: 44,
          w: 44,
          h: 26,
          solid: true,
          sprite: 'bathtub',
          onInteractId: 'inspect_mylady_tub',
        },
        {
          id: 'mlba_sink',
          x: 210,
          y: 22,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'vanity_sink',
          onInteractId: 'inspect_mylady_bath_sink',
        },
        {
          id: 'mlba_laundry',
          x: 224,
          y: 116,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'laundry_basket',
          onInteractId: 'inspect_mylady_laundry',
        },
        {
          id: 'mlba_shelf',
          x: 34,
          y: 122,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'spider_jar',
          onInteractId: 'inspect_mylady_bath_shelf',
        },
      ],
      triggers: [],
    },

    mylady_office: {
      id: 'mylady_office',
      name: 'Casa de My Lady — Escritório',
      width: 20,
      height: 14,
      tiles: mlOfficeGrid,
      music: 'home',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 48,
          targetRoom: 'mylady_hallway',
          spawnX: 304,
          spawnY: 96,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'mlo_desk',
          x: 116,
          y: 44,
          w: 52,
          h: 26,
          solid: true,
          sprite: 'creator_desk',
          onInteractId: 'inspect_mylady_desk',
        },
        {
          id: 'mlo_whiteboard',
          x: 54,
          y: 18,
          w: 38,
          h: 22,
          solid: true,
          sprite: 'whiteboard',
          onInteractId: 'inspect_mylady_whiteboard',
        },
        {
          id: 'mlo_books',
          x: 222,
          y: 18,
          w: 40,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_mylady_office_books',
        },
        {
          id: 'mlo_velvet_box',
          x: 190,
          y: 52,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'velvet_box',
          onInteractId: 'inspect_mylady_necklace_box',
        },
        {
          id: 'mlo_mug',
          x: 244,
          y: 122,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'tea_table',
          onInteractId: 'inspect_mylady_office_coffee',
        },
        {
          id: 'mlo_frame',
          x: 132,
          y: 18,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'couple_frame',
          onInteractId: 'inspect_mylady_office_frame',
        },
      ],
      triggers: [],
    },
  };
}
