import { canUnlockBlueUndyneDate } from '../rules';
import { RoomDef, RoomId, StoryFlags, TileType } from '../types';

function makeGrid(w: number, h: number, fill: TileType = 29, border: TileType = 31): TileType[][] {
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

export function buildHotlandRooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  // 1. hotland_entry (24x16)
  const entryGrid = makeGrid(24, 16, 29, 31);
  paintRect(entryGrid, 0, 6, 2, 4, 29); // West from waterfall_hotland_gate
  paintRect(entryGrid, 22, 6, 2, 4, 29); // East to Alphys's Lab
  paintRect(entryGrid, 3, 1, 18, 4, 30); // Upper magma moat
  paintRect(entryGrid, 3, 11, 18, 4, 30); // Lower magma moat
  paintRect(entryGrid, 9, 5, 6, 6, 29); // Central observation platform
  paintRect(entryGrid, 6, 7, 3, 2, 32); // Catwalk grates
  paintRect(entryGrid, 15, 7, 3, 2, 32);

  // 2. hotland_lab (24x18)
  const labGrid = makeGrid(24, 18, 29, 31);
  paintRect(labGrid, 0, 8, 2, 4, 29); // West back to entry
  paintRect(labGrid, 22, 8, 2, 4, 29); // East to vent corridor
  paintRect(labGrid, 5, 5, 14, 8, 34); // Lab tiled center floor
  paintRect(labGrid, 10, 1, 4, 2, 31); // Upper lab partition backdrop
  paintRect(labGrid, 11, 1, 2, 2, 34); // Bathroom / True Lab elevator alcove

  // 3. hotland_vent_corridor (28x16)
  const ventGrid = makeGrid(28, 16, 29, 31);
  paintRect(ventGrid, 0, 6, 2, 4, 29); // West to lab
  paintRect(ventGrid, 26, 6, 2, 4, 29); // East to cooking studio
  paintRect(ventGrid, 3, 1, 16, 3, 30); // Lava upper
  paintRect(ventGrid, 3, 12, 16, 3, 30); // Lava lower
  paintRect(ventGrid, 5, 6, 4, 4, 32); // Vent platform 1
  paintRect(ventGrid, 11, 5, 5, 6, 32); // Vent platform 2
  paintRect(ventGrid, 12, 2, 3, 2, 28); // Monochrome floor alcove for optional Gaster door
  paintRect(ventGrid, 20, 1, 1, 14, 31); // Security bulkhead
  const lasersOpen = Boolean(flags.ventPuzzleSolved || flags.hotlandLasersDisabled);
  paintRect(ventGrid, 20, 6, 1, 4, lasersOpen ? 29 : 33); // Laser gate

  // 4. hotland_cooking_studio (24x16)
  const cookingGrid = makeGrid(24, 16, 34, 31);
  paintRect(cookingGrid, 0, 6, 2, 4, 29); // West
  paintRect(cookingGrid, 22, 6, 2, 4, 29); // East
  paintRect(cookingGrid, 7, 3, 10, 9, 29); // Stage floor

  // 5. hotland_guards_bridge (26x15)
  const guardsGrid = makeGrid(26, 15, 30, 31);
  paintRect(guardsGrid, 0, 6, 3, 4, 29); // West platform
  paintRect(guardsGrid, 23, 6, 3, 4, 29); // East platform
  paintRect(guardsGrid, 3, 6, 20, 4, 32); // Long metal bridge over lava

  // 6. hotland_news_studio (24x16)
  const newsGrid = makeGrid(24, 16, 29, 31);
  paintRect(newsGrid, 0, 6, 2, 4, 29); // West
  paintRect(newsGrid, 22, 6, 2, 4, 29); // East
  paintRect(newsGrid, 5, 4, 14, 8, 34); // Studio broadcast carpet

  // 7. hotland_muffet_lair (26x16)
  const muffetGrid = makeGrid(26, 16, 29, 31);
  paintRect(muffetGrid, 0, 6, 2, 4, 29); // West
  paintRect(muffetGrid, 24, 6, 2, 4, 29); // East to MTT Resort
  paintRect(muffetGrid, 6, 3, 14, 10, 34); // Dark violet web hall

  // 8. mtt_resort_lobby (28x20)
  const resortGrid = makeGrid(28, 20, 34, 31);
  paintRect(resortGrid, 0, 9, 2, 4, 34); // West from Muffet
  paintRect(resortGrid, 7, 0, 4, 2, 34); // North to Starlit Terrace (Blue & Undyne Date spot)
  paintRect(resortGrid, 26, 9, 2, 4, 35); // East to CORE Entrance
  paintRect(resortGrid, 10, 7, 8, 6, 29); // Fountain plaza inlay

  // 9. hotland_date_terrace (22x16)
  const terraceGrid = makeGrid(22, 16, 34, 31);
  paintRect(terraceGrid, 9, 14, 4, 2, 34); // South back to Resort
  paintRect(terraceGrid, 2, 1, 18, 3, 30); // Scenic distant Hotland glow below balcony
  paintRect(terraceGrid, 5, 5, 12, 7, 29); // Terrace lounge deck

  // 10. core_entrance (24x18)
  const coreEntryGrid = makeGrid(24, 18, 35, 36);
  paintRect(coreEntryGrid, 0, 7, 2, 4, 35); // West back to Resort
  paintRect(coreEntryGrid, 5, 0, 4, 2, 35); // North-West branch
  paintRect(coreEntryGrid, 15, 0, 4, 2, 35); // North-East branch
  paintRect(coreEntryGrid, 22, 7, 2, 4, 35); // East to CORE Nexus

  // 11. core_branch_west (22x16)
  const coreWestGrid = makeGrid(22, 16, 35, 36);
  paintRect(coreWestGrid, 8, 14, 4, 2, 35); // South back to CORE entrance
  paintRect(coreWestGrid, 4, 3, 14, 3, 36); // Conduit wall with central gap
  paintRect(coreWestGrid, 9, 3, 4, 3, 35);

  // 12. core_branch_east (22x16)
  const coreEastGrid = makeGrid(22, 16, 35, 36);
  paintRect(coreEastGrid, 8, 14, 4, 2, 35); // South back to CORE entrance
  paintRect(coreEastGrid, 3, 4, 5, 7, 30); // Cooling magma pit
  paintRect(coreEastGrid, 14, 4, 5, 7, 30);
  paintRect(coreEastGrid, 8, 4, 6, 8, 35); // Central catwalk

  // 13. core_puzzle_nexus (24x18)
  const coreNexusGrid = makeGrid(24, 18, 35, 36);
  paintRect(coreNexusGrid, 0, 7, 2, 4, 35); // West
  paintRect(coreNexusGrid, 22, 7, 2, 4, 35); // East
  paintRect(coreNexusGrid, 19, 1, 1, 16, 36); // Vault partition
  paintRect(coreNexusGrid, 19, 7, 1, 4, flags.corePuzzleSolved ? 35 : 33); // Elevator lock laser

  // 14. core_final_corridor (26x16)
  const coreFinalGrid = makeGrid(26, 16, 35, 36);
  paintRect(coreFinalGrid, 0, 6, 2, 4, 35); // West
  paintRect(coreFinalGrid, 24, 6, 2, 4, 35); // East
  paintRect(coreFinalGrid, 8, 3, 10, 10, 34); // Star spotlight stage

  // 15. hotland_end_threshold (20x15)
  const endGrid = makeGrid(20, 15, 35, 36);
  paintRect(endGrid, 0, 6, 2, 4, 35); // West back to stage
  paintRect(endGrid, 14, 5, 4, 5, 12); // Grand threshold toward New Home (Act 5)

  return {
    hotland_entry: {
      id: 'hotland_entry',
      name: 'Hotland — Entrada Vulcânica',
      width: 24,
      height: 16,
      tiles: entryGrid,
      music: 'hotland',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'waterfall_hotland_gate',
          spawnX: 300,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_lab',
          spawnX: 28,
          spawnY: 144,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_hotland_entry_obj',
          x: 168,
          y: 136,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_hotland_entry',
        },
        {
          id: 'hotland_cooler_sign',
          x: 196,
          y: 86,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'steam_vent',
          onInteractId: 'inspect_hotland_cooler',
        },
        {
          id: 'flowey_hotland_npc',
          x: 244,
          y: 110,
          w: 16,
          h: 18,
          solid: true,
          sprite: 'flowey',
          hiddenIfFlag: 'hotlandFloweyDone',
          onInteractId: 'flowey_hotland_cameo',
        },
        {
          id: 'hotland_entry_crack',
          x: 152,
          y: 88,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_hotland_entry_crack',
        },
      ],
      triggers: [
        {
          id: 'hotland_entry_trigger',
          x: 56,
          y: 80,
          w: 44,
          h: 88,
          onceFlag: 'hotlandEntered',
          eventId: 'hotland_entry_intro',
        },
      ],
    },

    hotland_lab: {
      id: 'hotland_lab',
      name: 'Laboratório da Alphys',
      width: 24,
      height: 18,
      tiles: labGrid,
      music: 'lab',
      doors: [
        {
          x: 0,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'hotland_entry',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 128,
          w: 18,
          h: 64,
          targetRoom: 'hotland_vent_corridor',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'quizShowDone',
          lockedMessage: 'Mettaton ainda bloqueia a saída do laboratório para o Quiz ao vivo!',
        },
        {
          x: 176,
          y: 16,
          w: 32,
          h: 22,
          targetRoom: 'true_lab_entry',
          spawnX: 168,
          spawnY: 204,
          spawnFacing: 'up',
          requiredFlag: 'trueLabUnlocked',
          lockedMessage: 'Uma porta metálica com a placa "Banheiro". Está trancada por dentro.',
        },
      ],
      objects: [
        {
          id: 'lab_monitor_wall',
          x: 102,
          y: 26,
          w: 44,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_lab_monitors',
        },
        {
          id: 'blue_old_terminal',
          x: 48,
          y: 52,
          w: 20,
          h: 22,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_blue_old_workstation',
        },
        {
          id: 'alphys_fanfic_desk',
          x: 268,
          y: 54,
          w: 20,
          h: 18,
          solid: true,
          sprite: 'fanfic_note',
          onInteractId: 'inspect_alphys_fanfic',
        },
        {
          id: 'lab_fridge_obj',
          x: 312,
          y: 44,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'fridge',
          onInteractId: 'inspect_lab_fridge',
        },
        {
          id: 'alphys_lab_npc',
          x: 176,
          y: 108,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'alphys_npc',
          hiddenIfFlag: 'quizShowDone',
          onInteractId: 'alphys_lab_first_meeting',
        },
        {
          id: 'alphys_lab_post_npc',
          x: 146,
          y: 96,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'alphys_npc',
          shownIfFlag: 'quizShowDone',
          onInteractId: 'talk_alphys_lab_after_quiz',
        },
        {
          id: 'mettaton_lab_npc',
          x: 244,
          y: 132,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_npc',
          hiddenIfFlag: 'quizShowDone',
          onInteractId: 'start_quiz_show_event',
        },
      ],
      triggers: [
        {
          id: 'lab_intro_trigger',
          x: 108,
          y: 56,
          w: 44,
          h: 176,
          onceFlag: 'alphysLabTriggered',
          eventId: 'alphys_lab_first_meeting',
        },
      ],
    },

    hotland_vent_corridor: {
      id: 'hotland_vent_corridor',
      name: 'Hotland — Setor de Vapores & Lasers',
      width: 28,
      height: 16,
      tiles: ventGrid,
      music: 'hotland',
      encounterPool: ['vulkin', 'tsunderplane'],
      encounterRate: 0.004,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_lab',
          spawnX: 334,
          spawnY: 144,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_cooking_studio',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 192,
          y: 28,
          w: 48,
          h: 36,
          targetRoom: 'gaster_limbo',
          spawnX: 168,
          spawnY: 196,
          spawnFacing: 'up',
          requiredFlag: 'hotlandGasterDoorVisible',
          lockedMessage: 'Uma parede superaquecida... mas há uma fenda cinzenta estranhamente fria aqui.',
        },
      ],
      objects: [
        {
          id: 'vent_switch_1_obj',
          x: 104,
          y: 116,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.ventSwitch1 ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'activate_vent_switch_1',
        },
        {
          id: 'vent_switch_2_obj',
          x: 224,
          y: 136,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.ventSwitch2 ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'activate_vent_switch_2',
        },
        {
          id: 'laser_terminal_obj',
          x: 284,
          y: 72,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'laser_emitter',
          onInteractId: 'inspect_laser_console',
        },
        {
          id: 'hotland_gaster_door_obj',
          x: 202,
          y: 28,
          w: 28,
          h: 36,
          solid: false,
          sprite: 'gaster_door',
          shownIfFlag: 'hotlandGasterDoorVisible',
          onInteractId: 'inspect_hotland_gaster_door',
        },
        {
          id: 'hotland_gaster_crack',
          x: 204,
          y: 68,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          hiddenIfFlag: 'hotlandGasterDoorVisible',
          onInteractId: 'reveal_hotland_gaster_door',
        },
        {
          id: 'hot_cat_vendor',
          x: 368,
          y: 62,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          onInteractId: 'talk_hotland_vendor',
        },
      ],
      triggers: [],
    },

    hotland_cooking_studio: {
      id: 'hotland_cooking_studio',
      name: 'Estúdio Culinário MTT',
      width: 24,
      height: 16,
      tiles: cookingGrid,
      music: flags.cookingShowDone ? 'hotland' : 'mettaton',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_vent_corridor',
          spawnX: 398,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_guards_bridge',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'cookingShowDone',
          lockedMessage: 'As câmeras estão gravando! Participe do show culinário antes de sair!',
        },
      ],
      objects: [
        {
          id: 'studio_counter',
          x: 136,
          y: 64,
          w: 112,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'inspect_cooking_counter',
        },
        {
          id: 'studio_stove',
          x: 148,
          y: 38,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'stove',
          onInteractId: 'inspect_cooking_counter',
        },
        {
          id: 'mettaton_cooking_npc',
          x: 206,
          y: 102,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_npc',
          hiddenIfFlag: 'cookingShowDone',
          onInteractId: 'mettaton_cooking_intro',
        },
        {
          id: 'burnt_pan_pickup',
          x: 68,
          y: 192,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'knife_sparkle',
          hiddenIfFlag: 'burntPanTaken',
          onInteractId: 'pickup_burnt_pan',
        },
      ],
      triggers: [
        {
          id: 'cooking_show_trigger',
          x: 168,
          y: 28,
          w: 44,
          h: 192,
          onceFlag: 'cookingShowTriggered',
          eventId: 'mettaton_cooking_intro',
        },
      ],
    },

    hotland_guards_bridge: {
      id: 'hotland_guards_bridge',
      name: 'Hotland — Passarela dos Guardas Reais',
      width: 26,
      height: 15,
      tiles: guardsGrid,
      music: 'hotland',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_cooking_studio',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_news_studio',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'royalGuardsDone',
          lockedMessage: 'Os Guardas Reais RG 01 e RG 02 estão patrulhando a ponte!',
        },
      ],
      objects: [
        {
          id: 'save_hotland_guards_obj',
          x: 34,
          y: 132,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_hotland_guards',
        },
        {
          id: 'rg_bridge_npc',
          x: 244,
          y: 112,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'rg_guard_npc',
          hiddenIfFlag: 'royalGuardsDone',
          onInteractId: 'royal_guards_encounter',
        },
        {
          id: 'rg_bridge_post_npc',
          x: 244,
          y: 96,
          w: 24,
          h: 22,
          solid: true,
          sprite: 'rg_guard_npc',
          shownIfFlag: 'rgSparedPost',
          onInteractId: 'talk_rg_post_battle',
        },
      ],
      triggers: [
        {
          id: 'rg_bridge_trigger',
          x: 196,
          y: 80,
          w: 44,
          h: 88,
          onceFlag: 'royalGuardsTriggered',
          eventId: 'royal_guards_encounter',
        },
      ],
    },

    hotland_news_studio: {
      id: 'hotland_news_studio',
      name: 'Estúdio de Notícias MTT',
      width: 24,
      height: 16,
      tiles: newsGrid,
      music: flags.newsShowDone ? 'hotland' : 'mettaton',
      encounterPool: ['pyrope', 'tsunderplane', 'vulkin'],
      encounterRate: 0.0035,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_guards_bridge',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_muffet_lair',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'newsShowDone',
          lockedMessage: 'Plantão ao vivo no ar! Desative as bombas de estúdio com o celular da Alphys!',
        },
      ],
      objects: [
        {
          id: 'news_bomb_prop_1',
          x: 120,
          y: 78,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bomb_prop',
          onInteractId: 'inspect_news_prop',
        },
        {
          id: 'news_bomb_prop_2',
          x: 248,
          y: 168,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'bomb_prop',
          onInteractId: 'inspect_news_prop',
        },
        {
          id: 'mettaton_news_npc',
          x: 204,
          y: 108,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_npc',
          hiddenIfFlag: 'newsShowDone',
          onInteractId: 'mettaton_news_intro',
        },
        {
          id: 'stained_apron_pickup',
          x: 72,
          y: 186,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'stainedApronTaken',
          onInteractId: 'pickup_stained_apron',
        },
      ],
      triggers: [
        {
          id: 'news_show_trigger',
          x: 162,
          y: 24,
          w: 44,
          h: 200,
          onceFlag: 'newsShowTriggered',
          eventId: 'mettaton_news_intro',
        },
      ],
    },

    hotland_muffet_lair: {
      id: 'hotland_muffet_lair',
      name: 'Hotland — Salão das Aranhas',
      width: 26,
      height: 16,
      tiles: muffetGrid,
      music: flags.muffetDone ? 'hotland' : 'muffet',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_news_studio',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'mtt_resort_lobby',
          spawnX: 28,
          spawnY: 160,
          spawnFacing: 'right',
          requiredFlag: 'muffetDone',
          lockedMessage: 'Teias espessas bloqueiam a saída! Muffet aguarda no centro do salão.',
        },
      ],
      objects: [
        {
          id: 'save_muffet_obj',
          x: 56,
          y: 138,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_muffet_lair',
        },
        {
          id: 'hotland_spider_sale',
          x: 114,
          y: 60,
          w: 28,
          h: 20,
          solid: true,
          sprite: 'spider_web',
          onInteractId: 'interact_hotland_spider_sale',
        },
        {
          id: 'muffet_boss_npc',
          x: 262,
          y: 108,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'muffet_npc',
          hiddenIfFlag: 'muffetDone',
          onInteractId: 'muffet_confrontation',
        },
        {
          id: 'muffet_post_npc',
          x: 262,
          y: 86,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'muffet_npc',
          shownIfFlag: 'muffetSparedPost',
          onInteractId: 'talk_muffet_post_battle',
        },
      ],
      triggers: [
        {
          id: 'muffet_boss_trigger',
          x: 212,
          y: 28,
          w: 44,
          h: 200,
          onceFlag: 'muffetTriggered',
          eventId: 'muffet_confrontation',
        },
      ],
    },

    mtt_resort_lobby: {
      id: 'mtt_resort_lobby',
      name: 'MTT Resort — Saguão Principal',
      width: 28,
      height: 20,
      tiles: resortGrid,
      music: 'town',
      doors: [
        {
          x: 0,
          y: 144,
          w: 18,
          h: 64,
          targetRoom: 'hotland_muffet_lair',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 112,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'hotland_date_terrace',
          spawnX: 160,
          spawnY: 196,
          spawnFacing: 'up',
        },
        {
          x: 430,
          y: 144,
          w: 18,
          h: 64,
          targetRoom: 'core_entrance',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_mtt_resort_obj',
          x: 100,
          y: 186,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_mtt_resort',
        },
        {
          id: 'mtt_fountain',
          x: 204,
          y: 132,
          w: 36,
          h: 32,
          solid: true,
          sprite: 'fountain',
          onInteractId: 'inspect_mtt_fountain',
        },
        {
          id: 'resort_shop_counter',
          x: 266,
          y: 52,
          w: 96,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'talk_burgerpants_shop',
        },
        {
          id: 'resort_cashier_npc',
          x: 304,
          y: 30,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          onInteractId: 'talk_burgerpants_shop',
        },
        {
          id: 'resort_inn_bed',
          x: 374,
          y: 236,
          w: 24,
          h: 28,
          solid: true,
          sprite: 'bed',
          onInteractId: 'interact_resort_inn',
        },
        {
          id: 'alphys_resort_npc',
          x: 84,
          y: 44,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'alphys_npc',
          onInteractId: 'talk_alphys_resort_date',
        },
        {
          id: 'resort_guest_npc',
          x: 164,
          y: 244,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          onInteractId: 'talk_resort_guest',
        },
        {
          id: 'resort_crack',
          x: 40,
          y: 54,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_resort_crack',
        },
      ],
      triggers: [],
    },

    hotland_date_terrace: {
      id: 'hotland_date_terrace',
      name: 'Terraço Estrelado MTT',
      width: 22,
      height: 16,
      tiles: terraceGrid,
      music: 'date',
      doors: [
        {
          x: 144,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'mtt_resort_lobby',
          spawnX: 136,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'terrace_date_table',
          x: 160,
          y: 112,
          w: 32,
          h: 22,
          solid: true,
          sprite: 'date_table',
          onInteractId: 'interact_date_terrace_main',
        },
        ...(canUnlockBlueUndyneDate(flags)
          ? [
              {
                id: 'alphys_terrace_npc',
                x: 112,
                y: 140,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'alphys_npc' as const,
                onInteractId: 'interact_date_terrace_main',
              },
            ]
          : []),
        {
          id: 'blue_terrace_npc',
          x: 136,
          y: 108,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'blue_npc',
          shownIfFlag: 'blueUndyneDateDone',
          onInteractId: 'talk_blue_after_date',
        },
        {
          id: 'undyne_terrace_npc',
          x: 200,
          y: 106,
          w: 18,
          h: 24,
          solid: true,
          sprite: 'undyne_npc',
          shownIfFlag: 'blueUndyneDateDone',
          onInteractId: 'talk_undyne_after_date',
        },
      ],
      triggers: [
        {
          id: 'date_terrace_arrival_trigger',
          x: 128,
          y: 176,
          w: 96,
          h: 32,
          onceFlag: 'dateTerraceVisited',
          eventId: 'date_terrace_arrival',
        },
      ],
    },

    core_entrance: {
      id: 'core_entrance',
      name: 'CORE — Átrio Central',
      width: 24,
      height: 18,
      tiles: coreEntryGrid,
      music: 'core',
      encounterPool: ['final_froggit', 'knight_knight'],
      encounterRate: 0.0038,
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'mtt_resort_lobby',
          spawnX: 398,
          spawnY: 160,
          spawnFacing: 'left',
        },
        {
          x: 80,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'core_branch_west',
          spawnX: 152,
          spawnY: 202,
          spawnFacing: 'up',
        },
        {
          x: 240,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'core_branch_east',
          spawnX: 152,
          spawnY: 202,
          spawnFacing: 'up',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_puzzle_nexus',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'save_core_entrance_obj',
          x: 176,
          y: 146,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_core_entrance',
        },
        {
          id: 'core_map_sign',
          x: 176,
          y: 88,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_map',
        },
      ],
      triggers: [
        {
          id: 'core_entry_trigger',
          x: 42,
          y: 88,
          w: 44,
          h: 112,
          onceFlag: 'coreEnteredTriggered',
          eventId: 'core_alphys_lost_directions',
        },
      ],
    },

    core_branch_west: {
      id: 'core_branch_west',
      name: 'CORE — Ala de Energia Oeste',
      width: 22,
      height: 16,
      tiles: coreWestGrid,
      music: 'core',
      encounterPool: ['madjick', 'final_froggit'],
      encounterRate: 0.0042,
      doors: [
        {
          x: 128,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'core_entrance',
          spawnX: 104,
          spawnY: 32,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'core_west_node_terminal',
          x: 168,
          y: 112,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'activate_core_west_node',
        },
        {
          id: 'core_west_loot',
          x: 68,
          y: 124,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'coreWestLootTaken',
          onInteractId: 'pickup_core_glamburger',
        },
      ],
      triggers: [],
    },

    core_branch_east: {
      id: 'core_branch_east',
      name: 'CORE — Ala de Espelhos Leste',
      width: 22,
      height: 16,
      tiles: coreEastGrid,
      music: 'core',
      encounterPool: ['knight_knight', 'madjick'],
      encounterRate: 0.0042,
      doors: [
        {
          x: 128,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'core_entrance',
          spawnX: 264,
          spawnY: 32,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'core_east_node_terminal',
          x: 168,
          y: 88,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'activate_core_east_node',
        },
        {
          id: 'core_east_loot',
          x: 168,
          y: 164,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'coreEastLootTaken',
          onInteractId: 'pickup_core_starfait',
        },
      ],
      triggers: [],
    },

    core_puzzle_nexus: {
      id: 'core_puzzle_nexus',
      name: 'CORE — Núcleo de Controle',
      width: 24,
      height: 18,
      tiles: coreNexusGrid,
      music: 'core',
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_entrance',
          spawnX: 334,
          spawnY: 128,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_final_corridor',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'corePuzzleSolved',
          lockedMessage: 'O elevador do núcleo precisa dos 2 nós das alas Oeste e Leste (ou de uma reinicialização no console)!',
        },
      ],
      objects: [
        {
          id: 'save_core_nexus_obj',
          x: 92,
          y: 148,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_core_nexus',
        },
        {
          id: 'core_nexus_console',
          x: 212,
          y: 82,
          w: 22,
          h: 22,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_nexus_console',
        },
      ],
      triggers: [],
    },

    core_final_corridor: {
      id: 'core_final_corridor',
      name: 'CORE — Palco do Espetáculo',
      width: 26,
      height: 16,
      tiles: coreFinalGrid,
      music: flags.mettatonBossDone ? 'core' : 'mettaton',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_puzzle_nexus',
          spawnX: 334,
          spawnY: 128,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_end_threshold',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'mettatonBossDone',
          lockedMessage: 'As luzes do palco estão travadas! O show final do Mettaton ainda não terminou!',
        },
      ],
      objects: [
        {
          id: 'save_core_stage_obj',
          x: 68,
          y: 136,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_core_stage',
        },
        {
          id: 'mettaton_ex_boss_npc',
          x: 244,
          y: 108,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_ex_npc',
          hiddenIfFlag: 'mettatonBossDone',
          onInteractId: 'mettaton_final_confrontation',
        },
        {
          id: 'alphys_core_post_npc',
          x: 238,
          y: 82,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'alphys_npc',
          shownIfFlag: 'mettatonBossDone',
          onInteractId: 'talk_alphys_post_mettaton',
        },
      ],
      triggers: [
        {
          id: 'mettaton_final_trigger',
          x: 202,
          y: 24,
          w: 44,
          h: 200,
          onceFlag: 'mettatonBossTriggered',
          eventId: 'mettaton_final_confrontation',
        },
      ],
    },

    hotland_end_threshold: {
      id: 'hotland_end_threshold',
      name: 'Saída do CORE — Elevador da Capital',
      width: 20,
      height: 15,
      tiles: endGrid,
      music: 'tense',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_final_corridor',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 302,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'new_home_entry',
          spawnX: 44,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'act5Started',
          lockedMessage: 'O elevador da Capital leva diretamente a New Home.',
        },
      ],
      objects: [
        {
          id: 'save_hotland_end_obj',
          x: 108,
          y: 136,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'save_hotland_end',
        },
        {
          id: 'capital_elevator_door',
          x: 244,
          y: 94,
          w: 28,
          h: 34,
          solid: true,
          sprite: 'elevator_door',
          onInteractId: 'finish_hotland_act4',
        },
        {
          id: 'hotland_end_crack',
          x: 152,
          y: 172,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_hotland_end_crack',
        },
      ],
      triggers: [
        {
          id: 'hotland_end_trigger',
          x: 212,
          y: 80,
          w: 36,
          h: 80,
          eventId: 'finish_hotland_act4',
        },
      ],
    },
  };
}
