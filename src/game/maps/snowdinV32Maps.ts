import { RoomDef, RoomId, RoomObject, StoryFlags, TileType } from '../types';
import {
  dialToSprite,
  isSnowdinGenocide,
  parseIcePath,
  windDirToSprite,
} from '../snowdinV32';

function makeGrid(w: number, h: number, fill: TileType, border: TileType): TileType[][] {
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

export function buildSnowdinV32Rooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  const geno = isSnowdinGenocide(flags);

  // ===========================================================================
  // 1. snowdin_library (22x16 indoor) — Biblioteca de Snowdin
  // ===========================================================================
  const libGrid = makeGrid(22, 16, 57, 19);
  paintRect(libGrid, 9, 14, 4, 2, 57); // South doorway back to snowdin_town
  paintRect(libGrid, 6, 6, 10, 5, 58); // Main reading carpet
  paintRect(libGrid, 2, 9, 4, 4, 58); // Children's cozy reading corner

  const libObjects: RoomObject[] = [
    // Varied bookshelves across the north wall & side alcoves
    { id: 'lib_shelf_history', x: 24, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_tall', onInteractId: 'lib_book_history' },
    { id: 'lib_shelf_culture', x: 64, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_tall', onInteractId: 'lib_book_culture' },
    { id: 'lib_shelf_snowdin', x: 132, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_tall', onInteractId: 'lib_book_snowdin' },
    { id: 'lib_shelf_guard', x: 172, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_tall', onInteractId: 'lib_book_guard' },
    { id: 'lib_shelf_humor', x: 224, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_small', onInteractId: 'lib_book_humor' },
    { id: 'lib_shelf_town_notes', x: 268, y: 24, w: 30, h: 24, solid: true, sprite: 'bookshelf_small', onInteractId: 'lib_book_town_notes' },
    { id: 'lib_shelf_secret_winter', x: 292, y: 74, w: 28, h: 22, solid: true, sprite: 'bookshelf_small', onInteractId: 'lib_book_winter_note' },
    // Children's reading corner (southwest)
    { id: 'lib_kids_corner', x: 34, y: 148, w: 46, h: 32, solid: false, sprite: 'kids_rug_corner', onInteractId: 'lib_book_fable' },
    { id: 'lib_kids_stack', x: 86, y: 152, w: 18, h: 18, solid: true, sprite: 'book_stack', onInteractId: 'lib_book_fable' },
    // Reading tables & scattered stacks
    { id: 'lib_table_west', x: 108, y: 104, w: 38, h: 22, solid: true, sprite: 'reading_table', onInteractId: 'lib_inspect_table_west' },
    { id: 'lib_table_east', x: 204, y: 104, w: 38, h: 22, solid: true, sprite: 'reading_table', onInteractId: 'lib_inspect_table_east' },
    { id: 'lib_culture_display', x: 268, y: 142, w: 32, h: 24, solid: true, sprite: 'culture_display', onInteractId: 'lib_inspect_display' },
    { id: 'lib_loose_stack', x: 228, y: 158, w: 18, h: 18, solid: true, sprite: 'book_stack', onInteractId: 'lib_inspect_scattered' },
    // Librarian desk + NPC (evacuated in Genocide)
    { id: 'lib_desk', x: 104, y: 58, w: 36, h: 16, solid: true, sprite: 'counter', onInteractId: 'talk_snowdin_librarian' },
    ...(!geno
      ? [
          {
            id: 'lib_librarian_npc',
            x: 112,
            y: 36,
            w: 18,
            h: 20,
            solid: true,
            sprite: 'librarian_npc' as const,
            onInteractId: 'talk_snowdin_librarian',
          },
        ]
      : []),
  ];

  // ===========================================================================
  // 2. snowdin_frozen_river (26x17 outdoor) — Rio Congelado & Pesca
  // ===========================================================================
  const riverGrid = makeGrid(26, 17, 13, 16);
  paintRect(riverGrid, 5, 0, 3, 2, 14); // North trail back to snowdin_bridge_path
  paintRect(riverGrid, 5, 2, 3, 5, 14); // North approach trail
  paintRect(riverGrid, 1, 7, 24, 5, 59); // Deep shimmering frozen river (solid!)
  paintRect(riverGrid, 1, 12, 24, 1, 15); // Thin frosty shore shelf (walkable)
  paintRect(riverGrid, 9, 6, 4, 4, 18); // Wooden fishing pier jutting over river
  paintRect(riverGrid, 20, 6, 2, 7, 18); // Narrow plank bridge to south bank
  paintRect(riverGrid, 6, 13, 16, 2, 14); // South bank path

  const riverObjects: RoomObject[] = [
    { id: 'river_north_sign', x: 40, y: 48, w: 16, h: 16, solid: true, sprite: 'sign', onInteractId: 'inspect_river_sign' },
    { id: 'river_lantern', x: 196, y: 74, w: 16, h: 20, solid: true, sprite: 'snow_lantern', onInteractId: 'inspect_river_lantern' },
    { id: 'river_tackle_bucket', x: 146, y: 72, w: 16, h: 16, solid: true, sprite: 'tackle_bucket', onInteractId: 'inspect_river_bucket' },
    { id: 'river_fishing_spot', x: 168, y: 122, w: 20, h: 18, solid: false, sprite: 'fishing_spot', onInteractId: 'river_go_fishing' },
    { id: 'river_frozen_relic', x: 266, y: 76, w: 18, h: 18, solid: true, sprite: 'frozen_relic', onInteractId: 'inspect_frozen_relic' },
    { id: 'river_hidden_cache', x: 356, y: 54, w: 16, h: 16, solid: true, sprite: 'patrol_crate', onInteractId: 'inspect_river_cache' },
    { id: 'river_south_rock', x: 256, y: 214, w: 18, h: 16, solid: true, sprite: 'rock', onInteractId: 'inspect_river_south_note' },
    { id: 'river_south_bench', x: 122, y: 212, w: 28, h: 16, solid: true, sprite: 'village_bench', onInteractId: 'inspect_river_bench' },
    ...(!geno
      ? [
          {
            id: 'river_angler_npc',
            x: 112,
            y: 72,
            w: 18,
            h: 20,
            solid: true,
            sprite: 'angler_npc' as const,
            onInteractId: 'talk_river_angler',
          },
        ]
      : []),
  ];

  // ===========================================================================
  // 3. snowdin_secret_glade (18x14 outdoor) — Clareira Oculta na Floresta
  // ===========================================================================
  const gladeGrid = makeGrid(18, 14, 60, 16);
  paintRect(gladeGrid, 8, 12, 2, 2, 14); // South return to snowdin_forest_entry
  paintRect(gladeGrid, 6, 4, 6, 5, 61); // Ancient frost stone ring

  const gladeObjects: RoomObject[] = [
    { id: 'glade_monolith', x: 132, y: 72, w: 24, h: 28, solid: true, sprite: 'frost_monolith', onInteractId: 'inspect_glade_monolith' },
    { id: 'glade_crack_echo', x: 222, y: 124, w: 24, h: 24, solid: false, sprite: 'crack_lore', onInteractId: 'inspect_glade_crack' },
    { id: 'glade_lantern_l', x: 64, y: 120, w: 16, h: 20, solid: true, sprite: 'snow_lantern', onInteractId: 'inspect_glade_lantern' },
    { id: 'glade_lantern_r', x: 208, y: 66, w: 16, h: 20, solid: true, sprite: 'snow_lantern', onInteractId: 'inspect_glade_lantern' },
    { id: 'glade_frozen_journal', x: 64, y: 58, w: 18, h: 18, solid: true, sprite: 'book_stack', onInteractId: 'inspect_glade_journal' },
  ];

  // ===========================================================================
  // 4. snowdin_zack_atelier (24x16) — Pátio dos Ventos e Relíquias (Puzzles 1 & 2)
  // ===========================================================================
  const atelierGrid = makeGrid(24, 16, 13, 16);
  paintRect(atelierGrid, 10, 14, 3, 2, 14); // South return to snowdin_ice_puzzle
  paintRect(atelierGrid, 2, 3, 8, 9, 62); // West wind compass court
  paintRect(atelierGrid, 14, 3, 8, 9, 62); // East patrol vault court
  paintRect(atelierGrid, 10, 6, 4, 8, 14); // Central snow walkway

  const windSolved = Boolean(flags.zpWindSolved);
  const dialSolved = Boolean(flags.zpDialSolved);

  const atelierObjects: RoomObject[] = [
    // Puzzle 1: Bússola dos Ventos Congelados
    { id: 'zp_wind_board', x: 86, y: 34, w: 20, h: 18, solid: true, sprite: 'bulletin_board', onInteractId: 'zp_wind_clue' },
    { id: 'zp_wind_a', x: 52, y: 72, w: 18, h: 20, solid: true, sprite: windDirToSprite(Number(flags.zpWindA ?? 0)), onInteractId: 'zp_wind_turn_a' },
    { id: 'zp_wind_b', x: 120, y: 72, w: 18, h: 20, solid: true, sprite: windDirToSprite(Number(flags.zpWindB ?? 0)), onInteractId: 'zp_wind_turn_b' },
    { id: 'zp_wind_c', x: 52, y: 126, w: 18, h: 20, solid: true, sprite: windDirToSprite(Number(flags.zpWindC ?? 2)), onInteractId: 'zp_wind_turn_c' },
    { id: 'zp_wind_d', x: 120, y: 126, w: 18, h: 20, solid: true, sprite: windDirToSprite(Number(flags.zpWindD ?? 3)), onInteractId: 'zp_wind_turn_d' },
    { id: 'zp_wind_check', x: 86, y: 158, w: 16, h: 16, solid: true, sprite: windSolved ? 'snow_lever_on' : 'snow_lever_off', onInteractId: 'zp_wind_submit' },
    // Puzzle 2: Cofre da Patrulha (Três Discos)
    { id: 'zp_dial_board', x: 266, y: 34, w: 20, h: 18, solid: true, sprite: 'bulletin_board', onInteractId: 'zp_dial_clue' },
    { id: 'zp_dial_1', x: 228, y: 88, w: 20, h: 20, solid: true, sprite: dialToSprite(Number(flags.zpDial1 ?? 1)), onInteractId: 'zp_dial_turn_1' },
    { id: 'zp_dial_2', x: 268, y: 88, w: 20, h: 20, solid: true, sprite: dialToSprite(Number(flags.zpDial2 ?? 2)), onInteractId: 'zp_dial_turn_2' },
    { id: 'zp_dial_3', x: 308, y: 88, w: 20, h: 20, solid: true, sprite: dialToSprite(Number(flags.zpDial3 ?? 0)), onInteractId: 'zp_dial_turn_3' },
    { id: 'zp_dial_check', x: 270, y: 144, w: 16, h: 16, solid: true, sprite: dialSolved ? 'snow_lever_on' : 'snow_lever_off', onInteractId: 'zp_dial_submit' },
    // Zack NPC (hidden in Genocide) & Honor medal
    ...(!geno && flags.zackOutcome !== 'killed'
      ? [
          {
            id: 'zack_atelier_npc',
            x: 176,
            y: 112,
            w: 16,
            h: 22,
            solid: true,
            sprite: 'zack_npc' as const,
            onInteractId: 'talk_zack_atelier',
          },
        ]
      : []),
    ...(windSolved && dialSolved
      ? [
          {
            id: 'zp_atelier_medal',
            x: 174,
            y: 44,
            w: 18,
            h: 18,
            solid: true,
            sprite: 'honor_medal' as const,
            onInteractId: 'inspect_atelier_medal',
          },
        ]
      : []),
  ];

  // ===========================================================================
  // 5. snowdin_zack_outpost (26x16) — Posto Avançado do Zack (Puzzles 3, 4 & 5)
  // ===========================================================================
  const outpostGrid = makeGrid(26, 16, 13, 16);
  paintRect(outpostGrid, 11, 14, 3, 2, 14); // South return to snowdin_greater_bridge
  paintRect(outpostGrid, 2, 4, 8, 6, 62); // West: Rota do Gelo Fino (3x2 pads)
  paintRect(outpostGrid, 10, 3, 8, 5, 62); // Center: Eco dos Sinos da Guarda
  paintRect(outpostGrid, 19, 3, 6, 8, 62); // East: Balança de Suprimentos
  paintRect(outpostGrid, 8, 10, 10, 4, 14); // Lower walkway

  const icePath = parseIcePath(flags.zpIcePath);
  const iceSolved = Boolean(flags.zpIceSolved);
  const bellSolved = Boolean(flags.zpBellSolved);
  const scaleMask = Number(flags.zpScaleMask ?? 0);
  const scaleSolved = Boolean(flags.zpScaleSolved);

  const padSprite = (n: number): 'ice_pad_idle' | 'ice_pad_lit' =>
    iceSolved || icePath.includes(n) ? 'ice_pad_lit' : 'ice_pad_idle';

  const outpostObjects: RoomObject[] = [
    // Puzzle 3: Rota do Gelo Fino (3x2 stepping stones)
    { id: 'zp_ice_board', x: 64, y: 34, w: 20, h: 18, solid: true, sprite: 'bulletin_board', onInteractId: 'zp_ice_clue' },
    { id: 'zp_ice_1', x: 34, y: 74, w: 20, h: 20, solid: false, sprite: padSprite(1), onInteractId: 'zp_ice_step_1' },
    { id: 'zp_ice_2', x: 70, y: 74, w: 20, h: 20, solid: false, sprite: padSprite(2), onInteractId: 'zp_ice_step_2' },
    { id: 'zp_ice_3', x: 106, y: 74, w: 20, h: 20, solid: false, sprite: padSprite(3), onInteractId: 'zp_ice_step_3' },
    { id: 'zp_ice_4', x: 34, y: 114, w: 20, h: 20, solid: false, sprite: padSprite(4), onInteractId: 'zp_ice_step_4' },
    { id: 'zp_ice_5', x: 70, y: 114, w: 20, h: 20, solid: false, sprite: padSprite(5), onInteractId: 'zp_ice_step_5' },
    { id: 'zp_ice_6', x: 106, y: 114, w: 20, h: 20, solid: false, sprite: padSprite(6), onInteractId: 'zp_ice_step_6' },
    { id: 'zp_ice_reset', x: 68, y: 158, w: 16, h: 16, solid: true, sprite: iceSolved ? 'snow_lever_on' : 'snow_lever_off', onInteractId: 'zp_ice_reset' },
    // Puzzle 4: Eco dos Sinos da Guarda
    { id: 'zp_bell_cyan', x: 164, y: 52, w: 18, h: 20, solid: true, sprite: 'bell_cyan', onInteractId: 'zp_bell_cyan' },
    { id: 'zp_bell_gold', x: 196, y: 52, w: 18, h: 20, solid: true, sprite: 'bell_gold', onInteractId: 'zp_bell_gold' },
    { id: 'zp_bell_red', x: 228, y: 52, w: 18, h: 20, solid: true, sprite: 'bell_red', onInteractId: 'zp_bell_red' },
    { id: 'zp_bell_green', x: 260, y: 52, w: 18, h: 20, solid: true, sprite: 'bell_green', onInteractId: 'zp_bell_green' },
    { id: 'zp_bell_board', x: 210, y: 98, w: 20, h: 18, solid: true, sprite: bellSolved ? 'honor_medal' : 'bulletin_board', onInteractId: 'zp_bell_clue' },
    // Puzzle 5: Balança de Suprimentos
    { id: 'zp_scale_stand', x: 342, y: 50, w: 24, h: 22, solid: true, sprite: 'balance_scale', onInteractId: 'zp_scale_submit' },
    { id: 'zp_crate_blue', x: 308, y: 108, w: 20, h: 20, solid: true, sprite: (scaleMask & 1) ? 'snow_lever_on' : 'crate_light', onInteractId: 'zp_crate_blue' },
    { id: 'zp_crate_orange', x: 344, y: 108, w: 20, h: 20, solid: true, sprite: (scaleMask & 2) ? 'snow_lever_on' : 'crate_med', onInteractId: 'zp_crate_orange' },
    { id: 'zp_crate_white', x: 380, y: 108, w: 20, h: 20, solid: true, sprite: (scaleMask & 4) ? 'snow_lever_on' : 'crate_heavy', onInteractId: 'zp_crate_white' },
    { id: 'zp_scale_board', x: 344, y: 158, w: 20, h: 18, solid: true, sprite: scaleSolved ? 'honor_medal' : 'bulletin_board', onInteractId: 'zp_scale_clue' },
    // Zack NPC (hidden in Genocide) & medal
    ...(!geno && flags.zackOutcome !== 'killed'
      ? [
          {
            id: 'zack_outpost_npc',
            x: 196,
            y: 174,
            w: 16,
            h: 22,
            solid: true,
            sprite: 'zack_npc' as const,
            onInteractId: 'talk_zack_outpost',
          },
        ]
      : []),
    ...(iceSolved && bellSolved && scaleSolved
      ? [
          {
            id: 'zp_outpost_medal',
            x: 152,
            y: 176,
            w: 18,
            h: 18,
            solid: true,
            sprite: 'honor_medal' as const,
            onInteractId: 'inspect_outpost_medal',
          },
        ]
      : []),
  ];

  return {
    snowdin_library: {
      id: 'snowdin_library',
      name: 'Biblioteca de Snowdin',
      width: 22,
      height: 16,
      tiles: libGrid,
      music: 'town',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'snowdin_town',
          spawnX: 120,
          spawnY: 218,
          spawnFacing: 'up',
        },
      ],
      objects: libObjects,
      triggers: [],
    },
    snowdin_frozen_river: {
      id: 'snowdin_frozen_river',
      name: 'Snowdin — Rio Congelado',
      width: 26,
      height: 17,
      tiles: riverGrid,
      music: 'snowdin',
      doors: [
        {
          x: 80,
          y: 0,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_bridge_path',
          spawnX: 80,
          spawnY: 204,
          spawnFacing: 'up',
        },
      ],
      objects: riverObjects,
      triggers: [],
    },
    snowdin_secret_glade: {
      id: 'snowdin_secret_glade',
      name: 'Snowdin — Clareira Oculta',
      width: 18,
      height: 14,
      tiles: gladeGrid,
      music: 'snowdin',
      doors: [
        {
          x: 128,
          y: 206,
          w: 32,
          h: 18,
          targetRoom: 'snowdin_forest_entry',
          spawnX: 72,
          spawnY: 30,
          spawnFacing: 'down',
        },
      ],
      objects: gladeObjects,
      triggers: [],
    },
    snowdin_zack_atelier: {
      id: 'snowdin_zack_atelier',
      name: 'Snowdin — Pátio dos Ventos',
      width: 24,
      height: 16,
      tiles: atelierGrid,
      music: 'snowdin',
      doors: [
        {
          x: 160,
          y: 238,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_ice_puzzle',
          spawnX: 176,
          spawnY: 30,
          spawnFacing: 'down',
        },
      ],
      objects: atelierObjects,
      triggers: [],
    },
    snowdin_zack_outpost: {
      id: 'snowdin_zack_outpost',
      name: 'Snowdin — Posto Avançado do Zack',
      width: 26,
      height: 16,
      tiles: outpostGrid,
      music: 'snowdin',
      doors: [
        {
          x: 176,
          y: 238,
          w: 48,
          h: 18,
          targetRoom: 'snowdin_greater_bridge',
          spawnX: 56,
          spawnY: 30,
          spawnFacing: 'down',
        },
      ],
      objects: outpostObjects,
      triggers: [],
    },
  };
}
