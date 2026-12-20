import type { RoomDef, RoomId, StoryFlags, TileType } from '../types';
import { getStoryRouteTone } from '../rules';
import {
  isHotlandBlueCookieEligible,
  isHotlandBlueWalkEligible,
  isEnergyGridSolved,
} from '../hotlandV35';

function makeGrid(w: number, h: number, floor: TileType, wall: TileType): TileType[][] {
  const grid: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? wall : floor);
    }
    grid.push(row);
  }
  return grid;
}

function paintRect(g: TileType[][], x0: number, y0: number, w: number, h: number, t: TileType) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      if (g[y] && g[y][x] !== undefined) g[y][x] = t;
    }
  }
}

export function buildHotlandV35Rooms(flags: StoryFlags): Partial<Record<RoomId, RoomDef>> {
  const tone = getStoryRouteTone(flags);
  const isGenocide = tone === 'genocide';
  const showCookieBlue = isHotlandBlueCookieEligible(flags);
  const showWalkBlue = isHotlandBlueWalkEligible(flags);
  const energySolved = Boolean(flags.hlEnergyGridSolved) || isEnergyGridSolved(Number(flags.hlEnergyNodesMask ?? 0));
  const valveStep = Number(flags.hlFoundryValveStep ?? 0);

  // 1. Setor das Fundições — Válvulas Térmicas
  const foundryValvesGrid = makeGrid(26, 16, 29, 31);
  paintRect(foundryValvesGrid, 0, 6, 2, 4, 29);
  paintRect(foundryValvesGrid, 24, 6, 2, 4, 29);
  paintRect(foundryValvesGrid, 4, 1, 16, 2, 30); // Upper magma channel
  paintRect(foundryValvesGrid, 4, 13, 16, 2, 30); // Lower magma channel
  paintRect(foundryValvesGrid, 6, 5, 12, 6, 32); // Industrial grate deck
  paintRect(foundryValvesGrid, 21, 1, 1, 14, 31);
  paintRect(foundryValvesGrid, 21, 6, 1, 4, flags.hlFoundryValvesSolved ? 29 : 33);

  // 2. Setor das Fundições — Plataformas Térmicas sobre o Magma
  const foundryPlatformsGrid = makeGrid(28, 16, 29, 31);
  paintRect(foundryPlatformsGrid, 0, 6, 2, 4, 29);
  paintRect(foundryPlatformsGrid, 26, 6, 2, 4, 29);
  paintRect(foundryPlatformsGrid, 4, 2, 20, 12, 30); // Wide magma basin
  // Safe catwalks + timed grate bridge strips across magma
  paintRect(foundryPlatformsGrid, 4, 6, 4, 4, 29);
  paintRect(foundryPlatformsGrid, 8, 6, 3, 4, 32);
  paintRect(foundryPlatformsGrid, 11, 5, 4, 6, 29);
  paintRect(foundryPlatformsGrid, 15, 6, 3, 4, 32);
  paintRect(foundryPlatformsGrid, 18, 6, 4, 4, 29);
  paintRect(foundryPlatformsGrid, 22, 6, 4, 4, 32);
  paintRect(foundryPlatformsGrid, 9, 2, 3, 4, 29); // Optional upper alcove
  paintRect(foundryPlatformsGrid, 16, 10, 3, 4, 29); // Lower relief ledge

  // 3. Setor das Fundições — Câmara de Desvio e Desligamento
  const foundryMachinesGrid = makeGrid(26, 16, 29, 31);
  paintRect(foundryMachinesGrid, 0, 6, 2, 4, 29);
  paintRect(foundryMachinesGrid, 24, 6, 2, 4, 29);
  paintRect(foundryMachinesGrid, 6, 3, 12, 10, 32);
  paintRect(foundryMachinesGrid, 3, 1, 2, 2, 30);
  paintRect(foundryMachinesGrid, 3, 13, 2, 2, 30);
  paintRect(foundryMachinesGrid, 21, 1, 1, 14, 31);
  paintRect(foundryMachinesGrid, 21, 6, 1, 4, flags.hlFoundryMachinesSolved ? 29 : 33);

  // 4. Complexo de Transporte — Hub de Esteiras & Acesso ao Clube de Arte
  const transportHubGrid = makeGrid(28, 16, 29, 31);
  paintRect(transportHubGrid, 0, 6, 2, 4, 29); // West from guards bridge
  paintRect(transportHubGrid, 26, 6, 2, 4, 29); // East to crates
  paintRect(transportHubGrid, 12, 0, 4, 2, 29); // North optional Art Club
  paintRect(transportHubGrid, 5, 4, 16, 2, 32); // Upper conveyor
  paintRect(transportHubGrid, 5, 10, 16, 2, 32); // Lower conveyor

  // 5. Clube de Arte (Opcional — sem So Sorry!)
  const artClubGrid = makeGrid(24, 16, 34, 31);
  paintRect(artClubGrid, 10, 14, 4, 2, 34); // South exit back to transport hub
  paintRect(artClubGrid, 4, 4, 16, 8, 56); // Warm woven studio rug
  paintRect(artClubGrid, 10, 12, 4, 2, 34);

  // 6. Complexo de Transporte — Pátio das Caixas Empurráveis
  const transportCratesGrid = makeGrid(26, 16, 29, 31);
  paintRect(transportCratesGrid, 0, 6, 2, 4, 29);
  paintRect(transportCratesGrid, 24, 6, 2, 4, 29);
  paintRect(transportCratesGrid, 10, 4, 4, 8, 32);
  paintRect(transportCratesGrid, 21, 1, 1, 14, 31);
  paintRect(transportCratesGrid, 21, 6, 1, 4, flags.hlTransportCratesSolved ? 29 : 33);

  // 7. Complexo de Transporte — Elevadores Sincronizados
  const transportElevGrid = makeGrid(24, 16, 29, 31);
  paintRect(transportElevGrid, 0, 6, 2, 4, 29);
  paintRect(transportElevGrid, 22, 6, 2, 4, 29);
  paintRect(transportElevGrid, 5, 2, 12, 12, 32);
  paintRect(transportElevGrid, 19, 1, 1, 14, 31);
  paintRect(transportElevGrid, 19, 6, 1, 4, flags.hlTransportElevSolved ? 29 : 33);

  // 8. Distrito Comercial de Hotland (Banca de Biscoitos do Blue!)
  const marketGrid = makeGrid(30, 18, 34, 31);
  paintRect(marketGrid, 0, 7, 2, 4, 34); // West from elevators
  paintRect(marketGrid, 28, 7, 2, 4, 34); // East to energy grid
  paintRect(marketGrid, 13, 0, 4, 2, 34); // North to Blue Walk
  paintRect(marketGrid, 13, 16, 4, 2, 34); // South to Abandoned Research Wing
  paintRect(marketGrid, 3, 5, 24, 8, 29); // Central promenade
  paintRect(marketGrid, 11, 2, 8, 3, 34); // Upper plaza
  paintRect(marketGrid, 11, 13, 8, 3, 34); // Lower plaza

  // 9. Setor de Pesquisa Abandonado (logs sutis do passado de Blue e Alphys)
  const researchGrid = makeGrid(24, 16, 37, 38);
  paintRect(researchGrid, 10, 0, 4, 2, 37); // North back to market
  paintRect(researchGrid, 5, 4, 14, 8, 35); // Sterile research floor
  paintRect(researchGrid, 17, 2, 5, 5, 37); // Locked archive alcove
  paintRect(researchGrid, 17, 7, 5, 1, flags.hlResearchDoorOpen ? 37 : 33);

  // 10. Passarela da Vista Vulcânica (Convite de caminhada do Blue!)
  const blueWalkGrid = makeGrid(26, 14, 34, 31);
  paintRect(blueWalkGrid, 11, 12, 4, 2, 34); // South back to market
  paintRect(blueWalkGrid, 3, 2, 20, 3, 30); // Scenic magma overlook behind guardrail
  paintRect(blueWalkGrid, 3, 5, 20, 6, 34); // Balcony promenade

  // 11. Rede de Direcionamento de Energia (nós acoplados com feixes visuais)
  const energyGrid = makeGrid(26, 16, 29, 31);
  paintRect(energyGrid, 0, 6, 2, 4, 29); // West from market
  paintRect(energyGrid, 24, 6, 2, 4, 29); // East to news studio
  paintRect(energyGrid, 4, 3, 16, 10, 35); // Power grid core floor
  paintRect(energyGrid, 21, 1, 1, 14, 31);
  paintRect(energyGrid, 21, 6, 1, 4, energySolved ? 29 : 33);

  // 12. Palco Musical MTT (novo show adicional!)
  const musicalGrid = makeGrid(26, 16, 34, 31);
  paintRect(musicalGrid, 0, 6, 2, 4, 34); // West from news studio
  paintRect(musicalGrid, 24, 6, 2, 4, 34); // East to conveyor puzzle
  paintRect(musicalGrid, 5, 3, 14, 10, 35); // Dance floor stage
  paintRect(musicalGrid, 21, 1, 1, 14, 31);
  paintRect(musicalGrid, 21, 6, 1, 4, flags.hlMusicalShowDone ? 34 : 33);

  // 13. Corredor de Segurança Avançada (puzzle combinado: caixa + laser + sensor)
  const securityGrid = makeGrid(28, 16, 29, 31);
  paintRect(securityGrid, 0, 6, 2, 4, 29); // West from conveyor puzzle
  paintRect(securityGrid, 26, 6, 2, 4, 29); // East to muffet lair
  paintRect(securityGrid, 5, 3, 16, 10, 32);
  paintRect(securityGrid, 23, 1, 1, 14, 31);
  paintRect(securityGrid, 23, 6, 1, 4, flags.hlSecuritySolved ? 29 : 33);

  // 14. CORE — Duto de Resfriamento (nova ala oeste)
  const coreCoolingGrid = makeGrid(24, 16, 35, 36);
  paintRect(coreCoolingGrid, 10, 14, 4, 2, 35); // South back to core_branch_west
  paintRect(coreCoolingGrid, 3, 3, 18, 10, 32);
  paintRect(coreCoolingGrid, 6, 5, 12, 6, 35);

  // 15. CORE — Arquivo Científico (nova ala leste)
  const coreArchiveGrid = makeGrid(24, 16, 35, 36);
  paintRect(coreArchiveGrid, 0, 6, 2, 4, 35); // West back to core_branch_east
  paintRect(coreArchiveGrid, 4, 3, 16, 10, 37);
  paintRect(coreArchiveGrid, 6, 5, 12, 6, 35);

  return {
    hotland_foundry_valves: {
      id: 'hotland_foundry_valves',
      name: 'Fundições — Válvulas de Pressão',
      width: 26,
      height: 16,
      tiles: foundryValvesGrid,
      music: 'hotland',
      encounterPool: ['vulkin', 'pyrope'],
      encounterRate: 0.0038,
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
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_foundry_platforms',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hlFoundryValvesSolved',
          lockedMessage: 'As comportas térmicas seguem travadas! Alinhe as 4 válvulas na ordem indicada no painel.',
        },
      ],
      objects: [
        {
          id: 'foundry_valves_sign',
          x: 48,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_foundry_valves_sign',
        },
        {
          id: 'foundry_valve_0',
          x: 116,
          y: 92,
          w: 20,
          h: 20,
          solid: true,
          sprite: valveStep >= 2 || flags.hlFoundryValvesSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_foundry_valve_0',
        },
        {
          id: 'foundry_valve_1',
          x: 174,
          y: 92,
          w: 20,
          h: 20,
          solid: true,
          sprite: valveStep >= 4 || flags.hlFoundryValvesSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_foundry_valve_1',
        },
        {
          id: 'foundry_valve_2',
          x: 116,
          y: 142,
          w: 20,
          h: 20,
          solid: true,
          sprite: valveStep >= 1 || flags.hlFoundryValvesSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_foundry_valve_2',
        },
        {
          id: 'foundry_valve_3',
          x: 174,
          y: 142,
          w: 20,
          h: 20,
          solid: true,
          sprite: valveStep >= 3 || flags.hlFoundryValvesSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_foundry_valve_3',
        },
        {
          id: 'foundry_valves_console',
          x: 248,
          y: 88,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_foundry_valves_console',
        },
      ],
      triggers: [],
    },

    hotland_foundry_platforms: {
      id: 'hotland_foundry_platforms',
      name: 'Fundições — Plataformas sobre Magma',
      width: 28,
      height: 16,
      tiles: foundryPlatformsGrid,
      music: 'hotland',
      encounterPool: ['tsunderplane', 'vulkin'],
      encounterRate: 0.0032,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_foundry_valves',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_foundry_machines',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
      ],
      objects: [
        {
          id: 'foundry_plat_sign',
          x: 34,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_foundry_plat_sign',
        },
        {
          id: 'foundry_plat_bonus',
          x: 160,
          y: 44,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'hlFoundryPlatformsCleared',
          onInteractId: 'hl_foundry_plat_bonus',
        },
        {
          id: 'foundry_plat_save',
          x: 312,
          y: 120,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'hl_save_foundry',
        },
      ],
      triggers: [],
    },

    hotland_foundry_machines: {
      id: 'hotland_foundry_machines',
      name: 'Fundições — Casa de Máquinas',
      width: 26,
      height: 16,
      tiles: foundryMachinesGrid,
      music: 'hotland',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_foundry_platforms',
          spawnX: 400,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_box_puzzle',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hlFoundryMachinesSolved',
          lockedMessage: 'O fluxo térmico está sobrecarregado! Desvie a energia e desligue as duas turbinas.',
        },
      ],
      objects: [
        {
          id: 'foundry_divert_switch',
          x: 180,
          y: 62,
          w: 18,
          h: 18,
          solid: true,
          sprite: flags.hlFoundryFlowDiverted ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hl_foundry_divert',
        },
        {
          id: 'foundry_machine_a',
          x: 114,
          y: 112,
          w: 28,
          h: 26,
          solid: true,
          sprite: flags.hlFoundryMachineAOff ? 'foundry_machine_off' : 'foundry_machine',
          onInteractId: 'hl_foundry_machine_a',
        },
        {
          id: 'foundry_machine_b',
          x: 230,
          y: 112,
          w: 28,
          h: 26,
          solid: true,
          sprite: flags.hlFoundryMachineBOff ? 'foundry_machine_off' : 'foundry_machine',
          onInteractId: 'hl_foundry_machine_b',
        },
        {
          id: 'foundry_worker_npc',
          x: 78,
          y: 168,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          hiddenIfFlag: 'hlFoundryMachinesSolved',
          onInteractId: 'hl_foundry_worker',
        },
        {
          id: 'foundry_worker_post',
          x: 78,
          y: 168,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          shownIfFlag: 'hlFoundryMachinesSolved',
          onInteractId: 'hl_foundry_worker_post',
        },
      ],
      triggers: [],
    },

    hotland_transport_hub: {
      id: 'hotland_transport_hub',
      name: 'Complexo de Transporte — Central',
      width: 28,
      height: 16,
      tiles: transportHubGrid,
      music: 'hotland',
      encounterPool: ['vulkin', 'tsunderplane'],
      encounterRate: 0.003,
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
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_transport_crates',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 192,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'hotland_art_club',
          spawnX: 184,
          spawnY: 210,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'transport_art_sign',
          x: 152,
          y: 28,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_transport_art_sign',
        },
        {
          id: 'transport_dir_switch',
          x: 120,
          y: 118,
          w: 18,
          h: 18,
          solid: true,
          sprite: Number(flags.hlTransportConveyorDir ?? 0) === 1 ? 'switch_on' : 'switch_off',
          onInteractId: 'hl_transport_flip_dir',
        },
        {
          id: 'transport_hub_terminal',
          x: 310,
          y: 118,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_transport_hub_terminal',
        },
        {
          id: 'transport_operator',
          x: 68,
          y: 170,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'heats_npc',
          onInteractId: 'hl_transport_operator',
        },
      ],
      triggers: [],
    },

    hotland_art_club: {
      id: 'hotland_art_club',
      name: 'Clube de Arte de Hotland',
      width: 24,
      height: 16,
      tiles: artClubGrid,
      music: 'town',
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'hotland_transport_hub',
          spawnX: 216,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'art_board_notice',
          x: 42,
          y: 34,
          w: 26,
          h: 20,
          solid: true,
          sprite: 'bulletin_board',
          onInteractId: 'hl_art_board',
        },
        {
          id: 'art_mina',
          x: 84,
          y: 84,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'art_mina_npc',
          onInteractId: 'hl_art_mina',
        },
        {
          id: 'art_teo',
          x: 182,
          y: 66,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'art_teo_npc',
          onInteractId: 'hl_art_teo',
        },
        {
          id: 'art_luma',
          x: 278,
          y: 94,
          w: 18,
          h: 22,
          solid: true,
          sprite: 'art_luma_npc',
          onInteractId: 'hl_art_luma',
        },
        {
          id: 'art_easel_main',
          x: 176,
          y: 128,
          w: 26,
          h: 26,
          solid: true,
          sprite: 'art_easel',
          onInteractId: 'hl_art_easel_open',
        },
        {
          id: 'art_sculpture_piece',
          x: 294,
          y: 158,
          w: 22,
          h: 26,
          solid: true,
          sprite: 'art_sculpture',
          onInteractId: 'hl_art_sculpture',
        },
        {
          id: 'art_wall_gallery',
          x: 118,
          y: 34,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'wall_photo',
          onInteractId: 'hl_art_painting_1',
        },
        {
          id: 'art_wall_gallery_2',
          x: 244,
          y: 34,
          w: 28,
          h: 18,
          solid: true,
          sprite: 'wall_photo',
          onInteractId: 'hl_art_painting_2',
        },
        {
          id: 'art_snack_table',
          x: 64,
          y: 162,
          w: 26,
          h: 18,
          solid: true,
          sprite: 'cafe_table',
          onInteractId: 'hl_art_snack',
        },
      ],
      triggers: [],
    },

    hotland_transport_crates: {
      id: 'hotland_transport_crates',
      name: 'Complexo de Transporte — Carga & Placas',
      width: 26,
      height: 16,
      tiles: transportCratesGrid,
      music: 'hotland',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_transport_hub',
          spawnX: 398,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 398,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_transport_elevators',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hlTransportCratesSolved',
          lockedMessage: 'Empurre as duas caixas até as placas laranjas (ou use o terminal de resgate se prender uma)!',
        },
      ],
      objects: [
        {
          id: 'crates_sign',
          x: 46,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_transport_crates_sign',
        },
        {
          id: 'crates_reset_term',
          x: 46,
          y: 164,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_transport_crates_reset',
        },
      ],
      triggers: [],
    },

    hotland_transport_elevators: {
      id: 'hotland_transport_elevators',
      name: 'Complexo de Transporte — Elevadores',
      width: 24,
      height: 16,
      tiles: transportElevGrid,
      music: 'hotland',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_transport_crates',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 366,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_market_district',
          spawnX: 28,
          spawnY: 136,
          spawnFacing: 'right',
          requiredFlag: 'hlTransportElevSolved',
          lockedMessage: 'Os elevadores de carga não sincronizaram! Ative os painéis na sequência certa: Centro → Norte → Sul.',
        },
      ],
      objects: [
        {
          id: 'elev_sign',
          x: 44,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_transport_elev_sign',
        },
        {
          id: 'elev_panel_0', // Norte (2º)
          x: 158,
          y: 54,
          w: 18,
          h: 18,
          solid: true,
          sprite: Number(flags.hlTransportElevStep ?? 0) >= 2 || flags.hlTransportElevSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hl_transport_elev_0',
        },
        {
          id: 'elev_panel_1', // Centro (1º)
          x: 158,
          y: 114,
          w: 18,
          h: 18,
          solid: true,
          sprite: Number(flags.hlTransportElevStep ?? 0) >= 1 || flags.hlTransportElevSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hl_transport_elev_1',
        },
        {
          id: 'elev_panel_2', // Sul (3º)
          x: 158,
          y: 174,
          w: 18,
          h: 18,
          solid: true,
          sprite: flags.hlTransportElevSolved ? 'switch_on' : 'switch_marked_off',
          onInteractId: 'hl_transport_elev_2',
        },
      ],
      triggers: [],
    },

    hotland_market_district: {
      id: 'hotland_market_district',
      name: 'Distrito Comercial de Hotland',
      width: 30,
      height: 18,
      tiles: marketGrid,
      music: 'town',
      doors: [
        {
          x: 0,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'hotland_transport_elevators',
          spawnX: 334,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 462,
          y: 112,
          w: 18,
          h: 64,
          targetRoom: 'hotland_energy_grid',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
        },
        {
          x: 208,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'hotland_blue_walk',
          spawnX: 200,
          spawnY: 172,
          spawnFacing: 'up',
        },
        {
          x: 208,
          y: 270,
          w: 64,
          h: 18,
          targetRoom: 'hotland_research_wing',
          spawnX: 184,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'market_save_star',
          x: 60,
          y: 186,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'save_star',
          onInteractId: 'hl_save_market',
        },
        {
          id: 'market_food_stall',
          x: 84,
          y: 80,
          w: 36,
          h: 22,
          solid: true,
          sprite: 'market_stall_food',
          onInteractId: 'hl_market_food_stall',
        },
        {
          id: 'market_tea_stall',
          x: 342,
          y: 80,
          w: 36,
          h: 22,
          solid: true,
          sprite: 'market_stall_tea',
          onInteractId: 'hl_market_tea_stall',
        },
        {
          id: 'market_npc_1',
          x: 112,
          y: 184,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          onInteractId: 'hl_market_npc_1',
        },
        {
          id: 'market_npc_2',
          x: 356,
          y: 184,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'heats_npc',
          onInteractId: 'hl_market_npc_2',
        },
        {
          id: 'market_board',
          x: 398,
          y: 146,
          w: 22,
          h: 18,
          solid: true,
          sprite: 'bulletin_board',
          onInteractId: 'hl_market_board',
        },
        ...(showCookieBlue
          ? [
              {
                id: 'blue_cookie_stand',
                x: 220,
                y: 96,
                w: 44,
                h: 22,
                solid: true,
                sprite: 'cookie_stand' as const,
                onInteractId: 'hl_blue_cookie_stand',
              },
              {
                id: 'blue_cookie_npc',
                x: 234,
                y: 72,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: 'hl_blue_cookie_talk',
              },
              {
                id: 'blue_cookie_crate',
                x: 274,
                y: 98,
                w: 20,
                h: 18,
                solid: true,
                sprite: 'cookie_crate' as const,
                onInteractId: 'hl_blue_cookie_crate',
              },
            ]
          : []),
      ],
      triggers: [],
    },

    hotland_research_wing: {
      id: 'hotland_research_wing',
      name: 'Setor de Pesquisa Abandonado',
      width: 24,
      height: 16,
      tiles: researchGrid,
      music: 'lab',
      doors: [
        {
          x: 160,
          y: 0,
          w: 64,
          h: 18,
          targetRoom: 'hotland_market_district',
          spawnX: 232,
          spawnY: 236,
          spawnFacing: 'up',
        },
      ],
      objects: [
        {
          id: 'research_log_1',
          x: 68,
          y: 80,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'hl_research_log_1',
        },
        {
          id: 'research_log_2',
          x: 142,
          y: 146,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'hl_research_log_2',
        },
        {
          id: 'research_log_3',
          x: 84,
          y: 170,
          w: 22,
          h: 22,
          solid: true,
          sprite: 'lab_vat',
          onInteractId: 'hl_research_log_3',
        },
        {
          id: 'research_door_term',
          x: 224,
          y: 118,
          w: 18,
          h: 20,
          solid: true,
          sprite: flags.hlResearchDoorOpen ? 'switch_on' : 'terminal',
          onInteractId: 'hl_research_unlock',
        },
        {
          id: 'research_cache',
          x: 300,
          y: 66,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          hiddenIfFlag: 'hlResearchKeyTaken',
          onInteractId: 'hl_research_cache',
        },
      ],
      triggers: [],
    },

    hotland_blue_walk: {
      id: 'hotland_blue_walk',
      name: 'Mirante Vulcânico',
      width: 26,
      height: 14,
      tiles: blueWalkGrid,
      music: 'town',
      doors: [
        {
          x: 176,
          y: 206,
          w: 64,
          h: 18,
          targetRoom: 'hotland_market_district',
          spawnX: 232,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'blue_walk_bench',
          x: 92,
          y: 96,
          w: 36,
          h: 16,
          solid: true,
          sprite: 'village_bench',
          onInteractId: 'hl_blue_walk_bench',
        },
        {
          id: 'blue_walk_telescope',
          x: 320,
          y: 92,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'telescope',
          onInteractId: 'hl_blue_walk_view',
        },
        ...(showWalkBlue && !flags.hlBlueWalkActive
          ? [
              {
                id: 'blue_walk_npc',
                x: 200,
                y: 96,
                w: 18,
                h: 22,
                solid: true,
                sprite: 'blue_npc' as const,
                onInteractId: 'hl_blue_walk_talk',
              },
            ]
          : []),
      ],
      triggers: [],
    },

    hotland_energy_grid: {
      id: 'hotland_energy_grid',
      name: 'Hotland — Rede de Energia',
      width: 26,
      height: 16,
      tiles: energyGrid,
      music: 'hotland',
      encounterPool: ['pyrope', 'vulkin'],
      encounterRate: 0.0032,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_market_district',
          spawnX: 430,
          spawnY: 136,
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
          requiredFlag: 'hlEnergyGridSolved',
          lockedMessage: 'A barreira do estúdio exige todos os 4 nós de energia ligados simultaneamente!',
        },
      ],
      objects: [
        {
          id: 'energy_sign',
          x: 42,
          y: 72,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_energy_sign',
        },
        {
          id: 'energy_node_0',
          x: 108,
          y: 78,
          w: 22,
          h: 22,
          solid: true,
          sprite: (Number(flags.hlEnergyNodesMask ?? 0) & 1) || energySolved ? 'energy_node_on' : 'energy_node_off',
          onInteractId: 'hl_energy_node_0',
        },
        {
          id: 'energy_node_1',
          x: 196,
          y: 78,
          w: 22,
          h: 22,
          solid: true,
          sprite: (Number(flags.hlEnergyNodesMask ?? 0) & 2) || energySolved ? 'energy_node_on' : 'energy_node_off',
          onInteractId: 'hl_energy_node_1',
        },
        {
          id: 'energy_node_2',
          x: 108,
          y: 158,
          w: 22,
          h: 22,
          solid: true,
          sprite: (Number(flags.hlEnergyNodesMask ?? 0) & 4) || energySolved ? 'energy_node_on' : 'energy_node_off',
          onInteractId: 'hl_energy_node_2',
        },
        {
          id: 'energy_node_3',
          x: 196,
          y: 158,
          w: 22,
          h: 22,
          solid: true,
          sprite: (Number(flags.hlEnergyNodesMask ?? 0) & 8) || energySolved ? 'energy_node_on' : 'energy_node_off',
          onInteractId: 'hl_energy_node_3',
        },
        {
          id: 'energy_reset_term',
          x: 278,
          y: 118,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_energy_reset',
        },
      ],
      triggers: [],
    },

    hotland_musical_stage: {
      id: 'hotland_musical_stage',
      name: 'Palco Musical MTT',
      width: 26,
      height: 16,
      tiles: musicalGrid,
      music: flags.hlMusicalShowDone ? 'hotland' : 'mettaton',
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
          targetRoom: 'hotland_conveyor_puzzle',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hlMusicalShowDone',
          lockedMessage: 'O show musical vai começar! Suba no holofote para apresentar seu número!',
        },
      ],
      objects: [
        {
          id: 'musical_spot',
          x: 150,
          y: 118,
          w: 36,
          h: 24,
          solid: false,
          sprite: 'music_spot',
          onInteractId: 'hl_musical_start',
        },
        {
          id: 'mettaton_musical_npc',
          x: 222,
          y: 86,
          w: 20,
          h: 24,
          solid: true,
          sprite: 'mettaton_npc',
          hiddenIfFlag: 'hlMusicalShowDone',
          onInteractId: 'hl_musical_start',
        },
        {
          id: 'musical_fan_npc',
          x: 84,
          y: 66,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'resort_npc',
          onInteractId: 'hl_musical_fan',
        },
      ],
      triggers: [],
    },

    hotland_security_gauntlet: {
      id: 'hotland_security_gauntlet',
      name: 'Hotland — Segurança Combinada',
      width: 28,
      height: 16,
      tiles: securityGrid,
      music: 'hotland',
      encounterPool: ['pyrope', 'tsunderplane'],
      encounterRate: 0.0034,
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_conveyor_puzzle',
          spawnX: 368,
          spawnY: 112,
          spawnFacing: 'left',
        },
        {
          x: 430,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'hotland_muffet_lair',
          spawnX: 28,
          spawnY: 112,
          spawnFacing: 'right',
          requiredFlag: 'hlSecuritySolved',
          lockedMessage: 'Trava dupla ativa! Empurre a caixa até a placa e desative o sensor de laser.',
        },
      ],
      objects: [
        {
          id: 'security_sign',
          x: 42,
          y: 62,
          w: 16,
          h: 16,
          solid: true,
          sprite: 'sign',
          onInteractId: 'hl_security_sign',
        },
        {
          id: 'security_sensor_term',
          x: 248,
          y: 62,
          w: 18,
          h: 20,
          solid: true,
          sprite: flags.hlSecuritySensorOff ? 'switch_on' : 'terminal',
          onInteractId: 'hl_security_sensor',
        },
        {
          id: 'security_reset_term',
          x: 42,
          y: 170,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_security_reset',
        },
      ],
      triggers: [],
    },

    core_cooling_duct: {
      id: 'core_cooling_duct',
      name: 'CORE — Duto de Resfriamento',
      width: 24,
      height: 16,
      tiles: coreCoolingGrid,
      music: 'core',
      encounterPool: ['madjick', 'final_froggit'],
      encounterRate: 0.004,
      doors: [
        {
          x: 160,
          y: 238,
          w: 64,
          h: 18,
          targetRoom: 'core_branch_west',
          spawnX: 168,
          spawnY: 36,
          spawnFacing: 'down',
        },
      ],
      objects: [
        {
          id: 'cooling_vent_0',
          x: 96,
          y: 96,
          w: 20,
          h: 20,
          solid: true,
          sprite: Number(flags.coreCoolingStep ?? 0) >= 2 || flags.coreCoolingSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_core_cooling_0',
        },
        {
          id: 'cooling_vent_1',
          x: 180,
          y: 96,
          w: 20,
          h: 20,
          solid: true,
          sprite: flags.coreCoolingSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_core_cooling_1',
        },
        {
          id: 'cooling_vent_2',
          x: 264,
          y: 96,
          w: 20,
          h: 20,
          solid: true,
          sprite: Number(flags.coreCoolingStep ?? 0) >= 1 || flags.coreCoolingSolved ? 'foundry_valve_on' : 'foundry_valve',
          onInteractId: 'hl_core_cooling_2',
        },
        {
          id: 'cooling_terminal',
          x: 180,
          y: 168,
          w: 18,
          h: 20,
          solid: true,
          sprite: 'terminal',
          onInteractId: 'hl_core_cooling_log',
        },
        {
          id: 'cooling_loot',
          x: 300,
          y: 160,
          w: 16,
          h: 16,
          solid: false,
          sprite: 'ribbon_sparkle',
          shownIfFlag: 'coreCoolingSolved',
          hiddenIfFlag: 'coreCoolingTeaTaken',
          onInteractId: 'hl_core_cooling_tea',
        },
      ],
      triggers: [],
    },

    core_archive_room: {
      id: 'core_archive_room',
      name: 'CORE — Arquivo Científico',
      width: 24,
      height: 16,
      tiles: coreArchiveGrid,
      music: 'core',
      doors: [
        {
          x: 0,
          y: 96,
          w: 18,
          h: 64,
          targetRoom: 'core_branch_east',
          spawnX: 308,
          spawnY: 112,
          spawnFacing: 'left',
        },
      ],
      objects: [
        {
          id: 'archive_desk_1',
          x: 108,
          y: 78,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'lab_monitor',
          onInteractId: 'hl_core_archive_1',
        },
        {
          id: 'archive_desk_2',
          x: 196,
          y: 78,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'diary_desk',
          onInteractId: 'hl_core_archive_2',
        },
        {
          id: 'archive_desk_3',
          x: 152,
          y: 152,
          w: 22,
          h: 20,
          solid: true,
          sprite: 'bookshelf',
          onInteractId: 'hl_core_archive_3',
        },
        {
          id: 'archive_crack',
          x: 282,
          y: 120,
          w: 24,
          h: 24,
          solid: false,
          sprite: 'crack_lore',
          onInteractId: 'hl_core_archive_crack',
        },
      ],
      triggers: [],
    },
  };
}
