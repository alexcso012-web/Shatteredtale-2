import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialFlags, createInitialStats } from './constants';
import { getCharaComment } from './charaReactions';
import { getEventDialogue } from './data/dialogues';
import { buildRuinsRooms } from './maps/ruinsMaps';
import { checkCollisionAt, QUOTA } from './rules';
import {
  canEnterTorielHouseDirectly,
  countSparedVilaResidents,
  getRuinsChainState,
  getTorielFlavorLabel,
  getTorielFlavorTitle,
  getVilaResidentStatus,
  isMyLadyEventActive,
  isNeutralLooseChain,
  recordRuinsActNote,
} from './vilaFds';
import { StoryFlags } from './types';

function joinText(eventId: string, flags: StoryFlags): string {
  return (getEventDialogue(eventId, flags) ?? []).map((l) => l.text).join(' ');
}

test('3.1 Toriel flavor preference persists across Ruins and House interactions', () => {
  const cin = { ...createInitialFlags(), torielFlavorChoice: 'cinnamon' as const };
  const but = { ...createInitialFlags(), torielFlavorChoice: 'butterscotch' as const };

  assert.equal(getTorielFlavorLabel(cin), 'canela');
  assert.equal(getTorielFlavorTitle(cin), 'Torta de Canela');
  assert.equal(getTorielFlavorLabel(but), 'caramelo');
  assert.equal(getTorielFlavorTitle(but), 'Torta de Caramelo');

  for (const id of ['toriel_courtyard_arrival', 'inspect_bookshelf', 'inspect_stove', 'inspect_fridge', 'inspect_pie_table', 'inspect_toriel_diary']) {
    assert.ok(joinText(id, cin).toLowerCase().includes('canela'), `${id} should mention canela`);
    assert.ok(joinText(id, but).toLowerCase().includes('caramelo'), `${id} should mention caramelo`);
  }

  // Phone call choices trigger flavor-specific actions
  const callLines = getEventDialogue('ruins_toriel_call_1', createInitialFlags());
  const choiceLine = callLines.find((l) => l.choices && l.choices.length >= 2);
  assert.ok(choiceLine);
  assert.equal(choiceLine!.choices![0].reply?.[0].onCompleteAction, 'mark_toriel_call_1_cinnamon');
  assert.equal(choiceLine!.choices![1].reply?.[0].onCompleteAction, 'mark_toriel_call_1_butterscotch');
});

test('3.2-3.6 Overlook, Crack Chamber, Froggits, Spider Bake Sale, and Basement Secret work as expected', () => {
  const flags = createInitialFlags();

  // 3.2 Overlook
  assert.ok(joinText('inspect_overlook_view', flags).toLowerCase().includes('torres'));
  assert.ok(joinText('inspect_overlook_view', flags).toLowerCase().includes('reino'));

  // 3.3 Cracks progression -> secret chamber option
  const initialCrack = getEventDialogue('inspect_ruins_pillars_crack', flags);
  assert.ok(!initialCrack.some((l) => l.choices?.some((c) => c.triggerAction === 'enter_crack_chamber')));
  const unlockedCrack = getEventDialogue('inspect_ruins_pillars_crack', { ...flags, crackStartSeen: true });
  assert.ok(unlockedCrack.some((l) => l.choices?.some((c) => c.triggerAction === 'enter_crack_chamber')));

  // 3.4 Froggit 1 & 2 react contextually
  const f1Base = joinText('talk_froggit_1', flags);
  const f1Pillars = joinText('talk_froggit_1', { ...flags, ruinsPillarsSolved: true });
  const f1Geno = joinText('talk_froggit_1', { ...flags, killsCount: 5, killsRuins: QUOTA.ruins });
  assert.notEqual(f1Base, f1Pillars);
  assert.notEqual(f1Base, f1Geno);

  const f2Base = joinText('talk_froggit_2', flags);
  const f2Spider = joinText('talk_froggit_2', { ...flags, spiderPurchaseCount: 1 });
  const f2Crack = joinText('talk_froggit_2', { ...flags, ruinsCrackSecretFound: true });
  assert.notEqual(f2Base, f2Spider);
  assert.notEqual(f2Base, f2Crack);

  // 3.5 Spider Bake Sale keeps both items and adds extra choices
  const spiderChoices = getEventDialogue('interact_spider_bake_sale', flags)[0].choices ?? [];
  assert.ok(spiderChoices.some((c) => c.triggerAction === 'buy_spider_donut'));
  assert.ok(spiderChoices.some((c) => c.triggerAction === 'buy_spider_cider'));
  assert.ok(spiderChoices.some((c) => c.label.includes('Conversar')));
  assert.ok(spiderChoices.some((c) => c.label.includes('Examinar')));
  const spiderPostBuy = getEventDialogue('interact_spider_bake_sale', { ...flags, spiderPurchaseCount: 1 })[0].choices ?? [];
  const webChoice = spiderPostBuy.find((c) => c.label.includes('Examinar'));
  assert.equal(webChoice?.reply?.[0].onCompleteAction, 'collect_spider_web_secret');

  // 3.6 Basement secret brick
  const basement = getEventDialogue('inspect_basement_loose_brick', flags);
  assert.ok(basement.some((l) => l.onCompleteAction === 'mark_basement_secret_found'));
});

test('3.7 Chara contextual reactions cover all 14 new V3.1 rooms', () => {
  const newRooms = [
    'ruins_overlook',
    'ruins_crack_chamber',
    'vila_fds',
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
  ] as const;

  const stats = createInitialStats();
  const flags = createInitialFlags();
  for (const r of newRooms) {
    const line = getCharaComment(r, r, 'pacifist', flags, stats, 2, 0);
    assert.ok(line.text.length > 10, `Chara comment missing for ${r}`);
  }
});

test('4. Route-specific chain gating and Vila FDS resident visibility (Pacifist / Neutral / Genocide)', () => {
  // PACIFIST: chain strictly locked until My Lady key unlocks it
  const pac = { ...createInitialFlags(), killsCount: 0, sparesCount: 3, sparedLog: 'froggit,whimsun,moldsmal' };
  assert.equal(getRuinsChainState(pac), 'locked');
  assert.equal(canEnterTorielHouseDirectly(pac), false);
  assert.equal(isNeutralLooseChain(pac), false);
  assert.equal(isMyLadyEventActive(pac), true);
  assert.equal(getVilaResidentStatus('froggit', pac), 'spared');
  assert.equal(getVilaResidentStatus('loox', pac), 'not_met');
  assert.equal(countSparedVilaResidents(pac), 3);

  const pacUnlocked = { ...pac, myLadyKeyReceived: true, myLadyChainUnlocked: true };
  assert.equal(getRuinsChainState(pacUnlocked), 'unlocked');
  assert.equal(canEnterTorielHouseDirectly(pacUnlocked), true);

  // ACT-flee fallback for Whimsun (console) and Vegetoid (devour)
  const actFlags = createInitialFlags();
  recordRuinsActNote(actFlags, 'whimsun', 'console');
  recordRuinsActNote(actFlags, 'vegetoid', 'devour');
  assert.equal(getVilaResidentStatus('whimsun', actFlags), 'spared');
  assert.equal(getVilaResidentStatus('vegetoid', actFlags), 'spared');
  assert.ok(joinText('talk_vila_whimsun', actFlags).length > 20);
  assert.ok(joinText('talk_vila_vegetoid', actFlags).length > 20);

  // NEUTRAL (mixed): rusted loose chain — player can force it OR visit Vila FDS
  const neutralMixed = { ...createInitialFlags(), killsCount: 1, sparesCount: 2, killedLog: 'loox', sparedLog: 'froggit,moldsmal' };
  assert.equal(getRuinsChainState(neutralMixed), 'locked');
  assert.equal(isNeutralLooseChain(neutralMixed), true);
  assert.equal(isMyLadyEventActive(neutralMixed), true);
  const neutralChainChoices = getEventDialogue('inspect_courtyard_chain', neutralMixed).flatMap((l) => l.choices ?? []);
  assert.ok(neutralChainChoices.some((c) => c.triggerAction === 'force_neutral_chain'));
  assert.equal(getRuinsChainState({ ...neutralMixed, myLadyNeutralChainForced: true }), 'unlocked');
  assert.equal(getVilaResidentStatus('loox', neutralMixed), 'killed');

  // NEUTRAL (violent, 0 spares): chain snaps automatically so Neutral never forces Pacifist events
  const neutralViolent = { ...createInitialFlags(), killsCount: 2, sparesCount: 0, killedLog: 'froggit,loox' };
  assert.equal(getRuinsChainState(neutralViolent), 'broken');
  assert.equal(canEnterTorielHouseDirectly(neutralViolent), true);

  // GENOCIDE: chain broken, Toriel's House open directly, Vila FDS optional, My Lady event inactive
  const geno = {
    ...createInitialFlags(),
    killsCount: QUOTA.ruins,
    killsRuins: QUOTA.ruins,
    sparesCount: 0,
    killedLog: 'froggit,whimsun,moldsmal,vegetoid,loox',
  };
  assert.equal(getRuinsChainState(geno), 'broken');
  assert.equal(canEnterTorielHouseDirectly(geno), true);
  assert.equal(isMyLadyEventActive(geno), false);
  const genoRooms = buildRuinsRooms(geno);
  assert.ok(genoRooms.vila_fds!.doors.filter((d) => d.targetRoom.startsWith('vila_house_')).every((d) => Boolean(d.requiredFlag)));
});

test('5. My Lady necklace puzzle progression and key reward unlock chain cleanly', () => {
  const f = createInitialFlags();
  // Step 1: meet My Lady -> start quest
  const meet = getEventDialogue('talk_mylady', f);
  assert.ok(meet.some((l) => l.onCompleteAction === 'start_mylady_quest' || l.choices?.some((c) => c.reply?.some((r) => r.onCompleteAction === 'start_mylady_quest'))));

  // Step 2: bathroom clue points to velvet box in office
  const bath = getEventDialogue('inspect_mylady_bath_sink', { ...f, myLadyQuestStarted: true });
  assert.ok(bath.some((l) => l.onCompleteAction === 'mark_mylady_bathroom_clue'));

  // Step 3: velvet box yields necklace
  const box = getEventDialogue('inspect_mylady_necklace_box', { ...f, myLadyQuestStarted: true, myLadyBathroomClue: true });
  assert.ok(box.some((l) => l.onCompleteAction === 'collect_mylady_necklace'));

  // Step 4: returning necklace to My Lady gives Chain Key
  const turnIn = getEventDialogue('talk_mylady', { ...f, myLadyQuestStarted: true, myLadyNecklaceFound: true });
  assert.ok(turnIn.some((l) => l.onCompleteAction === 'give_mylady_key'));

  // Step 5: courtyard chain offers unlock_courtyard_chain with key
  const chainWithKey = getEventDialogue('inspect_courtyard_chain', { ...f, myLadyKeyReceived: true });
  assert.ok(chainWithKey.some((l) => l.choices?.some((c) => c.triggerAction === 'unlock_courtyard_chain')));
});

test('V3.1 rooms have zero solid object overlaps and valid indoor spawns', () => {
  const flags = {
    ...createInitialFlags(),
    sparedLog: 'froggit,whimsun,moldsmal,vegetoid,loox',
    myLadyChainUnlocked: true,
  };
  const rooms = buildRuinsRooms(flags);
  const v31Ids = [
    'ruins_overlook',
    'ruins_crack_chamber',
    'vila_fds',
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
  ] as const;

  for (const id of v31Ids) {
    const room = rooms[id]!;
    assert.ok(room, `Missing room ${id}`);
    const solids = room.objects.filter((o) => o.solid);
    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        const a = solids[i];
        const b = solids[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        assert.ok(!(ox > 2 && oy > 2), `Solid overlap in ${id} between ${a.id} and ${b.id} (${ox}x${oy})`);
      }
    }
    for (const d of room.doors) {
      const target = rooms[d.targetRoom];
      assert.ok(target, `Unknown target ${d.targetRoom} from ${id}`);
      const blocked = checkCollisionAt(target, flags, d.spawnX + 2, d.spawnY + 6, 12, 9);
      assert.equal(blocked, false, `Spawn blocked ${id} -> ${d.targetRoom} at (${d.spawnX}, ${d.spawnY})`);
    }
  }
});

test('V3.1 flags survive save/load JSON roundtrip', () => {
  const saved: StoryFlags = {
    ...createInitialFlags(),
    torielFlavorChoice: 'cinnamon',
    ruinsOverlookSeen: true,
    crackStartSeen: true,
    crackPlazaSeen: true,
    crackPillarsSeen: true,
    ruinsCrackSecretFound: true,
    spiderPurchaseCount: 2,
    spiderTalked: true,
    spiderWebSecretFound: true,
    basementSecretFound: true,
    vilaFdsVisited: true,
    ruinsActNotes: 'froggit:compliment,whimsun:console',
    myLadyMet: true,
    myLadyQuestStarted: true,
    myLadyBathroomClue: true,
    myLadyNecklaceFound: true,
    myLadyKeyReceived: true,
    myLadyChainUnlocked: true,
  };
  const parsed = JSON.parse(JSON.stringify(saved)) as StoryFlags;
  assert.equal(parsed.torielFlavorChoice, 'cinnamon');
  assert.equal(parsed.ruinsCrackSecretFound, true);
  assert.equal(parsed.spiderPurchaseCount, 2);
  assert.equal(parsed.basementSecretFound, true);
  assert.equal(parsed.myLadyKeyReceived, true);
  assert.equal(parsed.myLadyChainUnlocked, true);
  assert.equal(getRuinsChainState(parsed), 'unlocked');
  assert.equal(getVilaResidentStatus('whimsun', parsed), 'spared');
});
