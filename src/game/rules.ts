import { ITEMS, SAVE_STORAGE_KEY } from './constants';
import {
  PlayerStats,
  RoomDef,
  RoomObject,
  SaveData,
  StoryFlags,
  TileType,
} from './types';

export function isSolidTile(tile: TileType): boolean {
  return (
    tile === 1 ||
    tile === 4 ||
    tile === 5 ||
    tile === 6 ||
    tile === 9 ||
    tile === 16 ||
    tile === 17 ||
    tile === 19 ||
    tile === 22 ||
    tile === 24 ||
    tile === 30 ||
    tile === 31 ||
    tile === 33 ||
    tile === 36 ||
    tile === 38 ||
    tile === 40 ||
    tile === 42 ||
    tile === 45 ||
    tile === 49 ||
    tile === 52 ||
    tile === 59
  );
}

export function doesBulletHurtSoul(
  rule: 'normal' | 'blue' | 'orange' | undefined,
  soulMoved: boolean
): boolean {
  if (rule === 'blue') return soulMoved;
  if (rule === 'orange') return !soulMoved;
  return true;
}

export function checkBulletOverlapSoul(
  bullet: { x: number; y: number; radius: number; shape?: 'circle' | 'bone'; w?: number; h?: number },
  soulX: number,
  soulY: number
): boolean {
  if (bullet.shape === 'bone' && bullet.w && bullet.h) {
    const hw = bullet.w / 2;
    const hh = bullet.h / 2;
    const closestX = Math.max(bullet.x - hw, Math.min(soulX, bullet.x + hw));
    const closestY = Math.max(bullet.y - hh, Math.min(soulY, bullet.y + hh));
    return Math.hypot(soulX - closestX, soulY - closestY) < 3.6;
  }
  return Math.hypot(bullet.x - soulX, bullet.y - soulY) < bullet.radius + 3.8;
}

// V4.1: Exceções intencionais que permanecem acessíveis na rota Genocida
export const GENOCIDE_KEPT_NPC_IDS: ReadonlySet<string> = new Set([
  'gerson_elder_npc', // Gerson (Waterfall)
  'resort_cashier_npc', // Burgerpants (MTT Resort — loja 0G ilimitada na Genocida)
  'kid_caverns_npc', // Kid Monster (Waterfall)
  'temmie_village_shop_npc', // Lojista Temmie (única exceção da Vila Temmie)
  'shop_counter', // Balcão abandonado da QC (saqueável na Genocida)
  'alley_sign', // Placa/barraca abandonada de Bratty & Catty (saqueável na Genocida)
]);

// V4.1: Lista explícita de NPCs evacuados na rota Genocida (cobre Snowdin, Waterfall, Vila Temmie, Hotland, Resort e Vila FDS)
export const GENOCIDE_EVACUATED_NPC_IDS: ReadonlySet<string> = new Set([
  // Snowdin
  'town_bunny_npc',
  'town_kid_npc',
  'town_bear_npc',
  'grillby_npc',
  'grillbys_villager_patron',
  'grillbys_bear_patron',
  'grillbys_pair_a',
  'grillbys_pair_b',
  'grillbys_dog_patron',
  'grillbys_fuku_patron',
  'grillbys_musician_patron',
  'innkeeper_npc',
  'nicecream_entry_npc',
  'lib_librarian_npc',
  'river_angler_npc',
  'snowman_npc',
  'shopkeeper_npc', // QC evacua; shop_counter continua saqueável
  // Waterfall
  'hub_resident_npc',
  'onionsan_hub_npc',
  'clam_girl_wish_npc',
  'napstablook_wf_npc',
  'napsta_house_npc',
  'shyren_stage_npc',
  'shyren_stage_post_npc',
  'shyren_stage_napsta_guest',
  'blook_neighbor_npc',
  'snail_caretaker_npc',
  // Vila Temmie (somente temmie_village_shop_npc permanece!)
  'temmie_village_friend_npc',
  'temmie_artist_npc',
  'temmie_chef_npc',
  'temmie_sleepy_npc',
  'temmie_rival_npc',
  'temmie_hub_npc',
  // Hotland & Resort
  'hot_cat_vendor', // Evacuado por completo (sem sprite, interação ou colisão)
  'heats_flamesman_npc',
  'fuku_fire_entry_npc',
  'rg_helper_recruit',
  'muffet_spider_baker',
  'resort_guest_npc',
  'resort_bellhop',
  'alley_bratty_npc', // Bratty evacua; alley_sign continua saqueável
  'alley_catty_npc', // Catty evacua; alley_sign continua saqueável
  'foundry_worker_npc',
  'foundry_worker_post',
  'market_npc_1',
  'market_npc_2',
  'musical_fan_npc',
  'transport_operator',
  'art_luma',
  'art_mina',
  'art_teo',
  // Vila FDS (proteção dupla para My Lady + moradores)
  'mylady_npc_main',
  'fh_resident',
  'wh_resident',
  'lh_resident',
  'mh_resident',
  'vh_resident',
]);

export function isNpcEvacuatedInGenocide(obj: RoomObject, flags: StoryFlags): boolean {
  if (getStoryRouteTone(flags) !== 'genocide') return false;
  if (GENOCIDE_KEPT_NPC_IDS.has(obj.id)) return false;
  if (GENOCIDE_EVACUATED_NPC_IDS.has(obj.id)) return true;
  return false;
}

export function isObjectVisible(obj: RoomObject, flags: StoryFlags): boolean {
  if (obj.hiddenIfFlag && Boolean(flags[obj.hiddenIfFlag])) {
    return false;
  }
  if (obj.shownIfFlag && !Boolean(flags[obj.shownIfFlag])) {
    return false;
  }
  if (isNpcEvacuatedInGenocide(obj, flags)) {
    return false;
  }
  return true;
}

export function checkCollisionAt(
  room: RoomDef,
  flags: StoryFlags,
  x: number,
  y: number,
  w: number,
  h: number,
  ignoreObjectIds: string[] = []
): boolean {
  // Check tile grid boundaries
  const leftTile = Math.floor(x / 16);
  const rightTile = Math.floor((x + w - 0.01) / 16);
  const topTile = Math.floor(y / 16);
  const bottomTile = Math.floor((y + h - 0.01) / 16);

  if (
    leftTile < 0 ||
    topTile < 0 ||
    rightTile >= room.width ||
    bottomTile >= room.height
  ) {
    return true;
  }

  for (let ty = topTile; ty <= bottomTile; ty++) {
    for (let tx = leftTile; tx <= rightTile; tx++) {
      if (isSolidTile(room.tiles[ty][tx])) {
        return true;
      }
    }
  }

  for (const obj of room.objects) {
    if (!obj.solid) continue;
    if (ignoreObjectIds.includes(obj.id)) continue;
    if (!isObjectVisible(obj, flags)) continue;
    if (x < obj.x + obj.w && x + w > obj.x && y < obj.y + obj.h && y + h > obj.y) {
      return true;
    }
  }

  return false;
}

export function getEffectiveAtk(stats: PlayerStats): number {
  const weapon = ITEMS[stats.weaponId];
  return stats.baseAtk + (weapon?.atkBonus ?? 0);
}

export function getEffectiveDef(stats: PlayerStats): number {
  const armor = ITEMS[stats.armorId];
  return stats.baseDef + (armor?.defBonus ?? 0);
}

export function calculateFightDamage(
  stats: PlayerStats,
  enemyDef: number,
  accuracy01: number
): number {
  const clampedAcc = Math.max(0.05, Math.min(1, accuracy01));
  const atk = getEffectiveAtk(stats);
  const base = Math.max(1, atk - Math.floor(enemyDef / 2));
  const bonus = clampedAcc > 0.92 ? 2.2 : 1.1 + clampedAcc * 0.9;
  return Math.max(1, Math.round(base * bonus));
}

export const UT_LV_THRESHOLDS = [
  0, 10, 30, 70, 120, 200, 300, 500, 800, 1200, 1700, 2500, 3500, 5000, 7000,
  10000, 15000, 25000, 50000, 99999,
] as const;

export function getLvForXp(xp: number): number {
  let lv = 1;
  for (let i = 1; i < UT_LV_THRESHOLDS.length; i++) {
    if (xp >= UT_LV_THRESHOLDS[i]) {
      lv = i + 1;
    }
  }
  return Math.min(20, Math.max(1, lv));
}

export function getCanonicalStatsForLv(lv: number): { maxHp: number; baseAtk: number; baseDef: number } {
  const clamped = Math.min(20, Math.max(1, Math.floor(lv)));
  return {
    maxHp: clamped >= 20 ? 99 : 16 + 4 * clamped,
    baseAtk: 10 + 2 * (clamped - 1),
    baseDef: 10 + Math.floor((clamped - 1) / 4),
  };
}

export function calculateEnemyDamage(
  enemyAtk: number,
  stats: PlayerStats
): number {
  const def = getEffectiveDef(stats);
  // Scales DEF cleanly without collapsing Hotland/CORE/New Home hits to 1 damage
  return Math.max(1, enemyAtk - Math.floor(Math.max(0, def - 10) / 3));
}

export function applyXpAndLevelUp(
  stats: PlayerStats,
  gainedXp: number
): { nextStats: PlayerStats; leveledUp: boolean } {
  const safeGain = Math.max(0, gainedXp);
  const nextXp = stats.xp + safeGain;
  const nextLv = Math.max(stats.lv, getLvForXp(nextXp));
  const canon = getCanonicalStatsForLv(nextLv);
  const leveledUp = nextLv > stats.lv;
  return {
    nextStats: {
      ...stats,
      xp: nextXp,
      lv: nextLv,
      maxHp: canon.maxHp,
      hp: leveledUp ? canon.maxHp : Math.min(canon.maxHp, stats.hp),
      baseAtk: canon.baseAtk,
      baseDef: canon.baseDef,
    },
    leveledUp,
  };
}

export function reconcilePlayerProgression(
  stats: PlayerStats,
  flags: StoryFlags
): PlayerStats {
  const ruinsKills = flags.killsRuins ?? 0;
  const snowdinKills = flags.killsSnowdin ?? 0;
  const waterfallKills = flags.killsWaterfall ?? 0;
  const hotlandKills = flags.killsHotland ?? 0;

  let computedXp =
    ruinsKills * 10 +
    snowdinKills * 22 +
    waterfallKills * 46 +
    hotlandKills * 70;

  // Fallback for older saves that only tracked regional or total kill counters
  const regionalSum = ruinsKills + snowdinKills + waterfallKills + hotlandKills;
  if (flags.killsCount > regionalSum) {
    computedXp += (flags.killsCount - regionalSum) * 12;
  }

  if (flags.torielOutcome === 'killed') computedXp += 150;
  if (flags.doggoOutcome === 'killed') computedXp += 30;
  if (flags.dogsCoupleOutcome === 'killed') computedXp += 160;
  if (flags.lesserDogOutcome === 'killed') computedXp += 20;
  if (flags.greaterDogOutcome === 'killed') computedXp += 80;
  if (flags.zackOutcome === 'killed') computedXp += 200;

  const isUndyingPath =
    flags.sparesCount === 0 &&
    ruinsKills >= QUOTA.ruins &&
    snowdinKills >= QUOTA.snowdin &&
    flags.torielOutcome === 'killed' &&
    flags.zackOutcome === 'killed';
  if (flags.undyneOutcome === 'killed') {
    computedXp += isUndyingPath ? 1500 : 500;
  }

  if (flags.rgOutcome === 'killed') computedXp += 220;
  if (flags.muffetOutcome === 'killed') computedXp += 300;

  const isNeoPath =
    isUndyingPath &&
    waterfallKills >= QUOTA.waterfall &&
    hotlandKills >= QUOTA.hotland &&
    flags.undyneOutcome === 'killed';
  if (flags.mettatonOutcome === 'killed') {
    computedXp += isNeoPath ? 50000 : 800;
  }

  if (flags.blueBossKilled) {
    computedXp += 99999;
  }

  const effectiveXp = Math.max(stats.xp ?? 0, computedXp);
  const targetLv = Math.max(1, getLvForXp(effectiveXp));
  const canon = getCanonicalStatsForLv(targetLv);
  const nextMaxHp = canon.maxHp;
  const nextHp =
    stats.hp >= stats.maxHp
      ? nextMaxHp
      : Math.min(nextMaxHp, Math.max(1, stats.hp + Math.max(0, nextMaxHp - stats.maxHp)));

  return {
    ...stats,
    xp: effectiveXp,
    lv: targetLv,
    maxHp: nextMaxHp,
    hp: nextHp,
    baseAtk: canon.baseAtk,
    baseDef: canon.baseDef,
  };
}

export function useInventoryItem(
  stats: PlayerStats,
  inventory: string[],
  index: number
): {
  nextStats: PlayerStats;
  nextInventory: string[];
  message: string;
  used: boolean;
} {
  if (index < 0 || index >= inventory.length) {
    return {
      nextStats: stats,
      nextInventory: inventory,
      message: 'Item inválido.',
      used: false,
    };
  }

  const itemId = inventory[index];
  const item = ITEMS[itemId];
  if (!item) {
    return {
      nextStats: stats,
      nextInventory: inventory,
      message: 'Você não sabe como usar isso.',
      used: false,
    };
  }

  if (item.type === 'heal') {
    const heal = item.healAmount ?? 0;
    const newHp = Math.min(stats.maxHp, stats.hp + heal);
    const healed = newHp - stats.hp;
    const nextInv = [...inventory];
    nextInv.splice(index, 1);
    const fullText = newHp >= stats.maxHp ? 'Seu HP foi totalmente recuperado.' : `Você recuperou ${healed} HP.`;
    return {
      nextStats: { ...stats, hp: newHp },
      nextInventory: nextInv,
      message: `Você usou ${item.name}. ${fullText}`,
      used: true,
    };
  }

  if (item.type === 'weapon') {
    const prevWeapon = stats.weaponId;
    const nextInv = [...inventory];
    nextInv.splice(index, 1, prevWeapon);
    return {
      nextStats: { ...stats, weaponId: item.id },
      nextInventory: nextInv,
      message: `Você equipou ${item.name}.`,
      used: true,
    };
  }

  if (item.type === 'armor') {
    const prevArmor = stats.armorId;
    const nextInv = [...inventory];
    nextInv.splice(index, 1, prevArmor);
    return {
      nextStats: { ...stats, armorId: item.id },
      nextInventory: nextInv,
      message: `Você equipou ${item.name}.`,
      used: true,
    };
  }

  return {
    nextStats: stats,
    nextInventory: inventory,
    message: 'Nada aconteceu.',
    used: false,
  };
}

export function discardInventoryItem(
  inventory: string[],
  index: number,
  protectedIds?: ReadonlySet<string>
): {
  nextInventory: string[];
  discarded: boolean;
  discardedId?: string;
  message: string;
} {
  if (index < 0 || index >= inventory.length) {
    return {
      nextInventory: inventory,
      discarded: false,
      message: 'Slot inválido.',
    };
  }
  const itemId = inventory[index];
  if (protectedIds?.has(itemId)) {
    const itemName = ITEMS[itemId]?.name ?? itemId;
    return {
      nextInventory: inventory,
      discarded: false,
      message: `${itemName} é um item-chave e não pode ser descartado.`,
    };
  }
  const nextInv = [...inventory];
  nextInv.splice(index, 1);
  const itemName = ITEMS[itemId]?.name ?? itemId;
  return {
    nextInventory: nextInv,
    discarded: true,
    discardedId: itemId,
    message: `Você descartou ${itemName}.`,
  };
}

export function determineChapterOutcome(flags: StoryFlags): 'pacifist' | 'neutral' | 'aggressive' {
  if (flags.hotlandCompleted) {
    if (
      flags.killsCount === 0 &&
      flags.mettatonOutcome === 'spared' &&
      flags.muffetOutcome !== 'killed' &&
      flags.rgOutcome !== 'killed' &&
      flags.undyneOutcome !== 'killed' &&
      flags.zackOutcome !== 'killed' &&
      flags.torielOutcome !== 'killed'
    ) {
      return 'pacifist';
    }
    if (
      flags.mettatonOutcome === 'killed' ||
      flags.muffetOutcome === 'killed' ||
      flags.undyneOutcome === 'killed' ||
      flags.zackOutcome === 'killed' ||
      flags.torielOutcome === 'killed' ||
      flags.killsCount >= 4
    ) {
      return 'aggressive';
    }
    return 'neutral';
  }
  if (flags.waterfallCompleted) {
    if (
      flags.killsCount === 0 &&
      flags.undyneOutcome === 'spared' &&
      flags.zackOutcome !== 'killed' &&
      flags.torielOutcome !== 'killed'
    ) {
      return 'pacifist';
    }
    if (
      flags.undyneOutcome === 'killed' ||
      flags.zackOutcome === 'killed' ||
      flags.torielOutcome === 'killed' ||
      flags.killsCount >= 4
    ) {
      return 'aggressive';
    }
    return 'neutral';
  }
  if (flags.snowdinCompleted) {
    if (
      flags.killsCount === 0 &&
      flags.zackOutcome === 'spared' &&
      flags.torielOutcome !== 'killed'
    ) {
      return 'pacifist';
    }
    if (flags.zackOutcome === 'killed' || flags.torielOutcome === 'killed' || flags.killsCount >= 3) {
      return 'aggressive';
    }
    return 'neutral';
  }
  if (flags.killsCount === 0 && flags.torielOutcome === 'spared') {
    return 'pacifist';
  }
  if (flags.torielOutcome === 'killed' || flags.killsCount >= 3) {
    return 'aggressive';
  }
  return 'neutral';
}

export function canUnlockBlueUndyneDate(flags: StoryFlags): boolean {
  if (
    flags.killsCount > 0 ||
    flags.undyneOutcome !== 'spared' ||
    flags.zackOutcome === 'killed' ||
    flags.torielOutcome === 'killed' ||
    flags.rgOutcome === 'killed' ||
    flags.muffetOutcome === 'killed'
  ) {
    return false;
  }
  return flags.blueUndyneBond >= 1 || flags.alphysDateRecruited;
}

export function canUnlockSnowdinTraining(flags: StoryFlags): boolean {
  if (
    !flags.waterfallCompleted ||
    flags.undyneOutcome !== 'spared' ||
    flags.zackOutcome !== 'spared' ||
    flags.blueUndyneBond < 1 ||
    getStoryRouteTone(flags) === 'genocide'
  ) {
    return false;
  }
  return true;
}

export type Act5Route = 'true_pacifist' | 'neutral' | 'genocide';

export function isEligibleForTrueLab(flags: StoryFlags): boolean {
  return (
    flags.killsCount === 0 &&
    flags.torielOutcome === 'spared' &&
    flags.zackOutcome === 'spared' &&
    flags.undyneOutcome === 'spared' &&
    flags.rgOutcome !== 'killed' &&
    flags.muffetOutcome !== 'killed' &&
    flags.mettatonOutcome === 'spared' &&
    flags.blueUndyneDateDone &&
    flags.alphysLabVisited
  );
}

export function classifyAct5Route(flags: StoryFlags): Act5Route {
  const hotlandBossesBlocked =
    flags.rgOutcome === 'spared' ||
    flags.muffetOutcome === 'spared' ||
    (flags.rgDone && flags.rgOutcome !== 'killed') ||
    (flags.muffetDone && flags.muffetOutcome !== 'killed') ||
    (flags.hotlandCompleted && (flags.rgOutcome !== 'killed' || flags.muffetOutcome !== 'killed'));

  if (
    !hotlandBossesBlocked &&
    flags.sparesCount === 0 &&
    (flags.killsRuins ?? 0) >= QUOTA.ruins &&
    (flags.killsSnowdin ?? 0) >= QUOTA.snowdin &&
    (flags.killsWaterfall ?? 0) >= QUOTA.waterfall &&
    (flags.killsHotland ?? 0) >= QUOTA.hotland &&
    flags.torielOutcome === 'killed' &&
    flags.zackOutcome === 'killed' &&
    flags.undyneOutcome === 'killed' &&
    flags.mettatonOutcome === 'killed'
  ) {
    return 'genocide';
  }
  if (isEligibleForTrueLab(flags) && flags.trueLabCompleted) {
    return 'true_pacifist';
  }
  return 'neutral';
}

export type StoryRouteTone = 'pacifist' | 'neutral' | 'genocide';

/**
 * Single source of truth for reactive route tone across all 5 acts without
 * modifying ending gating (`determineChapterOutcome`, `classifyAct5Route`,
 * `isEligibleForTrueLab`, `canUnlockBlueUndyneDate`).
 */
export const QUOTA = { ruins: 20, snowdin: 16, waterfall: 18, hotland: 40 } as const;

/** Quantos monstros comuns faltam na região (só enquanto a Genocida está de pé). */
export function quotaRemaining(flags: StoryFlags, region: 'ruins' | 'snowdin' | 'waterfall' | 'hotland'): number | null {
  if (flags.sparesCount !== 0) return null;
  const prevOk = region === 'ruins' ? true : region === 'snowdin' ? (flags.killsRuins ?? 0) >= QUOTA.ruins   : region === 'waterfall' ? (flags.killsRuins ?? 0) >= QUOTA.ruins && (flags.killsSnowdin ?? 0) >= QUOTA.snowdin
    : (flags.killsRuins ?? 0) >= QUOTA.ruins && (flags.killsSnowdin ?? 0) >= QUOTA.snowdin && (flags.killsWaterfall ?? 0) >= QUOTA.waterfall;
  if (!prevOk || flags.killsCount === 0) return null;
  const done = region === 'ruins' ? flags.killsRuins : region === 'snowdin' ? flags.killsSnowdin : region === 'waterfall' ? flags.killsWaterfall : flags.killsHotland;
  return Math.max(0, QUOTA[region] - (done ?? 0));
}

export function getStoryRouteTone(flags: StoryFlags): StoryRouteTone {
  if (flags.hotlandCompleted) {
    const act5 = classifyAct5Route(flags);
    if (act5 === 'genocide') return 'genocide';
    if (act5 === 'true_pacifist') return 'pacifist';
    return 'neutral';
  }

  const killedAnyBoss =
    flags.torielOutcome === 'killed' ||
    flags.zackOutcome === 'killed' ||
    flags.undyneOutcome === 'killed' ||
    flags.rgOutcome === 'killed' ||
    flags.muffetOutcome === 'killed' ||
    flags.mettatonOutcome === 'killed';

  if (flags.killsCount === 0 && !killedAnyBoss) {
    return 'pacifist';
  }

  // Genocida exige: zero poupados, cota regional cumprida e todos os chefes/encontros obrigatórios abatidos.
  const clean = flags.sparesCount === 0;
  const ruinsOk = clean && (flags.killsRuins ?? 0) >= QUOTA.ruins;
  const snowdinOk = ruinsOk && flags.torielOutcome === 'killed' && (flags.killsSnowdin ?? 0) >= QUOTA.snowdin;
  const waterfallOk = snowdinOk && flags.zackOutcome === 'killed' && (flags.killsWaterfall ?? 0) >= QUOTA.waterfall;

  if (flags.waterfallCompleted) {
    if (!waterfallOk || flags.undyneOutcome !== 'killed') return 'neutral';
    // Se RG 01/02 ou Muffet foram explicitamente poupados ou não foram eliminados quando o encontro terminou, aborta Genocida.
    if (flags.rgOutcome === 'spared' || flags.muffetOutcome === 'spared') return 'neutral';
    if (flags.rgDone && flags.rgOutcome !== 'killed') return 'neutral';
    if (flags.muffetDone && flags.muffetOutcome !== 'killed') return 'neutral';
    return 'genocide';
  }
  if (flags.snowdinCompleted) {
    return snowdinOk && flags.zackOutcome === 'killed' ? 'genocide' : 'neutral';
  }
  if (flags.ruinsCompleted) {
    return ruinsOk && flags.torielOutcome === 'killed' ? 'genocide' : 'neutral';
  }
  return ruinsOk ? 'genocide' : 'neutral';
}

export function getKilledKeyCharacters(flags: StoryFlags): string[] {
  const names: string[] = [];
  if (flags.torielOutcome === 'killed') names.push('Toriel');
  if (flags.doggoOutcome === 'killed') names.push('Doggo');
  if (flags.dogsCoupleOutcome === 'killed') names.push('Dogamy e Dogaressa');
  if (flags.lesserDogOutcome === 'killed') names.push('Lesser Dog');
  if (flags.greaterDogOutcome === 'killed') names.push('Greater Dog');
  if (flags.zackOutcome === 'killed') names.push('Zack');
  if (flags.madDummyOutcome === 'killed') names.push('Boneco Furioso');
  if (flags.undyneOutcome === 'killed') names.push('Undyne');
  if (flags.rgOutcome === 'killed') names.push('RG 01 e RG 02');
  if (flags.muffetOutcome === 'killed') names.push('Muffet');
  if (flags.mettatonOutcome === 'killed') names.push('Mettaton');
  return names;
}

export function getSparedKeyCharacters(flags: StoryFlags): string[] {
  const names: string[] = [];
  if (flags.torielOutcome === 'spared') names.push('Toriel');
  if (flags.doggoOutcome === 'spared') names.push('Doggo');
  if (flags.dogsCoupleOutcome === 'spared') names.push('Dogamy e Dogaressa');
  if (flags.lesserDogOutcome === 'spared') names.push('Lesser Dog');
  if (flags.greaterDogOutcome === 'spared') names.push('Greater Dog');
  if (flags.zackOutcome === 'spared') names.push('Zack');
  if (flags.undyneOutcome === 'spared') names.push('Undyne');
  if (flags.rgOutcome === 'spared') names.push('RG 01 e RG 02');
  if (flags.muffetOutcome === 'spared') names.push('Muffet');
  if (flags.mettatonOutcome === 'spared') names.push('Mettaton');
  return names;
}

export function swapWithDimensionalBox(
  inventory: string[],
  box: string[],
  source: 'inv' | 'box',
  index: number,
  maxSlots = 8
): { nextInventory: string[]; nextBox: string[]; moved: boolean; message: string } {
  if (source === 'inv') {
    if (index < 0 || index >= inventory.length) {
      return { nextInventory: inventory, nextBox: box, moved: false, message: 'Slot inválido.' };
    }
    if (box.length >= maxSlots) {
      return {
        nextInventory: inventory,
        nextBox: box,
        moved: false,
        message: 'A Caixa Dimensional está cheia.',
      };
    }
    const nextInventory = [...inventory];
    const [item] = nextInventory.splice(index, 1);
    const nextBox = [...box, item];
    const name = ITEMS[item]?.name ?? item;
    return {
      nextInventory,
      nextBox,
      moved: true,
      message: `${name} guardado na Caixa Dimensional.`,
    };
  }

  if (index < 0 || index >= box.length) {
    return { nextInventory: inventory, nextBox: box, moved: false, message: 'Caixa vazia.' };
  }
  if (inventory.length >= maxSlots) {
    return {
      nextInventory: inventory,
      nextBox: box,
      moved: false,
      message: 'Sua mochila está cheia.',
    };
  }
  const nextBox = [...box];
  const [item] = nextBox.splice(index, 1);
  const nextInventory = [...inventory, item];
  const name = ITEMS[item]?.name ?? item;
  return {
    nextInventory,
    nextBox,
    moved: true,
    message: `${name} retirado da Caixa Dimensional.`,
  };
}

export function serializeSaveData(data: SaveData): string {
  return JSON.stringify(data);
}

export function parseSaveData(raw: string | null): SaveData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || typeof parsed !== 'object' || !parsed.roomId || !parsed.stats || !parsed.flags) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loadLocalSave(): SaveData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return parseSaveData(window.localStorage.getItem(SAVE_STORAGE_KEY));
}

export function writeLocalSave(data: SaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(SAVE_STORAGE_KEY, serializeSaveData(data));
}

export function navigateLinearIndex(current: number, length: number, delta: number): number {
  if (length <= 0) return 0;
  const clamped = ((current % length) + length) % length;
  return (((clamped + delta) % length) + length) % length;
}

export function navigateGridIndex(
  current: number,
  length: number,
  cols: number,
  dir: 'up' | 'down' | 'left' | 'right'
): number {
  if (length <= 1) return 0;
  const safeCols = Math.max(1, cols);
  const idx = Math.max(0, Math.min(length - 1, current));

  if (dir === 'left') {
    const col = idx % safeCols;
    if (col > 0) return idx - 1;
    const rowEnd = Math.min(length - 1, idx + safeCols - 1);
    return rowEnd;
  }

  if (dir === 'right') {
    const col = idx % safeCols;
    if (col + 1 < safeCols && idx + 1 < length) return idx + 1;
    return idx - col;
  }

  if (dir === 'up') {
    if (idx - safeCols >= 0) return idx - safeCols;
    let candidate = idx;
    while (candidate + safeCols < length) {
      candidate += safeCols;
    }
    return candidate;
  }

  // down
  if (idx + safeCols < length) return idx + safeCols;
  return idx % safeCols;
}

export interface UnlockedActs {
  snowdin: boolean;
  waterfall: boolean;
  hotland: boolean;
  truelab: boolean;
  newhome: boolean;
}

export function getUnlockedActs(flags: StoryFlags): UnlockedActs {
  return {
    snowdin: Boolean(flags.ruinsCompleted || flags.torielBossDone || flags.snowdinCompleted),
    waterfall: Boolean(flags.snowdinCompleted || flags.zackBossDone || flags.waterfallCompleted),
    hotland: Boolean(flags.waterfallCompleted || flags.undyneBossDone || flags.hotlandCompleted),
    truelab: Boolean(flags.trueLabUnlocked || flags.trueLabCompleted),
    newhome: Boolean(flags.hotlandCompleted || flags.mettatonBossDone || flags.act5Started),
  };
}

export function isFerryDestinationUnlocked(
  dest: 'snowdin' | 'waterfall' | 'hotland',
  flags: StoryFlags
): boolean {
  if (dest === 'snowdin') {
    return Boolean(flags.ruinsCompleted || flags.snowdinCompleted || flags.waterfallEntered || flags.hotlandEntered);
  }
  if (dest === 'waterfall') {
    return Boolean(flags.snowdinCompleted || flags.zackBossDone || flags.waterfallEntered || flags.waterfallCompleted);
  }
  return Boolean(flags.waterfallCompleted || flags.undyneBossDone || flags.hotlandEntered || flags.hotlandCompleted);
}

/** Garante posição segura de desembarque (sem parede, água, lava tile 30 ou objeto sólido). */
export function findSafeSpawn(
  room: RoomDef,
  flags: StoryFlags,
  targetX: number,
  targetY: number
): { x: number; y: number } {
  const isSafe = (cx: number, cy: number): boolean => {
    if (cx < 4 || cy < 4 || cx + 16 > room.width * 16 - 4 || cy + 16 > room.height * 16 - 4) {
      return false;
    }
    if (checkCollisionAt(room, flags, cx + 2, cy + 6, 12, 9)) return false;
    // Extra safety: never land directly on lava (30), abyss (4/24), or active spikes (6)
    const tx = Math.floor((cx + 8) / 16);
    const ty = Math.floor((cy + 10) / 16);
    const tile = room.tiles[ty]?.[tx];
    if (tile === 30 || tile === 4 || tile === 24 || tile === 6) return false;
    return true;
  };
  if (isSafe(targetX, targetY)) return { x: targetX, y: targetY };
  for (let r = 8; r <= 128; r += 8) {
    for (let dy = -r; dy <= r; dy += 8) {
      for (let dx = -r; dx <= r; dx += 8) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const cx = Math.round(targetX + dx);
        const cy = Math.round(targetY + dy);
        if (isSafe(cx, cy)) return { x: cx, y: cy };
      }
    }
  }
  return { x: Math.max(16, Math.min(room.width * 16 - 32, targetX)), y: Math.max(16, Math.min(room.height * 16 - 32, targetY)) };
}


