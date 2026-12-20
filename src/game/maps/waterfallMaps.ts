import { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { buildWaterfallV34Rooms } from './waterfallV34Maps';

function makeGrid(w: number, h: number, fill: TileType = 21, border: TileType = 22): TileType[][] {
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

export function buildBrothersHouseRoom(_flags: StoryFlags): Record<'snowdin_brothers_house', RoomDef> {
  // 24x16 warm wooden house: left Blue's messy room, center living + kitchen, right Zack's tidy room
  const houseGrid = makeGrid(24, 16, 8, 9);
  paintRect(houseGrid, 10, 14, 4, 2, 8); // South front door exit
  paintRect(houseGrid, 9, 7, 6, 5, 10); // Living room cozy rug
  // Partition walls separating bedrooms while leaving generous doorways (ty 8..9)
  paintRect(houseGrid, 7, 1, 1, 7, 9);
  paintRect(houseGrid, 7, 10, 1, 5, 9);
  paintRect(houseGrid, 16, 1, 1, 7, 9);
  paintRect(houseGrid, 16, 10, 1, 5, 9);
  // Subtle rugs inside bedrooms
  paintRect(houseGrid, 2, 6, 4, 4, 10);
  paintRect(houseGrid, 18, 6, 4, 4, 10);

  return {
    snowdin_brothers_house: {
      id: 'snowdin_brothers_house',
      name: 'Casa de Blue & Zack',
      width: 24,
      height: 16,
      tiles: houseGrid,
      music: 'home',
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 376,
          spawnY: 222,
          spawnFacing: 'up',
        },
      ],
      objects: [
        // Kitchen (Top Center)
        {
          id: 'house_fridge',
          x: 136,
          y: 22,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_house_fridge',
        },
        {
          id: 'house_stove',
          x: 168,
          y: 24,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'zack_kitchen_cooking',
        },
        {
          id: 'house_cooking_pot',
          x: 196,
          y: 26,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'cooking_pot',
          onInteractId: 'zack_kitchen_cooking',
        },
        {
          id: 'house_sink',
          x: 224,
          y: 24,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'sink',
          onInteractId: 'inspect_house_sink',
        },
        {
          id: 'zack_kitchen_npc',
          x: 184,
          y: 58,
          w: 16,
          h: 22,
          solid: true,
          sprite: 'zack_npc',
          onInteractId: 'zack_kitchen_cooking',
        },
        // Living Room
        {
          id: 'house_couch',
          x: 146,
          y: 120,
          w: 36,
          h: 18,
          solid: true,
          sprite: 'couch_blue',
          onInteractId: 'inspect_house_couch',
        },
        {
          id: 'house_living_note',
          x: 212,
          y: 122,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_house_pet_rock',
        },
        {
          id: 'blue_house_npc',
          x: 144,
          y: 148,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          shownIfFlag: 'cookingEventDone',
          onInteractId: 'talk_blue_house_post_cooking',
        },
        // Left Bedroom: Blue's Room
        {
          id: 'blue_bed',
          x: 24,
          y: 44,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_blue_bed',
        },
        {
          id: 'blue_bookshelf',
          x: 68,
          y: 26,
          w: 32,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_blue_notes',
        },
        {
          id: 'blue_room_crack',
          x: 42,
          y: 190,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_blue_lab_blueprint',
        },
        // Right Bedroom: Zack's Room
        {
          id: 'zack_bed',
          x: 332,
          y: 44,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_zack_bed',
        },
        {
          id: 'zack_bookshelf',
          x: 286,
          y: 26,
          w: 32,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_zack_manual',
        },
        {
          id: 'zack_trophy_sign',
          x: 324,
          y: 188,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_zack_guard_corner',
        },
      ],
      triggers: [],
    },
  };
}

export function buildGasterLimboRoom(flags: StoryFlags): Record<'gaster_limbo', RoomDef> {
  const limboGrid = makeGrid(22, 16, 28, 4);
  paintRect(limboGrid, 9, 14, 4, 2, 28); // South mystery door back to corridor

  return {
    gaster_limbo: {
      id: 'gaster_limbo',
      name: '??? — Limbo do Código',
      width: 22,
      height: 16,
      tiles: limboGrid,
      music: 'gaster',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom:
            flags.gasterReturnRoom === 'hotland_vent_corridor'
              ? 'hotland_vent_corridor'
              : 'waterfall_mystery_corridor',
          spawnX: flags.gasterReturnRoom === 'hotland_vent_corridor' ? 208 : 182,
          spawnY: flags.gasterReturnRoom === 'hotland_vent_corridor' ? 76 : 102,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'limbo_chess_table',
          x: 160,
          y: 92,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'chess_table',
          onInteractId: 'inspect_limbo_chess',
        },
        {
          id: 'limbo_gaster_npc',
          x: 198,
          y: 88,
          w: 16,
          h: 24,
          solid: true,
          sprite: 'gaster_npc',
          onInteractId: 'talk_gaster_limbo',
        },
        {
          id: 'limbo_blue_npc',
          x: 134,
          y: 90,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'talk_blue_in_limbo',
        },
        {
          id: 'limbo_return_door_marker',
          x: 162,
          y: 214,
          w: 28,
          h: 24,
          solid: false,
          sprite: 'gaster_door',
          onInteractId: 'inspect_limbo_exit_door',
        },
      ],
      triggers: [
        {
          id: 'gaster_chess_scene_trigger',
          x: 96,
          y: 120,
          w: 160,
          h: 64,
          onceFlag: 'gasterChessSeen',
          eventId: 'gaster_chess_scene',
        },
      ],
    },
  };
}

export function buildWaterfallRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  // 1. waterfall_entry (22x16)
  const entryGrid = makeGrid(22, 16, 21, 22);
  paintRect(entryGrid, 9, 14, 4, 2, 21); // South door back to snowdin_waterfall_gate
  paintRect(entryGrid, 20, 6, 2, 4, 21); // East door to waterfall_caverns
  paintRect(entryGrid, 2, 2, 5, 5, 24); // Rushing waterfall pool left
  paintRect(entryGrid, 7, 3, 2, 8, 23); // Glowing shallow stream
  paintRect(entryGrid, 9, 7, 11, 2, 25); // Damp wooden boardwalk

  // 2. waterfall_caverns (26x16)
  const cavernGrid = makeGrid(26, 16, 21, 22);
  paintRect(cavernGrid, 0, 6, 2, 4, 21); // West back to entry
  paintRect(cavernGrid, 24, 6, 2, 4, 21); // East to bridge seeds
  paintRect(cavernGrid, 11, 0, 4, 2, 21); // North secret trail to Temmie Village
  paintRect(cavernGrid, 11, 14, 4, 2, 21); // South exit to Gerson's shop
  paintRect(cavernGrid, 4, 2, 6, 3, 23);
  paintRect(cavernGrid, 15, 11, 6, 3, 23);
  paintRect(cavernGrid, 2, 7, 22, 2, 25);

  // 2b. waterfall_temmie_village (22x16)
  const temmieGrid = makeGrid(22, 16, 21, 22);
  paintRect(temmieGrid, 9, 14, 4, 2, 21); // South exit back to waterfall_caverns
  paintRect(temmieGrid, 2, 2, 4, 3, 23); // Bioluminescent puddle
  paintRect(temmieGrid, 16, 2, 4, 3, 23);
  paintRect(temmieGrid, 9, 6, 4, 8, 25); // Cozy boardwalk path
  paintRect(temmieGrid, 4, 7, 14, 2, 25);

  // 2c. waterfall_gerson_shop (20x14)
  const gersonGrid = makeGrid(20, 14, 21, 22);
  paintRect(gersonGrid, 8, 0, 4, 2, 21); // North door back to waterfall_caverns
  paintRect(gersonGrid, 2, 2, 4, 2, 23); // Shallow glowing pool
  paintRect(gersonGrid, 14, 2, 4, 2, 23);
  paintRect(gersonGrid, 8, 2, 4, 10, 25); // Stone/wood walkway
  paintRect(gersonGrid, 4, 6, 12, 3, 25); // Counter area

  // 3. waterfall_bridge_seeds (26x18)
  const seedsGrid = makeGrid(26, 18, 21, 22);
  paintRect(seedsGrid, 0, 7, 2, 4, 21); // West
  paintRect(seedsGrid, 24, 7, 2, 4, 21); // East
  paintRect(seedsGrid, 16, 1, 4, 16, 24); // Deep roaring water chasm
  if (flags.seedPuzzleSolved) {
    paintRect(seedsGrid, 16, 7, 4, 3, 27); // Glowing lotus bridge blooms!
  }
  paintRect(seedsGrid, 2, 8, 14, 2, 25);
  paintRect(seedsGrid, 20, 8, 4, 2, 25);
  paintRect(seedsGrid, 6, 3, 4, 3, 23); // Water edge for seeds

  // 4. waterfall_tall_grass (28x15)
  const grassGrid = makeGrid(28, 15, 21, 22);
  paintRect(grassGrid, 0, 6, 2, 4, 21); // West
  paintRect(grassGrid, 26, 6, 2, 4, 21); // East
  paintRect(grassGrid, 4, 2, 19, 11, 26); // Dense bioluminescent reeds
  paintRect(grassGrid, 2, 7, 4, 2, 25); // Boardwalk in
  paintRect(grassGrid, 22, 7, 4, 2, 25); // Boardwalk out
  paintRect(grassGrid, 11, 5, 5, 4, 25); // Clearing inside reeds

  // 5. waterfall_hub_crossroads (26x18)
  const hubGrid = makeGrid(26, 18, 21, 22);
  paintRect(hubGrid, 0, 8, 2, 4, 21); // West
  paintRect(hubGrid, 24, 8, 2, 4, 21); // East
  paintRect(hubGrid, 11, 0, 4, 2, 21); // North -> Wish Cavern
  paintRect(hubGrid, 11, 16, 4, 2, 21); // South -> Garbage Shore
  paintRect(hubGrid, 2, 11, 5, 5, 23); // Onionsan's pool
  paintRect(hubGrid, 2, 9, 22, 2, 25); // East-west boardwalk
  paintRect(hubGrid, 12, 2, 2, 14, 25); // North-south boardwalk
  paintRect(hubGrid, 2, 2, 4, 4, 25); // Side alcove path to Echo Grotto
  paintRect(hubGrid, 4, 5, 2, 4, 25);

  // 5b. waterfall_echo_grotto (22x15) — Gruta do Eco (enigma de cristais + recompensa)
  const echoGrottoGrid = makeGrid(22, 15, 21, 22);
  paintRect(echoGrottoGrid, 18, 6, 4, 4, 21); // East door back to Hub Crossroads
  paintRect(echoGrottoGrid, 3, 2, 10, 3, 23); // Shimmering echo pool
  paintRect(echoGrottoGrid, 4, 6, 14, 4, 25); // Walkable pier

  // 6. waterfall_wish_cavern (22x17)
  const wishGrid = makeGrid(22, 17, 21, 22);
  paintRect(wishGrid, 9, 15, 4, 2, 21); // South exit
  paintRect(wishGrid, 3, 2, 16, 3, 23); // Shimmering star-reflection pool
  paintRect(wishGrid, 7, 6, 8, 7, 25); // Pier overlook

  // 6b. waterfall_piano_hall (26x16) — Salão da Melodia das Estátuas
  const pianoGrid = makeGrid(26, 16, 21, 22);
  paintRect(pianoGrid, 0, 6, 2, 4, 21); // West -> hub crossroads
  paintRect(pianoGrid, 24, 6, 2, 4, 21); // East -> mystery corridor
  paintRect(pianoGrid, 3, 2, 16, 2, 23); // Upper echo reflection pool
  paintRect(pianoGrid, 2, 7, 18, 2, 25); // Main boardwalk
  paintRect(pianoGrid, 20, 1, 1, 14, 22); // Gate wall
  paintRect(pianoGrid, 20, 6, 1, 4, flags.wfPianoSolved ? 7 : 6); // Retractable melody barrier
  paintRect(pianoGrid, 21, 7, 4, 2, 25);

  // 7. waterfall_mystery_corridor (24x15)
  const mysteryGrid = makeGrid(24, 15, 21, 22);
  paintRect(mysteryGrid, 0, 6, 2, 4, 21); // West
  paintRect(mysteryGrid, 22, 6, 2, 4, 21); // East
  paintRect(mysteryGrid, 9, 3, 6, 3, 28); // Strange monochrome gray alcove floor
  paintRect(mysteryGrid, 2, 7, 20, 2, 25);

  // 8. waterfall_garbage_shore (24x16)
  const garbageGrid = makeGrid(24, 16, 21, 22);
  paintRect(garbageGrid, 10, 0, 4, 2, 21); // North back to hub
  paintRect(garbageGrid, 2, 10, 8, 4, 23); // Shallow dump water
  paintRect(garbageGrid, 10, 2, 4, 12, 25); // Central boardwalk spine
  paintRect(garbageGrid, 22, 6, 2, 4, 21); // East door to Napstablook's House
  paintRect(garbageGrid, 14, 7, 8, 2, 25); // Path to Napstablook's House
  paintRect(garbageGrid, 22, 10, 2, 4, 21); // Open east passage to Blook Acres!
  paintRect(garbageGrid, 14, 10, 10, 3, 25); // Boardwalk extending straight to Blook Acres doorway

  // 8b. waterfall_napsta_house (20x14) — Casa de Napstablook
  const napstaHouseGrid = makeGrid(20, 14, 21, 22);
  paintRect(napstaHouseGrid, 0, 5, 2, 4, 21); // West door back to Garbage Shore
  paintRect(napstaHouseGrid, 4, 4, 12, 7, 25); // Soft wooden floor

  // 9. waterfall_crystal_puzzle (26x16)
  const crystalGrid = makeGrid(26, 16, 21, 22);
  paintRect(crystalGrid, 0, 6, 2, 4, 21); // West
  paintRect(crystalGrid, 24, 6, 2, 4, 21); // East
  paintRect(crystalGrid, 19, 1, 1, 14, 22); // Crystal cave partition
  paintRect(crystalGrid, 19, 6, 1, 4, flags.crystalPuzzleSolved ? 7 : 6); // Retractable crystal barrier
  paintRect(crystalGrid, 2, 7, 17, 2, 25);
  paintRect(crystalGrid, 20, 7, 4, 2, 25);

  // 10. waterfall_quiet_bridge (28x15)
  const quietGrid = makeGrid(28, 15, 21, 22);
  paintRect(quietGrid, 0, 6, 2, 4, 21); // West
  paintRect(quietGrid, 26, 6, 2, 4, 21); // East
  paintRect(quietGrid, 4, 1, 20, 13, 24); // Abyssal glowing chasm
  paintRect(quietGrid, 4, 6, 20, 3, 25); // Long misty boardwalk bridge

  // 11. waterfall_undyne_peak (26x16)
  const peakGrid = makeGrid(26, 16, 21, 22);
  paintRect(peakGrid, 0, 6, 2, 4, 21); // West
  paintRect(peakGrid, 24, 6, 2, 4, 21); // East
  paintRect(peakGrid, 7, 1, 12, 3, 24); // Cliffside waterfall edge
  paintRect(peakGrid, 2, 7, 22, 2, 25);

  // 12. waterfall_hotland_gate (22x15)
  const hotlandGrid = makeGrid(22, 15, 21, 22);
  paintRect(hotlandGrid, 0, 6, 2, 4, 21); // West
  paintRect(hotlandGrid, 20, 6, 2, 4, 12); // Warm grand archway toward Hotland
  paintRect(hotlandGrid, 2, 7, 18, 2, 25);

  return {
    waterfall_entry: {
      id: 'waterfall_entry',
      name: 'Waterfall — Entrada das Cavernas',
      width: 22,
      height: 16,
      tiles: entryGrid,
      music: 'waterfall',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_waterfall_gate',
          spawnX: 152,
          spawnY: 30,
          spawnFacing: 'down',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_caverns',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_wf_entry',
          x: 152,
          y: 152,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_waterfall_entry',
        },
        {
          id: 'wf_entry_cascade',
          x: 48,
          y: 18,
          w: 36,
          h: 34,
          solid: false,
          sprite: 'waterfall_cascade',
          onInteractId: 'inspect_wf_cascade',
        },
        {
          id: 'echo_wf_entry',
          x: 232,
          y: 72,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_entry_flower',
        },
        {
          id: 'mushroom_wf_entry',
          x: 150,
          y: 66,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'glowing_mushroom',
          onInteractId: 'inspect_wf_mushroom',
        },
        {
          id: 'crack_wf_entry',
          x: 274,
          y: 178,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_waterfall_entry_crack',
        },
      ],
      triggers: [
        {
          id: 'waterfall_entry_trigger',
          x: 128,
          y: 176,
          w: 96,
          h: 36,
          onceFlag: 'waterfallEntered',
          eventId: 'waterfall_entry_intro',
        },
      ],
    },

    waterfall_caverns: {
      id: 'waterfall_caverns',
      name: 'Waterfall — Trilhas Bioluminescentes',
      width: 26,
      height: 16,
      tiles: cavernGrid,
      music: 'waterfall',
      encounterPool: ['aaron', 'woshua', 'aaron_woshua'],
      encounterRate: 0.004,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_entry',
          spawnX: 300,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_bridge_seeds',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
        },
        {
          x: 176,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_temmie_village',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
        },
        {
          x: 176,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_gerson_shop',
          spawnX: 152,
          spawnY: 36,
          spawnFacing: 'down',
        },
        {
          x: 328,
          y: 238,
          w: 56,
          h: 18,
          targetRoom: 'waterfall_mushroom_maze',
          spawnX: 28,
          spawnY: 176,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'kid_caverns_npc',
          x: 242,
          y: 108,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'kid_monster_npc',
          hiddenIfFlag: 'kidMet',
          onInteractId: 'kid_first_meeting',
        },
        {
          id: 'echo_caverns_flower',
          x: 164,
          y: 58,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_caverns_flower',
        },
        {
          id: 'crystal_caverns_pillar',
          x: 116,
          y: 164,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'crystal_pillar',
          onInteractId: 'inspect_wf_crystal',
        },
        {
          id: 'sign_caverns_history',
          x: 320,
          y: 78,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_wf_history',
        },
        {
          id: 'wf_inscription_war_obj',
          x: 84,
          y: 76,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_war',
        },
      ],
      triggers: [
        {
          id: 'kid_meet_trigger',
          x: 204,
          y: 20,
          w: 44,
          h: 200,
          onceFlag: 'kidMetTriggered',
          eventId: 'kid_first_meeting',
        },
      ],
    },

    waterfall_gerson_shop: {
      id: 'waterfall_gerson_shop',
      name: 'Waterfall — Loja do Gerson',
      width: 20,
      height: 14,
      tiles: gersonGrid,
      music: 'town',
      doors: [
        {
          x: 128,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_caverns',
          spawnX: 200,
          spawnY: 204,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'gerson_shop_counter',
          x: 112,
          y: 92,
          w: 96,
          h: 16,
          solid: true,
          sprite: 'counter',
          onInteractId: 'talk_gerson_shop',
        },
        {
          id: 'gerson_elder_npc',
          x: 152,
          y: 70,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'gerson_npc',
          onInteractId: 'talk_gerson_shop',
        },
        {
          id: 'gerson_war_sign',
          x: 78,
          y: 126,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'inspect_gerson_lore',
        },
        {
          id: 'gerson_crack_lore',
          x: 222,
          y: 132,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_gerson_crack',
        },
      ],
      triggers: [],
    },

    waterfall_temmie_village: {
      id: 'waterfall_temmie_village',
      name: 'Waterfall — Vila da Temmie',
      width: 22,
      height: 16,
      tiles: temmieGrid,
      music: 'town',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_caverns',
          spawnX: 200,
          spawnY: 32,
          spawnFacing: 'down',
        },
        {
          x: 260,
          y: 238,
          w: 56,
          h: 18,
          targetRoom: 'waterfall_mushroom_maze',
          spawnX: 376,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'temmie_village_shop_npc',
          x: 166,
          y: 84,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_shop',
          onInteractId: 'talk_temmie_shop',
        },
        {
          id: 'temmie_village_friend_npc',
          x: 96,
          y: 112,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_npc',
          onInteractId: 'talk_temmie_lore',
        },
        {
          id: 'temmie_village_mushroom',
          x: 256,
          y: 108,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'glowing_mushroom',
          onInteractId: 'inspect_wf_mushroom',
        },
        {
          id: 'temmie_village_echo',
          x: 244,
          y: 176,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_temmie_flower',
        },
        {
          id: 'temmie_village_sign',
          x: 132,
          y: 178,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_temmie_village',
        },
        {
          id: 'temmie_village_crack',
          x: 68,
          y: 168,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_temmie_crack',
        },
        {
          id: 'temmie_artist_npc',
          x: 64,
          y: 72,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_artist',
          onInteractId: 'talk_temmie_artist',
        },
        {
          id: 'temmie_chef_npc',
          x: 204,
          y: 128,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_chef',
          onInteractId: 'talk_temmie_chef',
        },
        {
          id: 'temmie_sleepy_npc',
          x: 56,
          y: 132,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_sleepy',
          onInteractId: 'talk_temmie_sleepy',
        },
        {
          id: 'temmie_rival_npc',
          x: 280,
          y: 148,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_rival',
          onInteractId: 'talk_temmie_rival',
        },
        {
          id: 'temmie_museum_stash',
          x: 126,
          y: 48,
          w: 20,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'inspect_temmie_museum',
        },
      ],
      triggers: [],
    },

    waterfall_bridge_seeds: {
      id: 'waterfall_bridge_seeds',
      name: 'Waterfall — Rio das Sementes-Ponte',
      width: 26,
      height: 18,
      tiles: seedsGrid,
      music: 'waterfall',
      hasKidFollower: true,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_caverns',
          spawnX: 366,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_tall_grass',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'seedPuzzleSolved',
          lockedMessage: 'O abismo de água bloqueia a passagem. Plante as 4 sementes-ponte na margem!',
        },
        {
          x: 96,
          y: 0,
          w: 56,
          h: 18,
          targetRoom: 'waterfall_river_crossing',
          spawnX: 232,
          spawnY: 274,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'bridge_seed_1',
          x: 72,
          y: 112,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bridge_seed',
          hiddenIfFlag: 'seed1Placed',
          onInteractId: 'place_seed_1',
        },
        {
          id: 'bridge_seed_2',
          x: 112,
          y: 196,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bridge_seed',
          hiddenIfFlag: 'seed2Placed',
          onInteractId: 'place_seed_2',
        },
        {
          id: 'bridge_seed_3',
          x: 196,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bridge_seed',
          hiddenIfFlag: 'seed3Placed',
          onInteractId: 'place_seed_3',
        },
        {
          id: 'bridge_seed_4',
          x: 204,
          y: 214,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bridge_seed',
          hiddenIfFlag: 'seed4Placed',
          onInteractId: 'place_seed_4',
        },
        {
          id: 'sign_bridge_seeds_obj',
          x: 184,
          y: 100,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_bridge_seeds',
        },
        {
          id: 'echo_seeds_flower_obj',
          x: 56,
          y: 208,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_seeds_flower',
        },
        {
          id: 'wf_inscription_delta_obj',
          x: 152,
          y: 44,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_delta',
        },
      ],
      triggers: [],
    },

    waterfall_tall_grass: {
      id: 'waterfall_tall_grass',
      name: 'Waterfall — Juncal Luminescente',
      width: 28,
      height: 15,
      tiles: grassGrid,
      music: flags.undyneAmbushDone ? 'waterfall' : 'tense',
      hasKidFollower: true,
      encounterPool: ['woshua', 'moldbygg'],
      encounterRate: 0.004,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_bridge_seeds',
          spawnX: 366,
          spawnY: 132,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_hub_crossroads',
          spawnX: 28,
          spawnY: 148,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'undyne_ambush_npc',
          x: 280,
          y: 92,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          shownIfFlag: 'undyneAmbushDone',
          hiddenIfFlag: 'undyneBossDone',
          onInteractId: 'talk_undyne_ambush_followup',
        },
        {
          id: 'ballet_shoes_obj',
          x: 108,
          y: 184,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'balletShoesTaken',
          onInteractId: 'pickup_ballet_shoes',
        },
        {
          id: 'mushroom_grass_obj',
          x: 152,
          y: 44,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'glowing_mushroom',
          onInteractId: 'inspect_wf_mushroom',
        },
      ],
      triggers: [
        {
          id: 'undyne_ambush_trigger',
          x: 244,
          y: 20,
          w: 44,
          h: 200,
          onceFlag: 'undyneAmbushTriggered',
          eventId: 'undyne_tall_grass_ambush',
        },
      ],
    },

    waterfall_hub_crossroads: {
      id: 'waterfall_hub_crossroads',
      name: 'Waterfall — Encruzilhada das Águas',
      width: 26,
      height: 18,
      tiles: hubGrid,
      music: 'waterfall',
      doors: [
        {
          x: 0,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_tall_grass',
          spawnX: 396,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 176,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_wish_cavern',
          spawnX: 168,
          spawnY: 222,
          spawnFacing: 'up',
        },
        {
          x: 398,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_piano_hall',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 176,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_garbage_shore',
          spawnX: 176,
          spawnY: 32,
          spawnFacing: 'down',
        },
        {
          x: 32,
          y: 32,
          w: 48,
          h: 24,
          targetRoom: 'waterfall_echo_grotto',
          spawnX: 282,
          spawnY: 112,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'save_wf_hub',
          x: 200,
          y: 146,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_waterfall_hub',
        },
        {
          id: 'sign_hub_dirs',
          x: 236,
          y: 122,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_hub_directions',
        },
        {
          id: 'echo_hub_flower',
          x: 112,
          y: 78,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_hub_flower',
        },
        {
          id: 'onionsan_hub_npc',
          x: 68,
          y: 204,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'onion_npc',
          onInteractId: 'talk_onionsan',
        },
        {
          id: 'temmie_hub_npc',
          x: 304,
          y: 74,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'temmie_npc',
          onInteractId: 'talk_temmie_shop',
        },
        {
          id: 'hub_resident_npc',
          x: 292,
          y: 210,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'town_kid',
          onInteractId: 'talk_waterfall_resident',
        },
        {
          id: 'river_person_wf_npc',
          x: 92,
          y: 96,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'river_person_npc',
          onInteractId: 'talk_river_person',
        },
      ],
      triggers: [],
    },

    waterfall_wish_cavern: {
      id: 'waterfall_wish_cavern',
      name: 'Waterfall — Caverna dos Desejos',
      width: 22,
      height: 17,
      tiles: wishGrid,
      music: 'waterfall',
      doors: [
        {
          x: 144,
          y: 254,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_hub_crossroads',
          spawnX: 198,
          spawnY: 32,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'blue_wish_npc',
          x: 168,
          y: 100,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'talk_blue_wish_cavern',
        },
        {
          id: 'echo_wish_1',
          x: 120,
          y: 132,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_wish_flower_1',
        },
        {
          id: 'echo_wish_2',
          x: 216,
          y: 140,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_wish_flower_2',
        },
        {
          id: 'crystal_wish_pillar',
          x: 72,
          y: 178,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'crystal_pillar',
          onInteractId: 'inspect_wish_ceiling',
        },
        {
          id: 'clam_girl_wish_npc',
          x: 248,
          y: 102,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'clam_girl_npc',
          onInteractId: 'talk_clam_girl',
        },
      ],
      triggers: [],
    },

    waterfall_piano_hall: {
      id: 'waterfall_piano_hall',
      name: 'Waterfall — Salão da Melodia',
      width: 26,
      height: 16,
      tiles: pianoGrid,
      music: 'waterfall',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_hub_crossroads',
          spawnX: 368,
          spawnY: 148,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_mystery_corridor',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'wfPianoSolved',
          lockedMessage: 'A barreira de cristal ressoa em silêncio. Toque a sequência de quatro notas (Leste → Oeste → Norte → Sul) na ordem certa!',
        },
      ],
      objects: [
        {
          id: 'wf_piano_echo_hint',
          x: 42,
          y: 74,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_piano_hint',
        },
        {
          id: 'wf_piano_statue',
          x: 152,
          y: 44,
          w: 22,
          h: 26,
          solid: true,
          sprite: 'crystal_pillar',
          onInteractId: 'inspect_wf_piano_statue',
        },
        {
          id: 'wf_note_1_obj',
          x: 152,
          y: 80,
          w: 16,
          h: 16,
          solid: true,
          sprite: Number(flags.wfPianoStep ?? 0) >= 4 ? 'switch_on' : 'switch_off',
          onInteractId: 'wf_note_1',
        },
        {
          id: 'wf_note_2_obj',
          x: 248,
          y: 114,
          w: 16,
          h: 16,
          solid: true,
          sprite: Number(flags.wfPianoStep ?? 0) >= 1 ? 'switch_on' : 'switch_off',
          onInteractId: 'wf_note_2',
        },
        {
          id: 'wf_note_3_obj',
          x: 88,
          y: 114,
          w: 16,
          h: 16,
          solid: true,
          sprite: Number(flags.wfPianoStep ?? 0) >= 2 ? 'switch_on' : 'switch_off',
          onInteractId: 'wf_note_3',
        },
        {
          id: 'wf_note_4_obj',
          x: 152,
          y: 176,
          w: 16,
          h: 16,
          solid: true,
          sprite: Number(flags.wfPianoStep ?? 0) >= 3 ? 'switch_on' : 'switch_off',
          onInteractId: 'wf_note_4',
        },
      ],
      triggers: [],
    },

    waterfall_mystery_corridor: {
      id: 'waterfall_mystery_corridor',
      name: 'Waterfall — Corredor Cinzento',
      width: 24,
      height: 15,
      tiles: mysteryGrid,
      music: flags.gasterDoorVisible ? 'tense' : 'waterfall',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_piano_hall',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_crystal_puzzle',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 168,
          y: 42,
          w: 42,
          h: 40,
          targetRoom: 'gaster_limbo',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'gasterDoorVisible',
          lockedMessage: 'Apenas pedra úmida... mas uma ressonância cinzenta parece chamar de dentro da fenda.',
        },
      ],
      objects: [
        {
          id: 'gaster_mystery_door_obj',
          x: 176,
          y: 42,
          w: 28,
          h: 36,
          solid: false,
          sprite: 'gaster_door',
          shownIfFlag: 'gasterDoorVisible',
          onInteractId: 'inspect_gaster_door_outside',
        },
        {
          id: 'corridor_resonance_crack',
          x: 180,
          y: 96,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          hiddenIfFlag: 'gasterDoorVisible',
          onInteractId: 'reveal_gaster_door',
        },
        {
          id: 'corridor_sign',
          x: 96,
          y: 78,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_corridor_anomaly',
        },
        {
          id: 'blue_postgame_gaster_npc',
          x: 224,
          y: 74,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          shownIfFlag: 'postGameUnlocked',
          onInteractId: 'talk_blue_postgame_gaster_door',
        },
      ],
      triggers: [],
    },

    waterfall_garbage_shore: {
      id: 'waterfall_garbage_shore',
      name: 'Waterfall — Margem dos Destroços',
      width: 24,
      height: 16,
      tiles: garbageGrid,
      music: 'waterfall',
      encounterPool: ['shyren', 'aaron'],
      encounterRate: 0.004,
      doors: [
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_hub_crossroads',
          spawnX: 198,
          spawnY: 236,
          spawnFacing: 'up',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_napsta_house',
          spawnX: 30,
          spawnY: 100,
          spawnFacing: 'right',
        },
        {
          x: 366,
          y: 160,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_blook_acres',
          spawnX: 28,
          spawnY: 152,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'mad_dummy_obj',
          x: 224,
          y: 112,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'mad_dummy_npc',
          hiddenIfFlag: 'madDummyDone',
          onInteractId: 'mad_dummy_confrontation',
        },
        {
          id: 'flowey_shore_npc',
          x: 96,
          y: 108,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'flowey',
          hiddenIfFlag: 'floweyShoreDone',
          onInteractId: 'flowey_waterfall_shore',
        },
        {
          id: 'astronaut_food_obj',
          x: 312,
          y: 52,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'astronautFoodTaken',
          onInteractId: 'pickup_astronaut_food',
        },
        {
          id: 'old_tutu_obj',
          x: 278,
          y: 204,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'oldTutuTaken',
          onInteractId: 'pickup_old_tutu',
        },
        {
          id: 'shore_sign_blook_acres',
          x: 306,
          y: 140,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'wf_shore_sign_blook',
        },
        {
          id: 'echo_shore_flower',
          x: 196,
          y: 198,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_garbage_flower',
        },
        {
          id: 'napstablook_wf_npc',
          x: 152,
          y: 148,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'napstablook',
          onInteractId: 'talk_napsta_waterfall',
        },
      ],
      triggers: [],
    },

    waterfall_crystal_puzzle: {
      id: 'waterfall_crystal_puzzle',
      name: 'Waterfall — Câmara dos Cristais',
      width: 26,
      height: 16,
      tiles: crystalGrid,
      music: 'waterfall',
      encounterPool: ['aaron', 'moldbygg', 'shyren'],
      encounterRate: 0.0045,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_mystery_corridor',
          spawnX: 338,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_chase_crystals',
          spawnX: 32,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'crystalPuzzleSolved',
          lockedMessage: 'A barreira de cristais só recua quando os 3 cristais ressonantes vibrarem juntos.',
        },
      ],
      objects: [
        {
          id: 'crystal_switch_1',
          x: 84,
          y: 50,
          w: 18,
          h: 22,
          solid: true,
          sprite: flags.crystalTone1 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'activate_crystal_1',
        },
        {
          id: 'crystal_switch_2',
          x: 168,
          y: 184,
          w: 18,
          h: 22,
          solid: true,
          sprite: flags.crystalTone2 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'activate_crystal_2',
        },
        {
          id: 'crystal_switch_3',
          x: 248,
          y: 52,
          w: 18,
          h: 22,
          solid: true,
          sprite: flags.crystalTone3 ? 'crystal_switch_on' : 'crystal_switch_off',
          onInteractId: 'activate_crystal_3',
        },
        {
          id: 'crystal_puzzle_sign',
          x: 52,
          y: 88,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_crystal_puzzle',
        },
      ],
      triggers: [],
    },

    waterfall_quiet_bridge: {
      id: 'waterfall_quiet_bridge',
      name: 'Waterfall — Ponte do Silêncio',
      width: 28,
      height: 15,
      tiles: quietGrid,
      music: 'tense',
      hasKidFollower: true,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_chase_ravine',
          spawnX: 396,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_undyne_peak',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'undyne_bridge_watch',
          x: 344,
          y: 102,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          hiddenIfFlag: 'kidCliffEventDone',
          onInteractId: 'kid_cliff_event',
        },
        {
          id: 'wf_inscription_before_obj',
          x: 96,
          y: 102,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_before',
        },
      ],
      triggers: [
        {
          id: 'kid_cliff_trigger',
          x: 296,
          y: 80,
          w: 44,
          h: 80,
          onceFlag: 'kidCliffTriggered',
          eventId: 'kid_cliff_event',
        },
      ],
    },

    waterfall_undyne_peak: {
      id: 'waterfall_undyne_peak',
      name: 'Waterfall — Pico da Undyne',
      width: 26,
      height: 16,
      tiles: peakGrid,
      music: flags.undyneBossDone ? 'waterfall' : 'undyne',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_quiet_bridge',
          spawnX: 396,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_hotland_gate',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'undyneBossDone',
          lockedMessage: 'Undyne bloqueia a passagem à frente!',
        },
      ],
      objects: [
        {
          id: 'save_undyne_peak_obj',
          x: 72,
          y: 138,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_undyne_peak',
        },
        {
          id: 'undyne_peak_boss_npc',
          x: 274,
          y: 104,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          hiddenIfFlag: 'undyneBossDone',
          onInteractId: 'undyne_peak_confrontation',
        },
        {
          id: 'undyne_peak_post_npc',
          x: 274,
          y: 84,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          shownIfFlag: 'undyneSparedPost',
          onInteractId: 'talk_undyne_post_battle',
        },
        {
          id: 'wf_inscription_aftermath_obj',
          x: 340,
          y: 152,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'war_plaque',
          onInteractId: 'wf_inscription_aftermath',
        },
      ],
      triggers: [
        {
          id: 'undyne_peak_trigger',
          x: 228,
          y: 20,
          w: 44,
          h: 200,
          onceFlag: 'undynePeakTriggered',
          eventId: 'undyne_peak_confrontation',
        },
      ],
    },

    waterfall_hotland_gate: {
      id: 'waterfall_hotland_gate',
      name: 'Fronteira de Hotland',
      width: 22,
      height: 15,
      tiles: hotlandGrid,
      music: 'tense',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_undyne_peak',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_entry',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_hotland_gate_obj',
          x: 112,
          y: 140,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_hotland_border',
        },
        {
          id: 'hotland_gate_crack',
          x: 168,
          y: 172,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_hotland_crack',
        },
        {
          id: 'alphys_note_sign',
          x: 236,
          y: 74,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_alphys_note',
        },
        {
          id: 'hotland_exit_sign',
          x: 296,
          y: 74,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'finish_waterfall_gate',
        },
      ],
      triggers: [
        {
          id: 'hotland_finish_trigger',
          x: 296,
          y: 96,
          w: 24,
          h: 64,
          onceFlag: 'waterfallCompleted',
          eventId: 'cross_into_hotland_milestone',
        },
      ],
    },

    waterfall_echo_grotto: {
      id: 'waterfall_echo_grotto',
      name: 'Waterfall — Gruta do Eco',
      width: 22,
      height: 15,
      tiles: echoGrottoGrid,
      music: 'waterfall',
      doors: [
        {
          x: 334,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_hub_crossroads',
          spawnX: 72,
          spawnY: 88,
          spawnFacing: 'right',
        },
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_shyren_stage',
          spawnX: 300,
          spawnY: 112,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'echo_grotto_flower_1',
          x: 84,
          y: 112,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'echo_flower',
          onInteractId: 'echo_grotto_clue',
        },
        {
          id: 'echo_grotto_crystal_1',
          x: 140,
          y: 96,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.wfEchoGrottoSolved ? 'switch_on' : 'switch_off',
          onInteractId: 'touch_echo_crystal_1',
        },
        {
          id: 'echo_grotto_crystal_2',
          x: 212,
          y: 96,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.wfEchoGrottoSolved ? 'switch_on' : 'switch_off',
          onInteractId: 'touch_echo_crystal_2',
        },
        {
          id: 'echo_grotto_reward',
          x: 176,
          y: 156,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          shownIfFlag: 'wfEchoGrottoSolved',
          hiddenIfFlag: 'wfEchoGrottoRewardTaken',
          onInteractId: 'pickup_echo_grotto_reward',
        },
      ],
      triggers: [],
    },

    waterfall_napsta_house: {
      id: 'waterfall_napsta_house',
      name: 'Casa de Napstablook',
      width: 20,
      height: 14,
      tiles: napstaHouseGrid,
      music: 'waterfall',
      doors: [
        {
          x: 0,
          y: 80,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_garbage_shore',
          spawnX: 332,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'waterfall_blook_acres',
          spawnX: 104,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'napsta_bed',
          x: 68,
          y: 66,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_napsta_bed',
        },
        {
          id: 'napsta_stereo',
          x: 132,
          y: 66,
          w: 20,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'toggle_napsta_stereo',
        },
        {
          id: 'napsta_fridge',
          x: 244,
          y: 52,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_napsta_fridge',
        },
        {
          id: 'napsta_space_poster',
          x: 186,
          y: 42,
          w: 20,
          h: 16,
          solid: true,
          sprite: 'space_poster',
          onInteractId: 'inspect_napsta_space_poster',
        },
        {
          id: 'napsta_house_npc',
          x: 152,
          y: 122,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'napstablook',
          onInteractId: 'talk_napsta_house',
        },
      ],
      triggers: [],
    },
    ...buildWaterfallV34Rooms(flags),
  };
}
