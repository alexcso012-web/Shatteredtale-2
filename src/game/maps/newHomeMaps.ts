import { classifyAct5Route } from '../rules';
import { DoorTrigger, RoomDef, RoomId, RoomObject, StoryFlags, TileType } from '../types';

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

export function buildNewHomeRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  const route = classifyAct5Route(flags);

  // 1. true_lab_entry (22x16)
  const trueLabEntryGrid = makeGrid(22, 16, 37, 38);
  paintRect(trueLabEntryGrid, 9, 14, 4, 2, 37); // South lift from Hotland Lab
  paintRect(trueLabEntryGrid, 20, 6, 2, 4, 37); // East to Sinks wing

  // 1b. true_lab_sinks (24x16) — Turn on all 3 sinks -> Red Key
  const trueLabSinksGrid = makeGrid(24, 16, 37, 38);
  paintRect(trueLabSinksGrid, 0, 6, 2, 4, 37); // West back to entry
  paintRect(trueLabSinksGrid, 22, 6, 2, 4, 37); // East to bedroom wing

  // 1c. true_lab_bedroom (24x16) — Check tucked-in bed sheet -> Yellow Key
  const trueLabBedroomGrid = makeGrid(24, 16, 37, 38);
  paintRect(trueLabBedroomGrid, 0, 6, 2, 4, 37); // West back to sinks
  paintRect(trueLabBedroomGrid, 22, 6, 2, 4, 37); // East to determination corridor

  // 2. true_lab_corridor (26x16) — Fan clears fog + Amalgamate -> Blue Key
  const trueLabCorrGrid = makeGrid(26, 16, 37, 38);
  paintRect(trueLabCorrGrid, 0, 6, 2, 4, 37); // West back to bedroom
  paintRect(trueLabCorrGrid, 24, 6, 2, 4, 37); // East to bathroom wing
  paintRect(trueLabCorrGrid, 5, 1, 16, 2, 38); // Upper lab equipment wall

  // 2b. true_lab_bath (24x16) — Pull shower/bathtub curtain -> Green Key
  const trueLabBathGrid = makeGrid(24, 16, 37, 38);
  paintRect(trueLabBathGrid, 0, 6, 2, 4, 37); // West back to corridor
  paintRect(trueLabBathGrid, 22, 6, 2, 4, 37); // East to power room

  // 3. true_lab_power (22x16)
  const trueLabPowerGrid = makeGrid(22, 16, 37, 38);
  paintRect(trueLabPowerGrid, 0, 6, 2, 4, 37); // West back to bath
  paintRect(trueLabPowerGrid, 9, 0, 4, 2, 37); // North elevator up to New Home

  // 4. new_home_entry (26x16)
  const newHomeEntryGrid = makeGrid(26, 16, 39, 40);
  paintRect(newHomeEntryGrid, 0, 6, 2, 4, 39); // West from Capital / True Lab lift
  paintRect(newHomeEntryGrid, 24, 6, 2, 4, 39); // East to Asgore's House
  paintRect(newHomeEntryGrid, 11, 0, 4, 2, 39); // North to Golden Flower Memory Garden
  paintRect(newHomeEntryGrid, 3, 2, 7, 2, 40); // Monumental stone arches (left)
  paintRect(newHomeEntryGrid, 16, 2, 7, 2, 40); // Monumental stone arches (right)

  // 4b. new_home_garden_memory (24x16) — Jardim das Flores Douradas (enigma opcional + memórias)
  const newHomeGardenGrid = makeGrid(24, 16, 39, 40);
  paintRect(newHomeGardenGrid, 10, 14, 4, 2, 39); // South back to New Home plaza
  paintRect(newHomeGardenGrid, 3, 3, 18, 9, 3); // Golden flowers meadow
  paintRect(newHomeGardenGrid, 10, 11, 4, 4, 39); // Stone walkway from entrance
  paintRect(newHomeGardenGrid, 10, 6, 4, 3, 39); // Central echo circle

  // 5. new_home_house (26x20)
  const newHomeHouseGrid = makeGrid(26, 20, 41, 42);
  paintRect(newHomeHouseGrid, 0, 8, 2, 4, 41); // West back to New Home plaza
  paintRect(newHomeHouseGrid, 24, 8, 2, 4, 41); // East to Royal Archive
  paintRect(newHomeHouseGrid, 11, 18, 4, 2, 41); // South stairs down to Coffins
  paintRect(newHomeHouseGrid, 6, 6, 14, 7, 43); // Amber runner rug in living room

  // 5b. new_home_library (22x16) — Arquivo Real de New Home
  const newHomeLibraryGrid = makeGrid(22, 16, 41, 42);
  paintRect(newHomeLibraryGrid, 0, 6, 2, 4, 41); // West back to Asgore's House
  paintRect(newHomeLibraryGrid, 5, 5, 12, 6, 43); // Warm archive carpet

  // 6. new_home_basement_coffins (26x16)
  const coffinsGrid = makeGrid(26, 16, 39, 40);
  paintRect(coffinsGrid, 0, 6, 2, 4, 39); // West back up to house
  paintRect(coffinsGrid, 24, 6, 2, 4, 39); // East to Judgement Hall

  // 7. judgement_hall (32x16)
  const judgeGrid = makeGrid(32, 16, 44, 45);
  paintRect(judgeGrid, 0, 6, 2, 4, 44); // West back to coffins
  paintRect(judgeGrid, 30, 6, 2, 4, 44); // East to Throne Room
  // Sunlit colonnade pillars
  for (let px = 4; px <= 26; px += 4) {
    paintRect(judgeGrid, px, 2, 1, 2, 45);
    paintRect(judgeGrid, px, 12, 1, 2, 45);
  }

  // 7b. new_home_the_end (28x14) — "The End": pausa narrativa logo ANTES da Barreira (Judgement Hall -> Throne Room -> The End -> Barrier, exclusivo True Pacifist)
  const theEndGrid = makeGrid(28, 14, 44, 45);
  paintRect(theEndGrid, 0, 5, 2, 4, 44); // West back to Throne Room
  paintRect(theEndGrid, 26, 5, 2, 4, 44); // East to The Barrier
  for (let px = 6; px <= 22; px += 8) {
    paintRect(theEndGrid, px, 1, 1, 1, 45);
    paintRect(theEndGrid, px, 12, 1, 1, 45);
  }

  // 8. throne_room (26x20)
  const throneGrid = makeGrid(26, 20, 46, 40);
  paintRect(throneGrid, 0, 8, 2, 4, 46); // West back to Judgement Hall
  paintRect(throneGrid, 11, 0, 4, 2, 46); // North archway to The End (TP) or Barrier (Neutral/Geno)

  // 9. barrier_room (24x18)
  const barrierGrid = makeGrid(24, 18, 47, 40);
  paintRect(barrierGrid, 10, 16, 4, 2, 47); // South back to Throne Room
  paintRect(barrierGrid, 10, 0, 4, 2, 47); // North exit to Surface

  // 10. surface_overlook (24x16)
  const surfaceGrid = makeGrid(24, 16, 48, 49);
  paintRect(surfaceGrid, 0, 0, 24, 4, 49); // Open sunset horizon sky above the cliff rim
  paintRect(surfaceGrid, 10, 14, 4, 2, 48); // South back to Barrier

  const newHomeEntryDoors: DoorTrigger[] = [
    {
      x: 0,
      y: 96,
      w: 18,
      h: 64,
      targetRoom: 'hotland_end_threshold',
      spawnX: 272,
      spawnY: 112,
      spawnFacing: 'left',
      ...(flags.trueLabVinesBlocked && !flags.postGameUnlocked
        ? {
            requiredFlag: 'postGameUnlocked',
            lockedMessage: 'Vinhas espessas selaram o elevador do CORE atrás de você.',
          }
        : {}),
    },
    {
      x: 398,
      y: 96,
      w: 18,
      h: 64,
      targetRoom: 'new_home_house',
      spawnX: 28,
      spawnY: 144,
      spawnFacing: 'right',
    },
    {
      x: 176,
      y: 0,
      w: 64,
      h: 18,
      targetRoom: 'new_home_garden_memory',
      spawnX: 184,
      spawnY: 204,
      spawnFacing: 'up',
    },
  ];

  const newHomeEntryObjects: RoomObject[] = [
    {
      id: 'save_new_home_entry_obj',
      x: 112,
      y: 136,
      w: 16,
      h: 16,
      solid: true,
      sprite: 'save_star',
      onInteractId: 'save_new_home_entry',
    },
    {
      id: 'new_home_vista_sign',
      x: 196,
      y: 64,
      w: 18,
      h: 18,
      solid: true,
      sprite: 'stone_plaque',
      onInteractId: 'inspect_new_home_vista',
    },
  ];

  if (flags.trueLabVinesBlocked && !flags.postGameUnlocked) {
    newHomeEntryObjects.push({
      id: 'new_home_vine_barrier',
      x: 24,
      y: 96,
      w: 18,
      h: 52,
      solid: true,
      sprite: 'vine_barrier',
      onInteractId: 'inspect_vine_barrier',
    });
  }

  if (route === 'neutral' && !flags.postGameUnlocked) {
    newHomeEntryObjects.push(
      {
        id: 'new_home_story_npc_1',
        x: 164,
        y: 116,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'town_bunny',
        onInteractId: 'talk_new_home_story_1',
      },
      {
        id: 'new_home_story_npc_2',
        x: 288,
        y: 116,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'resort_npc',
        onInteractId: 'talk_new_home_story_2',
      }
    );
  }

  if (flags.postGameUnlocked) {
    newHomeEntryObjects.push(
      {
        id: 'new_home_postgame_npc',
        x: 244,
        y: 118,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'town_bunny',
        onInteractId: 'talk_new_home_postgame_citizen',
      },
      {
        id: 'postgame_gerson_nh',
        x: 82,
        y: 164,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'gerson_npc',
        onInteractId: 'talk_postgame_gerson',
      },
      {
        id: 'postgame_mk_nh',
        x: 152,
        y: 174,
        w: 16,
        h: 18,
        solid: true,
        sprite: 'kid_monster_npc',
        onInteractId: 'talk_postgame_monster_kid',
      },
      {
        id: 'postgame_rg01_nh',
        x: 312,
        y: 78,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'rg_guard_npc',
        onInteractId: 'talk_postgame_rg_duo',
      },
      {
        id: 'postgame_rg02_nh',
        x: 336,
        y: 78,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'rg_guard_npc',
        onInteractId: 'talk_postgame_rg_duo',
      },
      {
        id: 'postgame_nicecream_nh',
        x: 208,
        y: 176,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'nicecream_npc',
        onInteractId: 'talk_postgame_nicecream',
      },
      {
        id: 'postgame_temmie_nh',
        x: 296,
        y: 176,
        w: 16,
        h: 18,
        solid: true,
        sprite: 'temmie_npc',
        onInteractId: 'talk_postgame_temmie',
      }
    );
  }

  const newHomeHouseObjects: RoomObject[] = [
    {
      id: 'asgore_fireplace',
      x: 120,
      y: 34,
      w: 36,
      h: 26,
      solid: true,
      sprite: 'fireplace',
      onInteractId: 'inspect_asgore_fireplace',
    },
    {
      id: 'asgore_bookshelf',
      x: 176,
      y: 34,
      w: 32,
      h: 24,
      solid: true,
      sprite: 'bookshelf',
      onInteractId: 'inspect_asgore_bookshelf',
    },
    {
      id: 'asgore_fridge',
      x: 286,
      y: 36,
      w: 20,
      h: 24,
      solid: true,
      sprite: 'fridge',
      onInteractId: 'inspect_asgore_kitchen',
    },
    {
      id: 'asgore_stove',
      x: 318,
      y: 38,
      w: 24,
      h: 22,
      solid: true,
      sprite: 'stove',
      onInteractId: 'inspect_asgore_kitchen',
    },
    {
      id: 'asriel_chara_bed_1',
      x: 52,
      y: 52,
      w: 22,
      h: 28,
      solid: true,
      sprite: 'bed',
      onInteractId: 'inspect_asriel_chara_beds',
    },
    {
      id: 'asriel_chara_bed_2',
      x: 84,
      y: 52,
      w: 22,
      h: 28,
      solid: true,
      sprite: 'bed',
      onInteractId: 'inspect_asriel_chara_beds',
    },
    {
      id: 'asgore_mirror_crack',
      x: 240,
      y: 42,
      w: 22,
      h: 22,
      solid: false,
      sprite: 'crack_lore',
      onInteractId: 'inspect_asgore_mirror',
    },
    {
      id: 'new_home_gear_pickup',
      x: 68,
      y: 100,
      w: 16,
      h: 16,
      solid: false,
      sprite: 'knife_sparkle',
      hiddenIfFlag: 'newHomeGearTaken',
      onInteractId: 'pickup_new_home_gear',
    },
  ];

  if (route === 'neutral' && !flags.postGameUnlocked) {
    newHomeHouseObjects.push({
      id: 'new_home_story_npc_3',
      x: 212,
      y: 168,
      w: 18,
      h: 20,
      solid: true,
      sprite: 'town_bear',
      onInteractId: 'talk_new_home_story_3',
    });
  }

  if (flags.postGameUnlocked) {
    newHomeHouseObjects.push(
      {
        id: 'postgame_grillby_nh',
        x: 262,
        y: 116,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'grillby_npc',
        onInteractId: 'talk_postgame_grillby',
      },
      {
        id: 'postgame_muffet_nh',
        x: 310,
        y: 116,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'muffet_npc',
        onInteractId: 'talk_postgame_muffet',
      },
      {
        id: 'postgame_napsta_nh',
        x: 112,
        y: 214,
        w: 16,
        h: 20,
        solid: true,
        sprite: 'napstablook',
        onInteractId: 'talk_postgame_napstablook',
      },
      {
        id: 'postgame_mad_dummy_nh',
        x: 286,
        y: 214,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'mad_dummy_npc',
        onInteractId: 'talk_postgame_mad_dummy',
      },
      {
        id: 'postgame_burgerpants_nh',
        x: 332,
        y: 214,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'burgerpants_npc',
        onInteractId: 'talk_postgame_burgerpants',
      }
    );
  }

  const throneObjects: RoomObject[] = [
    {
      id: 'save_throne_room_obj',
      x: 64,
      y: 146,
      w: 16,
      h: 16,
      solid: true,
      sprite: 'save_star',
      onInteractId: 'save_throne_room',
    },
    {
      id: 'asgore_throne_seat',
      x: 248,
      y: 54,
      w: 32,
      h: 28,
      solid: true,
      sprite: 'throne',
      onInteractId: 'inspect_king_throne',
    },
  ];

  if (!flags.asgoreDefeated && !flags.barrierBroken) {
    throneObjects.push({
      id: 'asgore_throne_npc',
      x: 196,
      y: 106,
      w: 24,
      h: 28,
      solid: true,
      sprite: 'asgore_npc',
      onInteractId: 'talk_asgore_throne',
    });
  }

  if (flags.postGameUnlocked) {
    throneObjects.push(
      {
        id: 'postgame_toriel_throne',
        x: 120,
        y: 104,
        w: 20,
        h: 24,
        solid: true,
        sprite: 'toriel',
        onInteractId: 'talk_postgame_toriel',
      },
      {
        id: 'postgame_asgore_throne',
        x: 152,
        y: 96,
        w: 24,
        h: 28,
        solid: true,
        sprite: 'asgore_npc',
        onInteractId: 'talk_postgame_asgore',
      },
      {
        id: 'postgame_blue_throne',
        x: 248,
        y: 108,
        w: 16,
        h: 20,
        solid: true,
        sprite: 'blue_npc',
        onInteractId: 'talk_postgame_blue',
      },
      {
        id: 'postgame_zack_throne',
        x: 274,
        y: 106,
        w: 16,
        h: 22,
        solid: true,
        sprite: 'zack_npc',
        onInteractId: 'talk_postgame_zack',
      },
      {
        id: 'postgame_undyne_throne',
        x: 256,
        y: 148,
        w: 18,
        h: 24,
        solid: true,
        sprite: 'undyne_npc',
        onInteractId: 'talk_postgame_undyne',
      },
      {
        id: 'postgame_alphys_throne',
        x: 286,
        y: 148,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'alphys_npc',
        onInteractId: 'talk_postgame_alphys',
      },
      {
        id: 'postgame_mettaton_throne',
        x: 326,
        y: 112,
        w: 18,
        h: 26,
        solid: true,
        sprite: 'mettaton_ex_npc',
        onInteractId: 'talk_postgame_mettaton',
      },
      {
        id: 'postgame_bratty_throne',
        x: 110,
        y: 214,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'bratty_npc',
        onInteractId: 'talk_postgame_bratty_catty',
      },
      {
        id: 'postgame_catty_throne',
        x: 136,
        y: 214,
        w: 18,
        h: 22,
        solid: true,
        sprite: 'catty_npc',
        onInteractId: 'talk_postgame_bratty_catty',
      },
      {
        id: 'postgame_doggo_throne',
        x: 286,
        y: 214,
        w: 18,
        h: 20,
        solid: true,
        sprite: 'doggo_npc',
        onInteractId: 'talk_postgame_dogs',
      },
      {
        id: 'postgame_dogs_couple_throne',
        x: 316,
        y: 214,
        w: 22,
        h: 20,
        solid: true,
        sprite: 'dogs_couple_npc',
        onInteractId: 'talk_postgame_dogs',
      },
      {
        id: 'postgame_greater_dog_throne',
        x: 350,
        y: 210,
        w: 22,
        h: 24,
        solid: true,
        sprite: 'greater_dog_npc',
        onInteractId: 'talk_postgame_dogs',
      }
    );
  }

  const barrierObjects: RoomObject[] = [
    {
      id: 'soul_capsule_1',
      x: 78,
      y: 78,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
    {
      id: 'soul_capsule_2',
      x: 78,
      y: 120,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
    {
      id: 'soul_capsule_3',
      x: 78,
      y: 162,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
    {
      id: 'soul_capsule_4',
      x: 286,
      y: 78,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
    {
      id: 'soul_capsule_5',
      x: 286,
      y: 120,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
    {
      id: 'soul_capsule_6',
      x: 286,
      y: 162,
      w: 18,
      h: 22,
      solid: true,
      sprite: 'soul_capsule',
      onInteractId: 'inspect_soul_capsules',
    },
  ];

  if (!flags.barrierBroken) {
    barrierObjects.push({
      id: 'the_barrier_portal',
      x: 132,
      y: 26,
      w: 118,
      h: 24,
      solid: true,
      sprite: 'barrier_portal',
      onInteractId: 'inspect_the_barrier',
    });
  }

  if (!flags.asgoreDefeated && !flags.barrierBroken) {
    barrierObjects.push({
      id: 'asgore_barrier_npc',
      x: 180,
      y: 96,
      w: 24,
      h: 28,
      solid: true,
      sprite: 'asgore_npc',
      onInteractId: 'barrier_asgore_confrontation',
    });
  }

  return {
    true_lab_entry: {
      id: 'true_lab_entry',
      name: 'True Lab — Elevador Escuro',
      width: 22,
      height: 16,
      tiles: trueLabEntryGrid,
      music: 'true_lab',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'hotland_lab',
          spawnX: 184,
          spawnY: 56,
          spawnFacing: 'down',
        },
        {
          x: 334,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_sinks',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_true_lab_entry_obj',
          x: 84,
          y: 136,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_true_lab_entry',
        },
        {
          id: 'true_lab_note_1',
          x: 102,
          y: 44,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_true_lab_entry_1',
        },
        {
          id: 'true_lab_tapes',
          x: 204,
          y: 44,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_true_lab_tapes',
        },
        {
          id: 'true_lab_vending',
          x: 268,
          y: 44,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'interact_true_lab_vending',
        },
        {
          id: 'true_lab_entry_crack',
          x: 168,
          y: 116,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_true_lab_crack',
        },
      ],
      triggers: [
        {
          id: 'true_lab_arrival_trigger',
          x: 120,
          y: 168,
          w: 112,
          h: 44,
          onceFlag: 'trueLabEntered',
          eventId: 'true_lab_arrival',
        },
      ],
    },

    true_lab_sinks: {
      id: 'true_lab_sinks',
      name: 'True Lab — Sala das Pias',
      width: 24,
      height: 16,
      tiles: trueLabSinksGrid,
      music: 'true_lab',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_entry',
          spawnX: 300,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_bedroom',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'trueLabRedKey',
          lockedMessage: 'A porta vermelha está trancada. Ligue as três pias para encontrar a Chave Vermelha!',
        },
      ],
      objects: [
        {
          id: 'tl_sink_1',
          x: 92,
          y: 44,
          w: 24,
          h: 20,
          solid: true,
          sprite: flags.trueLabSink1 ? 'switch_on' : 'sink',
          onInteractId: 'use_tl_sink_1',
        },
        {
          id: 'tl_sink_2',
          x: 168,
          y: 44,
          w: 24,
          h: 20,
          solid: true,
          sprite: flags.trueLabSink2 ? 'switch_on' : 'sink',
          onInteractId: 'use_tl_sink_2',
        },
        {
          id: 'tl_sink_3',
          x: 244,
          y: 44,
          w: 24,
          h: 20,
          solid: true,
          sprite: flags.trueLabSink3 ? 'switch_on' : 'sink',
          onInteractId: 'use_tl_sink_3',
        },
        {
          id: 'tl_sinks_note',
          x: 92,
          y: 152,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_tl_sinks_log',
        },
      ],
      triggers: [],
    },

    true_lab_bedroom: {
      id: 'true_lab_bedroom',
      name: 'True Lab — Dormitório dos Pacientes',
      width: 24,
      height: 16,
      tiles: trueLabBedroomGrid,
      music: 'true_lab',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_sinks',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_corridor',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'trueLabYellowKey',
          lockedMessage: 'A porta amarela exige a Chave Amarela escondida entre as camas.',
        },
      ],
      objects: [
        {
          id: 'tl_bed_1',
          x: 84,
          y: 52,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_tl_bed_empty',
        },
        {
          id: 'tl_bed_2',
          x: 160,
          y: 52,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_tl_bed_key',
        },
        {
          id: 'tl_bed_3',
          x: 236,
          y: 52,
          w: 24,
          h: 32,
          solid: true,
          sprite: 'bed',
          onInteractId: 'inspect_tl_bed_creepy',
        },
        {
          id: 'tl_bed_log',
          x: 160,
          y: 160,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_tl_bedroom_log',
        },
        {
          id: 'tl_hidden_console',
          x: 312,
          y: 160,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_tl_secret_console',
        },
      ],
      triggers: [],
    },

    true_lab_corridor: {
      id: 'true_lab_corridor',
      name: 'True Lab — Galeria da Determinação',
      width: 26,
      height: 16,
      tiles: trueLabCorrGrid,
      music: 'true_lab',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_bedroom',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_bath',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: flags.trueLabFanCleared ? 'amalgamateDone' : 'trueLabFanCleared',
          lockedMessage: flags.trueLabFanCleared
            ? 'Uma forma instável e branca ronda o corredor adiante.'
            : 'Uma névoa densa bloqueia a galeria! Ative o ventilador na parede para dissipar a fumaça.',
        },
      ],
      objects: [
        {
          id: 'true_lab_fan_switch',
          x: 56,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.trueLabFanCleared ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'toggle_tl_fan',
        },
        {
          id: 'true_lab_vat_1',
          x: 112,
          y: 52,
          w: 22,
          h: 26,
          solid: true,
          sprite: 'lab_vat',
          onInteractId: 'inspect_true_lab_dt_logs',
        },
        {
          id: 'true_lab_vat_2',
          x: 178,
          y: 52,
          w: 22,
          h: 26,
          solid: true,
          sprite: 'lab_vat',
          onInteractId: 'inspect_true_lab_flowey_log',
        },
        {
          id: 'true_lab_amalgamate_npc',
          x: 262,
          y: 108,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'amalgamate_npc',
          hiddenIfFlag: 'amalgamateDone',
          onInteractId: 'amalgamate_encounter',
        },
        {
          id: 'true_lab_amalgamate_post',
          x: 262,
          y: 78,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'amalgamate_npc',
          shownIfFlag: 'amalgamateDone',
          onInteractId: 'talk_amalgamate_pacified',
        },
      ],
      triggers: [
        {
          id: 'amalgamate_corridor_trigger',
          x: 204,
          y: 48,
          w: 44,
          h: 176,
          onceFlag: 'amalgamateTriggered',
          eventId: 'amalgamate_encounter',
        },
      ],
    },

    true_lab_bath: {
      id: 'true_lab_bath',
      name: 'True Lab — Banheiro dos Fundos',
      width: 24,
      height: 16,
      tiles: trueLabBathGrid,
      music: 'true_lab',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_corridor',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_power',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'trueLabGreenKey',
          lockedMessage: 'O leitor verde exige a Chave Verde. Examine a cortina da banheira!',
        },
      ],
      objects: [
        {
          id: 'tl_bath_curtain',
          x: 180,
          y: 48,
          w: 26,
          h: 28,
          solid: true,
          sprite: flags.trueLabGreenKey ? 'sink' : 'pillar',
          onInteractId: 'inspect_tl_bathtub',
        },
        {
          id: 'tl_bath_fridge',
          x: 92,
          y: 46,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_tl_blue_key_fridge',
        },
        {
          id: 'tl_bath_monitor',
          x: 260,
          y: 152,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_tl_bath_log',
        },
      ],
      triggers: [],
    },

    true_lab_power: {
      id: 'true_lab_power',
      name: 'True Lab — Sala do Gerador',
      width: 22,
      height: 16,
      tiles: trueLabPowerGrid,
      music: 'true_lab',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_bath',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'new_home_entry',
          spawnX: 44,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'trueLabPowerRestored',
          lockedMessage: 'O elevador de emergência está sem energia. Ligue o gerador central!',
        },
      ],
      objects: [
        {
          id: 'save_true_lab_power_obj',
          x: 64,
          y: 148,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_true_lab_power',
        },
        {
          id: 'true_lab_generator_obj',
          x: 164,
          y: 108,
          w: 24,
          h: 24,
          solid: true,
          sprite: 'power_generator',
          onInteractId: 'interact_true_lab_generator',
        },
        {
          id: 'true_lab_final_console',
          x: 92,
          y: 48,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_true_lab_final_log',
        },
        {
          id: 'true_lab_new_home_elevator',
          x: 162,
          y: 22,
          w: 28,
          h: 28,
          solid: true,
          sprite: 'elevator_door',
          onInteractId: 'enter_true_lab_elevator',
        },
      ],
      triggers: [],
    },

    new_home_entry: {
      id: 'new_home_entry',
      name: 'New Home — A Capital',
      width: 26,
      height: 16,
      tiles: newHomeEntryGrid,
      music: 'new_home',
      doors: newHomeEntryDoors,
      objects: newHomeEntryObjects,
      triggers: [
        {
          id: 'new_home_arrival_trigger',
          x: 72,
          y: 80,
          w: 44,
          h: 96,
          onceFlag: 'newHomeEntered',
          eventId: 'new_home_arrival',
        },
        ...(route === 'true_pacifist' && !flags.postGameUnlocked
          ? [
              {
                id: 'nh_story_1_trigger',
                x: 158,
                y: 88,
                w: 36,
                h: 88,
                eventId: 'nh_story_1',
              },
              {
                id: 'nh_story_2_trigger',
                x: 284,
                y: 88,
                w: 36,
                h: 88,
                eventId: 'nh_story_2',
              },
            ]
          : []),
      ],
    },

    new_home_garden_memory: {
      id: 'new_home_garden_memory',
      name: 'New Home — Jardim das Flores Douradas',
      width: 24,
      height: 16,
      tiles: newHomeGardenGrid,
      music: 'new_home',
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'new_home_entry',
          spawnX: 196,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'nh_garden_sign',
          x: 184,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'stone_plaque',
          onInteractId: 'inspect_nh_garden_sign',
        },
        {
          id: 'nh_flower_1',
          x: 84,
          y: 92,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.nhFlower1 ? 'switch_on' : 'flower_vase',
          onInteractId: 'touch_nh_flower_1',
        },
        {
          id: 'nh_flower_2',
          x: 184,
          y: 64,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.nhFlower2 ? 'switch_on' : 'flower_vase',
          onInteractId: 'touch_nh_flower_2',
        },
        {
          id: 'nh_flower_3',
          x: 284,
          y: 92,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.nhFlower3 ? 'switch_on' : 'flower_vase',
          onInteractId: 'touch_nh_flower_3',
        },
        {
          id: 'nh_garden_bench',
          x: 124,
          y: 162,
          w: 24,
          h: 18,
          solid: true,
          sprite: 'garden_bench',
          onInteractId: 'inspect_nh_garden_bench',
        },
        {
          id: 'nh_garden_crack',
          x: 246,
          y: 158,
          w: 22,
          h: 22,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_nh_garden_crack',
        },
      ],
      triggers: [],
    },

    new_home_house: {
      id: 'new_home_house',
      name: 'New Home — Casa de Asgore',
      width: 26,
      height: 20,
      tiles: newHomeHouseGrid,
      music: 'new_home',
      doors: [
        {
          x: 0,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'new_home_entry',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'new_home_library',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 176,
          y: 302,
          w: 64,
          h: 18,
          targetRoom: 'new_home_basement_coffins',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: newHomeHouseObjects,
      triggers:
        route === 'true_pacifist' && !flags.postGameUnlocked
          ? [
              {
                id: 'nh_story_3_trigger',
                x: 144,
                y: 112,
                w: 42,
                h: 56,
                eventId: 'nh_story_3',
              },
              {
                id: 'nh_story_4_trigger',
                x: 220,
                y: 184,
                w: 42,
                h: 64,
                eventId: 'nh_story_4',
              },
            ]
          : [],
    },

    new_home_library: {
      id: 'new_home_library',
      name: 'New Home — Arquivo Real',
      width: 22,
      height: 16,
      tiles: newHomeLibraryGrid,
      music: 'new_home',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'new_home_house',
          spawnX: 366,
          spawnY: 144,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'nh_lib_souls_shelf',
          x: 72,
          y: 44,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_nh_lib_souls',
        },
        {
          id: 'nh_lib_war_shelf',
          x: 148,
          y: 44,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_nh_lib_war',
        },
        {
          id: 'nh_lib_science_shelf',
          x: 232,
          y: 44,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_nh_lib_science',
        },
        {
          id: 'nh_lib_desk',
          x: 152,
          y: 120,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'inspect_nh_lib_letters',
        },
        {
          id: 'nh_lib_secret',
          x: 268,
          y: 140,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'nhArchiveRewardTaken',
          onInteractId: 'pickup_nh_archive_reward',
        },
      ],
      triggers: [],
    },

    new_home_basement_coffins: {
      id: 'new_home_basement_coffins',
      name: 'New Home — Subsolo dos Caixões',
      width: 26,
      height: 16,
      tiles: coffinsGrid,
      music: 'new_home',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'new_home_house',
          spawnX: 196,
          spawnY: 274,
          spawnFacing: 'up',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'judgement_hall',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_coffins_hall_obj',
          x: 68,
          y: 146,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_coffins_hall',
        },
        {
          id: 'coffin_1',
          x: 108,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_2',
          x: 144,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_3',
          x: 180,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_4',
          x: 216,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_5',
          x: 252,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_6',
          x: 288,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffins_other',
        },
        {
          id: 'coffin_7_chara',
          x: 328,
          y: 52,
          w: 22,
          h: 32,
          solid: true,
          sprite: 'coffin',
          onInteractId: 'inspect_coffin_chara',
        },
      ],
      triggers:
        route === 'true_pacifist' && !flags.postGameUnlocked
          ? [
              {
                id: 'nh_story_5_trigger',
                x: 144,
                y: 96,
                w: 38,
                h: 72,
                eventId: 'nh_story_5',
              },
              {
                id: 'nh_story_6_trigger',
                x: 294,
                y: 96,
                w: 38,
                h: 72,
                eventId: 'nh_story_6',
              },
            ]
          : [],
    },

    judgement_hall: {
      id: 'judgement_hall',
      name: 'O Último Corredor — Sala do Julgamento',
      width: 32,
      height: 16,
      tiles: judgeGrid,
      music: 'judgement',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'new_home_basement_coffins',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 494,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'throne_room',
          spawnX: 28,
          spawnY: 144,
          spawnFacing: 'right',
          requiredFlag: 'judgementDone',
          lockedMessage: 'O peso de cada escolha ainda aguarda no centro deste corredor.',
        },
      ],
      objects: [
        ...(flags.blueBossKilled
          ? []
          : [
              {
                id: 'blue_judgement_npc',
                x: 344,
                y: 114,
                w: 16,
                h: 20,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: flags.judgementDone
                  ? 'talk_blue_post_judgement'
                  : 'judgement_hall_confrontation',
              },
            ]),
      ],
      triggers: [
        {
          id: 'judgement_hall_trigger',
          x: 288,
          y: 48,
          w: 44,
          h: 160,
          onceFlag: 'judgementTriggered',
          eventId: 'judgement_hall_confrontation',
        },
      ],
    },

    new_home_the_end: {
      id: 'new_home_the_end',
      name: 'The End',
      width: 28,
      height: 14,
      tiles: theEndGrid,
      music: 'his_theme',
      doors: [
        {
          x: 0,
          y: 80,
          w: 18,
          h: 64,
          targetRoom: 'throne_room',
          spawnX: 196,
          spawnY: 36,
          spawnFacing: 'down',
        },
        {
          x: 430,
          y: 80,
          w: 18,
          h: 64,
          targetRoom: 'barrier_room',
          spawnX: 182,
          spawnY: 236,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'save_the_end_obj',
          x: 216,
          y: 104,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_the_end',
        },
      ],
      triggers: [
        {
          id: 'the_end_arrival_trigger',
          x: 56,
          y: 64,
          w: 44,
          h: 96,
          onceFlag: 'theEndEntered',
          eventId: 'the_end_arrival',
        },
      ],
    },

    throne_room: {
      id: 'throne_room',
      name: 'Sala do Trono — Jardim Dourado',
      width: 26,
      height: 20,
      tiles: throneGrid,
      music: 'new_home',
      doors: [
        {
          x: 0,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'judgement_hall',
          spawnX: 462,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 176,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: route === 'true_pacifist' ? 'new_home_the_end' : 'barrier_room',
          spawnX: route === 'true_pacifist' ? 28 : 182,
          spawnY: route === 'true_pacifist' ? 104 : 236,
          spawnFacing: route === 'true_pacifist' ? 'right' : 'up',
        },
      ],
      objects: throneObjects,
      triggers: [],
    },

    barrier_room: {
      id: 'barrier_room',
      name: 'A Barreira',
      width: 24,
      height: 18,
      tiles: barrierGrid,
      music: flags.barrierBroken ? 'his_theme' : 'tense',
      doors: [
        {
          x: 160,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: route === 'true_pacifist' ? 'new_home_the_end' : 'throne_room',
          spawnX: route === 'true_pacifist' ? 404 : 196,
          spawnY: route === 'true_pacifist' ? 104 : 36,
          spawnFacing: route === 'true_pacifist' ? 'left' : 'down',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'surface_overlook',
          spawnX: 184,
          spawnY: 204,
          spawnFacing: 'up',
          requiredFlag: 'barrierBroken',
          lockedMessage: 'A Barreira ainda bloqueia o caminho para o mundo lá fora.',
        },
      ],
      objects: barrierObjects,
      triggers: [
        {
          id: 'barrier_asgore_trigger',
          x: 108,
          y: 140,
          w: 168,
          h: 44,
          onceFlag: 'asgoreBossTriggered',
          eventId: 'barrier_asgore_confrontation',
        },
      ],
    },

    surface_overlook: {
      id: 'surface_overlook',
      name: 'A Superfície — Pôr do Sol',
      width: 24,
      height: 16,
      tiles: surfaceGrid,
      music: 'surface_sunset',
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'barrier_room',
          spawnX: 182,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'surface_toriel_npc',
          x: 112,
          y: 78,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'toriel',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        {
          id: 'surface_asgore_npc',
          x: 146,
          y: 74,
          w: 24,
          h: 28,
          solid: true,
          sprite: 'asgore_npc',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        {
          id: 'surface_blue_npc',
          x: 202,
          y: 80,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        {
          id: 'surface_zack_npc',
          x: 228,
          y: 78,
          w: 16,
          h: 22,
          solid: true,
          sprite: 'zack_npc',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        {
          id: 'surface_undyne_npc',
          x: 256,
          y: 76,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        {
          id: 'surface_alphys_npc',
          x: 284,
          y: 80,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'alphys_npc',
          onInteractId: 'trigger_surface_sunset_finale',
        },
        // V3.8: Humanos reais exploráveis na superfície — somente após a Barreira ser destruída na Verdadeira Pacifista!
        ...(route === 'true_pacifist' && flags.barrierBroken
          ? [
              {
                id: 'surface_human_traveler',
                x: 42,
                y: 120,
                w: 16,
                h: 22,
                solid: true,
                sprite: 'human_npc_0' as const,
                onInteractId: 'talk_surface_human_traveler',
              },
              {
                id: 'surface_human_cautious',
                x: 78,
                y: 166,
                w: 16,
                h: 22,
                solid: true,
                sprite: 'human_npc_1' as const,
                onInteractId: 'talk_surface_human_cautious',
              },
              {
                id: 'surface_human_kid_a',
                x: 284,
                y: 158,
                w: 14,
                h: 20,
                solid: true,
                sprite: 'human_npc_2' as const,
                onInteractId: 'talk_surface_human_kid',
              },
              {
                id: 'surface_mk_npc',
                x: 312,
                y: 160,
                w: 16,
                h: 18,
                solid: true,
                sprite: 'kid_monster_npc' as const,
                onInteractId: 'talk_surface_mk_friends',
              },
              {
                id: 'surface_human_guard_chat',
                x: 316,
                y: 118,
                w: 16,
                h: 22,
                solid: true,
                sprite: 'human_npc_3' as const,
                onInteractId: 'talk_surface_human_worker',
              },
              {
                id: 'surface_rg_npc',
                x: 342,
                y: 118,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'rg_guard_npc' as const,
                onInteractId: 'talk_surface_rg_human',
              },
              {
                id: 'surface_human_family',
                x: 132,
                y: 186,
                w: 16,
                h: 22,
                solid: true,
                sprite: 'human_npc_4' as const,
                onInteractId: 'talk_surface_human_family',
              },
              {
                id: 'surface_human_photographer',
                x: 232,
                y: 184,
                w: 16,
                h: 22,
                solid: true,
                sprite: 'human_npc_5' as const,
                onInteractId: 'talk_surface_human_curious',
              },
            ]
          : []),
      ],
      triggers: [
        {
          id: 'surface_sunset_trigger',
          x: 100,
          y: 114,
          w: 184,
          h: 48,
          onceFlag: 'surfaceSunsetDone',
          eventId: 'surface_sunset_arrival',
        },
      ],
    },
  };
}
