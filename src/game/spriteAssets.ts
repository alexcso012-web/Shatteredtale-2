// Biblioteca centralizada de sprites PNG aprovados de Shatteredtale.
// Mantém cache único em memória, carregamento preguiçoso/em lote (fora do loop de renderização)
// e fallback seguro em ambiente headless/Node ou antes do término do carregamento.

export const SPRITE_ASSET_BASE = '/assets/shatteredtale-sprites';

export const SPRITE_ASSET_PATHS = {
  // 01_RUINS
  dummy: `${SPRITE_ASSET_BASE}/01_ruins/dummy.png`,
  froggit: `${SPRITE_ASSET_BASE}/01_ruins/froggit.png`,
  moldsmal: `${SPRITE_ASSET_BASE}/01_ruins/moldsmal.png`,
  my_lady: `${SPRITE_ASSET_BASE}/01_ruins/my_lady.png`,
  napstablook: `${SPRITE_ASSET_BASE}/01_ruins/napstablook.png`,
  loox: `${SPRITE_ASSET_BASE}/01_ruins/loox.png`,
  vegetoid: `${SPRITE_ASSET_BASE}/01_ruins/vegetoid.png`,
  whimsun: `${SPRITE_ASSET_BASE}/01_ruins/whimsun.png`,

  // 02_SNOWDIN
  chilldrake: `${SPRITE_ASSET_BASE}/02_snowdin/chilldrake.png`,
  dogamy: `${SPRITE_ASSET_BASE}/02_snowdin/dogamy.png`,
  dogaressa: `${SPRITE_ASSET_BASE}/02_snowdin/dogaressa.png`,
  doggo: `${SPRITE_ASSET_BASE}/02_snowdin/doggo.png`,
  greater_dog: `${SPRITE_ASSET_BASE}/02_snowdin/greater_dog.png`,
  ice_cap: `${SPRITE_ASSET_BASE}/02_snowdin/ice_cap.png`,
  lesser_dog: `${SPRITE_ASSET_BASE}/02_snowdin/lesser_dog.png`,
  snowdrake: `${SPRITE_ASSET_BASE}/02_snowdin/snowdrake.png`,

  // 03_WATERFALL
  aaron: `${SPRITE_ASSET_BASE}/03_waterfall/aaron.png`,
  clam_girl: `${SPRITE_ASSET_BASE}/03_waterfall/clam_girl.png`,
  gerson: `${SPRITE_ASSET_BASE}/03_waterfall/gerson.png`,
  happy_dummy: `${SPRITE_ASSET_BASE}/03_waterfall/happy_dummy.png`,
  mad_dummy: `${SPRITE_ASSET_BASE}/03_waterfall/mad_dummy.png`,
  monster_kid: `${SPRITE_ASSET_BASE}/03_waterfall/monster_kid.png`,
  onion: `${SPRITE_ASSET_BASE}/03_waterfall/onion.png`,
  river_person: `${SPRITE_ASSET_BASE}/03_waterfall/river_person.png`,
  temmie: `${SPRITE_ASSET_BASE}/03_waterfall/temmie.png`,
  temmie_artist: `${SPRITE_ASSET_BASE}/03_waterfall/temmie_artist.png`,
  temmie_shop: `${SPRITE_ASSET_BASE}/03_waterfall/temmie_shop.png`,
  temmie_sleepy: `${SPRITE_ASSET_BASE}/03_waterfall/temmie_sleepy.png`,
  temmie_temmie: `${SPRITE_ASSET_BASE}/03_waterfall/temmie_temmie.png`,
  wd_gaster: `${SPRITE_ASSET_BASE}/03_waterfall/wd_gaster.png`,
  woshua: `${SPRITE_ASSET_BASE}/03_waterfall/woshua.png`,

  // 04_HOTLAND
  art_luma: `${SPRITE_ASSET_BASE}/04_hotland/art_luma.png`,
  art_mina: `${SPRITE_ASSET_BASE}/04_hotland/art_mina.png`,
  art_teo: `${SPRITE_ASSET_BASE}/04_hotland/art_teo.png`,
  bratty: `${SPRITE_ASSET_BASE}/04_hotland/bratty.png`,
  burgerpants: `${SPRITE_ASSET_BASE}/04_hotland/burgerpants.png`,
  catty: `${SPRITE_ASSET_BASE}/04_hotland/catty.png`,
  fuku_fire: `${SPRITE_ASSET_BASE}/04_hotland/fuku_fire.png`,
  heats_flamesman: `${SPRITE_ASSET_BASE}/04_hotland/heats_flamesman.png`,
  mettaton_box: `${SPRITE_ASSET_BASE}/04_hotland/mettaton.png`,
  muffet: `${SPRITE_ASSET_BASE}/04_hotland/muffet.png`,
  pyrope: `${SPRITE_ASSET_BASE}/04_hotland/pyrope.png`,
  royal_guard_01: `${SPRITE_ASSET_BASE}/04_hotland/royal_guard_01.png`,
  royal_guard_02: `${SPRITE_ASSET_BASE}/04_hotland/royal_guard_02.png`,
  spider_cake: `${SPRITE_ASSET_BASE}/04_hotland/spider_cake.png`,
  tsunderplane: `${SPRITE_ASSET_BASE}/04_hotland/tsunderplane.png`,

  // 05_CORE
  final_froggit: `${SPRITE_ASSET_BASE}/05_core/final_froggit.png`,
  knight_knight: `${SPRITE_ASSET_BASE}/05_core/knight_knight.png`,
  madjick: `${SPRITE_ASSET_BASE}/05_core/madjick.png`,
  mettaton_neo: `${SPRITE_ASSET_BASE}/05_core/mettaton_neo.png`,

  // 06_MAIN_CHARACTERS (cópias canônicas únicas)
  alphys: `${SPRITE_ASSET_BASE}/06_main_characters/alphys.png`,
  asgore: `${SPRITE_ASSET_BASE}/06_main_characters/asgore.png`,
  blue: `${SPRITE_ASSET_BASE}/06_main_characters/blue.png`,
  chara: `${SPRITE_ASSET_BASE}/06_main_characters/chara.png`,
  chara_genocida: `${SPRITE_ASSET_BASE}/06_main_characters/chara_genocida.png`,
  flowey: `${SPRITE_ASSET_BASE}/06_main_characters/flowey.png`,
  frisk: `${SPRITE_ASSET_BASE}/06_main_characters/frisk.png`,
  mettaton_ex: `${SPRITE_ASSET_BASE}/06_main_characters/mettaton_ex.png`,
  toriel: `${SPRITE_ASSET_BASE}/06_main_characters/toriel.png`,
  undyne: `${SPRITE_ASSET_BASE}/06_main_characters/undyne.png`,
  zack: `${SPRITE_ASSET_BASE}/06_main_characters/zack.png`,

  // 07_ASRIEL
  asriel_normal: `${SPRITE_ASSET_BASE}/07_asriel/asriel_normal.png`,
  asriel_hyperdeath_p1: `${SPRITE_ASSET_BASE}/07_asriel/asriel_hyperdeath_p1.png`,
  asriel_hyperdeath_p2: `${SPRITE_ASSET_BASE}/07_asriel/asriel_hyperdeath_p2.png`,
} as const;

export type SpriteAssetKey = keyof typeof SPRITE_ASSET_PATHS;

// Sprites com estética pixel-art nítida (evita blur desnecessário em contornos finos)
export const CRISP_PIXEL_SPRITES: ReadonlySet<SpriteAssetKey> = new Set([
  'froggit',
  'loox',
  'woshua',
  'mettaton_box',
  'pyrope',
  'royal_guard_01',
  'royal_guard_02',
  'final_froggit',
  'knight_knight',
  'madjick',
  'mettaton_neo',
]);

// Cache único de imagens carregadas (nunca recriado dentro do loop de desenho)
interface CachedImage {
  img: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
}

const imageCache = new Map<SpriteAssetKey, CachedImage>();
let preloadTriggered = false;

function isBrowserWithImage(): boolean {
  return typeof window !== 'undefined' && typeof Image !== 'undefined';
}

export function getLoadedSpriteImage(key: SpriteAssetKey): HTMLImageElement | null {
  if (!isBrowserWithImage()) return null;
  let entry = imageCache.get(key);
  if (!entry) {
    const img = new Image();
    img.decoding = 'async';
    entry = { img, loaded: false, failed: false };
    img.onload = () => {
      entry!.loaded = true;
    };
    img.onerror = () => {
      entry!.failed = true;
    };
    const rawPath = SPRITE_ASSET_PATHS[key];
    const embedded = (
      window as unknown as {
        __SHATTEREDTALE_EMBEDDED_SPRITES__?: Record<string, string>;
      }
    ).__SHATTEREDTALE_EMBEDDED_SPRITES__?.[rawPath];
    img.src = embedded ?? rawPath;
    imageCache.set(key, entry);
  }
  return entry.loaded && !entry.failed && entry.img.naturalWidth > 0 ? entry.img : null;
}

export function preloadAllSpriteAssets(): void {
  if (!isBrowserWithImage() || preloadTriggered) return;
  preloadTriggered = true;
  for (const key of Object.keys(SPRITE_ASSET_PATHS) as SpriteAssetKey[]) {
    getLoadedSpriteImage(key);
  }
}

export interface SpriteDrawOptions {
  /** Largura máxima em pixels lógicos do canvas */
  maxWidth: number;
  /** Altura máxima em pixels lógicos do canvas */
  maxHeight: number;
  /** Alinhamento vertical: 'bottom' ancora os pés em y; 'center' centraliza em y */
  anchor?: 'bottom' | 'center';
  /** Espelhar horizontalmente (NÃO usar em sprites assimétricos!) */
  flipX?: boolean;
  /** Multiplicador de opacidade adicional */
  alpha?: number;
  /** Desenhar sombra oval sutil sob os pés */
  shadow?: boolean;
  /** Largura customizada da sombra */
  shadowWidth?: number;
  /** Forçar interpolação nítida (nearest-neighbor) ou suave */
  smoothing?: boolean;
}

/**
 * Desenha um sprite PNG aprovado preservando proporção original, transparência e ancoragem.
 * Retorna true se o asset já estava carregado e foi desenhado; false para fallback seguro.
 */
export function drawSpriteAsset(
  ctx: CanvasRenderingContext2D,
  key: SpriteAssetKey,
  cx: number,
  y: number,
  opts: SpriteDrawOptions
): boolean {
  const img = getLoadedSpriteImage(key);
  if (!img) return false;

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (iw <= 0 || ih <= 0) return false;

  const scale = Math.min(opts.maxWidth / iw, opts.maxHeight / ih);
  const drawW = Math.max(1, Math.round(iw * scale));
  const drawH = Math.max(1, Math.round(ih * scale));
  const anchor = opts.anchor ?? 'bottom';
  const drawX = Math.round(cx - drawW / 2);
  const drawY = anchor === 'bottom' ? Math.round(y - drawH) : Math.round(y - drawH / 2);

  if (opts.shadow) {
    const sw = Math.max(8, Math.round(opts.shadowWidth ?? drawW * 0.72));
    const sy = anchor === 'bottom' ? Math.round(y) - 1 : Math.round(drawY + drawH) - 1;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(Math.round(cx), sy, sw / 2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  if (opts.alpha !== undefined) {
    ctx.globalAlpha = ctx.globalAlpha * opts.alpha;
  }
  const useSmoothing = opts.smoothing !== undefined ? opts.smoothing : !CRISP_PIXEL_SPRITES.has(key);
  ctx.imageSmoothingEnabled = useSmoothing;
  if (useSmoothing && 'imageSmoothingQuality' in ctx) {
    ctx.imageSmoothingQuality = 'high';
  }
  if (opts.flipX) {
    ctx.translate(Math.round(cx), 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -Math.round(drawW / 2), drawY, drawW, drawH);
  } else {
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }
  ctx.restore();
  return true;
}

/**
 * Mapeamento de objetos/NPCs de overworld para os sprites aprovados.
 * Nota: Os 9 personagens principais usam seus sheets de 4 direções × 3 quadros no overworld
 * (ver drawArt), preservando frente/costas/esquerda/direita e ciclo de caminhada.
 */
export interface OverworldSpriteSpec {
  key: SpriteAssetKey;
  maxW: number;
  maxH: number;
  /** Offset vertical da linha dos pés em relação a obj.y + obj.h */
  footOffsetY?: number;
  /** Sombra de contato */
  shadow?: boolean;
  /** Deslocamento sutil flutuante (fantasma, mariposa, etc.) */
  floatAmp?: number;
  floatSpeed?: number;
  /** Respiração sutil (idle bob) */
  bobAmp?: number;
  bobSpeed?: number;
}

/**
 * Mapeamento dos 9 personagens principais no overworld para seus PNGs oficiais aprovados.
 * Garante consistência visual absoluta entre batalha e exploração na vista frontal (down),
 * preservando as matrizes direcionais revisadas nas vistas laterais/traseiras e fallback headless.
 */
export const OVERWORLD_MAIN_CAST_SPRITES: Readonly<Record<string, OverworldSpriteSpec>> = {
  flowey: { key: 'flowey', maxW: 19, maxH: 21, shadow: false },
  frisk: { key: 'frisk', maxW: 19, maxH: 25, shadow: true },
  alphys: { key: 'alphys', maxW: 22, maxH: 24, shadow: true },
  blue: { key: 'blue', maxW: 22, maxH: 27, shadow: true },
  zack: { key: 'zack', maxW: 22, maxH: 28, shadow: true },
  toriel: { key: 'toriel', maxW: 24, maxH: 32, shadow: true },
  undyne: { key: 'undyne', maxW: 26, maxH: 33, shadow: true },
  mettaton: { key: 'mettaton_ex', maxW: 26, maxH: 33, shadow: true },
  asgore: { key: 'asgore', maxW: 32, maxH: 36, shadow: true },
};

export const OVERWORLD_NPC_SPRITES: Readonly<Record<string, OverworldSpriteSpec>> = {
  // 01_RUINS
  dummy: { key: 'dummy', maxW: 18, maxH: 24, shadow: true },
  froggit_npc: { key: 'froggit', maxW: 20, maxH: 20, shadow: true, bobAmp: 0.8, bobSpeed: 3.6 },
  napstablook: { key: 'napstablook', maxW: 19, maxH: 24, shadow: true, floatAmp: 1.8, floatSpeed: 2.6 },
  whimsun_npc: { key: 'whimsun', maxW: 22, maxH: 22, shadow: true, floatAmp: 2.0, floatSpeed: 3.4 },
  moldsmal_npc: { key: 'moldsmal', maxW: 19, maxH: 18, shadow: true, bobAmp: 0.8, bobSpeed: 2.5 },
  vegetoid_npc: { key: 'vegetoid', maxW: 18, maxH: 22, shadow: true, bobAmp: 0.8, bobSpeed: 2.8 },
  loox_npc: { key: 'loox', maxW: 20, maxH: 22, shadow: true, bobAmp: 0.8, bobSpeed: 2.6 },
  mylady_npc: { key: 'my_lady', maxW: 22, maxH: 28, shadow: true, bobAmp: 0.6, bobSpeed: 2.4 },

  // 02_SNOWDIN
  doggo_npc: { key: 'doggo', maxW: 24, maxH: 26, shadow: true, bobAmp: 0.6, bobSpeed: 2.2 },
  lesser_dog_npc: { key: 'lesser_dog', maxW: 22, maxH: 24, shadow: true, bobAmp: 0.6, bobSpeed: 2.8 },
  greater_dog_npc: { key: 'greater_dog', maxW: 28, maxH: 30, shadow: true, bobAmp: 0.6, bobSpeed: 2.0 },

  // 03_WATERFALL
  kid_monster_npc: { key: 'monster_kid', maxW: 20, maxH: 24, shadow: true, bobAmp: 0.6, bobSpeed: 3.0 },
  gaster_npc: { key: 'wd_gaster', maxW: 22, maxH: 32, shadow: true, floatAmp: 1.0, floatSpeed: 1.8 },
  onion_npc: { key: 'onion', maxW: 34, maxH: 32, shadow: true, bobAmp: 1.2, bobSpeed: 2.1 },
  temmie_npc: { key: 'temmie', maxW: 20, maxH: 22, shadow: true, bobAmp: 0.6, bobSpeed: 3.2 },
  temmie_shop: { key: 'temmie_shop', maxW: 24, maxH: 24, shadow: false },
  temmie_artist: { key: 'temmie_artist', maxW: 22, maxH: 24, shadow: true },
  temmie_chef: { key: 'temmie_temmie', maxW: 22, maxH: 22, shadow: true },
  temmie_sleepy: { key: 'temmie_sleepy', maxW: 24, maxH: 20, shadow: true },
  temmie_rival: { key: 'temmie_temmie', maxW: 22, maxH: 22, shadow: true },
  mad_dummy_npc: { key: 'mad_dummy', maxW: 20, maxH: 28, shadow: true, bobAmp: 1.2, bobSpeed: 4.5 },
  gerson_npc: { key: 'gerson', maxW: 22, maxH: 24, shadow: true },
  clam_girl_npc: { key: 'clam_girl', maxW: 22, maxH: 24, shadow: true },
  river_person_npc: { key: 'river_person', maxW: 24, maxH: 30, shadow: true, floatAmp: 0.8, floatSpeed: 1.9 },

  // 04_HOTLAND
  mettaton_npc: { key: 'mettaton_box', maxW: 24, maxH: 24, shadow: true, bobAmp: 0.7, bobSpeed: 3.0 },
  muffet_npc: { key: 'muffet', maxW: 24, maxH: 28, shadow: true, bobAmp: 0.6, bobSpeed: 2.4 },
  rg_guard_npc: { key: 'royal_guard_01', maxW: 24, maxH: 28, shadow: true },
  bratty_npc: { key: 'bratty', maxW: 22, maxH: 28, shadow: true },
  catty_npc: { key: 'catty', maxW: 22, maxH: 26, shadow: true },
  heats_npc: { key: 'heats_flamesman', maxW: 20, maxH: 24, shadow: true, floatAmp: 0.8, floatSpeed: 4.0 },
  burgerpants_npc: { key: 'burgerpants', maxW: 22, maxH: 28, shadow: true },
  fuku_fire_npc: { key: 'fuku_fire', maxW: 20, maxH: 28, shadow: true, floatAmp: 0.8, floatSpeed: 3.2 },
  art_mina_npc: { key: 'art_mina', maxW: 22, maxH: 26, shadow: true },
  art_teo_npc: { key: 'art_teo', maxW: 22, maxH: 26, shadow: true },
  art_luma_npc: { key: 'art_luma', maxW: 24, maxH: 26, shadow: true, floatAmp: 1.4, floatSpeed: 2.6 },
  spider_baker_npc: { key: 'spider_cake', maxW: 22, maxH: 22, shadow: true },
};

/**
 * Mapeamento de sprites de batalha (individuais e chefes).
 * Encontros duplos e formas especiais são tratados separadamente em sprites.ts/fighters.ts.
 */
export interface BattleSpriteSpec {
  key: SpriteAssetKey;
  maxW: number;
  maxH: number;
  /** Offset vertical em relação ao centro `cy` */
  offsetY?: number;
}

export const BATTLE_ENEMY_SPRITES: Readonly<Record<string, BattleSpriteSpec>> = {
  // 01_RUINS
  dummy: { key: 'dummy', maxW: 48, maxH: 60 },
  froggit: { key: 'froggit', maxW: 54, maxH: 56 },
  whimsun: { key: 'whimsun', maxW: 54, maxH: 52 },
  moldsmal: { key: 'moldsmal', maxW: 46, maxH: 42 },
  loox: { key: 'loox', maxW: 50, maxH: 54 },
  vegetoid: { key: 'vegetoid', maxW: 46, maxH: 56 },
  napstablook: { key: 'napstablook', maxW: 50, maxH: 60 },

  // 02_SNOWDIN
  snowdrake: { key: 'snowdrake', maxW: 56, maxH: 62 },
  icecap: { key: 'ice_cap', maxW: 52, maxH: 62 },
  chilldrake: { key: 'chilldrake', maxW: 56, maxH: 62 },
  doggo: { key: 'doggo', maxW: 58, maxH: 62 },
  lesser_dog: { key: 'lesser_dog', maxW: 54, maxH: 58 },
  greater_dog: { key: 'greater_dog', maxW: 68, maxH: 70 },

  // 03_WATERFALL
  aaron: { key: 'aaron', maxW: 56, maxH: 72 },
  woshua: { key: 'woshua', maxW: 62, maxH: 62 },
  mad_dummy: { key: 'mad_dummy', maxW: 50, maxH: 72 },

  // 04_HOTLAND
  tsunderplane: { key: 'tsunderplane', maxW: 72, maxH: 56 },
  pyrope: { key: 'pyrope', maxW: 56, maxH: 68 },
  muffet_boss: { key: 'muffet', maxW: 66, maxH: 76 },

  // 05_CORE
  final_froggit: { key: 'final_froggit', maxW: 62, maxH: 62 },
  knight_knight: { key: 'knight_knight', maxW: 72, maxH: 74 },
  madjick: { key: 'madjick', maxW: 62, maxH: 66 },
  mettaton_neo: { key: 'mettaton_neo', maxW: 92, maxH: 82 },

  // 06_MAIN_CHARACTERS (batalhas)
  flowey_tutorial: { key: 'flowey', maxW: 54, maxH: 66 },
  toriel_boss: { key: 'toriel', maxW: 64, maxH: 80 },
  blue_boss: { key: 'blue', maxW: 56, maxH: 74 },
  zack_boss: { key: 'zack', maxW: 58, maxH: 76 },
  undyne_boss: { key: 'undyne', maxW: 68, maxH: 80 },
  asgore_boss: { key: 'asgore', maxW: 84, maxH: 86 },
  mettaton_boss: { key: 'mettaton_ex', maxW: 64, maxH: 82 },

  // 07_ASRIEL (3 formas distintas)
  asriel_normal: { key: 'asriel_normal', maxW: 58, maxH: 76 },
  asriel_hyperdeath_p1: { key: 'asriel_hyperdeath_p1', maxW: 82, maxH: 92 },
  asriel_hyperdeath_p2: { key: 'asriel_hyperdeath_p2', maxW: 132, maxH: 108 },
};
