import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  BATTLE_ENEMY_SPRITES,
  OVERWORLD_NPC_SPRITES,
  SPRITE_ASSET_PATHS,
  drawSpriteAsset,
  getLoadedSpriteImage,
  type SpriteAssetKey,
} from './spriteAssets';

test('todos os caminhos registrados em SPRITE_ASSET_PATHS existem em public/', () => {
  const keys = Object.keys(SPRITE_ASSET_PATHS) as SpriteAssetKey[];
  assert.ok(keys.length >= 60, `Esperado >= 60 sprites, encontrado ${keys.length}`);
  for (const key of keys) {
    const rel = SPRITE_ASSET_PATHS[key].replace(/^\//, '');
    const full = path.resolve(process.cwd(), 'public', rel);
    assert.ok(fs.existsSync(full), `Arquivo ausente para chave "${key}": ${full}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 500, `Arquivo suspeitamente pequeno para "${key}": ${stat.size}B`);
  }
});

test('não há caminhos duplicados em SPRITE_ASSET_PATHS', () => {
  const seen = new Map<string, string>();
  for (const [key, p] of Object.entries(SPRITE_ASSET_PATHS)) {
    assert.ok(!seen.has(p), `Caminho duplicado "${p}" entre "${seen.get(p)}" e "${key}"`);
    seen.set(p, key);
  }
});

test('mapeamentos de overworld e batalha apontam apenas para chaves válidas', () => {
  for (const [npcId, spec] of Object.entries(OVERWORLD_NPC_SPRITES)) {
    assert.ok(
      spec.key in SPRITE_ASSET_PATHS,
      `OVERWORLD_NPC_SPRITES["${npcId}"] usa chave inválida: ${spec.key}`
    );
    assert.ok(spec.maxW > 0 && spec.maxH > 0, `Dimensões inválidas para NPC "${npcId}"`);
  }
  for (const [enemyId, spec] of Object.entries(BATTLE_ENEMY_SPRITES)) {
    assert.ok(
      spec.key in SPRITE_ASSET_PATHS,
      `BATTLE_ENEMY_SPRITES["${enemyId}"] usa chave inválida: ${spec.key}`
    );
    assert.ok(spec.maxW > 0 && spec.maxH > 0, `Dimensões inválidas para inimigo "${enemyId}"`);
  }
});

test('as três formas de Asriel e variantes especiais estão registradas separadamente', () => {
  assert.notEqual(SPRITE_ASSET_PATHS.asriel_normal, SPRITE_ASSET_PATHS.asriel_hyperdeath_p1);
  assert.notEqual(SPRITE_ASSET_PATHS.asriel_hyperdeath_p1, SPRITE_ASSET_PATHS.asriel_hyperdeath_p2);
  assert.notEqual(SPRITE_ASSET_PATHS.mettaton_ex, SPRITE_ASSET_PATHS.mettaton_neo);
  assert.notEqual(SPRITE_ASSET_PATHS.mettaton_box, SPRITE_ASSET_PATHS.mettaton_ex);
  assert.notEqual(SPRITE_ASSET_PATHS.loox, SPRITE_ASSET_PATHS.vegetoid);
  assert.notEqual(SPRITE_ASSET_PATHS.chara, SPRITE_ASSET_PATHS.chara_genocida);
});

test('helpers de carregamento e desenho fazem fallback seguro fora do browser', () => {
  assert.equal(getLoadedSpriteImage('dummy'), null);
  const dummyCtx = {} as CanvasRenderingContext2D;
  assert.equal(
    drawSpriteAsset(dummyCtx, 'dummy', 10, 20, { maxWidth: 16, maxHeight: 16 }),
    false
  );
});
