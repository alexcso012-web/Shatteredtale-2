import { canUnlockBlueUndyneDate, getStoryRouteTone } from '../rules';
import { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { buildHotlandV35Rooms } from './hotlandV35Maps';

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
  paintRect(labGrid, 10, 16, 4, 2, 29); // South to Lab Annex (DT analysis)
  paintRect(labGrid, 5, 5, 14, 8, 34); // Lab tiled center floor
  paintRect(labGrid, 10, 1, 4, 2, 31); // Upper lab partition backdrop
  paintRect(labGrid, 11, 1, 2, 2, 34); // Bathroom / True Lab elevator alcove

  // 2b. hotland_lab_annex (22x16) — Anexo de Análise DT
  const labAnnexGrid = makeGrid(22, 16, 29, 31);
  paintRect(labAnnexGrid, 9, 0, 4, 2, 29); // North back to hotland_lab
  paintRect(labAnnexGrid, 4, 4, 14, 8, 34); // Clean sterile floor center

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
  paintRect(guardsGrid, 6, 10, 4, 2, 29); // Safe lookout platform for recruit helper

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
  paintRect(resortGrid, 12, 18, 4, 2, 34); // South to Resort Alley (Bratty & Catty)
  paintRect(resortGrid, 26, 9, 2, 4, 35); // East to CORE Entrance
  paintRect(resortGrid, 10, 7, 8, 6, 29); // Fountain plaza inlay

  // 8b. mtt_resort_alley (22x16)
  const alleyGrid = makeGrid(22, 16, 29, 31);
  paintRect(alleyGrid, 9, 0, 4, 2, 34); // North back to mtt_resort_lobby
  paintRect(alleyGrid, 4, 4, 14, 8, 29); // Concrete alley plaza

  // 9. hotland_date_terrace (22x16)
  const terraceGrid = makeGrid(22, 16, 34, 31);
  paintRect(terraceGrid, 9, 14, 4, 2, 34); // South back to Resort
  paintRect(terraceGrid, 2, 1, 18, 3, 30); // Scenic distant Hotland glow below balcony
  paintRect(terraceGrid, 5, 5, 12, 7, 29); // Terrace lounge deck

  const isGenocide = getStoryRouteTone(flags) === 'genocide';

  // 10. core_entrance (24x18)
  const coreEntryGrid = makeGrid(24, 18, 35, 36);
  paintRect(coreEntryGrid, 0, 7, 2, 4, 35); // West back to Resort
  paintRect(coreEntryGrid, 5, 0, 4, 2, 35); // North-West branch
  paintRect(coreEntryGrid, 15, 0, 4, 2, 35); // North-East branch
  paintRect(coreEntryGrid, 22, 7, 2, 4, 35); // East to CORE Crossroads

  // 11. core_branch_west (22x16) — Ala de Energia Oeste (ciclo p/ Leste + atalho p/ Sábio em rota normal)
  const coreWestGrid = makeGrid(22, 16, 35, 36);
  paintRect(coreWestGrid, 8, 14, 4, 2, 35); // South back to CORE entrance
  paintRect(coreWestGrid, 20, 7, 2, 4, 35); // East loop -> core_branch_east
  paintRect(coreWestGrid, 9, 0, 4, 2, isGenocide ? 33 : 35); // North shortcut -> core_sage_chamber (selado no Genocida!)
  paintRect(coreWestGrid, 4, 3, 14, 3, 36); // Conduit wall with central gap
  paintRect(coreWestGrid, 9, 3, 4, 3, 35);

  // 12. core_branch_east (22x16) — Ala de Espelhos Leste (ciclo p/ Oeste + atalho p/ Guerreiro em rota normal)
  const coreEastGrid = makeGrid(22, 16, 35, 36);
  paintRect(coreEastGrid, 8, 14, 4, 2, 35); // South back to CORE entrance
  paintRect(coreEastGrid, 0, 7, 2, 4, 35); // West loop -> core_branch_west
  paintRect(coreEastGrid, 9, 0, 4, 2, isGenocide ? 33 : 35); // North shortcut -> core_warrior_arena (selado no Genocida!)
  paintRect(coreEastGrid, 3, 3, 4, 3, 30); // Cooling magma tanks framing cross catwalk
  paintRect(coreEastGrid, 15, 3, 4, 3, 30);
  paintRect(coreEastGrid, 3, 11, 4, 2, 30);
  paintRect(coreEastGrid, 15, 11, 4, 2, 30);
  paintRect(coreEastGrid, 8, 4, 6, 8, 35); // Central catwalk

  // 12a. core_crossroads (24x16) — Encruzilhada de Energia do CORE (puzzle dos 3 relés + duto sul divergente!)
  const coreCrossroadsGrid = makeGrid(24, 16, 35, 36);
  paintRect(coreCrossroadsGrid, 0, 6, 2, 4, 35); // West -> core_entrance
  paintRect(coreCrossroadsGrid, 22, 6, 2, 4, 35); // East -> core_sage_chamber
  paintRect(coreCrossroadsGrid, 10, 0, 4, 2, 35); // North -> core_secret_vault (unlocked by 3 conduits!)
  paintRect(coreCrossroadsGrid, 10, 14, 4, 2, isGenocide ? 33 : 35); // South duct -> core_laser_bridge (selado no Genocida!)
  paintRect(coreCrossroadsGrid, 6, 2, 3, 3, 30); // Cooling vent magma
  paintRect(coreCrossroadsGrid, 15, 11, 3, 3, 30);
  paintRect(coreCrossroadsGrid, 3, 6, 18, 4, 34); // Cyber marble central strip

  // 12a-vault. core_secret_vault (20x14) — Cofre Secreto do Núcleo (atalho leste p/ Mirante em rota normal)
  const coreVaultGrid = makeGrid(20, 14, 35, 36);
  paintRect(coreVaultGrid, 8, 12, 4, 2, 35); // South -> core_crossroads
  paintRect(coreVaultGrid, 18, 5, 2, 4, isGenocide ? 33 : 35); // East top-loop -> core_observatory (selado no Genocida!)
  paintRect(coreVaultGrid, 4, 3, 12, 7, 34); // Polished vault floor

  // 12b. core_sage_chamber (24x16) — Câmara do Sábio (atalho norte p/ Ala Oeste em rota normal)
  const coreSageGrid = makeGrid(24, 16, 35, 36);
  paintRect(coreSageGrid, 0, 6, 2, 4, 35); // West -> core_crossroads
  paintRect(coreSageGrid, 22, 6, 2, 4, 35); // East -> core_warrior_arena
  paintRect(coreSageGrid, 9, 0, 4, 2, isGenocide ? 33 : 35); // North shortcut -> core_branch_west (selado no Genocida!)
  paintRect(coreSageGrid, 5, 3, 4, 10, 30); // Magma trench left
  paintRect(coreSageGrid, 15, 3, 4, 10, 30); // Magma trench right
  paintRect(coreSageGrid, 9, 2, 6, 12, 35); // Center walkway
  paintRect(coreSageGrid, 2, 7, 20, 2, 35); // Crosswalk

  // 12c. core_warrior_arena (24x16) — Passarela do Guerreiro (atalho norte p/ Ala Leste em rota normal)
  const coreWarriorGrid = makeGrid(24, 16, 35, 36);
  paintRect(coreWarriorGrid, 0, 6, 2, 4, 35); // West -> core_sage_chamber
  paintRect(coreWarriorGrid, 22, 6, 2, 4, 35); // East -> core_laser_bridge
  paintRect(coreWarriorGrid, 9, 0, 4, 2, isGenocide ? 33 : 35); // North shortcut -> core_branch_east (selado no Genocida!)
  paintRect(coreWarriorGrid, 7, 4, 10, 8, 34); // Arena marble platform

  // 12d. core_laser_bridge (26x15) — Ponte de Lasers do Núcleo (barreira real no Genocida + duto sul na rota normal)
  const coreLaserGrid = makeGrid(26, 15, 35, 36);
  paintRect(coreLaserGrid, 0, 6, 3, 4, 35); // West -> core_warrior_arena
  paintRect(coreLaserGrid, 23, 6, 3, 4, 35); // East -> core_puzzle_nexus
  paintRect(coreLaserGrid, 3, 1, 20, 4, 30); // Upper magma chasm
  paintRect(coreLaserGrid, 3, 10, 20, 4, 30); // Lower magma chasm
  paintRect(coreLaserGrid, 3, 6, 20, 3, 35); // Narrow glowing bridge
  if (!isGenocide) {
    paintRect(coreLaserGrid, 10, 9, 4, 6, 35); // South service duct -> core_crossroads
  } else {
    paintRect(coreLaserGrid, 10, 13, 4, 2, 33); // Sealed duct laser on Genocide
  }
  if (isGenocide && !flags.coreLaserOverride) {
    paintRect(coreLaserGrid, 21, 6, 1, 3, 33); // Mandatory laser barrier until override!
  }

  // 13. core_puzzle_nexus (24x18)
  const coreNexusGrid = makeGrid(24, 18, 35, 36);
  paintRect(coreNexusGrid, 0, 7, 2, 4, 35); // West
  paintRect(coreNexusGrid, 22, 7, 2, 4, 35); // East
  paintRect(coreNexusGrid, 10, 0, 4, 2, 35); // North -> core_observatory
  paintRect(coreNexusGrid, 19, 1, 1, 16, 36); // Vault partition
  paintRect(coreNexusGrid, 19, 7, 1, 4, flags.corePuzzleSolved ? 35 : 33); // Elevator lock laser

  // 13b. core_observatory (22x15) — Mirante do Núcleo (atalho oeste p/ Cofre em rota normal)
  const coreObsGrid = makeGrid(22, 15, 35, 36);
  paintRect(coreObsGrid, 9, 13, 4, 2, 35); // South -> core_puzzle_nexus
  paintRect(coreObsGrid, 0, 6, 2, 4, isGenocide ? 33 : 35); // West top-loop -> core_secret_vault (selado no Genocida!)
  paintRect(coreObsGrid, 2, 1, 18, 3, 30); // Panoramic magma horizon
  paintRect(coreObsGrid, 5, 5, 12, 7, 34); // Observation marble deck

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
        {
          id: 'fuku_fire_entry_npc',
          x: 108,
          y: 78,
          w: 16,
          h: 20,
          solid: true,
          sprite: 'fuku_fire_npc',
          onInteractId: 'talk_fuku_fire',
        },
        {
          id: 'river_person_hotland_npc',
          x: 60,
          y: 126,
          w: 24,
          h: 20,
          solid: true,
          sprite: 'river_person_npc',
          onInteractId: 'talk_river_person',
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
        {
          x: 160,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: 'hotland_lab_annex',
          spawnX: 168,
          spawnY: 32,
          spawnFacing: 'down',
          requiredFlag: 'labDiagSolved',
          lockedMessage: 'O Anexo de Análise DT está trancado! Ative os 3 nós de diagnóstico do laboratório (Energia, Resfriamento e Arquivo).',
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
          id: 'lab_manga_shelf',
          x: 162,
          y: 204,
          w: 32,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'inspect_lab_manga',
        },
        {
          id: 'lab_chemistry_bench',
          x: 68,
          y: 204,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'counter',
          onInteractId: 'inspect_lab_chemistry',
        },
        {
          id: 'lab_ramen_tower',
          x: 300,
          y: 202,
          w: 20,
          h: 20,
          solid: true,
          sprite: 'counter',
          onInteractId: 'inspect_lab_ramen',
        },
        {
          id: 'lab_tea_mug',
          x: 132,
          y: 118,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'tea_mug',
          onInteractId: 'inspect_lab_tea_mug',
        },
        {
          id: 'lab_diag_1_node',
          x: 46,
          y: 196,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.labDiag1 ? 'switch_on' : 'switch_off',
          onInteractId: 'use_lab_diag_1',
        },
        {
          id: 'lab_diag_2_node',
          x: 246,
          y: 204,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.labDiag2 ? 'switch_on' : 'switch_off',
          onInteractId: 'use_lab_diag_2',
        },
        {
          id: 'lab_diag_3_node',
          x: 318,
          y: 102,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.labDiag3 ? 'switch_on' : 'switch_off',
          onInteractId: 'use_lab_diag_3',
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

    hotland_lab_annex: {
      id: 'hotland_lab_annex',
      name: 'Laboratório — Anexo de Análise DT',
      width: 22,
      height: 16,
      tiles: labAnnexGrid,
      music: 'lab',
      doors: [
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'hotland_lab',
          spawnX: 184,
          spawnY: 238,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'annex_dt_terminal',
          x: 78,
          y: 68,
          w: 22,
          h: 22,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'inspect_annex_dt_terminal',
        },
        {
          id: 'annex_blue_journal',
          x: 232,
          y: 68,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'inspect_annex_blue_journal',
        },
        {
          id: 'annex_energy_sample',
          x: 158,
          y: 118,
          w: 22,
          h: 24,
          solid: true,
          sprite: 'lab_vat',
          onInteractId: 'inspect_annex_vat',
        },
        {
          id: 'annex_supply_cache',
          x: 266,
          y: 160,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'labAnnexLootTaken',
          onInteractId: 'pickup_lab_annex_cache',
        },
      ],
      triggers: [],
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
          targetRoom: 'hotland_foundry_valves',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'ventPuzzleSolved',
          lockedMessage: 'Os lasers de vapor continuam ativos! Ative os dois interruptores do corredor.',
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
        {
          id: 'heats_flamesman_npc',
          x: 270,
          y: 132,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'heats_npc',
          onInteractId: 'talk_heats_flamesman',
        },
      ],
      triggers: [],
    },

    hotland_box_puzzle: {
      id: 'hotland_box_puzzle',
      name: 'Hotland — Desafio das Caixas MTT',
      width: 26,
      height: 16,
      tiles: (() => {
        const g = makeGrid(26, 16, 29, 31);
        paintRect(g, 0, 6, 2, 4, 29); // West from vent corridor
        paintRect(g, 24, 6, 2, 4, 29); // East to cooking studio
        paintRect(g, 3, 1, 16, 2, 30); // Lava upper
        paintRect(g, 3, 13, 16, 2, 30); // Lava lower
        paintRect(g, 6, 5, 11, 6, 32); // Catwalk firing deck
        paintRect(g, 20, 1, 1, 14, 31); // Bulkhead
        paintRect(g, 20, 6, 1, 4, flags.hotlandBoxSolved ? 29 : 33); // Laser gate
        return g;
      })(),
      music: 'hotland',
      encounterPool: ['vulkin', 'tsunderplane'],
      encounterRate: 0.0035,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_foundry_machines',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_cooking_studio',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hotlandBoxSolved',
          lockedMessage: 'O laser de segurança do estúdio só desliga após alinhar os 3 disparos nas caixas MTT!',
        },
      ],
      objects: [
        {
          id: 'hl_box_sign',
          x: 54,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_hotland_box',
        },
        {
          id: 'hl_box_1',
          x: 118,
          y: 92,
          w: 18,
          h: 18,
          solid: true,
          sprite: Number(flags.hotlandBoxStep ?? 0) >= 1 || flags.hotlandBoxSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hit_hl_box_1',
        },
        {
          id: 'hl_box_2',
          x: 184,
          y: 128,
          w: 18,
          h: 18,
          solid: true,
          sprite: Number(flags.hotlandBoxStep ?? 0) >= 2 || flags.hotlandBoxSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hit_hl_box_2',
        },
        {
          id: 'hl_box_3',
          x: 248,
          y: 92,
          w: 18,
          h: 18,
          solid: true,
          sprite: flags.hotlandBoxSolved ? 'switch_on' : 'bomb_prop',
          onInteractId: 'hit_hl_box_3',
        },
        {
          id: 'mettaton_box_cameo',
          x: 344,
          y: 52,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_npc',
          hiddenIfFlag: 'hotlandBoxSolved',
          onInteractId: 'talk_mettaton_box_puzzle',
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
          targetRoom: 'hotland_box_puzzle',
          spawnX: 368,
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
          targetRoom: 'hotland_transport_hub',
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
        {
          id: 'rg_helper_recruit',
          x: 114,
          y: 162,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'guard_helper_npc',
          onInteractId: 'hl_guard_helper',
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
          targetRoom: 'hotland_energy_grid',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_musical_stage',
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

    hotland_conveyor_puzzle: {
      id: 'hotland_conveyor_puzzle',
      name: 'Hotland — Esteiras & Setas MTT',
      width: 26,
      height: 16,
      tiles: (() => {
        const g = makeGrid(26, 16, 29, 31);
        paintRect(g, 0, 6, 2, 4, 29); // West from news studio
        paintRect(g, 24, 6, 2, 4, 29); // East to muffet lair
        paintRect(g, 4, 3, 15, 2, 32); // Upper conveyor strip
        paintRect(g, 4, 11, 15, 2, 32); // Lower conveyor strip
        paintRect(g, 20, 1, 1, 14, 31); // Bulkhead
        paintRect(g, 20, 6, 1, 4, flags.hotlandConveyorSolved ? 29 : 33); // Laser barrier
        return g;
      })(),
      music: 'hotland',
      encounterPool: ['pyrope', 'vulkin'],
      encounterRate: 0.0035,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_musical_stage',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_security_gauntlet',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hotlandConveyorSolved',
          lockedMessage: 'Sincronize os três relés de seta (Norte, Leste, Sul) para desligar a barreira!',
        },
      ],
      objects: [
        {
          id: 'hl_conv_sign',
          x: 52,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'sign_hotland_conveyor',
        },
        {
          id: 'hl_conv_1',
          x: 112,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: (Number(flags.hotlandConveyorMask ?? 0) & 1) || flags.hotlandConveyorSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'toggle_hl_conv_1',
        },
        {
          id: 'hl_conv_2',
          x: 188,
          y: 112,
          w: 16,
          h: 16,
          solid: true,
          sprite: (Number(flags.hotlandConveyorMask ?? 0) & 2) || flags.hotlandConveyorSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'toggle_hl_conv_2',
        },
        {
          id: 'hl_conv_3',
          x: 256,
          y: 176,
          w: 16,
          h: 16,
          solid: true,
          sprite: (Number(flags.hotlandConveyorMask ?? 0) & 4) || flags.hotlandConveyorSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'toggle_hl_conv_3',
        },
        {
          id: 'hl_conv_terminal',
          x: 120,
          y: 176,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_hl_conv_terminal',
        },
      ],
      triggers: [],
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
          targetRoom: 'hotland_security_gauntlet',
          spawnX: 398,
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
        {
          id: 'muffet_spider_baker',
          x: 164,
          y: 178,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'spider_baker_npc',
          onInteractId: 'hl_spider_baker',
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
          x: 192,
          y: 302,
          w: 64,
          h: 18,
          targetRoom: 'mtt_resort_alley',
          spawnX: 168,
          spawnY: 32,
          spawnFacing: 'down',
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
          sprite: 'burgerpants_npc',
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
          id: 'resort_bellhop',
          x: 330,
          y: 178,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_bellhop_npc',
          onInteractId: 'hl_resort_bellhop',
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

    mtt_resort_alley: {
      id: 'mtt_resort_alley',
      name: 'MTT Resort — Beco das Compras',
      width: 22,
      height: 16,
      tiles: alleyGrid,
      music: 'town',
      doors: [
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'mtt_resort_lobby',
          spawnX: 216,
          spawnY: 274,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'alley_bratty_npc',
          x: 112,
          y: 108,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'bratty_npc',
          onInteractId: 'talk_bratty_alley',
        },
        {
          id: 'alley_catty_npc',
          x: 214,
          y: 108,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'catty_npc',
          onInteractId: 'talk_catty_alley',
        },
        {
          id: 'alley_sign',
          x: 164,
          y: 158,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_alley_sign',
        },
        {
          id: 'alley_crack',
          x: 68,
          y: 176,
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
        {
          id: 'terrace_notebook_obj',
          x: 84,
          y: 112,
          w: 18,
          h: 18,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'hl_date_obj_notebook',
        },
        {
          id: 'terrace_zack_note_obj',
          x: 246,
          y: 116,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_date_obj_zack_note',
        },
        {
          id: 'terrace_railing_view',
          x: 168,
          y: 74,
          w: 18,
          h: 16,
          solid: true,
          sprite: 'telescope',
          onInteractId: 'hl_date_obj_lights',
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
          targetRoom: 'core_crossroads',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'coreBranchesSolved',
          lockedMessage: 'O portão para a Encruzilhada está bloqueado! Ative primeiro os dois nós nas Alas Oeste (Energia) e Leste (Espelhos).',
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
        {
          x: 334,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_branch_east',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
        },
        {
          x: 144,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'core_cooling_duct',
          spawnX: 184,
          spawnY: 208,
          spawnFacing: 'up',
        },
        ...(!isGenocide
          ? [
              {
                x: 0,
                y: 112,
                w: 18,
                h: 64,
                targetRoom: 'core_sage_chamber' as const,
                spawnX: 176,
                spawnY: 32,
                spawnFacing: 'down' as const,
                requiredFlag: 'coreWestNode' as const,
                lockedMessage: 'Ative o Núcleo Oeste para liberar a passarela até a Câmara do Sábio!',
              },
            ]
          : []),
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
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_branch_west',
          spawnX: 308,
          spawnY: 128,
          spawnFacing: 'left',
        },
        {
          x: 334,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'core_archive_room',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        ...(!isGenocide
          ? [
              {
                x: 144,
                y: 0,
                w: 64,
                h: 18,
                targetRoom: 'core_warrior_arena' as const,
                spawnX: 176,
                spawnY: 32,
                spawnFacing: 'down' as const,
                requiredFlag: 'coreEastNode' as const,
                lockedMessage: 'Ative o Núcleo Leste para liberar a passarela superior até a Passarela do Guerreiro!',
              },
            ]
          : []),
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

    core_crossroads: {
      id: 'core_crossroads',
      name: 'CORE — Encruzilhada Cibernética',
      width: 24,
      height: 16,
      tiles: coreCrossroadsGrid,
      music: 'core',
      encounterPool: ['final_froggit', 'knight_knight'],
      encounterRate: 0.006,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_entrance',
          spawnX: 334,
          spawnY: 128,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_sage_chamber',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'coreConduitsSolved',
          lockedMessage: 'O portão leste do CORE está bloqueado! Ative os 3 relés de energia nesta encruzilhada primeiro.',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'core_secret_vault',
          spawnX: 152,
          spawnY: 168,
          spawnFacing: 'up',
          requiredFlag: 'coreConduitsSolved',
          lockedMessage: 'O Cofre do Núcleo está trancado! Ative os 3 relés de energia nesta encruzilhada.',
        },
        ...(!isGenocide
          ? [
              {
                x: 160,
                y: 238,
                w: 64,
                h: 18,
                targetRoom: 'core_laser_bridge' as const,
                spawnX: 192,
                spawnY: 192,
                spawnFacing: 'up' as const,
                requiredFlag: 'coreConduitsSolved' as const,
                lockedMessage: 'O duto sul para a Ponte dos Lasers exige os 3 relés ativos!',
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_crossroads_terminal',
          x: 208,
          y: 44,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_crossroads_console',
        },
        {
          id: 'core_conduit_1_obj',
          x: 56,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.coreConduit1 ? 'switch_on' : 'switch_off',
          onInteractId: 'toggle_core_conduit_1',
        },
        {
          id: 'core_conduit_2_obj',
          x: 296,
          y: 52,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.coreConduit2 ? 'switch_on' : 'switch_off',
          onInteractId: 'toggle_core_conduit_2',
        },
        {
          id: 'core_conduit_3_obj',
          x: 112,
          y: 192,
          w: 16,
          h: 16,
          solid: true,
          sprite: flags.coreConduit3 ? 'switch_on' : 'switch_off',
          onInteractId: 'toggle_core_conduit_3',
        },
        {
          id: 'core_crossroads_crack',
          x: 292,
          y: 176,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_core_observatory_crack',
        },
      ],
      triggers: [],
    },

    core_sage_chamber: {
      id: 'core_sage_chamber',
      name: 'CORE — Caminho do Sábio',
      width: 24,
      height: 16,
      tiles: coreSageGrid,
      music: 'core',
      encounterPool: ['final_froggit', 'madjick', 'vulkin_tsunderplane'],
      encounterRate: 0.008,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_crossroads',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_warrior_arena',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        ...(!isGenocide
          ? [
              {
                x: 144,
                y: 0,
                w: 64,
                h: 18,
                targetRoom: 'core_branch_west' as const,
                spawnX: 168,
                spawnY: 28,
                spawnFacing: 'down' as const,
                requiredFlag: 'coreWestNode' as const,
                lockedMessage: 'A passarela norte só abre com o Núcleo Oeste ativo!',
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_sage_sign',
          x: 148,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'inspect_core_sage_clue',
        },
        {
          id: 'core_sage_terminal',
          x: 176,
          y: 114,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_west_terminal',
        },
      ],
      triggers: [],
    },

    core_warrior_arena: {
      id: 'core_warrior_arena',
      name: 'CORE — Passarela do Guerreiro',
      width: 24,
      height: 16,
      tiles: coreWarriorGrid,
      music: 'core',
      encounterPool: ['knight_knight', 'final_froggit', 'vulkin_tsunderplane'],
      encounterRate: 0.011,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_sage_chamber',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_laser_bridge',
          spawnX: 28,
          spawnY: 108,
          spawnFacing: 'right',
        },
        ...(!isGenocide
          ? [
              {
                x: 144,
                y: 0,
                w: 64,
                h: 18,
                targetRoom: 'core_branch_east' as const,
                spawnX: 168,
                spawnY: 28,
                spawnFacing: 'down' as const,
                requiredFlag: 'coreEastNode' as const,
                lockedMessage: 'A passarela norte só abre com o Núcleo Leste ativo!',
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_warrior_starfait',
          x: 184,
          y: 114,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'coreWarriorLootTaken',
          onInteractId: 'pickup_core_warrior_starfait',
        },
      ],
      triggers: [],
    },

    core_laser_bridge: {
      id: 'core_laser_bridge',
      name: 'CORE — Ponte dos Lasers',
      width: 26,
      height: 15,
      tiles: coreLaserGrid,
      music: 'core',
      encounterPool: ['madjick', 'knight_knight', 'vulkin_tsunderplane'],
      encounterRate: 0.0085,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_warrior_arena',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_puzzle_nexus',
          spawnX: 28,
          spawnY: 128,
          spawnFacing: 'right',
          ...(isGenocide
            ? {
                requiredFlag: 'coreLaserOverride' as const,
                lockedMessage: 'A barreira vermelha bloqueia a passagem! Desative os lasers no Terminal de Override.',
              }
            : {}),
        },
        ...(!isGenocide
          ? [
              {
                x: 160,
                y: 222,
                w: 64,
                h: 18,
                targetRoom: 'core_crossroads' as const,
                spawnX: 184,
                spawnY: 200,
                spawnFacing: 'up' as const,
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_laser_emitter_obj',
          x: 196,
          y: 80,
          w: 18,
          h: 18,
          solid: false,
          sprite: 'laser_emitter',
          onInteractId: 'inspect_core_laser_console',
        },
        {
          id: 'core_laser_sign',
          x: 82,
          y: 80,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'sign',
          onInteractId: 'inspect_core_laser_console',
        },
        {
          id: 'core_laser_override_terminal',
          x: 312,
          y: 90,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'core_laser_override_action',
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
          targetRoom: 'core_laser_bridge',
          spawnX: 368,
          spawnY: 108,
          spawnFacing: 'left',
        },
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'core_observatory',
          spawnX: 168,
          spawnY: 190,
          spawnFacing: 'up',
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

    core_observatory: {
      id: 'core_observatory',
      name: 'CORE — Mirante do Núcleo',
      width: 22,
      height: 15,
      tiles: coreObsGrid,
      music: 'core',
      doors: [
        {
          x: 144,
          y: 222,
          w: 64,
          h: 18,
          targetRoom: 'core_puzzle_nexus',
          spawnX: 184,
          spawnY: 34,
          spawnFacing: 'down',
        },
        ...(!isGenocide
          ? [
              {
                x: 0,
                y: 96,
                w: 18,
                h: 64,
                targetRoom: 'core_secret_vault' as const,
                spawnX: 264,
                spawnY: 104,
                spawnFacing: 'left' as const,
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_obs_terminal',
          x: 164,
          y: 88,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_observatory_terminal',
        },
        {
          id: 'core_obs_crack',
          x: 108,
          y: 120,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_core_observatory_crack',
        },
      ],
      triggers: [],
    },

    core_secret_vault: {
      id: 'core_secret_vault',
      name: 'CORE — Cofre Científico Secreto',
      width: 20,
      height: 14,
      tiles: coreVaultGrid,
      music: 'core',
      doors: [
        {
          x: 128,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'core_crossroads',
          spawnX: 184,
          spawnY: 36,
          spawnFacing: 'down',
        },
        ...(!isGenocide
          ? [
              {
                x: 302,
                y: 80,
                w: 18,
                h: 64,
                targetRoom: 'core_observatory' as const,
                spawnX: 32,
                spawnY: 112,
                spawnFacing: 'right' as const,
              },
            ]
          : []),
      ],
      objects: [
        {
          id: 'core_vault_archive',
          x: 150,
          y: 62,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'inspect_core_vault_archive',
        },
        {
          id: 'core_vault_cache',
          x: 96,
          y: 108,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'coreVaultLootTaken',
          onInteractId: 'pickup_core_vault_loot',
        },
        {
          id: 'core_vault_crack',
          x: 208,
          y: 108,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'inspect_core_observatory_crack',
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
        ...(!isGenocide
          ? [
              {
                id: 'alphys_core_post_npc',
                x: 238,
                y: 82,
                w: 18,
                h: 20,
                solid: true,
                sprite: 'alphys_npc' as const,
                shownIfFlag: 'mettatonBossDone',
                onInteractId: 'talk_alphys_post_mettaton',
              },
            ]
          : []),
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
    ...buildHotlandV35Rooms(flags),
  };
}
