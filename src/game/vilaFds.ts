import { getStoryRouteTone, QUOTA } from './rules';
import { StoryFlags } from './types';

export type RuinsChainState = 'locked' | 'unlocked' | 'broken';
export type RuinsResidentId = 'froggit' | 'whimsun' | 'moldsmal' | 'vegetoid' | 'loox';
export type VilaResidentStatus = 'spared' | 'killed' | 'not_met';

/**
 * Records how Frisk resolved an encounter in the Ruins (e.g. "froggit:compliment", "whimsun:console")
 * so Vila FDS homes recognize both the outcome and the specific interaction style.
 */
export function recordRuinsActNote(flags: StoryFlags, enemyId: string, actId: string): void {
  const token = `${enemyId}:${actId}`;
  const current = (flags.ruinsActNotes ?? '').split(',').filter(Boolean);
  if (!current.includes(token)) {
    current.push(token);
    flags.ruinsActNotes = current.join(',');
  }
}

export function hasRuinsActNote(flags: StoryFlags, enemyId: string, actId: string): boolean {
  const current = (flags.ruinsActNotes ?? '').split(',').filter(Boolean);
  return current.includes(`${enemyId}:${actId}`);
}

export function getRuinsKilledSet(flags: StoryFlags): Set<string> {
  return new Set((flags.killedLog ?? '').split(',').filter(Boolean));
}

export function getRuinsSparedSet(flags: StoryFlags): Set<string> {
  return new Set((flags.sparedLog ?? '').split(',').filter(Boolean));
}

/**
 * Determines the state of the chain blocking Toriel's House in `ruins_tree_courtyard`.
 * - Genocide: chain is broken (path free, Vila FDS not required).
 * - Pacifist: chain is locked until Frisk obtains My Lady's key and unlocks it.
 * - Neutral:
 *   - If already unlocked with key OR forced loose: unlocked.
 *   - If the player killed monsters in the Ruins with 0 spares: weakened/broken so Neutral never forces Pacifist events.
 *   - Otherwise (mixed Neutral): loose/rusted chain (player may slip past via choice or visit Vila FDS).
 */
export function getRuinsChainState(flags: StoryFlags): RuinsChainState {
  const tone = getStoryRouteTone(flags);
  const ruinsQuotaMet = flags.sparesCount === 0 && (flags.killsRuins ?? 0) >= QUOTA.ruins;
  if (tone === 'genocide' || ruinsQuotaMet) {
    return 'broken';
  }
  if (flags.myLadyChainUnlocked || flags.myLadyNeutralChainForced) {
    return 'unlocked';
  }
  if (flags.killsCount > 0) {
    // Violent Neutral (no spares at all) snaps the chain immediately
    if (flags.sparesCount === 0) {
      return 'broken';
    }
    // Mixed Neutral: player can either force the rusted chain or visit Vila FDS
    return 'locked';
  }
  return 'locked';
}

export function canEnterTorielHouseDirectly(flags: StoryFlags): boolean {
  const state = getRuinsChainState(flags);
  return state === 'unlocked' || state === 'broken';
}

/**
 * True only when the chain is locked in a Neutral (mixed) run where Frisk has both killed and spared.
 */
export function isNeutralLooseChain(flags: StoryFlags): boolean {
  return (
    getRuinsChainState(flags) === 'locked' &&
    flags.killsCount > 0 &&
    flags.sparesCount > 0 &&
    getStoryRouteTone(flags) !== 'genocide'
  );
}

/**
 * Returns whether a specific Ruins resident should appear inside their Vila FDS home.
 * Checks both direct encounters and duo (`froggit_whimsun`) entries in sparedLog/killedLog.
 */
export function getVilaResidentStatus(
  id: RuinsResidentId,
  flags: StoryFlags
): VilaResidentStatus {
  const killed = getRuinsKilledSet(flags);
  const spared = getRuinsSparedSet(flags);

  if (killed.has(id)) return 'killed';
  if (id === 'froggit' && killed.has('froggit_whimsun')) return 'killed';
  if (id === 'whimsun' && killed.has('froggit_whimsun')) return 'killed';

  if (spared.has(id)) return 'spared';
  if (id === 'froggit' && spared.has('froggit_whimsun')) return 'spared';
  if (id === 'whimsun' && spared.has('froggit_whimsun')) return 'spared';

  // Fallback for ACT-flee resolutions in ruinsRules.ts (Whimsun Console / Vegetoid Devour)
  if (id === 'whimsun' && hasRuinsActNote(flags, 'whimsun', 'console')) return 'spared';
  if (id === 'vegetoid' && hasRuinsActNote(flags, 'vegetoid', 'devour')) return 'spared';

  return 'not_met';
}

export function countSparedVilaResidents(flags: StoryFlags): number {
  const ids: RuinsResidentId[] = ['froggit', 'whimsun', 'moldsmal', 'vegetoid', 'loox'];
  return ids.filter((id) => getVilaResidentStatus(id, flags) === 'spared').length;
}

export function getRuinsCracksExaminedCount(flags: StoryFlags): number {
  return (
    (flags.crackStartSeen ? 1 : 0) +
    (flags.crackPlazaSeen ? 1 : 0) +
    (flags.crackPillarsSeen ? 1 : 0)
  );
}

export function getTorielFlavorLabel(flags: StoryFlags): string {
  if (flags.torielFlavorChoice === 'cinnamon') return 'canela';
  if (flags.torielFlavorChoice === 'butterscotch') return 'caramelo';
  return 'canela e caramelo';
}

export function getTorielFlavorTitle(flags: StoryFlags): string {
  if (flags.torielFlavorChoice === 'cinnamon') return 'Torta de Canela';
  if (flags.torielFlavorChoice === 'butterscotch') return 'Torta de Caramelo';
  return 'Torta de Caramelo e Canela';
}

/**
 * Checks if My Lady's event is appropriate for the current route.
 * Blocked in Genocide. Available in Pacifist and Neutral.
 */
export function isMyLadyEventActive(flags: StoryFlags): boolean {
  const tone = getStoryRouteTone(flags);
  const ruinsQuotaMet = flags.sparesCount === 0 && (flags.killsRuins ?? 0) >= QUOTA.ruins;
  return tone !== 'genocide' && !ruinsQuotaMet;
}
