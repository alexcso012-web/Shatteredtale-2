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
  paintRect(trueLabEntryGrid, 20, 6, 2, 4, 37); // East to True Lab corridor

  // 2. true_lab_corridor (26x16)
  const trueLabCorrGrid = makeGrid(26, 16, 37, 38);
  paintRect(trueLabCorrGrid, 0, 6, 2, 4, 37); // West back
  paintRect(trueLabCorrGrid, 24, 6, 2, 4, 37); // East to power room
  paintRect(trueLabCorrGrid, 5, 1, 16, 2, 38); // Upper lab equipment wall

  // 3. true_lab_power (22x16)
  const trueLabPowerGrid = makeGrid(22, 16, 37, 38);
  paintRect(trueLabPowerGrid, 0, 6, 2, 4, 37); // West back
  paintRect(trueLabPowerGrid, 9, 0, 4, 2, 37); // North elevator up to New Home

  // 4. new_home_entry (26x16)
  const newHomeEntryGrid = makeGrid(26, 16, 39, 40);
  paintRect(newHomeEntryGrid, 0, 6, 2, 4, 39); // West from Capital / True Lab lift
  paintRect(newHomeEntryGrid, 24, 6, 2, 4, 39); // East to Asgore's House
  paintRect(newHomeEntryGrid, 3, 2, 20, 2, 40); // Monumental stone arches

  // 5. new_home_house (26x20)
  const newHomeHouseGrid = makeGrid(26, 20, 41, 42);
  paintRect(newHomeHouseGrid, 0, 8, 2, 4, 41); // West back to New Home plaza
  paintRect(newHomeHouseGrid, 11, 18, 4, 2, 41); // South stairs down to Coffins
  paintRect(newHomeHouseGrid, 6, 6, 14, 7, 43); // Amber runner rug in living room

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

  // 8. throne_room (26x20)
  const throneGrid = makeGrid(26, 20, 46, 40);
  paintRect(throneGrid, 0, 8, 2, 4, 46); // West back to Judgement Hall
  paintRect(throneGrid, 11, 0, 4, 2, 46); // North archway to The Barrier

  // 9. barrier_room (24x18)
  const barrierGrid = makeGrid(24, 18, 47, 40);
  paintRect(barrierGrid, 10, 16, 4, 2, 47); // South back to Throne Room
  paintRect(barrierGrid, 10, 0, 4, 2, 47); // North exit to Surface

  // 10. surface_overlook (24x16)
  const surfaceGrid = makeGrid(24, 16, 48, 49);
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
      sprite: 'sign',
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
    newHomeEntryObjects.push({
      id: 'new_home_postgame_npc',
      x: 244,
      y: 118,
      w: 18,
      h: 20,
      solid: true,
      sprite: 'town_bunny',
      onInteractId: 'talk_new_home_postgame_citizen',
    });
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
          targetRoom: 'true_lab_corridor',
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
          targetRoom: 'true_lab_entry',
          spawnX: 300,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'true_lab_power',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'amalgamateDone',
          lockedMessage: 'Uma forma instável e branca ronda o corredor adiante.',
        },
      ],
      objects: [
        {
          id: 'true_lab_vat_1',
          x: 84,
          y: 52,
          w: 22,
          h: 26,
          solid: true,
          sprite: 'lab_vat',
          onInteractId: 'inspect_true_lab_dt_logs',
        },
        {
          id: 'true_lab_vat_2',
          x: 162,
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
          targetRoom: 'true_lab_corridor',
          spawnX: 368,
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
      ],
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
      triggers: [],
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
          targetRoom: 'barrier_room',
          spawnX: 182,
          spawnY: 236,
          spawnFacing: 'up',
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
          targetRoom: 'throne_room',
          spawnX: 196,
          spawnY: 36,
          spawnFacing: 'down',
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
