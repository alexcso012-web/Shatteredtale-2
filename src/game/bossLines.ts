import type { EnemyId } from './types';
import type { StoryRouteTone } from './rules';

type Lines = [string, string, string];
/** Três fases de fala por chefe. [pacífica/neutra, genocida] */
const LINES: Partial<Record<EnemyId, [Lines, Lines]>> = {
  toriel_boss: [
    ['"Por favor, volte para casa."', '"Lá fora eu não posso te proteger..."', '"Você não vai desistir, vai?"'],
    ['"Há gente lá fora. Eu não deixo você chegar neles."', '"Não é raiva. É medo por quem você ainda pode ferir."', '"Se eu cair, ao menos tentei proteger o mundo."']],
  zack_boss: [
    ['"EU, ZACK, VOU CAPTURAR VOCÊ!"', '"Hehe! Agora com ossos azuis. Fique parada!"', '"E os laranjas! Não pare de se mexer!"'],
    ['"Você tirou vidas. Eu não vou desviar o olhar."', '"Não é um jogo. Eu não vou recuar!"', '"Eu protejo quem você ameaça!"']],
  undyne_boss: [
    ['"Mostre do que é capaz!"', '"Ainda de pé? Ótimo!"', '"Agora eu não vou pegar leve!"'],
    ['"Daqui você não passa."', '"Eles confiavam em mim!"', '"Eu ainda estou de pé!"']],
  mettaton_boss: [
    ['"Luzes, câmera... desvie!"', '"O público está adorando!"', '"Hora do grande final, querido!"'],
    ['"Este programa não é reprise."', '"Alguém precisa proteger a plateia."', '"Vou brilhar até o fim."']],
  asgore_boss: [
    ['"Perdoe-me."', '"Eu queria que houvesse outro jeito."', '"Não posso vacilar agora..."'],
    ['"Eu sei o que você fez."', '"Por quem restou."', '"Isto termina aqui."']],
  asriel_boss: [
    ['"Ainda quer brincar comigo?"', '"Por que você não desiste?"', '"Eu não quero ficar sozinho..."'],
    ['"Ainda quer brincar comigo?"', '"Por que você não desiste?"', '"Eu não quero ficar sozinho..."']],
};

export function bossLine(id: EnemyId, turn: number, route: StoryRouteTone): { text: string; phase: number } | null {
  const set = LINES[id];
  if (!set) return null;
  const phase = Math.min(2, Math.floor(turn / 3));
  return { text: set[route === 'genocide' ? 1 : 0][phase], phase };
}
