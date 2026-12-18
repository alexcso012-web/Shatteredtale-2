import type { EnemyId, DialogueLine, StoryFlags } from './types';
import type { StoryRouteTone } from './rules';
import { quotaRemaining } from './rules';

type Shot = { x: number; y: number; vx: number; vy: number; delay?: number; rule?: string };
const BOX = { x: 102, y: 104, w: 116, h: 84 };
const cx = BOX.x + BOX.w / 2;
const cy = BOX.y + BOX.h / 2;

/** Assinatura de movimento de cada inimigo (somada ao padrão original). */
const SIGNATURE: Partial<Record<EnemyId, 'rain' | 'rise' | 'pincer' | 'aimed'>> = {
  whimsun: 'rain', icecap: 'rain', chilldrake: 'rain', snowdrake: 'rain', woshua: 'rain',
  froggit: 'rise', final_froggit: 'rise', moldsmal: 'rise', moldbygg: 'rise', vulkin: 'rise', pyrope: 'rise', vegetoid: 'rise',
  doggo: 'pincer', dogamy_dogaressa: 'pincer', knight_knight: 'pincer', aaron: 'pincer', shyren: 'pincer',
  loox: 'aimed', tsunderplane: 'aimed', madjick: 'aimed', lesser_dog: 'aimed', greater_dog: 'aimed',
};

/**
 * A partir do 2º turno: cópia atrasada de tiros sem regra azul/laranja (herda o visual).
 * Genocida: dois tiros extras, com o segundo mais tarde. Bonecos e tutorial ficam iguais.
 */
export function addVariation<T extends Shot>(shots: T[], id: EnemyId, turn: number, route: StoryRouteTone): T[] {
  if (turn < 2 || id === 'flowey_tutorial' || id === 'dummy' || (route === 'pacifist' && turn % 2 === 0)) return shots;
  const base = shots.find((s) => !s.rule && (s.vx || s.vy));
  if (!base) return shots;
  const speed = Math.max(45, Math.hypot(base.vx, base.vy) * 0.85);
  const kind = SIGNATURE[id] ?? (turn % 2 ? 'aimed' : 'pincer');
  const extra = Array.from({ length: route === 'genocide' ? 2 : 1 }, (_, i) => {
    const delay = 1.2 + i * 0.7;
    const offset = ((turn * 29 + i * 47) % 70) - 35;
    const side = (turn + i) % 2 ? 1 : -1;
    const at =
      kind === 'rain' ? { x: cx + offset, y: BOX.y - 20, vx: 0, vy: speed } :
      kind === 'rise' ? { x: cx + offset, y: BOX.y + BOX.h + 20, vx: 0, vy: -speed } :
      kind === 'pincer' ? { x: cx + side * 82, y: cy + offset * 0.8, vx: -side * speed, vy: 0 } :
      { x: cx + side * 75, y: BOX.y - 18, vx: -side * speed * 0.7, vy: speed * 0.7 };
    return { ...base, ...at, delay };
  });
  return [...shots, ...extra];
}

const MEMORY: Record<string, [string, string, string]> = {
  ruins: ['* As folhas estalam. Toriel ficaria feliz em ver você tão gentil.', '* As folhas estalam. Suas escolhas vieram junto.', '* Até as folhas parecem evitar os seus passos.'],
  snowdin: ['* A neve guarda pegadas lado a lado. Você se sente menos só.', '* O vento apaga algumas pegadas, mas não o que você fez.', '* A neve abafa tudo. Nenhuma risada chega até aqui.'],
  waterfall: ['* Uma flor-eco repete uma risada distante.', '* A flor-eco espera, como se não soubesse o que dizer de você.', '* A flor-eco sussurra: "corram".'],
  hotland: ['* O vapor sobe. Alguém deixou uma garrafa de água para viajantes.', '* As máquinas zumbem. Você sente que está sendo observado.', '* Os alertas de evacuação continuam piscando.'],
  home: ['* A casa está quieta. Você pensa em quem gostaria de rever.', '* A casa está quieta. Cada escolha pesa um pouco.', '* A casa está vazia de um jeito que não tem volta.'],
};

export function withMemory(eventId: string, tone: StoryRouteTone, lines: DialogueLine[], flags?: StoryFlags): DialogueLine[] {
  if (!eventId.startsWith('save_')) return lines;
  const region =
    /snowdin/.test(eventId) ? 'snowdin' : /waterfall|undyne/.test(eventId) ? 'waterfall' :
    /hotland|muffet|mtt|core|lab/.test(eventId) ? 'hotland' : /new_home|coffins|throne/.test(eventId) ? 'home' : 'ruins';
  const text = MEMORY[region][tone === 'pacifist' ? 0 : tone === 'neutral' ? 1 : 2];
  const out = [...lines, { text, voice: 'narrator' } as DialogueLine];
  if (flags && tone === 'genocide' && (region === 'ruins' || region === 'snowdin' || region === 'waterfall' || region === 'hotland')) {
    const left = quotaRemaining(flags, region);
    if (left !== null) out.push({ text: left > 0 ? `* ${left} restantes.` : '* Determinação.', voice: 'narrator' } as DialogueLine);
  }
  return out;
}
