import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialFlags } from './constants';
import { getEventDialogue } from './data/dialogues';
import { zackBattle } from './difficulty';
import { ShatteredtaleEngine } from './engine';
import { buildHotlandRooms } from './maps/hotlandMaps';
import { buildNewHomeRooms } from './maps/newHomeMaps';
import { buildRuinsRooms } from './maps/ruinsMaps';
import { buildSnowdinRooms } from './maps/snowdinMaps';
import { buildWaterfallRooms } from './maps/waterfallMaps';

test('Refinement: playTimeSeconds does not tick during intro and sanitizes invalid save values', () => {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    mode: string;
    playTimeSeconds: number;
    loadFromSave: (s: unknown) => void;
    step: (dt: number) => void;
  };
  engine.startNewGame(false);
  assert.equal(anyEng.mode, 'intro');
  anyEng.step(0.05);
  anyEng.step(0.05);
  assert.equal(anyEng.playTimeSeconds, 0, 'playTimeSeconds must stay 0 during intro slides');

  anyEng.loadFromSave({
    roomId: 'ruins_start',
    x: 152,
    y: 148,
    facing: 'up',
    playTimeSeconds: Number.NaN,
    inventory: [],
    stats: { name: 'Frisk', lv: 1, xp: 0, hp: 20, maxHp: 20, baseAtk: 0, baseDef: 0, gold: 0, weaponId: 'stick', armorId: 'bandage' },
    flags: createInitialFlags(),
  });
  assert.equal(anyEng.playTimeSeconds, 0, 'Invalid playTimeSeconds must sanitize to 0');
});

test('Refinement: syncCoreFlags keeps CORE west/east/branches flags aligned and door messages show progress', () => {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    flags: Record<string, unknown>;
    syncCoreFlags: () => void;
    getDoorProgressSuffix: (flag: string) => string;
  };
  anyEng.flags = { ...createInitialFlags(), coreWestNode: true, coreEastSwitch: true };
  anyEng.syncCoreFlags();
  assert.equal(anyEng.flags.coreWestSwitch, true);
  assert.equal(anyEng.flags.coreEastNode, true);
  assert.equal(anyEng.flags.coreBranchesSolved, true);

  anyEng.flags = { ...createInitialFlags(), coreWestNode: true };
  assert.equal(anyEng.getDoorProgressSuffix('coreBranchesSolved'), ' (Nós ativos: 1/2)');
  anyEng.flags = { ...createInitialFlags(), coreConduit1: true, coreConduit3: true };
  assert.equal(anyEng.getDoorProgressSuffix('coreConduitsSolved'), ' (Relés ativos: 2/3)');
});

test('Refinement: Flowey remains visible during post-tutorial rescue dialogue until Toriel drives him away', () => {
  const engine = new ShatteredtaleEngine(() => {});
  const anyEng = engine as unknown as {
    roomId: string;
    mode: string;
    activeDialogueEventId: string;
    floweyPostBattleHidden: boolean;
    executeAction: (a: string) => void;
    startEventDialogue: (id: string) => void;
    flags: Record<string, unknown>;
  };
  anyEng.roomId = 'ruins_flowey';
  anyEng.flags = createInitialFlags();
  anyEng.executeAction('start_flowey_tutorial_battle');
  assert.equal(anyEng.floweyPostBattleHidden, false);
  anyEng.startEventDialogue('flowey_after_tutorial_rescue');
  assert.equal(anyEng.activeDialogueEventId, 'flowey_after_tutorial_rescue');
  assert.equal(anyEng.floweyPostBattleHidden, false);
  anyEng.executeAction('reveal_toriel_rescue');
  assert.equal(anyEng.floweyPostBattleHidden, true);
});

test('Refinement: start flowers repeat interaction varies after first examination', () => {
  const flags = createInitialFlags();
  const first = getEventDialogue('inspect_start_flowers', flags);
  assert.ok(first.some((l) => l.onCompleteAction === 'mark_start_flowers_examined'));
  flags['startFlowersExamined'] = true;
  const second = getEventDialogue('inspect_start_flowers', flags);
  assert.ok(!second.some((l) => l.onCompleteAction === 'mark_start_flowers_examined'));
  assert.notEqual(first[0].text, second[0].text);
});

test('Refinement: Zack white-only turn emits no blue/orange bullets and genocide sweeps are staggered', () => {
  const whiteOnly = zackBattle(0, 'pacifist', 0);
  assert.ok(whiteOnly.length > 0);
  assert.equal(whiteOnly.some((b) => b.rule === 'blue'), false);
  assert.equal(whiteOnly.some((b) => b.rule === 'orange'), false);

  const genoMode1 = zackBattle(1, 'genocide', 10);
  const vertOrange = genoMode1.find((b) => b.vy > 0 && b.rule === 'orange');
  const vertBlue = genoMode1.find((b) => b.vy < 0 && b.rule === 'blue');
  assert.ok(vertOrange && vertBlue);
  assert.ok(
    (vertBlue.delay ?? 0) - (vertOrange.delay ?? 0) >= 1.5,
    'Vertical orange and blue sweeps must be staggered cleanly'
  );
});

test('Refinement: all 113 rooms have zero solid object overlaps and zero indoor generic signs', () => {
  const f = createInitialFlags();
  const rooms = {
    ...buildRuinsRooms(f),
    ...buildSnowdinRooms(f),
    ...buildWaterfallRooms(f),
    ...buildHotlandRooms(f),
    ...buildNewHomeRooms(f),
  };
  assert.equal(Object.keys(rooms).length, 113);
  const indoors = new Set([
    'snowdin_shop',
    'snowdin_inn',
    'snowdin_grillbys',
    'snowdin_brothers_house',
    'snowdin_undyne_house',
    'snowdin_library',
    'toriel_living',
    'toriel_kitchen',
    'toriel_hallway',
    'toriel_frisk_room',
    'toriel_toriel_room',
    'hotland_lab',
    'hotland_lab_annex',
    'waterfall_gerson_shop',
    'waterfall_napsta_house',
    'vila_house_froggit',
    'vila_house_whimsun',
    'vila_house_moldsmal',
    'vila_house_vegetoid',
    'vila_house_loox',
    'mylady_living',
    'mylady_kitchen',
    'mylady_hallway',
    'mylady_bedroom',
    'mylady_bathroom',
    'mylady_office',
  ]);
  for (const [id, r] of Object.entries(rooms)) {
    const objs = r.objects.filter((o) => !o.hiddenIfFlag || !f[o.hiddenIfFlag]);
    for (let i = 0; i < objs.length; i++) {
      const a = objs[i];
      if (indoors.has(id)) {
        assert.notEqual(a.sprite, 'sign', `Indoor room ${id} should not use generic outdoor sign (${a.id})`);
      }
      for (let j = i + 1; j < objs.length; j++) {
        const b = objs[j];
        if (!a.solid && !b.solid) continue;
        if (a.sprite === 'none' || b.sprite === 'none') continue;
        if (a.hiddenIfFlag !== b.hiddenIfFlag && (a.hiddenIfFlag || b.hiddenIfFlag)) continue;
        if (a.shownIfFlag || b.shownIfFlag) continue;
        const ix = Math.max(a.x, b.x);
        const iy = Math.max(a.y, b.y);
        const ax = Math.min(a.x + a.w, b.x + b.w);
        const ay = Math.min(a.y + a.h, b.y + b.h);
        assert.ok(
          !(ax > ix + 2 && ay > iy + 2),
          `Solid overlap in ${id}: ${a.id} (${a.sprite}) <-> ${b.id} (${b.sprite})`
        );
      }
    }
  }
});
