import { StoryFlags } from './types';

export type LegacyMusicTrack =
  | 'none'
  | 'ruins'
  | 'home'
  | 'tense'
  | 'flowey'
  | 'battle'
  | 'boss'
  | 'snowdin'
  | 'town'
  | 'grillbys'
  | 'zack'
  | 'waterfall'
  | 'undyne'
  | 'gaster'
  | 'hotland'
  | 'lab'
  | 'mettaton'
  | 'muffet'
  | 'core'
  | 'date'
  | 'true_lab'
  | 'new_home'
  | 'judgement'
  | 'blue_boss'
  | 'asgore'
  | 'omega_flowey'
  | 'asriel_hopes'
  | 'his_theme'
  | 'surface_sunset'
  | 'credits'
  | 'chara_void';

export type V3MusicTrack =
  | 'blue_appearance'
  | 'blue_theme'
  | 'blue_calm'
  | 'blue_emotional'
  | 'zack_appearance'
  | 'zack_chill'
  | 'zack_emotional'
  | 'undyne_appearance'
  | 'undyne_chase'
  | 'undyne_undying'
  | 'toriel_theme'
  | 'toriel_battle'
  | 'gaster_appearance'
  | 'alphys_theme'
  | 'flowey_menace'
  | 'frisk_theme'
  | 'mettaton_show'
  | 'mettaton_ex_boss'
  | 'mettaton_neo'
  | 'royal_guards_battle'
  | 'endogeny_battle'
  | 'final_froggit_battle'
  | 'knight_knight_battle'
  | 'madjick_battle'
  | 'napstablook_theme'
  | 'temmie_village'
  | 'mtt_resort'
  | 'snowdin_inn'
  | 'brothers_house'
  | 'undyne_house'
  | 'blue_undyne_date'
  | 'asriel_phase2'
  | 'genocide_ambient';

export type MusicTrack = LegacyMusicTrack | V3MusicTrack;

export type MusicLayerName = 'ambient' | 'character' | 'cutscene' | 'battle' | 'boss' | 'ending';

export type MusicCategory =
  | 'region'
  | 'locale'
  | 'character'
  | 'appearance'
  | 'battle'
  | 'elite'
  | 'boss'
  | 'cutscene'
  | 'ending'
  | 'atmosphere';

export type ExternalAudioStatus = 'pending_external' | 'ready' | 'none';

export const MUSIC_PRIORITY: Record<MusicLayerName, number> = {
  ambient: 1,
  character: 2,
  cutscene: 3,
  battle: 4,
  boss: 5,
  ending: 6,
};

export interface LeitmotifSpec {
  id: string;
  name: string;
  subjects: string;
  keyAndMode: string;
  contour: string;
  instrumentation: string;
  notes: string;
}

export interface MusicTrackDef {
  id: Exclude<MusicTrack, 'none'>;
  filename: string;
  altFilename: string;
  title: string;
  category: MusicCategory;
  layer: MusicLayerName;
  priority: number;
  loop: boolean;
  loopStart?: number;
  loopEnd?: number;
  durationTargetSec: number;
  bpm: number;
  musicalKey: string;
  leitmotif: string;
  routeContext: string;
  replacesLegacy: LegacyMusicTrack;
  externalStatus: ExternalAudioStatus;
  lyriaPrompt: string;
}

export const LEITMOTIFS: LeitmotifSpec[] = [
  {
    id: 'fissura',
    name: 'Motivo da Fissura / Frisk',
    subjects: 'Frisk, Ruínas, New Home, Desfecho',
    keyAndMode: 'Ré menor / Ré dórico (recorrente em sextas abertas)',
    contour: 'Frase ascendente de 4 notas (tônica → terça menor → quinta → quarta suspensa que resolve por grau conjunto)',
    instrumentation: 'Piano felpado, celesta, cordas em pizzicato e pad etéreo',
    notes: 'Sinal sonoro das rachaduras dimensionais de Shatteredtale. Aparece sutilmente na exploração e retorna inteiro nos momentos de Determinação.',
  },
  {
    id: 'blue_non_genocide',
    name: 'Identidade de Blue (Fora do Genocídio)',
    subjects: 'Blue Natsuki — encontros, Grillby’s, caverna dos desejos, casa dos irmãos',
    keyAndMode: 'Fá lídio / Lá menor suave',
    contour: 'Motivo calmo em 3 notas descendentes seguidas de pausa longa e resposta aguda delicada',
    instrumentation: 'Piano elétrico quente (Rhodes), vibrafone, contrabaixo acústico suave e clarinete discreto',
    notes: 'Completamente distinto do tema de batalha Genocida de Blue. Transmite ironia cansada, inteligência e carinho contido.',
  },
  {
    id: 'blue_genocide',
    name: 'Tema de Blue Genocida (Julgamento)',
    subjects: 'Batalha Genocida de Blue (blue_boss) exclusivamente',
    keyAndMode: 'Dó# menor / Frígio dominante (escala tensa e trágica)',
    contour: 'Tema próprio em 5 seções — zero parentesco melódico com o motivo casual de Blue nem com músicas de Undertale',
    instrumentation: 'Piano percussivo sombrio, cordas marcato, synth lead cortante, bateria híbrida cinematográfica e órgão de catedral',
    notes: 'Composição épica e trágica exclusiva do confronto no Salão do Julgamento. Não reutiliza melodias existentes.',
  },
  {
    id: 'zack',
    name: 'Motivo de Zack',
    subjects: 'Zack — aparições, puzzles, cozinha em Waterfall, batalha',
    keyAndMode: 'Sol maior / Mi menor heroico',
    contour: 'Fanfarra energética em tercinas curtas saltando em quinta justa',
    instrumentation: 'Metais brilhantes (trompete/trombone leve), baixo saltitante, caixa marcial e piano vertical',
    notes: 'Na batalha vira marcha heróica vibrante; nas cenas emocionais reduz para piano e trompa solitária.',
  },
  {
    id: 'undyne',
    name: 'Motivo de Undyne',
    subjects: 'Undyne — emboscada, Pico, casa, encontro com Blue, Undying',
    keyAndMode: 'Mi menor / Lá menor épico',
    contour: 'Motivo em ostinato de semicolcheias ascendentes com salto dramático de oitava',
    instrumentation: 'Cordas em spiccato, trompas francesas, tímpanos, piano dramático e guitarra overdrive em Undying',
    notes: 'Em blue_undyne_date, cruza o ostinato de Undyne em compasso calmo com o vibrafone suave de Blue.',
  },
  {
    id: 'toriel',
    name: 'Motivo de Toriel',
    subjects: 'Toriel — casa, cuidados maternais, batalha protetora',
    keyAndMode: 'Fá maior / Ré menor melancólico',
    contour: 'Linha cantante de 6 notas em balanço ternário suave (estilo canção de ninar)',
    instrumentation: 'Piano de cauda acolhedor, violoncelo, flauta doce/transversal e caixa de música',
    notes: 'Suave e acolhedor em toriel_theme; dramático, veloz e doloroso em toriel_battle.',
  },
  {
    id: 'gaster',
    name: 'Motivo de Gaster (Limbo)',
    subjects: 'Gaster — aparição, partida de xadrez, Limbo',
    keyAndMode: 'Atonal cromático sobre pedal de Si bemol',
    contour: 'Arpejo simétrico de 4 notas quebrado por trítonos e silêncios abruptos',
    instrumentation: 'Órgão espectral, glass harmonica, sub-bass reverso e relógio mecânico distante',
    notes: 'Desconforto intelectual e precisão matemática. Nunca usa percussão convencional.',
  },
  {
    id: 'flowey',
    name: 'Motivo de Flowey',
    subjects: 'Flowey — tutorial, aparições sombrias, Omega Flowey',
    keyAndMode: 'Dó maior infantil distorcendo para Ré bemol menor dissonante',
    contour: 'Riff saltitante curto em staccato que desafina em glissando quando a máscara cai',
    instrumentation: 'Xilofone/brinquedo detuned, clarinete travesso, passando para synth industrial caótico em Omega Flowey',
    notes: 'Separação clara entre flowey (máscara inocente), flowey_menace (ameaça) e omega_flowey (caos).',
  },
  {
    id: 'mettaton',
    name: 'Motivo de Mettaton',
    subjects: 'Mettaton — shows de TV, EX, NEO',
    keyAndMode: 'Lá menor disco / Mi menor industrial',
    contour: 'Hook sincopado de showbiz com graves oitavados e stabs de synth brass',
    instrumentation: 'Synth funk, metais eletrônicos, bateria dance-rock; em NEO vira synthwave trágico e minimalista',
    notes: 'Três faixas distintas para diferenciar entretenimento, espetáculo final e colapso na rota Genocida.',
  },
  {
    id: 'muffet',
    name: 'Motivo de Muffet',
    subjects: 'Muffet — confronto nas teias de Hotland',
    keyAndMode: 'Mi menor harmônico',
    contour: 'Valsa travessa e rápida em pizzicato com trinados agudos',
    instrumentation: 'Cravo barroco, cordas em pizzicato, fagote, glockenspiel e pandeiro leve',
    notes: 'Elegante, teatral e travessa sem perder o ritmo de esquiva.',
  },
  {
    id: 'alphys',
    name: 'Motivo de Alphys',
    subjects: 'Alphys — laboratório, encontros nervosos, apoio no CORE',
    keyAndMode: 'Dó maior / Lá menor tímido',
    contour: 'Notas curtas sincopadas com pequenas hesitações rítmicas seguidas de refrão otimista',
    instrumentation: 'Chiptune suave filtrado, piano elétrico fofo, baixo synth macio e shaker leve',
    notes: 'Expressa ansiedade adorável e inteligência científica.',
  },
  {
    id: 'asgore',
    name: 'Motivo de Asgore',
    subjects: 'Asgore — trono, batalha final na Barreira',
    keyAndMode: 'Si menor nobre',
    contour: 'Acordes largos em marcha lenta com melodia descendente pesada de dever e arrependimento',
    instrumentation: 'Orquestra completa, metais graves, coro discreto sem letra, tímpanos e órgão',
    notes: 'Majestoso e triste, nunca vilanesco.',
  },
  {
    id: 'asriel',
    name: 'Motivo de Asriel',
    subjects: 'Asriel — batalha final, forma final, reencontro e memória',
    keyAndMode: 'Sol maior / Dó maior luminoso',
    contour: 'Versão aberta e luminosa do Motivo da Fissura evoluindo em progressão ascendente triunfante',
    instrumentation: 'Piano emocional, cordas cinematográficas, guitarras melódicas e synth arpejado etéreo',
    notes: 'Conecta asriel_hopes, asriel_phase2 e his_theme num arco emocional coeso.',
  },
];

function track(def: Omit<MusicTrackDef, 'filename' | 'altFilename' | 'priority' | 'externalStatus'>): MusicTrackDef {
  return {
    ...def,
    filename: `${def.id}.mp3`,
    altFilename: `${def.id}.ogg`,
    priority: MUSIC_PRIORITY[def.layer],
    externalStatus: 'pending_external',
  };
}

export const MUSIC_MANIFEST_LIST: MusicTrackDef[] = [
  // === REGIÕES & AMBIENTES PRINCIPAIS ===
  track({
    id: 'ruins',
    title: 'Ecos das Ruínas',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 160,
    bpm: 92,
    musicalKey: 'D minor',
    leitmotif: 'fissura',
    routeContext: 'Pacifista / Neutro',
    replacesLegacy: 'ruins',
    lyriaPrompt: 'Original instrumental JRPG ruins exploration theme, melancholic yet gentle, felted piano arpeggios, soft celesta, distant pizzicato strings, warm hall reverb, subtle haunting woodwind melody introducing a mysterious 4-note rising motif, 92 BPM, D minor, loopable game soundtrack, no vocals, no Undertale melody quotes.',
  }),
  track({
    id: 'home',
    title: 'Lareira de Toriel',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 78,
    musicalKey: 'F major',
    leitmotif: 'toriel',
    routeContext: 'Casa de Toriel (Ruínas)',
    replacesLegacy: 'home',
    lyriaPrompt: 'Warm cozy fantasy home theme, intimate acoustic guitar fingerpicking, mellow upright piano, gentle hearth atmosphere, soft flute lullaby countermelody, nostalgic safe haven feeling, 78 BPM, F major, seamless loop, instrumental only, no vocals, original composition.',
  }),
  track({
    id: 'tense',
    title: 'Silêncio Antes da Porta',
    category: 'atmosphere',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 120,
    bpm: 70,
    musicalKey: 'A minor',
    leitmotif: 'fissura',
    routeContext: 'Passagens de tensão, subsolo, limiares de chefe',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Subtle tense underground corridor ambient score, low bowed double bass drone, fragile distant piano notes with sparse intervals, muffled echoing drip textures, quiet suspense building without drums, 70 BPM, A minor, seamless loop, instrumental game music, no vocals.',
  }),
  track({
    id: 'snowdin',
    title: 'Trilha de Snowdin',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 155,
    bpm: 112,
    musicalKey: 'G major',
    leitmotif: 'zack',
    routeContext: 'Floresta e trilhas de Snowdin',
    replacesLegacy: 'snowdin',
    lyriaPrompt: 'Original snowy forest RPG exploration music, crisp glockenspiel, warm wooden marimba, plucked acoustic strings, gentle sleigh-bell shimmer, friendly adventurous atmosphere with a hint of winter mystery, 112 BPM, G major, seamless loop, instrumental only.',
  }),
  track({
    id: 'town',
    title: 'Vila sob a Neve',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 165,
    bpm: 108,
    musicalKey: 'C major',
    leitmotif: 'zack',
    routeContext: 'Snowdin Town e lojas comunitárias',
    replacesLegacy: 'town',
    lyriaPrompt: 'Lively cozy snowy village RPG town theme, bright upright piano, buoyant clarinet melody, brushed snare, warm acoustic bass, charming winter market feel, slightly nostalgic harmony, 108 BPM, C major, seamless loop, no vocals, original melody.',
  }),
  track({
    id: 'snowdin_inn',
    title: 'Pousada de Snowdin',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 120,
    bpm: 84,
    musicalKey: 'Eb major',
    leitmotif: 'fissura',
    routeContext: 'Pousada de Snowdin (antes compartilhava home)',
    replacesLegacy: 'home',
    lyriaPrompt: 'Sleepy cozy winter inn lobby theme, gentle Rhodes electric piano, soft vibraphone lullaby, warm muffled fireplace texture, faint music box sparkles, calm rest stop atmosphere, 84 BPM, Eb major, seamless loop, instrumental only.',
  }),
  track({
    id: 'grillbys',
    title: 'Brasas do Grillby’s',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 88,
    musicalKey: 'D minor',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Taverna Grillby’s em Snowdin',
    replacesLegacy: 'grillbys',
    lyriaPrompt: 'Warm subterranean jazz diner soundtrack, soft tenor saxophone phrasing, mellow Rhodes chords, walking upright bass, gentle brushed ride cymbal, crackling cozy late-night ambiance, relaxed melancholic mood, 88 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'brothers_house',
    title: 'Casa dos Irmãos Natsuki',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 145,
    bpm: 98,
    musicalKey: 'F major',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Casa de Blue e Zack (antes compartilhava home)',
    replacesLegacy: 'home',
    lyriaPrompt: 'Charming quirky brothers house RPG theme blending relaxed jazz piano with playful light acoustic rhythm, warm vibraphone motif echoing tired affection and brotherly humor, cozy living room feel, 98 BPM, F major, seamless loop, instrumental only.',
  }),
  track({
    id: 'undyne_house',
    title: 'Casa da Capitã',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 104,
    musicalKey: 'E minor',
    leitmotif: 'undyne',
    routeContext: 'Casa de Undyne (antes compartilhava town)',
    replacesLegacy: 'town',
    lyriaPrompt: 'Energetic rustic warrior home RPG theme, lively acoustic guitar strums, warm cello ostinato, playful wooden percussion, confident heroic warmth slightly softened into friendly domestic charm, 104 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'waterfall',
    title: 'Cavernas de Waterfall',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 185,
    bpm: 82,
    musicalKey: 'A minor',
    leitmotif: 'fissura',
    routeContext: 'Região de Waterfall',
    replacesLegacy: 'waterfall',
    lyriaPrompt: 'Atmospheric bioluminescent underground cavern RPG soundtrack, shimmering glass harp, flowing harp arpeggios, expressive solo cello carrying a poignant 4-note motif, soft echoing chimes, serene wonder and ancient memory, 82 BPM, A minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'temmie_village',
    title: 'Vila Temmie',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 1.5,
    durationTargetSec: 110,
    bpm: 128,
    musicalKey: 'Bb major',
    leitmotif: 'fissura',
    routeContext: 'Vila Temmie em Waterfall (antes compartilhava town)',
    replacesLegacy: 'town',
    lyriaPrompt: 'Quirky joyful hidden village RPG theme, bouncy xylophone, playful staccato woodwinds, tiny toy snare and pizzicato bass, cute eccentric energy without sounding grating, 128 BPM, Bb major, seamless loop, instrumental only.',
  }),
  track({
    id: 'hotland',
    title: 'Forjas de Hotland',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 170,
    bpm: 118,
    musicalKey: 'C minor',
    leitmotif: 'alphys',
    routeContext: 'Região industrial e vulcânica de Hotland',
    replacesLegacy: 'hotland',
    lyriaPrompt: 'Driving industrial fantasy RPG region theme, warm analog synth bassline, crisp syncopated metallic percussion, expressive electric piano hooks, layered shimmering pads conveying glowing magma and sleek machinery, 118 BPM, C minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'lab',
    title: 'Laboratório da Dra. Alphys',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 114,
    musicalKey: 'A minor',
    leitmotif: 'alphys',
    routeContext: 'Laboratório principal e anexo em Hotland',
    replacesLegacy: 'lab',
    lyriaPrompt: 'Quirky retro-modern science lab RPG theme, soft filtered chiptune bells, bubbly analog synth arpeggios, light electronic tick rhythm, curious slightly anxious mood blending sci-fi nostalgia and warmth, 114 BPM, A minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'mtt_resort',
    title: 'Lobby do MTT Resort',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 155,
    bpm: 102,
    musicalKey: 'G minor',
    leitmotif: 'mettaton',
    routeContext: 'MTT Resort e beco (antes compartilhava town)',
    replacesLegacy: 'town',
    lyriaPrompt: 'Glamorous retro-futuristic hotel lounge music, silky Fender Rhodes, smooth muted trumpet, velvet bass groove, understated electronic pulse, upscale neon hospitality feel with subtle dramatic flair, 102 BPM, G minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'core',
    title: 'Coração do CORE',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 190,
    bpm: 132,
    musicalKey: 'D minor',
    leitmotif: 'fissura',
    routeContext: 'Estrutura completa linear e ramificada do CORE',
    replacesLegacy: 'core',
    lyriaPrompt: 'High-stakes sleek sci-fi dungeon RPG theme, soaring analog synth lead weaving over driving arpeggiated sequences, tight electronic drums, orchestral string stabs, urgent forward momentum toward the climax, 132 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'true_lab',
    title: 'Subsolo de Determinação',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 175,
    bpm: 64,
    musicalKey: 'C minor',
    leitmotif: 'gaster',
    routeContext: 'Laboratório Verdadeiro (Pacifista)',
    replacesLegacy: 'true_lab',
    lyriaPrompt: 'Unsettling scientific horror ambient RPG score, detuned flickering synth pads, warped distant music box fragments, low pulsing ventilator hum, sparse dissonant piano chords, clinical eerie emptiness, 64 BPM, C minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'new_home',
    title: 'Caminhos de New Home',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 200,
    bpm: 86,
    musicalKey: 'F major',
    leitmotif: 'fissura',
    routeContext: 'New Home e Sala do Trono antes da luta',
    replacesLegacy: 'new_home',
    lyriaPrompt: 'Bittersweet emotional RPG finale town theme, intimate solo piano opening blossoming into warm nylon guitar, tender solo violin, and gentle swelling string section, memory-filled sunset mood, 86 BPM, F major, seamless loop, instrumental only.',
  }),
  track({
    id: 'judgement',
    title: 'Salão do Julgamento',
    category: 'region',
    layer: 'ambient',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 170,
    bpm: 72,
    musicalKey: 'D minor',
    leitmotif: 'fissura',
    routeContext: 'Corredor dourado antes do veredito',
    replacesLegacy: 'judgement',
    lyriaPrompt: 'Solemn sacred golden cathedral hall ambient theme, warm pipe organ sustain, soft distant bell tolls, delicate lone piano notes echoing softly through tall stained-glass arches, reflective weight of past choices, 72 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'genocide_ambient',
    title: 'Ecos Vazios (Rota Genocida)',
    category: 'atmosphere',
    layer: 'ambient',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 180,
    bpm: 56,
    musicalKey: 'C# minor',
    leitmotif: 'fissura',
    routeContext: 'Regiões evacuadas na rota Genocida',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Bleak eerie empty world ambient drone for a hollow genocide route, slow wind rushing through abandoned halls, distant sub-bass pulse, rare frozen bowed harmonic tones, total absence of melody and warmth, 56 BPM, C# minor, seamless loop, instrumental only.',
  }),

  // === IDENTIDADES & APARIÇÕES DE PERSONAGENS ===
  track({
    id: 'blue_appearance',
    title: 'Entrada de Blue Natsuki',
    category: 'appearance',
    layer: 'character',
    loop: false,
    durationTargetSec: 26,
    bpm: 94,
    musicalKey: 'A minor',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Primeira aparição de Blue fora do Genocídio',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Short cinematic character entrance cue, mysterious soft footsteps vibe, lone warm Rhodes chord resolving into a dry cool vibraphone 3-note sigh and subtle low upright bass slide, calm guarded intelligence, 94 BPM, A minor, 26 seconds non-looping, instrumental only, completely different from boss music.',
  }),
  track({
    id: 'blue_theme',
    title: 'Blue Natsuki — Entre Fissuras',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 150,
    bpm: 96,
    musicalKey: 'F lydian',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Tema de Blue fora da rota Genocida',
    replacesLegacy: 'grillbys',
    lyriaPrompt: 'Original character theme for a sharp tired protective older brother outside battle, mellow jazz-infused Rhodes electric piano, tender vibraphone motif, warm acoustic bass, subtle brushed percussion, slight wry humor hiding deep sorrow, 96 BPM, F lydian, seamless loop, completely separate from any boss theme, instrumental only.',
  }),
  track({
    id: 'blue_calm',
    title: 'Blue — Pausa no Silêncio',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 135,
    bpm: 76,
    musicalKey: 'A minor',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Conversas calmas com Blue fora do Genocídio',
    replacesLegacy: 'home',
    lyriaPrompt: 'Gentle contemplative character conversation theme, sparse warm electric piano, soft clarinet sustaining lonely notes, delicate rain-like celesta harmonics, quiet tired warmth, 76 BPM, A minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'blue_emotional',
    title: 'Blue — Peso da Memória',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 160,
    bpm: 68,
    musicalKey: 'D minor',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Cenas emocionais ou de luto de Blue (fora do Genocídio / pós-Zack)',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Heartbreaking restrained emotional character theme, slow solo piano playing a fragile version of a gentle 3-note descending sigh, joined gradually by weeping cello and faint distant vibraphone, grief and quiet resolve, 68 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'zack_appearance',
    title: 'Chegada de Zack!',
    category: 'appearance',
    layer: 'character',
    loop: false,
    durationTargetSec: 22,
    bpm: 132,
    musicalKey: 'G major',
    leitmotif: 'zack',
    routeContext: 'Entrada cômica/heroica de Zack na ponte',
    replacesLegacy: 'snowdin',
    lyriaPrompt: 'Short energetic brassy hero entrance cue for an enthusiastic young sentry, jaunty muted trumpet fanfare, snappy marching snare roll, playful ascending piano run ending on a proud dramatic sting, 132 BPM, G major, 22 seconds non-looping, instrumental only.',
  }),
  track({
    id: 'zack_chill',
    title: 'Zack — Aulas e Puzzles',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 130,
    bpm: 120,
    musicalKey: 'G major',
    leitmotif: 'zack',
    routeContext: 'Interações leves com Zack (puzzles, cozinha em Waterfall)',
    replacesLegacy: 'town',
    lyriaPrompt: 'Upbeat charming eccentric RPG character theme, jaunty ragtime-meets-march piano, bright tuba bass bounce, cheerful glockenspiel, crisp claps and snare, enthusiastic determined personality, 120 BPM, G major, seamless loop, instrumental only.',
  }),
  track({
    id: 'zack_emotional',
    title: 'Zack — Cachecol na Neve',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 135,
    bpm: 74,
    musicalKey: 'E minor',
    leitmotif: 'zack',
    routeContext: 'Momentos sérios ou despedida de Zack',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Poignant vulnerable version of a brave brass motif, solo French horn and soft felted piano in minor key, gentle string pad swell, bittersweet courage and innocence, 74 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'undyne_appearance',
    title: 'Sombra da Capitã',
    category: 'appearance',
    layer: 'character',
    loop: false,
    durationTargetSec: 25,
    bpm: 124,
    musicalKey: 'E minor',
    leitmotif: 'undyne',
    routeContext: 'Emboscada de Undyne na grama alta',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Tense cinematic warrior ambush cue, sharp metallic spear resonance, rising low brass growl, fast anxious string tremolos building to a dramatic sudden silent drop, 124 BPM, E minor, 25 seconds non-looping, instrumental only.',
  }),
  track({
    id: 'undyne_chase',
    title: 'Pico da Perseguição',
    category: 'appearance',
    layer: 'character',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 115,
    bpm: 146,
    musicalKey: 'E minor',
    leitmotif: 'undyne',
    routeContext: 'Confronto no Pico antes da batalha',
    replacesLegacy: 'undyne',
    lyriaPrompt: 'Urgent pre-battle standoff theme, relentless pounding timpani pulse, jagged spiccato cello ostinato, heroic menacing brass chords rising in tension over rushing cavern wind, 146 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'toriel_theme',
    title: 'Cuidado Materno',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 2.5,
    durationTargetSec: 145,
    bpm: 80,
    musicalKey: 'F major',
    leitmotif: 'toriel',
    routeContext: 'Conversas afetivas com Toriel nas Ruínas e casa',
    replacesLegacy: 'home',
    lyriaPrompt: 'Tender protective motherly RPG character theme, flowing 3/4 waltz on grand piano, warm expressive cello countermelody, gentle wooden flute harmony, comfort tinted with ancient worry, 80 BPM, F major, seamless loop, instrumental only.',
  }),
  track({
    id: 'gaster_appearance',
    title: 'Fenda do Limbo',
    category: 'appearance',
    layer: 'character',
    loop: false,
    durationTargetSec: 28,
    bpm: 60,
    musicalKey: 'Bb chromatic',
    leitmotif: 'gaster',
    routeContext: 'Aparição da porta e cena de xadrez com Gaster',
    replacesLegacy: 'gaster',
    lyriaPrompt: 'Eerie cerebral entity appearance cue, inverted shimmering glass harmonica arpeggio, distant slow grandfather clock tick, warped reversed breath texture, stark low organ interval resolving into hollow silence, 60 BPM, Bb chromatic, 28 seconds non-looping, instrumental only.',
  }),
  track({
    id: 'gaster',
    title: 'Partida no Limbo',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 165,
    bpm: 78,
    musicalKey: 'Bb chromatic',
    leitmotif: 'gaster',
    routeContext: 'Sala do Limbo e diálogos com Gaster',
    replacesLegacy: 'gaster',
    lyriaPrompt: 'Hypnotic enigmatic void chess-match theme, symmetrical repeating 4-note glass marimba and muted harpsichord figure shifting across strange tritones, hollow cathedral pipe organ bass, timeless detached dread, 78 BPM, Bb chromatic, seamless loop, instrumental only.',
  }),
  track({
    id: 'alphys_theme',
    title: 'Dra. Alphys em Ação',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 130,
    bpm: 122,
    musicalKey: 'C major',
    leitmotif: 'alphys',
    routeContext: 'Encontros e cenas com Alphys no Lab/Resort',
    replacesLegacy: 'lab',
    lyriaPrompt: 'Endearing slightly nervous genius scientist RPG character theme, bright plucky synth bells, playful hesitant syncopation, warm bass groove, upbeat optimistic chorus blending retro anime charm and cozy electronics, 122 BPM, C major, seamless loop, instrumental only.',
  }),
  track({
    id: 'flowey',
    title: 'Seu Melhor Amigo?',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 1.5,
    durationTargetSec: 105,
    bpm: 126,
    musicalKey: 'C major',
    leitmotif: 'flowey',
    routeContext: 'Introdução enganosamente simpática de Flowey',
    replacesLegacy: 'flowey',
    lyriaPrompt: 'Deceptively cheerful toy-box RPG villain theme, crisp bouncing xylophone and quirky clarinet playing a bright naive tune with barely perceptible uncanny pitch bends and subtle minor bass shadows underneath, 126 BPM, C major, seamless loop, instrumental only.',
  }),
  track({
    id: 'flowey_menace',
    title: 'Pétalas Sem Alma',
    category: 'character',
    layer: 'character',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 115,
    bpm: 84,
    musicalKey: 'Db minor',
    leitmotif: 'flowey',
    routeContext: 'Aparições sombrias de Flowey (Waterfall, Hotland, Genocida)',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Sinister stripped-down menacing theme for a soulless flower stalker, slowly detuned music box notes dripping over jagged sub-bass pulses and dry unsettling scrapes, cold psychological threat, 84 BPM, Db minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'frisk_theme',
    title: 'Determinação',
    category: 'character',
    layer: 'cutscene',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 140,
    bpm: 88,
    musicalKey: 'D dorian',
    leitmotif: 'fissura',
    routeContext: 'Momentos decisivos de Frisk e reflexões de rota',
    replacesLegacy: 'new_home',
    lyriaPrompt: 'Quiet heroic resolve theme for a silent young traveler, solo piano stating a clear noble 4-note rising motif, accompanied by warm soft cello and delicate shimmering synth pad, quiet strength and hope, 88 BPM, D dorian, seamless loop, instrumental only.',
  }),
  track({
    id: 'date',
    title: 'Terraço ao Entardecer',
    category: 'locale',
    layer: 'ambient',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 92,
    musicalKey: 'E major',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Ambiente do terraço romântico do MTT Resort',
    replacesLegacy: 'date',
    lyriaPrompt: 'Warm golden-hour rooftop terrace ambient theme, romantic acoustic nylon guitar, gentle Rhodes swells, mellow vibraphone accents, distant breezy atmosphere, lighthearted sincere warmth, 92 BPM, E major, seamless loop, instrumental only.',
  }),
  track({
    id: 'blue_undyne_date',
    title: 'Entre Lanças e Estrelas',
    category: 'cutscene',
    layer: 'cutscene',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 165,
    bpm: 100,
    musicalKey: 'G major',
    leitmotif: 'blue_non_genocide',
    routeContext: 'Cena especial do encontro de Blue e Undyne no terraço',
    replacesLegacy: 'date',
    lyriaPrompt: 'Charming heartfelt duet-like RPG cutscene theme weaving a relaxed cool vibraphone motif together with a bold playful acoustic guitar and warm French horn melody, awkward sweetness turning genuine, 100 BPM, G major, seamless loop, instrumental only.',
  }),

  // === BATALHAS, ELITES E CHEFES ===
  track({
    id: 'battle',
    title: 'Confronto no Subterrâneo',
    category: 'battle',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 120,
    bpm: 138,
    musicalKey: 'E minor',
    leitmotif: 'fissura',
    routeContext: 'Encontros comuns em todas as regiões',
    replacesLegacy: 'battle',
    lyriaPrompt: 'Punchy energetic classic RPG regular battle theme, tight live-feel drums, funky driving bassline, crisp lead synth and brassy hits trading phrases over rhythmic piano chords, exciting without overshadowing bosses, 138 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'napstablook_theme',
    title: 'Melodia Fantasmagórica',
    category: 'battle',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 125,
    bpm: 112,
    musicalKey: 'F# minor',
    leitmotif: 'fissura',
    routeContext: 'Batalha/interação com Napstablook',
    replacesLegacy: 'battle',
    lyriaPrompt: 'Charming shy lo-fi ghost RPG battle theme, gentle bouncy synth swing, warm wobbly Rhodes chords, soft brushed snare, whimsical melancholic whistle melody, polite eerie charm, 112 BPM, F# minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'toriel_battle',
    title: 'Coração em Chamas',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 165,
    bpm: 142,
    musicalKey: 'D minor',
    leitmotif: 'toriel',
    routeContext: 'Batalha contra Toriel (Ruínas)',
    replacesLegacy: 'boss',
    lyriaPrompt: 'Emotional dramatic RPG boss battle theme, urgent grand piano driving relentless arpeggios, passionate soaring strings and weeping cello stating a maternal lullaby turned tragic fight, tight orchestral percussion, sorrow and fierce protection, 142 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'boss',
    title: 'Duelo Decisivo (Legado)',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 140,
    musicalKey: 'D minor',
    leitmotif: 'fissura',
    routeContext: 'Reserva compatível com ID legado',
    replacesLegacy: 'boss',
    lyriaPrompt: 'Dramatic orchestral RPG mini-boss theme, driving low strings, resolute brass stabs, energetic piano melody, tense rhythmic drums, 140 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'zack',
    title: 'Marcha do Futuro Guarda!',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 2.5,
    durationTargetSec: 165,
    bpm: 148,
    musicalKey: 'G major',
    leitmotif: 'zack',
    routeContext: 'Batalha contra Zack em Snowdin',
    replacesLegacy: 'zack',
    lyriaPrompt: 'Exhilarating playful heroic RPG boss battle theme, blistering upbeat brass section, crisp marching snare and rock drum kit, dashing electric guitar and piano runs, joyful theatrical confidence, 148 BPM, G major, seamless loop, instrumental only.',
  }),
  track({
    id: 'undyne',
    title: 'Lança da Justiça',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 175,
    bpm: 158,
    musicalKey: 'E minor',
    leitmotif: 'undyne',
    routeContext: 'Batalha contra Undyne (Pacifista / Neutro)',
    replacesLegacy: 'undyne',
    lyriaPrompt: 'Fierce heroic RPG boss battle theme, relentless driving piano and fast string spiccato, bold soaring French horn and brass melody, crashing cymbals and intense live drums, unstoppable warrior spirit, 158 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'undyne_undying',
    title: 'Determinação Inquebrável',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 210,
    bpm: 166,
    musicalKey: 'F minor',
    leitmotif: 'undyne',
    routeContext: 'Undyne the Undying (Rota Genocida)',
    replacesLegacy: 'undyne',
    lyriaPrompt: 'Epic tragic high-intensity RPG boss soundtrack for a last-stand heroine, furious symphonic rock drums, blazing orchestral brass, soaring violin lead crying above distorted rhythm guitar and grand piano ostinatos, desperate defiant heroism, 166 BPM, F minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'royal_guards_battle',
    title: 'Guarda Real em Formação',
    category: 'elite',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 144,
    musicalKey: 'C minor',
    leitmotif: 'undyne',
    routeContext: 'Batalha dos Guardas Reais (antes compartilhava mettaton)',
    replacesLegacy: 'mettaton',
    lyriaPrompt: 'Synchronized armored duo RPG mini-boss theme, crisp double-time snare march, bold low brass riffs, driving organ chords, energetic percussive rock bassline, disciplined fiery teamwork, 144 BPM, C minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'muffet',
    title: 'Valsa de Seda Carmim',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 165,
    bpm: 146,
    musicalKey: 'E harmonic minor',
    leitmotif: 'muffet',
    routeContext: 'Batalha contra Muffet em Hotland',
    replacesLegacy: 'muffet',
    lyriaPrompt: 'Mischievous fast baroque-electro RPG boss battle theme, virtuosic harpsichord arpeggios, snappy pizzicato strings, playful bassoon, nimble glitchy light drums, theatrical spider ballroom elegance, 146 BPM, E harmonic minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'mettaton_show',
    title: 'No Ar com Mettaton!',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 130,
    musicalKey: 'A minor',
    leitmotif: 'mettaton',
    routeContext: 'Shows de Culinária e Notícias de Mettaton',
    replacesLegacy: 'mettaton',
    lyriaPrompt: 'Glitzy high-energy TV game-show RPG soundtrack, punchy funk synth bass, flashy brass stabs, sparkling disco strings, crisp four-on-the-floor pop drums, theatrical quiz-show glamour, 130 BPM, A minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'mettaton_ex_boss',
    title: 'Estrela do CORE (Mettaton EX)',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 205,
    bpm: 136,
    musicalKey: 'B minor',
    leitmotif: 'mettaton',
    routeContext: 'Batalha final contra Mettaton EX',
    replacesLegacy: 'mettaton',
    lyriaPrompt: 'Show-stopping synthwave electro-rock boss battle theme, massive gated drums, dazzling funky slap bass, triumphant brass-synth hook, soaring electric guitar solo trading with glamorous disco strings, dazzling stadium spectacle, 136 BPM, B minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'mettaton_neo',
    title: 'Refletor Apagado (Mettaton NEO)',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 135,
    bpm: 128,
    musicalKey: 'E minor',
    leitmotif: 'mettaton',
    routeContext: 'Confronto contra Mettaton NEO na rota Genocida (antes usava tense)',
    replacesLegacy: 'tense',
    lyriaPrompt: 'Tragic heroic dark synthwave boss theme cut with stark silence, heavy echoing industrial kick, mournful blazing analog lead echoing a fractured glamour motif, poignant tension, 128 BPM, E minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'mettaton',
    title: 'Espetáculo Mettaton (Legado)',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 132,
    musicalKey: 'A minor',
    leitmotif: 'mettaton',
    routeContext: 'Compatibilidade legada',
    replacesLegacy: 'mettaton',
    lyriaPrompt: 'Upbeat glamorous electro-funk game show battle music, tight synth brass and disco beat, 132 BPM, A minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'final_froggit_battle',
    title: 'Sábio do Núcleo',
    category: 'elite',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 135,
    bpm: 134,
    musicalKey: 'D minor',
    leitmotif: 'fissura',
    routeContext: 'Elite Final Froggit no CORE (antes usava battle)',
    replacesLegacy: 'battle',
    lyriaPrompt: 'Focused mystical elite RPG battle theme, crisp taiko-meets-electronic percussion, contemplative shamisen-like plucked synth, soaring woodwind motif over pulsing core bass, disciplined intensity, 134 BPM, D minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'knight_knight_battle',
    title: 'Alabarda de Estrelas',
    category: 'elite',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 138,
    musicalKey: 'B minor',
    leitmotif: 'fissura',
    routeContext: 'Elite Knight Knight no CORE (antes usava battle)',
    replacesLegacy: 'battle',
    lyriaPrompt: 'Noble chivalric cyber-dungeon elite battle theme, heavy metallic drum cadence, heroic low brass, sparkling nocturnal celesta chords, resolute guitar rhythm, 138 BPM, B minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'madjick_battle',
    title: 'Orbes do Arcano',
    category: 'elite',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 140,
    bpm: 140,
    musicalKey: 'G minor',
    leitmotif: 'fissura',
    routeContext: 'Elite Madjick no CORE (antes usava battle)',
    replacesLegacy: 'battle',
    lyriaPrompt: 'Hypnotic arcane conjurer elite battle theme, swirling synth harp arpeggios, brisk syncopated tabla and electronic beats, mysterious oboe lead, sparkling astral energy, 140 BPM, G minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'endogeny_battle',
    title: 'Amálgama no Escuro',
    category: 'elite',
    layer: 'battle',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 108,
    musicalKey: 'F minor',
    leitmotif: 'gaster',
    routeContext: 'Batalha contra Endogeny no Laboratório Verdadeiro (antes usava true_lab)',
    replacesLegacy: 'true_lab',
    lyriaPrompt: 'Eerie unsettling yet weirdly bittersweet RPG horror battle theme, warped wobbling synth bass, scattered clattering percussion, melting piano chords occasionally flickering into warm lost canine warmth, 108 BPM, F minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'blue_boss',
    title: 'Veredito da Fissura (Blue Genocida)',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 14.0,
    durationTargetSec: 270,
    bpm: 156,
    musicalKey: 'C# minor',
    leitmotif: 'blue_genocide',
    routeContext: 'PRIORIDADE MÁXIMA — Batalha Genocida de Blue (blue_boss). Música substituível sem alterar nenhum código de combate.',
    replacesLegacy: 'blue_boss',
    lyriaPrompt: 'Original 4-minute 30-second tragic epic final boss symphony for a judgment hall battle, 156 BPM, C# minor and Phrygian dominant, zero similarity to Megalovania or Undertale melodies. Clear 5-section arc: (1) Intro 0:00-0:28 solemn cathedral organ pedal, sparse dark hammered piano and ticking clock silence; (2) Development 0:28-1:15 crisp driving breakbeat enters with sharp pizzicato and intense angular synth-lead main motif; (3) Intensity buildup 1:15-2:10 rapid string runs, thunderous hybrid war drums, bass distortion and rising brass tension; (4) Climax 2:10-3:30 full cathartic symphonic-electronic eruption blending pipe organ, razor lead synth, emotional high strings and double-kick percussion; (5) Concluding section 3:30-4:30 exhausted tragic breakdown returning to trembling lone piano, echoing organ tail and resolute loopable transition. Instrumental only, studio quality.',
  }),
  track({
    id: 'asgore',
    title: 'Peso da Coroa',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 215,
    bpm: 132,
    musicalKey: 'B minor',
    leitmotif: 'asgore',
    routeContext: 'Batalha final contra Asgore na Barreira',
    replacesLegacy: 'asgore',
    lyriaPrompt: 'Majestic heartbreaking royal RPG final boss soundtrack, thunderous pipe organ and deep brass opening, sweeping tragic orchestral strings, determined heavy timpani and rock drums, noble duty weighed down by profound grief, 132 BPM, B minor, seamless loop, instrumental only.',
  }),
  track({
    id: 'omega_flowey',
    title: 'Jardim do Pesadelo',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 210,
    bpm: 162,
    musicalKey: 'D chromatic',
    leitmotif: 'flowey',
    routeContext: 'Batalha contra Omega Flowey (Final Neutro)',
    replacesLegacy: 'omega_flowey',
    lyriaPrompt: 'Chaotic terrifying industrial electronic boss battle track, screaming glitched synth stabs, crushing distorted breakbeats, warped carnival organ bursts clashing with menacing alarm textures and jagged bass drops, relentless madness, 162 BPM, D chromatic, seamless loop, instrumental only.',
  }),
  track({
    id: 'asriel_hopes',
    title: 'Céu Estilhaçado',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 225,
    bpm: 152,
    musicalKey: 'G major',
    leitmotif: 'asriel',
    routeContext: 'Batalha contra Asriel Dreemurr — Fase 1 (Pacifista Verdadeiro)',
    replacesLegacy: 'asriel_hopes',
    lyriaPrompt: 'Triumphant radiant cosmic RPG final boss soundtrack, soaring electric guitar melody harmonized with lush orchestral strings, sparkling synth arpeggios, euphoric driving rock drums, hopeful emotional climax built around an original 4-note rising motif, 152 BPM, G major, seamless loop, instrumental only.',
  }),
  track({
    id: 'asriel_phase2',
    title: 'Salve Cada Alma',
    category: 'boss',
    layer: 'boss',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 220,
    bpm: 158,
    musicalKey: 'A major',
    leitmotif: 'asriel',
    routeContext: 'Asriel Dreemurr — Fases 2 a 4 (Anjo / Salvar almas)',
    replacesLegacy: 'asriel_hopes',
    lyriaPrompt: 'Transcendent uplifting RPG final phase theme, explosive symphonic rock crescendo, bright cathedral choir pads without words, weeping solo violin soaring over shimmering rainbow synth waves and thunderous heroic drums, pure catharsis and forgiveness, 158 BPM, A major, seamless loop, instrumental only.',
  }),

  // === FINAIS & CUTSCENES ===
  track({
    id: 'his_theme',
    title: 'Memória que Restou',
    category: 'ending',
    layer: 'ending',
    loop: true,
    loopStart: 3.0,
    durationTargetSec: 175,
    bpm: 74,
    musicalKey: 'G major',
    leitmotif: 'asriel',
    routeContext: 'Abraço e despedida de Asriel no Pacifista Verdadeiro',
    replacesLegacy: 'his_theme',
    lyriaPrompt: 'Deeply moving bittersweet farewell piano and strings theme, fragile music box introduction blooming into tender solo violin and soft warm cello swelling with peaceful acceptance, tearful yet comforting, 74 BPM, G major, seamless loop, instrumental only.',
  }),
  track({
    id: 'surface_sunset',
    title: 'Horizonte Sem Barreira',
    category: 'ending',
    layer: 'ending',
    loop: true,
    loopStart: 4.0,
    durationTargetSec: 185,
    bpm: 84,
    musicalKey: 'E major',
    leitmotif: 'fissura',
    routeContext: 'Pôr do sol na superfície (Final Pacifista Verdadeiro)',
    replacesLegacy: 'surface_sunset',
    lyriaPrompt: 'Breathtaking warm sunrise-and-sunset ending theme, gentle sweeping acoustic guitar, soaring French horn, glowing string orchestra, delicate sparkling piano evoking fresh open sky after a long underground journey, 84 BPM, E major, seamless loop, instrumental only.',
  }),
  track({
    id: 'credits',
    title: 'Última Fissura (Créditos)',
    category: 'ending',
    layer: 'ending',
    loop: false,
    durationTargetSec: 210,
    bpm: 118,
    musicalKey: 'C major',
    leitmotif: 'fissura',
    routeContext: 'Créditos finais',
    replacesLegacy: 'credits',
    lyriaPrompt: 'Joyful nostalgic full-ensemble RPG credits medley uniting gentle acoustic, warm brass, bright piano, and triumphant orchestral strings, celebrating friendships and adventure with a peaceful lingering piano outro, 118 BPM, C major, 3m30s non-looping, instrumental only.',
  }),
  track({
    id: 'chara_void',
    title: 'Depois do Fim',
    category: 'ending',
    layer: 'ending',
    loop: true,
    loopStart: 2.0,
    durationTargetSec: 150,
    bpm: 52,
    musicalKey: 'C minor',
    leitmotif: 'fissura',
    routeContext: 'Vazio final de Chara (Rota Genocida)',
    replacesLegacy: 'chara_void',
    lyriaPrompt: 'Pitch-black eerie ending void soundscape, cavernous sub-bass rumble, faint slow metallic heartbeat resonance, ghost-like high glass harmonic fading in and out, stark finality with zero warmth or drums, 52 BPM, C minor, seamless loop, instrumental only.',
  }),
];

export const MUSIC_MANIFEST: Record<Exclude<MusicTrack, 'none'>, MusicTrackDef> = Object.fromEntries(
  MUSIC_MANIFEST_LIST.map((def) => [def.id, def])
) as Record<Exclude<MusicTrack, 'none'>, MusicTrackDef>;

export const ROOM_MUSIC_OVERRIDES: Partial<Record<string, Exclude<MusicTrack, 'none'>>> = {
  snowdin_inn: 'snowdin_inn',
  snowdin_brothers_house: 'brothers_house',
  snowdin_undyne_house: 'undyne_house',
  waterfall_undyne_house: 'undyne_house',
  waterfall_undyne_kitchen: 'undyne_house',
  waterfall_undyne_dining: 'undyne_house',
  waterfall_undyne_bedroom: 'undyne_house',
  waterfall_undyne_training: 'undyne_house',
  waterfall_chase_crystals: 'undyne_chase',
  waterfall_chase_platforms: 'undyne_chase',
  waterfall_chase_bridge: 'undyne_chase',
  waterfall_chase_ravine: 'undyne_chase',
  waterfall_temmie_village: 'temmie_village',
  mtt_resort_lobby: 'mtt_resort',
  mtt_resort_alley: 'mtt_resort',
};

export function isGenocideContext(flags: Partial<StoryFlags>): boolean {
  return Boolean(flags.genocideActive || flags.route === 'genocide');
}

export function resolveEventMusic(
  eventId: string,
  flags: Partial<StoryFlags>
): Exclude<MusicTrack, 'none'> | null {
  const genocide = isGenocideContext(flags);
  const zackKilled = flags.zackOutcome === 'killed';

  switch (eventId) {
    // Blue Natsuki — sempre tema SEPARADO do Blue Genocida!
    case 'blue_first_encounter':
      return genocide ? 'blue_emotional' : 'blue_appearance';
    case 'talk_blue_entry_followup':
    case 'talk_blue_puzzle':
    case 'talk_blue_gauntlet':
      return genocide ? 'blue_emotional' : 'blue_theme';
    case 'brothers_bridge_cutscene':
      return genocide ? 'blue_emotional' : 'blue_theme';
    case 'talk_blue_grillbys':
    case 'blue_grillbys_part2':
    case 'talk_blue_wish_cavern':
    case 'talk_blue_house_post_cooking':
    case 'talk_blue_post_judgement':
      return genocide || zackKilled ? 'blue_emotional' : 'blue_calm';
    case 'talk_blue_in_limbo':
      return 'gaster';
    case 'talk_blue_after_date':
    case 'talk_postgame_blue':
      return 'blue_theme';
    case 'talk_blue_postgame_gaster_door':
      return 'blue_calm';
    case 'post_blue_genocide_dialogue':
      return 'genocide_ambient';

    // Zack
    case 'talk_zack_puzzle':
    case 'talk_zack_gauntlet':
    case 'zack_kitchen_cooking':
      return 'zack_chill';
    case 'zack_boss_confrontation':
      return genocide ? 'zack_emotional' : 'zack_appearance';
    case 'talk_brothers_post_zack':
      return zackKilled ? 'blue_emotional' : 'zack_chill';
    case 'talk_postgame_zack':
      return 'zack_chill';

    // Undyne
    case 'undyne_tall_grass_ambush':
      return 'undyne_appearance';
    case 'talk_undyne_ambush_followup':
      return 'undyne_chase';
    case 'undyne_peak_confrontation':
      return 'undyne_chase';
    case 'talk_undyne_house':
    case 'talk_undyne_post_battle':
    case 'talk_undyne_after_date':
    case 'talk_postgame_undyne':
      return 'undyne_house';

    // Encontro Blue + Undyne
    case 'blue_undyne_date_scene':
      return 'blue_undyne_date';

    // Toriel
    case 'talk_toriel_entrance':
    case 'talk_toriel_switches':
    case 'talk_toriel_dummy':
    case 'toriel_courtyard_arrival':
    case 'talk_toriel_home':
    case 'talk_postgame_toriel':
      return 'toriel_theme';
    case 'toriel_final_confrontation':
      return 'tense';

    // Flowey
    case 'flowey_first_encounter':
    case 'flowey_after_tutorial_rescue':
      return genocide ? 'flowey_menace' : 'flowey';
    case 'flowey_hotland_cameo':
    case 'flowey_waterfall_shore':
    case 'flowey_chapter_epilogue':
    case 'neutral_flowey_ambush_dialogue':
      return 'flowey_menace';

    // Gaster
    case 'gaster_chess_scene':
      return 'gaster_appearance';
    case 'talk_gaster_limbo':
      return 'gaster';

    // Alphys
    case 'alphys_lab_first_meeting':
    case 'talk_alphys_lab_after_quiz':
    case 'talk_alphys_resort_date':
    case 'talk_alphys_post_mettaton':
    case 'talk_postgame_alphys':
      return 'alphys_theme';

    // Mettaton
    case 'mettaton_cooking_intro':
    case 'mettaton_news_intro':
    case 'talk_mettaton_box_puzzle':
      return 'mettaton_show';
    case 'mettaton_final_confrontation':
      return genocide ? 'mettaton_neo' : 'mettaton_ex_boss';

    // Muffet
    case 'muffet_confrontation':
      return 'muffet';

    // Asgore & Asriel
    case 'talk_asgore_throne':
    case 'barrier_asgore_confrontation':
      return 'tense';
    case 'talk_postgame_asgore':
      return 'new_home';
    case 'true_pacifist_toriel_interrupt':
      return 'toriel_theme';

    default:
      return null;
  }
}

export function resolveBattleMusic(params: {
  enemyId?: string;
  showKind?: string;
  undying?: boolean;
  asrielPhase?: number;
}): Exclude<MusicTrack, 'none'> {
  const { enemyId, showKind, undying, asrielPhase } = params;
  if (showKind) return 'mettaton_show';
  if (enemyId === 'toriel_boss') return 'toriel_battle';
  if (enemyId === 'zack_boss') return 'zack';
  if (enemyId === 'undyne_boss') return undying ? 'undyne_undying' : 'undyne';
  if (enemyId === 'royal_guards') return 'royal_guards_battle';
  if (enemyId === 'mettaton_boss') return 'mettaton_ex_boss';
  if (enemyId === 'mettaton_neo') return 'mettaton_neo';
  if (enemyId === 'muffet_boss') return 'muffet';
  if (enemyId === 'blue_boss') return 'blue_boss';
  if (enemyId === 'asgore_boss') return 'asgore';
  if (enemyId === 'omega_flowey_boss') return 'omega_flowey';
  if (enemyId === 'asriel_boss') return (asrielPhase ?? 1) >= 2 ? 'asriel_phase2' : 'asriel_hopes';
  if (enemyId === 'amalgamate_endogeny') return 'endogeny_battle';
  if (enemyId === 'final_froggit') return 'final_froggit_battle';
  if (enemyId === 'knight_knight') return 'knight_knight_battle';
  if (enemyId === 'madjick') return 'madjick_battle';
  if (enemyId === 'napstablook') return 'napstablook_theme';
  if (enemyId === 'flowey_tutorial') return 'flowey';
  return 'battle';
}

export function resolveRoomAmbientMusic(
  roomId: string,
  baseRoomMusic: MusicTrack,
  flags: Partial<StoryFlags>
): MusicTrack {
  if (baseRoomMusic === 'none') return 'none';
  // Em rota Genocida, salas comuns de exploração ficam em silêncio tenso, preservando o Salão do Julgamento e áreas de desfecho
  if (
    isGenocideContext(flags) &&
    roomId !== 'judgement_hall' &&
    roomId !== 'surface_overlook' &&
    roomId !== 'gaster_limbo'
  ) {
    return 'genocide_ambient';
  }
  return ROOM_MUSIC_OVERRIDES[roomId] ?? baseRoomMusic;
}
