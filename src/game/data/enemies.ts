import { BattleBullet, EnemyDef, EnemyId } from '../types';
import { previewBlueBulletsForRound, scaleBlueBox } from '../blueBattle';

export const ENEMIES: Record<EnemyId, EnemyDef> = {
  flowey_tutorial: {
    id: 'flowey_tutorial',
    name: 'Flowey',
    hp: 999,
    maxHp: 999,
    atk: 5,
    def: 0,
    xpReward: 0,
    goldReward: 0,
    checkText: '* FLOWEY - ATK 5 DEF 0. Uma flor dourada com uma voz conhecida demais.',
    flavorTexts: ['* Flowey sorri pacientemente para você.'],
    acts: [{ id: 'check', name: 'Checar' }],
    fleeable: false,
  },
  dummy: {
    id: 'dummy',
    name: 'Boneco',
    hp: 15,
    maxHp: 15,
    atk: 0,
    def: 0,
    xpReward: 0,
    goldReward: 0,
    checkText: '* BONECO - ATK 0 DEF 0. Um boneco de algodão costurado à mão.',
    flavorTexts: ['* O boneco permanece perfeitamente imóvel.'],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Conversar' },
      { id: 'hug', name: 'Abraçar' },
    ],
    fleeable: true,
  },
  froggit: {
    id: 'froggit',
    name: 'Froggit',
    hp: 30,
    maxHp: 30,
    atk: 4,
    def: 4,
    xpReward: 10,
    goldReward: 4,
    checkText: '* FROGGIT - ATK 4 DEF 4. A vida é difícil para este inimigo.',
    flavorTexts: [
      '* Froggit não parece saber exatamente por que está aqui.',
      '* Froggit coaxa nervosamente.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'compliment', name: 'Elogiar' },
      { id: 'threaten', name: 'Ameaçar' },
    ],
    fleeable: true,
  },
  whimsun: {
    id: 'whimsun',
    name: 'Whimsun',
    hp: 16,
    maxHp: 16,
    atk: 4,
    def: 0,
    xpReward: 10,
    goldReward: 5,
    checkText: '* WHIMSUN - ATK 4 DEF 0. Sensível demais para lutar.',
    flavorTexts: [
      '* Whimsun murmura pedidos de desculpas no ar.',
      '* Whimsun está evitando contato visual.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'console', name: 'Consolar' },
      { id: 'terrorize', name: 'Assustar' },
    ],
    fleeable: true,
  },
  moldsmal: {
    id: 'moldsmal',
    name: 'Moldsmal',
    hp: 50,
    maxHp: 50,
    atk: 4,
    def: 0,
    xpReward: 8,
    goldReward: 4,
    checkText: '* MOLDSMAL - ATK 4 DEF 0. Estereótipo de monstro gelatinoso.',
    flavorTexts: [
      '* Moldsmal balança de um lado para o outro.',
      '* O ar cheira levemente a gelatina de limão.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'imitate', name: 'Imitar' },
      { id: 'flirt', name: 'Flertar' },
    ],
    fleeable: true,
  },
  loox: {
    id: 'loox',
    name: 'Loox',
    hp: 50,
    maxHp: 50,
    atk: 5,
    def: 4,
    xpReward: 14,
    goldReward: 6,
    checkText: '* LOOX - ATK 5 DEF 4. Não faça piadas sobre o olho gigante dele.',
    flavorTexts: [
      '* Loox encara diretamente a sua alma.',
      '* Loox parece irritado com o mundo todo.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'dont_pick_on', name: 'Não Provocar' },
      { id: 'pick_on', name: 'Provocar' },
    ],
    fleeable: true,
  },
  vegetoid: {
    id: 'vegetoid',
    name: 'Vegetoid',
    hp: 45,
    maxHp: 45,
    atk: 5,
    def: 4,
    xpReward: 12,
    goldReward: 6,
    checkText: '* VEGETOID - ATK 5 DEF 4. Nutritivo e ligeiramente agressivo.',
    flavorTexts: [
      '* Vegetoid sussurra sobre vitaminas essenciais.',
      '* Um aroma de sopa de legumes sobe pelo ar.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'dinner', name: 'Jantar' },
      { id: 'devour', name: 'Devorar' },
    ],
    fleeable: true,
  },
  napstablook: {
    id: 'napstablook',
    name: 'Napstablook',
    hp: 88,
    maxHp: 88,
    atk: 6,
    def: 4,
    xpReward: 0,
    goldReward: 10,
    checkText: '* NAPSTABLOOK - ATK 6 DEF 4. Um fantasma melancólico que só quer ouvir música.',
    flavorTexts: [
      '* Napstablook finge não notar você.',
      '* Napstablook suspira tristemente no canto.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'cheer', name: 'Animar' },
      { id: 'flirt', name: 'Flertar' },
      { id: 'threaten', name: 'Ameaçar' },
    ],
    boss: true,
    fleeable: false,
  },
  toriel_boss: {
    id: 'toriel_boss',
    name: 'Toriel',
    hp: 260,
    maxHp: 260,
    atk: 7,
    def: 2,
    xpReward: 150,
    goldReward: 0,
    checkText: '* TORIEL - ATK 7 DEF 2. Ela guarda muito poder, mas evita usá-lo contra você.',
    flavorTexts: [
      '* Toriel olha através de você com tristeza e um medo silencioso.',
      '* Toriel segura as próprias mãos para conter o tremor das chamas.',
      '* O cheiro de canela e fumaça leve atravessa o corredor.',
      '* Ela hesita antes de erguer a mão, temendo cometer o mesmo erro de novo.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Conversar' },
      { id: 'calm', name: 'Acalmar' },
    ],
    boss: true,
    fleeable: false,
  },
  // --- SNOWDIN ENEMIES ---
  snowdrake: {
    id: 'snowdrake',
    name: 'Snowdrake',
    hp: 74,
    maxHp: 74,
    atk: 7,
    def: 4,
    xpReward: 22,
    goldReward: 16,
    checkText: '* SNOWDRAKE - ATK 7 DEF 4. Um comediante emplumado tentando provar que tem graça.',
    flavorTexts: [
      '* Snowdrake ensaia uma piada sobre o clima em voz alta.',
      '* Snowdrake ajusta as penas congeladas tentando parecer descolado.',
      '* Ele olha de canto para ver se alguém da floresta riu.',
      '* "Ei, você ouviu essa? ...Não? Tudo bem, eu tenho outra!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'laugh', name: 'Rir da Piada' },
      { id: 'joke', name: 'Piada' },
      { id: 'heckle', name: 'Vaiar' },
    ],
    fleeable: true,
  },
  icecap: {
    id: 'icecap',
    name: 'Ice Cap',
    hp: 68,
    maxHp: 68,
    atk: 8,
    def: 5,
    xpReward: 24,
    goldReward: 17,
    checkText: '* ICE CAP - ATK 8 DEF 5. Obcecado pelo próprio chapéu de gelo pontudo.',
    flavorTexts: [
      '* Ice Cap tenta convencer você de que o chapéu dele é tendência.',
      '* O chapéu de gelo reflete a luz fria da floresta.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'ignore', name: 'Ignorar Chapéu' },
      { id: 'steal', name: 'Roubar Chapéu' },
    ],
    fleeable: true,
  },
  chilldrake: {
    id: 'chilldrake',
    name: 'Chilldrake',
    hp: 82,
    maxHp: 82,
    atk: 8,
    def: 5,
    xpReward: 28,
    goldReward: 20,
    checkText: '* CHILLDRAKE - ATK 8 DEF 5. Usa óculos escuros no escuro e adora desafios.',
    flavorTexts: [
      '* Chilldrake ajeita os óculos escuros e suspira com estilo.',
      '* Flocos de neve giram ao redor das asas dele.',
      '* Ele segura o riso esperando alguém concordar com a sua piada fria.',
      '* "Sério, ninguém entende humor de nevasca por aqui?"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'agree', name: 'Concordar' },
      { id: 'joke', name: 'Piada' },
      { id: 'tease', name: 'Zombar' },
    ],
    fleeable: true,
  },
  doggo: {
    id: 'doggo',
    name: 'Doggo',
    hp: 78,
    maxHp: 78,
    atk: 8,
    def: 4,
    xpReward: 30,
    goldReward: 24,
    checkText: '* DOGGO - ATK 8 DEF 4. Não consegue enxergar absolutamente nada que não esteja se movendo.',
    flavorTexts: [
      '* Doggo fareja o ar procurando qualquer movimento mínimo.',
      '* As orelhas de Doggo giram como radares.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'pet', name: 'Fazer Carinho' },
      { id: 'stay_still', name: 'Ficar Imóvel' },
    ],
    boss: true,
    fleeable: false,
  },
  dogamy_dogaressa: {
    id: 'dogamy_dogaressa',
    name: 'Dogamy & Dogaressa',
    hp: 112,
    maxHp: 112,
    atk: 9,
    def: 6,
    xpReward: 160,
    goldReward: 32,
    checkText: '* DOGAMY & DOGARESSA - ATK 9 DEF 6. Casal da Guarda Real guiado pelo olfato.',
    flavorTexts: [
      '* Eles alinham os machados em sincronia perfeita.',
      '* O casal rosna em dueto enquanto fareja sua jaqueta.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'roll', name: 'Rolar na Neve' },
      { id: 're_sniff', name: 'Cheirar de Novo' },
      { id: 'pet', name: 'Fazer Carinho' },
    ],
    boss: true,
    fleeable: false,
  },
  lesser_dog: {
    id: 'lesser_dog',
    name: 'Lesser Dog',
    hp: 65,
    maxHp: 65,
    atk: 7,
    def: 4,
    xpReward: 20,
    goldReward: 18,
    checkText: '* LESSER DOG - ATK 7 DEF 4. Empolgado demais. Talvez carinho demais estique o pescoço dele.',
    flavorTexts: [
      '* Lesser Dog empunha uma pequena lança enquanto abana o rabo.',
      '* Ele parece querer muita atenção.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'pet', name: 'Acariciar' },
      { id: 'ignore', name: 'Ignorar' },
    ],
    fleeable: true,
  },
  greater_dog: {
    id: 'greater_dog',
    name: 'Greater Dog',
    hp: 115,
    maxHp: 115,
    atk: 9,
    def: 6,
    xpReward: 80,
    goldReward: 38,
    checkText: '* GREATER DOG - ATK 9 DEF 6. Imenso por fora, apenas um filhote brincalhão por dentro.',
    flavorTexts: [
      '* A armadura pesada ressoa como um tambor alegre.',
      '* Greater Dog observa você esperando alguém brincar com ele.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'beckon', name: 'Chamar' },
      { id: 'play', name: 'Brincar / Carinho' },
      { id: 'pet', name: 'Acariciar' },
      { id: 'ignore', name: 'Ignorar' },
    ],
    boss: true,
    fleeable: false,
  },
  zack_boss: {
    id: 'zack_boss',
    name: 'Zack',
    hp: 300,
    maxHp: 300,
    atk: 10,
    def: 5,
    xpReward: 200,
    goldReward: 65,
    checkText: '* ZACK - ATK 10 DEF 5. 15 anos, duas semanas na Guarda Real. Criativo com ossos brancos, azuis, laranjas e a alma azul.',
    flavorTexts: [
      '* Zack gira dois ossos — um azul, um laranja — com um sorriso confiante!',
      '* "Mostre seu ritmo, humana! Parar na hora certa também é coragem!"',
      '* O cachecol vermelho de Zack corta o vento gelado de Snowdin.',
      '* Zack ajusta a armadura nova da Guarda Real, orgulhoso das duas semanas no cargo.',
      '* Ele confere as próprias regras na cabeça para ter certeza de que o duelo é justo.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Conversar' },
      { id: 'compliment', name: 'Elogiar' },
      { id: 'flirt', name: 'Flertar' },
      { id: 'challenge', name: 'Desafiar com honra' },
    ],
    boss: true,
    fleeable: false,
  },
  aaron: {
    id: 'aaron',
    name: 'Aaron',
    hp: 98,
    maxHp: 98,
    atk: 11,
    def: 5,
    xpReward: 52,
    goldReward: 25,
    checkText: '* AARON - ATK 11 DEF 5. Cavalinho-marinho maromba. Adora mostrar os músculos e piscar ;)',
    flavorTexts: [
      '* Aaron flexiona os bíceps com força suficiente para espirrar água.',
      '* O suor de Aaron cheira a maré alta.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'flex', name: 'Flexionar' },
      { id: 'shoo', name: 'Dispensar' },
    ],
    fleeable: true,
  },
  woshua: {
    id: 'woshua',
    name: 'Woshua',
    hp: 86,
    maxHp: 86,
    atk: 10,
    def: 6,
    xpReward: 52,
    goldReward: 24,
    checkText: '* WOSHUA - ATK 10 DEF 6. Obcecado por limpeza. Esfrega até pensamentos ruins.',
    flavorTexts: [
      '* Woshua pula no ritmo de bolhas de sabão perfumadas.',
      '* Um passarinho pousa na cabeça de Woshua observando você.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'clean', name: 'Limpar' },
      { id: 'touch', name: 'Tocar com Mão Suja' },
    ],
    fleeable: true,
  },
  moldbygg: {
    id: 'moldbygg',
    name: 'Moldbygg',
    hp: 108,
    maxHp: 108,
    atk: 10,
    def: 7,
    xpReward: 46,
    goldReward: 26,
    checkText: '* MOLDBYGG - ATK 10 DEF 7. Gelatina alta e instável que muda de humor quando elogiada.',
    flavorTexts: [
      '* Moldbygg balança como uma torre de gelatina luminescente.',
      '* Pequenas gotas ciano pingam no chão.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'hug', name: 'Abrace / Elogie' },
      { id: 'unhug', name: 'Afastar-se' },
    ],
    fleeable: true,
  },
  shyren: {
    id: 'shyren',
    name: 'Shyren',
    hp: 84,
    maxHp: 84,
    atk: 9,
    def: 5,
    xpReward: 52,
    goldReward: 24,
    checkText: '* SHYREN - ATK 9 DEF 5. Timidez extrema, mas canta lindamente quando incentivada.',
    flavorTexts: [
      '* Shyren cantarola baixinho atrás de uma pedra molhada.',
      '* Notas musicais azuis flutuam pelo ar úmido.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'listen', name: 'Ouvir' },
      { id: 'compliment', name: 'Elogiar' },
      { id: 'sing', name: 'Cantar junto' },
      { id: 'rhythm', name: 'Acompanhar o ritmo' },
      { id: 'encourage', name: 'Incentivar' },
      { id: 'talk_music', name: 'Conversar sobre música' },
    ],
    fleeable: true,
  },
  mad_dummy: {
    id: 'mad_dummy',
    name: 'Boneco Furioso',
    hp: 160,
    maxHp: 160,
    atk: 12,
    def: 7,
    xpReward: 120,
    goldReward: 48,
    checkText: '* BONECO FURIOSO - ATK 12 DEF 7. Fantasma explosivo que se irrita até com o próprio eco!',
    flavorTexts: [
      '* O Boneco Furioso gira rápido demais e quase solta fumaça!',
      '* "EU NÃO PRECISO DE AMIGOS! EU TENHO FACAS!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Conversar' },
      { id: 'calm', name: 'Elogiar Costura' },
    ],
    boss: true,
    fleeable: false,
  },
  undyne_boss: {
    id: 'undyne_boss',
    name: 'Undyne',
    hp: 380,
    maxHp: 380,
    atk: 13,
    def: 7,
    xpReward: 500,
    goldReward: 90,
    checkText: '* UNDYNE - ATK 13 DEF 7. Capitã da Guarda Real! Lanças multidirecionais e mudanças bruscas de ritmo testam seus reflexos.',
    flavorTexts: [
      '* O cabelo ruivo de Undyne balança ao vento enquanto ela invoca lanças de luz!',
      '* "Você não vai quebrar a linha da Guarda Real tão fácil, humana!"',
      '* O ar vibra com a determinação implacável da capitã.',
      '* Undyne muda o ritmo da investida com um sorriso competitivo!',
      '* Por um instante, o olhar dela suaviza ao lembrar de quem está esperando em casa.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'plead', name: 'Mostrar Empatia' },
      { id: 'challenge', name: 'Desafiar com Coragem' },
      { id: 'mention_blue', name: 'Falar sobre Blue' },
    ],
    boss: true,
    fleeable: false,
  },
  vulkin: {
    id: 'vulkin',
    name: 'Vulkin',
    hp: 96,
    maxHp: 96,
    atk: 12,
    def: 6,
    xpReward: 70,
    goldReward: 34,
    checkText: '* VULKIN - ATK 12 DEF 6. Pequeno vulcão animado que só quer ajudar com abraços... muito quentes.',
    flavorTexts: [
      '* Vulkin acha que vapor escaldante melhora qualquer humor!',
      '* Pequenas faíscas sobem da cratera de Vulkin alegremente.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'encourage', name: 'Elogiar / Incentivar' },
      { id: 'hug', name: 'Abraçar com Cuidado' },
    ],
    fleeable: true,
  },
  tsunderplane: {
    id: 'tsunderplane',
    name: 'Tsunderplane',
    hp: 108,
    maxHp: 108,
    atk: 13,
    def: 7,
    xpReward: 95,
    goldReward: 38,
    checkText: '* TSUNDERPLANE - ATK 13 DEF 7. Não chegue perto demais... n-não que ela se importe!',
    flavorTexts: [
      '* Tsunderplane faz manobras aéreas exibidas e vira o nariz para o outro lado.',
      '* "B-baka! Não fique olhando minhas hélices!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'approach', name: 'Aproximar-se' },
      { id: 'flirt', name: 'Elogiar Asas' },
    ],
    fleeable: true,
  },
  pyrope: {
    id: 'pyrope',
    name: 'Pyrope',
    hp: 112,
    maxHp: 112,
    atk: 14,
    def: 6,
    xpReward: 80,
    goldReward: 40,
    checkText: '* PYROPE - ATK 14 DEF 6. Corda em chamas hiperativa. Adora aquecer o ambiente até demais!',
    flavorTexts: [
      '* Pyrope pula como uma corda incendiária animada!',
      '* "MAIS QUENTE! MAIS QUENTE!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'heat_up', name: 'Aquecer' },
      { id: 'cool_down', name: 'Esfriar / Assoprar' },
    ],
    fleeable: true,
  },
  royal_guards: {
    id: 'royal_guards',
    name: 'RG 01 & RG 02',
    hp: 260,
    maxHp: 260,
    atk: 14,
    def: 9,
    xpReward: 220,
    goldReward: 85,
    checkText: '* RG 01 & RG 02 - ATK 14 DEF 9. Dupla de Guardas Reais blindados treinados por Undyne e amigos de Zack.',
    flavorTexts: [
      '* RG 01 ajusta a armadura quente enquanto olha nervoso para RG 02.',
      '* RG 02 respira fundo tentando lembrar das dicas do Zack sobre calma em combate.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'clean_armor', name: 'Limpar Armadura' },
      { id: 'whisper', name: 'Incentivar Sentimentos' },
      { id: 'mention_zack', name: 'Falar sobre Zack' },
    ],
    boss: true,
    fleeable: false,
  },
  muffet_boss: {
    id: 'muffet_boss',
    name: 'Muffet',
    hp: 340,
    maxHp: 340,
    atk: 15,
    def: 8,
    xpReward: 300,
    goldReward: 110,
    checkText: '* MUFFET - ATK 15 DEF 8. Se você não comprar um doce, talvez ela sirva você no chá da tarde.',
    flavorTexts: [
      '* Muffet serve chá quente para pequenas aranhas ao redor do quadro!',
      '* "Ahuhu~ Vamos ver como você dança entre os fios, querida~"',
      '* Aranhas batem palminhas no ritmo das teias roxas.',
      '* Uma aranha pequena levanta um cartazinho escrito: "Compre rosquinhas!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'struggle', name: 'Lutar contra a Teia' },
      { id: 'pay', name: 'Oferecer Gorjeta / Doce' },
    ],
    boss: true,
    fleeable: false,
  },
  final_froggit: {
    id: 'final_froggit',
    name: 'Final Froggit',
    hp: 130,
    maxHp: 130,
    atk: 15,
    def: 8,
    xpReward: 120,
    goldReward: 48,
    checkText: '* FINAL FROGGIT - ATK 15 DEF 8. Seu caminho até o CORE exige respeito e precisão.',
    flavorTexts: [
      '* Final Froggit observa você com sabedoria solene.',
      '* "Ribbit." (Este é o verdadeiro teste do CORE.)',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'compliment', name: 'Respeitar / Elogiar' },
      { id: 'mystify', name: 'Mistificar' },
    ],
    fleeable: true,
  },
  knight_knight: {
    id: 'knight_knight',
    name: 'Knight Knight',
    hp: 156,
    maxHp: 156,
    atk: 16,
    def: 10,
    xpReward: 180,
    goldReward: 55,
    checkText: '* KNIGHT KNIGHT - ATK 16 DEF 10. Guardiã sonolenta do CORE. Só quer ouvir uma boa canção de ninar.',
    flavorTexts: [
      '* Knight Knight gira sua maça solar com um bocejo ecoante.',
      '* "Boa noite..."',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'sing', name: 'Cantar Canção' },
      { id: 'talk', name: 'Sussurrar' },
    ],
    fleeable: true,
  },
  madjick: {
    id: 'madjick',
    name: 'Madjick',
    hp: 145,
    maxHp: 145,
    atk: 15,
    def: 9,
    xpReward: 150,
    goldReward: 52,
    checkText: '* MADJICK - ATK 15 DEF 9. Mago astuto que prefere que olhem para seu cetro brilhante.',
    flavorTexts: [
      '* Madjick sussurra palavras arcanas sob luzes ciano.',
      '* Orbes giram em volta dos olhos misteriosos do mago.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'stare', name: 'Olhar para o Orbe' },
      { id: 'clear_mind', name: 'Esvaziar Mente' },
    ],
    fleeable: true,
  },
  mettaton_boss: {
    id: 'mettaton_boss',
    name: 'Mettaton EX',
    hp: 460,
    maxHp: 460,
    atk: 16,
    def: 9,
    xpReward: 800,
    goldReward: 160,
    checkText: '* METTATON EX - ATK 16 DEF 9. O corpo mais carismático do Subterrâneo; seu ponto fraco é o coração exposto.',
    flavorTexts: [
      '* Mettaton EX faz uma pose dramática enquanto holofotes varrem o palco!',
      '* "O show precisa continuar, querida! Olhe esses índices de audiência subindo!"',
      '* Seu coração AMARELO vibra no compasso dos aplausos da plateia.',
      '* Câmeras flutuantes aproximam-se para registrar cada esquiva perfeita.',
      '* A plateia solta um suspiro coletivo quando o IBOPE se aproxima da meta!',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'pose', name: 'Posar' },
      { id: 'boast', name: 'Provocar Plateia' },
      { id: 'heel_turn', name: 'Dramatizar' },
    ],
    boss: true,
    fleeable: false,
  },
  mettaton_neo: {
    id: 'mettaton_neo',
    name: 'Mettaton NEO',
    hp: 30000,
    maxHp: 30000,
    atk: 90,
    def: 9,
    xpReward: 50000,
    goldReward: 0,
    checkText: '* METTATON NEO - ATK 90 DEF 9. A última linha de defesa de Alphys.',
    flavorTexts: [
      '* Asas metálicas estendem-se em silêncio sob o palco apagado.',
      '* Não há câmeras. Apenas um brilho vermelho no visor de Mettaton.',
      '* O palco espera pelo próximo movimento.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Encarar' },
    ],
    boss: true,
    fleeable: false,
  },

  amalgamate_endogeny: {
    id: 'amalgamate_endogeny',
    name: 'Endogeny',
    hp: 200,
    maxHp: 200,
    atk: 9,
    def: 12,
    xpReward: 0,
    goldReward: 0,
    checkText: '* ENDOGENY - Forma instável gerada por Determinação em excesso. Sente falta de carinho e atenção.',
    flavorTexts: [
      '* Uma silhueta branca e instável abana várias caudas ao mesmo tempo.',
      '* O rosto derretido inclina-se curioso na sua direção.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'beckon', name: 'Chamar com Calma' },
      { id: 'pet', name: 'Acariciar com Cuidado' },
      { id: 'play', name: 'Jogar Graveto' },
    ],
    boss: false,
    fleeable: false,
  },

  blue_boss: {
    id: 'blue_boss',
    name: 'Blue Natsuki',
    hp: 180,
    maxHp: 180,
    atk: 11,
    def: 7,
    xpReward: 99999,
    goldReward: 0,
    checkText: '* BLUE — ATK 1 / DEF 1. Metade humano, metade monstro. Consegue criar armas mágicas e se lembra de tudo.',
    flavorTexts: [
      '* Blue observa seus movimentos com olhos atentos.',
      '* O ar no corredor parece pesado e estático.',
      '* As orelhas de Blue se movem ao menor sinal de perigo.',
      '* Blue ajusta a postura. Ele parece estar economizando energia.',
      '* Um brilho azulado escapa levemente do olhar de Blue.',
      '* Blue boceja discretamente, mas não baixa a guarda.',
      '* Blue começa a suar frio. O ritmo da batalha está cobrando seu preço.',
      '* Blue respira pesado. Ele está perto do limite!',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'remember', name: 'Conversar' },
      { id: 'observe', name: 'Observar Fadiga' },
    ],
    boss: true,
    fleeable: false,
  },

  asgore_boss: {
    id: 'asgore_boss',
    name: 'ASGORE',
    hp: 460,
    maxHp: 460,
    atk: 14,
    def: 12,
    xpReward: 0,
    goldReward: 150,
    checkText: '* ASGORE - ATK 14 DEF 12. O Rei do Subterrâneo. O botão POUPAR foi destruído por seu tridente.',
    flavorTexts: [
      '* Um silêncio solene desce diante da Barreira. Asgore evita olhar nos seus olhos.',
      '* O tridente vermelho brilha com o peso de uma promessa que o consome.',
      '* Cinzas e pétalas douradas flutuam no ar quente da sala do trono.',
      '* Mesmo firme na postura de rei, as mãos de Asgore hesitam por um instante.',
      '* Ele suspira fundo, desejando que existisse outra escolha além desta.',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'talk', name: 'Conversar' },
    ],
    boss: true,
    fleeable: false,
  },

  omega_flowey_boss: {
    id: 'omega_flowey_boss',
    name: 'OMEGA FLOWEY',
    hp: 520,
    maxHp: 520,
    atk: 16,
    def: 10,
    xpReward: 0,
    goldReward: 0,
    checkText: '* OMEGA FLOWEY - Seis almas humanas pulsam presas dentro desta forma distorcida. Elas ainda podem ouvir você.',
    flavorTexts: [
      '* O mundo inteiro dobra-se sob o sorriso distorcido de seis almas roubadas!',
      '* Risadas metálicas ecoam pela tela enquanto as vinhas se fecham!',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'call_help', name: 'PEDIR AJUDA às Almas' },
    ],
    boss: true,
    fleeable: false,
  },

  asriel_boss: {
    id: 'asriel_boss',
    name: 'ASRIEL DREEMURR',
    hp: 9999,
    maxHp: 9999,
    atk: 15,
    def: 99,
    xpReward: 0,
    goldReward: 0,
    checkText: '* ASRIEL DREEMURR - O Deus Absoluto da Hipermorte... mas a criança lá dentro só não quer ficar sozinha.',
    flavorTexts: [
      '* O ar vibra com estrelas e memórias antigas. Ele não quer deixá-la ir.',
      '* Você sente a fé de Toriel, Zack, Blue, Undyne e Alphys pulsando junto ao seu coração.',
      '* Fragmentos de cores impossíveis atravessam o infinito ao redor da Barreira.',
      '* Apesar de todo o poder das almas, a voz dele treme quando você não recua.',
    ],
    acts: [
      { id: 'hope', name: 'Esperança' },
      { id: 'dream', name: 'Sonhar' },
      { id: 'save_toriel_asgore', name: 'Toriel & Asgore' },
      { id: 'save_undyne', name: 'Undyne' },
      { id: 'save_alphys', name: 'Alphys' },
      { id: 'save_blue_zack', name: 'Blue & Zack' },
      { id: 'save_asriel', name: 'Asriel Dreemurr' },
    ],
    boss: true,
    fleeable: false,
  },
  froggit_whimsun: {
    id: 'froggit_whimsun',
    name: 'Froggit & Whimsun',
    hp: 68,
    maxHp: 68,
    atk: 6,
    def: 1,
    xpReward: 12,
    goldReward: 16,
    checkText: '* Dupla das Ruínas! Froggit coaxa nervoso enquanto Whimsun se esconde atrás dele.',
    flavorTexts: [
      '* Froggit e Whimsun parecem mais corajosos por estarem juntos.',
      '* Whimsun sussurra: "Ribbit... quero dizer, desculpa!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'compliment', name: 'Elogiar Dupla' },
      { id: 'console', name: 'Consolar Whimsun' },
    ],
    fleeable: true,
  },
  snowdrake_icecap: {
    id: 'snowdrake_icecap',
    name: 'Snowdrake & Ice Cap',
    hp: 112,
    maxHp: 112,
    atk: 9,
    def: 5,
    xpReward: 38,
    goldReward: 30,
    checkText: '* Dupla gelada! Um quer contar piadas, o outro só quer falar do próprio chapéu.',
    flavorTexts: [
      '* Snowdrake conta uma piada sobre chapéus; Ice Cap fica ofendido.',
      '* Ambos disputam sua atenção no meio da neve!',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'laugh', name: 'Rir + Ignorar Chapéu' },
      { id: 'joke', name: 'Piada de Gelo' },
    ],
    fleeable: true,
  },
  aaron_woshua: {
    id: 'aaron_woshua',
    name: 'Aaron & Woshua',
    hp: 164,
    maxHp: 164,
    atk: 12,
    def: 7,
    xpReward: 74,
    goldReward: 48,
    checkText: '* Dupla de Waterfall! Woshua acha que o suor de Aaron precisa de uma boa esfregada.',
    flavorTexts: [
      '* Aaron flexiona os braços; Woshua espirra sabão nele!',
      '* "Brilha mais! ...Limpa mais!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'clean', name: 'Lavar Aaron' },
      { id: 'flex', name: 'Flexionar Junto' },
    ],
    fleeable: true,
  },
  vulkin_tsunderplane: {
    id: 'vulkin_tsunderplane',
    name: 'Vulkin & Tsunderplane',
    hp: 184,
    maxHp: 184,
    atk: 14,
    def: 7,
    xpReward: 120,
    goldReward: 62,
    checkText: '* Dupla de Hotland! Vulkin só quer abraçar Tsunderplane, que fica vermelha até nas turbinas.',
    flavorTexts: [
      '* Vulkin solta faíscas carinhosas; Tsunderplane desvia o bico irritada.',
      '* "N-não estou fazendo dupla com ele porque eu quero!"',
    ],
    acts: [
      { id: 'check', name: 'Checar' },
      { id: 'hug', name: 'Abraçar Vulkin' },
      { id: 'flirt', name: 'Elogiar Dupla' },
    ],
    fleeable: true,
  },
};

export interface BulletSpawnContext {
  route?: 'pacifist' | 'neutral' | 'genocide';
  mood?: string;
  actCount?: number;
  blueDodgeCount?: number;
  asrielPhase?: 1 | 2 | 3 | 4;
  spareable?: boolean;
  provoked?: boolean;
  asgoreTalkCount?: number;
}

export function spawnEnemyBullets(
  enemyId: EnemyId,
  box: { x: number; y: number; w: number; h: number },
  turnNumber: number,
  playerHp: number,
  torielSpareCount: number,
  ctx: BulletSpawnContext = {}
): BattleBullet[] {
  const bullets: BattleBullet[] = [];
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const provoked = Boolean(ctx.provoked);
  const route = ctx.route ?? 'neutral';
  const genoTempo = route === 'genocide' ? 1.1 : 1;

  switch (enemyId) {
    case 'flowey_tutorial': {
      // Ring of friendliness pellets closing toward center
      const count = 10;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const r = 48;
        const bx = cx + Math.cos(a) * r;
        const by = cy + Math.sin(a) * r;
        bullets.push({
          x: bx,
          y: by,
          vx: -Math.cos(a) * 18,
          vy: -Math.sin(a) * 18,
          radius: 3,
          damage: 6,
          kind: 'pellet',
          age: 0,
          maxAge: 3.4,
          color: '#ffffff',
        });
      }
      break;
    }
    case 'dummy':
      // Dummy doesn't attack!
      break;
    case 'froggit': {
      const pattern = turnNumber % 3;
      if (pattern === 0) {
        // Flies weaving down in gentle zig-zag arcs
        for (let i = 0; i < 6; i++) {
          bullets.push({
            x: box.x + 14 + ((i * 23 + turnNumber * 11) % (box.w - 28)),
            y: box.y - 6 - i * 14,
            vx: (i % 2 === 0 ? 1 : -1) * 14,
            vy: 36 + (i % 3) * 6,
            waveAmp: 18,
            waveFreq: 4.2,
            waveAxis: 'x',
            radius: 3,
            damage: 4,
            kind: 'fly',
            age: 0,
            maxAge: 3.3,
            color: '#e8e8e8',
          });
        }
      } else if (pattern === 1) {
        // Staggered leaping frogs across bottom with fair arcs
        for (let i = 0; i < 2; i++) {
          bullets.push({
            x: i === 0 ? box.x + 12 : box.x + box.w - 12,
            y: box.y + box.h - 10,
            vx: i === 0 ? 48 : -48,
            vy: -74 - i * 8,
            gravity: 112,
            bounce: true,
            delay: i * 0.3,
            radius: 5,
            damage: 4,
            kind: 'frog',
            age: 0,
            maxAge: 3.4,
            color: '#ffffff',
          });
        }
      } else {
        // Hop + buzzing escort flies (leaves top-middle clear)
        bullets.push({
          x: box.x + 12,
          y: box.y + box.h - 10,
          vx: 52,
          vy: -76,
          gravity: 115,
          bounce: true,
          radius: 5,
          damage: 4,
          kind: 'frog',
          age: 0,
          maxAge: 3.4,
          color: '#ffffff',
        });
        for (let i = 0; i < 4; i++) {
          bullets.push({
            x: box.x + box.w + 8 + i * 18,
            y: box.y + 14 + i * 14,
            vx: -46,
            vy: 6,
            radius: 3,
            damage: 4,
            kind: 'fly',
            age: 0,
            maxAge: 3.2,
            color: '#e8e8e8',
          });
        }
      }
      break;
    }
    case 'whimsun': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Shy fluttering moth ring that swirls inward gently
        const count = ctx.spareable ? 6 : 8;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + turnNumber * 0.4;
          bullets.push({
            x: cx + Math.cos(a) * 46,
            y: cy + Math.sin(a) * 44,
            vx: -Math.cos(a) * 20 + Math.sin(a) * 16,
            vy: -Math.sin(a) * 20 - Math.cos(a) * 16,
            radius: 3,
            damage: 3,
            kind: 'moth',
            age: 0,
            maxAge: 3.0,
            color: '#e8dcff',
          });
        }
      } else {
        // Double butterfly curtains drifting in opposite sine waves
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 8 - i * 8 : box.x + box.w + 8 + i * 8,
            y: box.y + 14 + i * 11,
            vx: fromLeft ? 38 : -38,
            vy: 0,
            waveAmp: 16,
            waveFreq: 4.5,
            waveAxis: 'y',
            radius: 3,
            damage: 3,
            kind: 'moth',
            age: 0,
            maxAge: 3.2,
            color: '#f2e8ff',
          });
        }
      }
      break;
    }
    case 'moldsmal': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Slow wobbling gelatin drops with predictable swaying lanes
        for (let i = 0; i < 7; i++) {
          bullets.push({
            x: box.x + 12 + (i / 6) * (box.w - 24),
            y: box.y - 6 - (i % 3) * 18,
            vx: 0,
            vy: 33,
            waveAmp: 14,
            waveFreq: 3.6,
            waveAxis: 'x',
            radius: 4,
            damage: 4,
            kind: 'blob',
            age: 0,
            maxAge: 3.4,
            color: '#8dd4b0',
          });
        }
      } else {
        // Splitting twin ooze columns from left and right
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 6 : box.x + box.w + 6,
            y: box.y + 14 + (i % 3) * 24,
            vx: fromLeft ? 34 : -34,
            vy: (i < 3 ? 10 : -10),
            bounce: true,
            radius: 4,
            damage: 4,
            kind: 'blob',
            age: 0,
            maxAge: 3.4,
            color: '#a3e8c4',
          });
        }
      }
      break;
    }
    case 'loox': {
      const speedMul = provoked ? 1.2 : 1;
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Ricocheting eye-rings (faster & sharper if player picked on Loox!)
        const count = provoked ? 5 : 4;
        for (let i = 0; i < count; i++) {
          bullets.push({
            x: box.x + 14 + i * 20,
            y: box.y + 10 + (i % 2) * 34,
            vx: (i % 2 === 0 ? 1 : -1) * 44 * speedMul,
            vy: (i % 2 === 0 ? -1 : 1) * 36 * speedMul,
            bounce: true,
            delay: 0.25,
            radius: 4,
            damage: provoked ? 6 : 5,
            kind: 'ring',
            age: 0,
            maxAge: 3.4,
            color: provoked ? '#ff9f80' : '#ffd2b8',
          });
        }
      } else {
        // Pulsing expanding orbit rings with clear center escape
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + turnNumber * 0.5;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 28 * speedMul,
            vy: -Math.sin(a) * 24 * speedMul,
            accelX: Math.sin(a) * 14,
            accelY: -Math.cos(a) * 14,
            radius: 4,
            damage: provoked ? 6 : 5,
            kind: 'ring',
            age: 0,
            maxAge: 3.3,
            color: provoked ? '#ff9f80' : '#ffd2b8',
          });
        }
      }
      break;
    }
    case 'vegetoid': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Falling carrots + 1 genuine green healing vegetable!
        for (let i = 0; i < 7; i++) {
          const isHeal = i === 3;
          bullets.push({
            x: box.x + 12 + ((i * 19 + turnNumber * 13) % (box.w - 24)),
            y: box.y - 6 - i * 14,
            vx: ((i % 2 === 0 ? 1 : -1) * 10),
            vy: isHeal ? 36 : 44 + (i % 3) * 6,
            radius: isHeal ? 4.5 : 3.5,
            damage: isHeal ? 0 : 4,
            kind: isHeal ? 'heal_pellet' : 'carrot',
            age: 0,
            maxAge: 3.4,
            color: isHeal ? '#44e064' : '#ff9632',
          });
        }
      } else {
        // Sprouting carrots leaping upward from soil + green veggie arc
        for (let i = 0; i < 5; i++) {
          const isHeal = i === 2;
          bullets.push({
            x: box.x + 16 + i * 22,
            y: box.y + box.h - 4,
            vx: (i - 2) * 14,
            vy: -76 - (i % 2) * 12,
            gravity: 118,
            delay: i * 0.14,
            radius: isHeal ? 4.5 : 3.5,
            damage: isHeal ? 0 : 4,
            kind: isHeal ? 'heal_pellet' : 'carrot',
            age: 0,
            maxAge: 3.5,
            color: isHeal ? '#44e064' : '#ff9632',
          });
        }
      }
      break;
    }
    case 'napstablook': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Gentle symmetrical tear rain leaving rhythmic center pockets
        for (let i = 0; i < 12; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          bullets.push({
            x: cx + side * (12 + (i % 4) * 10),
            y: box.y - 6 - i * 11,
            vx: side * 8,
            vy: 42,
            radius: 3,
            damage: 4,
            kind: 'tear',
            age: 0,
            maxAge: 3.6,
            color: '#87bfff',
          });
        }
      } else {
        // Melancholic rising-and-falling tear arcs ("dapper blook" sway)
        for (let i = 0; i < 8; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x + 10 : box.x + box.w - 10,
            y: box.y + 12 + (i % 4) * 14,
            vx: fromLeft ? 36 : -36,
            vy: -14,
            gravity: 48,
            delay: Math.floor(i / 2) * 0.28,
            radius: 3,
            damage: 4,
            kind: 'tear',
            age: 0,
            maxAge: 3.5,
            color: '#a8d1ff',
          });
        }
      }
      break;
    }
    case 'toriel_boss': {
      // Toriel's fire waves — if player is low HP or she is near sparing, her attacks deliberately veer away!
      const gentle = playerHp <= 5 || torielSpareCount >= 5;
      const pattern = turnNumber % 3;
      if (pattern === 0) {
        // Sweeping double fire stream
        for (let i = 0; i < 10; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x + 6 : box.x + box.w - 6,
            y: box.y + 8 + i * 7,
            vx: fromLeft ? 48 : -48,
            vy: gentle ? (i % 2 === 0 ? -24 : 24) : Math.sin(i) * 16,
            radius: 4,
            damage: gentle ? 1 : 5,
            kind: 'fire',
            age: 0,
            maxAge: 3.5,
            color: '#ffb84d',
          });
        }
      } else if (pattern === 1) {
        // Hand sweep arcing fireballs
        for (let i = 0; i < 9; i++) {
          const offset = (i - 4) * 12;
          bullets.push({
            x: cx + offset,
            y: box.y - i * 10,
            vx: gentle ? (offset >= 0 ? 22 : -22) : -offset * 0.45,
            vy: 42,
            radius: 4,
            damage: gentle ? 1 : 5,
            kind: 'fire_spiral',
            age: 0,
            maxAge: 3.5,
            color: '#ff9632',
          });
        }
      } else {
        // Spiral ring around box perimeter
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: gentle ? Math.cos(a) * 15 : -Math.cos(a) * 24,
            vy: gentle ? Math.sin(a) * 15 : -Math.sin(a) * 24,
            radius: 4,
            damage: gentle ? 1 : 5,
            kind: 'fire',
            age: 0,
            maxAge: 3.4,
            color: '#ffcf66',
          });
        }
      }
      break;
    }
    case 'snowdrake': {
      const speedMul = provoked ? 1.18 : 1;
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Boomerang snow blades curving back gently + drifting snowflakes
        for (let i = 0; i < 5; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 6 : box.x + box.w + 6,
            y: box.y + 12 + i * 13,
            vx: (fromLeft ? 62 : -62) * speedMul,
            vy: (i % 3 - 1) * 10,
            accelX: fromLeft ? -26 : 26,
            radius: 4,
            damage: 6,
            kind: 'blade',
            age: 0,
            maxAge: 3.3,
            color: '#d8f0ff',
          });
        }
        for (let j = 0; j < 4; j++) {
          bullets.push({
            x: box.x + 14 + j * 28,
            y: box.y - 6 - j * 14,
            vx: 0,
            vy: 46 * speedMul,
            waveAmp: 16,
            waveFreq: 4,
            waveAxis: 'x',
            radius: 3.5,
            damage: 6,
            kind: 'ice',
            age: 0,
            maxAge: 3.3,
            color: '#9ee2ff',
          });
        }
      } else {
        // Comedic punchline gust: telegraphed twin ice volleys from alternating edges
        for (let i = 0; i < 6; i++) {
          const fromLeft = i < 3;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 16 + (i % 3) * 22,
            vx: (fromLeft ? 66 : -66) * speedMul,
            vy: 0,
            delay: fromLeft ? 0.15 : 0.75,
            radius: 4,
            damage: 6,
            kind: 'ice',
            age: 0,
            maxAge: 3.4,
            color: provoked ? '#70d2ff' : '#c8f0ff',
          });
        }
      }
      break;
    }
    case 'icecap':
    case 'chilldrake': {
      const fast = (enemyId === 'chilldrake' ? 1.2 : 1) * (provoked ? 1.15 : 1);
      const pattern = turnNumber % 3;
      if (pattern === 0) {
        // Diagonal icicle rain
        for (let i = 0; i < 8; i++) {
          bullets.push({
            x: box.x + 8 + ((i * 17) % (box.w - 16)),
            y: box.y - 6 - i * 11,
            vx: ((i % 2 === 0 ? 1 : -1) * 18) * fast,
            vy: 54 * fast,
            radius: 3.5,
            damage: 7,
            kind: 'crystal',
            age: 0,
            maxAge: 3.3,
            color: enemyId === 'chilldrake' ? '#7fd6ff' : '#e6f7ff',
          });
        }
      } else if (pattern === 1) {
        // Bouncing ice crystal diamonds with brief telegraph
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + 14 + i * 20,
            y: box.y + 8,
            vx: (i % 2 === 0 ? 46 : -46) * fast,
            vy: 40 * fast,
            bounce: true,
            delay: 0.25,
            radius: 4,
            damage: 7,
            kind: 'crystal',
            age: 0,
            maxAge: 3.4,
            color: '#b8edff',
          });
        }
      } else {
        // Crystalline twin pincer from top corners
        for (let i = 0; i < 6; i++) {
          const left = i % 2 === 0;
          bullets.push({
            x: left ? box.x + 8 : box.x + box.w - 8,
            y: box.y - 6,
            vx: (left ? 32 : -32) * fast,
            vy: 48 * fast,
            delay: Math.floor(i / 2) * 0.35,
            radius: 4,
            damage: 7,
            kind: 'crystal',
            age: 0,
            maxAge: 3.4,
            color: '#9ee2ff',
          });
        }
      }
      break;
    }
    case 'doggo': {
      // Blue sweeping blades (safe when standing still!) + telegraphed white repositioning daggers
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        for (let i = 0; i < 3; i++) {
          bullets.push({
            x: box.x - 16 - i * 42,
            y: cy,
            vx: 56,
            vy: 0,
            radius: 6,
            w: 10,
            h: box.h - 8,
            shape: 'bone',
            rule: 'blue',
            damage: 7,
            kind: 'blade',
            age: 0,
            maxAge: 3.6,
            color: '#38b6ff',
          });
        }
      } else {
        // Freeze for blue blades, then reposition for white blade after clear gap
        for (let i = 0; i < 2; i++) {
          bullets.push({
            x: box.x - 16 - i * 62,
            y: cy,
            vx: 58,
            vy: 0,
            radius: 6,
            w: 9,
            h: box.h - 10,
            shape: 'bone',
            rule: 'blue',
            damage: 7,
            kind: 'blade',
            age: 0,
            maxAge: 3.6,
            color: '#38b6ff',
          });
        }
        bullets.push({
          x: box.x + box.w + 10,
          y: cy - 18,
          vx: -54,
          vy: 10,
          delay: 0.4,
          radius: 4.5,
          damage: 6,
          kind: 'blade',
          age: 0,
          maxAge: 3.4,
          color: '#ffffff',
        });
        bullets.push({
          x: box.x + box.w + 10,
          y: cy + 18,
          vx: -54,
          vy: -10,
          delay: 1.0,
          radius: 4.5,
          damage: 6,
          kind: 'blade',
          age: 0,
          maxAge: 3.4,
          color: '#ffffff',
        });
      }
      break;
    }
    case 'lesser_dog': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Excited leaping paws in rhythmic arcs
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + 14 + i * 20,
            y: box.y + box.h - 8,
            vx: i % 2 === 0 ? 36 : -36,
            vy: -74 - (i % 2) * 14,
            gravity: 116,
            bounce: true,
            delay: i * 0.12,
            radius: 4.5,
            damage: 6,
            kind: 'paw',
            age: 0,
            maxAge: 3.5,
            color: '#ffffff',
          });
        }
      } else {
        // Stretching-neck spear march + playful blue paw
        for (let i = 0; i < 4; i++) {
          bullets.push({
            x: box.x + box.w + 12 + i * 28,
            y: i % 2 === 0 ? box.y + 18 : box.y + box.h - 18,
            vx: -58,
            vy: 0,
            radius: 4.5,
            w: 8,
            h: 28,
            shape: 'bone',
            damage: 6,
            kind: 'spear',
            age: 0,
            maxAge: 3.5,
            color: '#e6f4ff',
          });
        }
        bullets.push({
          x: box.x - 16,
          y: cy,
          vx: 54,
          vy: 0,
          delay: 0.45,
          radius: 6,
          w: 9,
          h: box.h - 10,
          shape: 'bone',
          rule: 'blue',
          damage: 6,
          kind: 'paw',
          age: 0,
          maxAge: 3.6,
          color: '#38b6ff',
        });
      }
      break;
    }
    case 'dogamy_dogaressa': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Twin synchronized axes converging cleanly from both sides
        for (let i = 0; i < 4; i++) {
          const yOff = box.y + 12 + i * 18;
          bullets.push({
            x: box.x - 8,
            y: yOff,
            vx: 52,
            vy: i % 2 === 0 ? 10 : -10,
            delay: i * 0.14,
            radius: 5,
            damage: 8,
            kind: 'blade',
            age: 0,
            maxAge: 3.4,
            color: '#e8e8f8',
          });
          bullets.push({
            x: box.x + box.w + 8,
            y: box.y + box.h - 12 - i * 18,
            vx: -52,
            vy: i % 2 === 0 ? -10 : 10,
            delay: i * 0.14,
            radius: 5,
            damage: 8,
            kind: 'blade',
            age: 0,
            maxAge: 3.4,
            color: '#ffd0e0',
          });
        }
      } else {
        // Scent-circle ambush + blue teamwork sweep
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + turnNumber * 0.4;
          bullets.push({
            x: cx + Math.cos(a) * 54,
            y: cy + Math.sin(a) * 44,
            vx: -Math.cos(a) * 28,
            vy: -Math.sin(a) * 24,
            radius: 4.5,
            damage: 8,
            kind: 'blade',
            age: 0,
            maxAge: 3.4,
            color: i % 2 === 0 ? '#e8e8f8' : '#ffd0e0',
          });
        }
        bullets.push({
          x: box.x - 18,
          y: cy,
          vx: 56,
          vy: 0,
          delay: 0.4,
          radius: 6,
          w: 9,
          h: box.h - 8,
          shape: 'bone',
          rule: 'blue',
          damage: 8,
          kind: 'blade',
          age: 0,
          maxAge: 3.6,
          color: '#38b6ff',
        });
      }
      break;
    }
    case 'greater_dog': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Barking sound rings + heavy leaping armored charge
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + turnNumber * 0.3;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 28,
            vy: -Math.sin(a) * 24,
            radius: 4.5,
            damage: 8,
            kind: 'paw',
            age: 0,
            maxAge: 3.4,
            color: '#fff2cc',
          });
        }
        bullets.push({
          x: box.x - 16,
          y: cy + 18,
          vx: 58,
          vy: 0,
          delay: 0.35,
          radius: 6,
          w: 14,
          h: 28,
          shape: 'bone',
          damage: 8,
          kind: 'paw',
          age: 0,
          maxAge: 3.5,
          color: '#ffffff',
        });
      } else {
        // Telegraphed royal spear thrusts from alternating sides + blue stay-still bark
        for (let i = 0; i < 4; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 14 : box.x + box.w + 14,
            y: box.y + 16 + i * 16,
            vx: fromLeft ? 68 : -68,
            vy: 0,
            delay: 0.25 + i * 0.22,
            radius: 4.5,
            damage: 8,
            kind: 'spear',
            age: 0,
            maxAge: 3.5,
            color: '#fff2cc',
          });
        }
      }
      break;
    }
    case 'zack_boss': {
      // ZACK'S SIGNATURE IDENTITY: The ONLY combatant specializing in creative Blue (stop) + Orange (keep moving) bone combos & tactical traps!
      const phase = turnNumber % 5;
      const spd = genoTempo;
      if (phase === 0) {
        // Phase 0: Alternating bone gap corridor + telegraphed Blue bone finale
        for (let i = 0; i < 4; i++) {
          const bx = box.x + box.w + 14 + i * 32;
          const gapLow = i % 2 === 0;
          bullets.push({
            x: bx,
            y: gapLow ? box.y + 19 : box.y + box.h - 19,
            vx: -62 * spd,
            vy: 0,
            radius: 5,
            w: 8,
            h: 38,
            shape: 'bone',
            rule: 'normal',
            damage: 8,
            kind: 'bone',
            age: 0,
            maxAge: 3.6,
            color: '#ffffff',
          });
        }
        bullets.push({
          x: box.x - 22,
          y: cy,
          vx: 56 * spd,
          vy: 0,
          delay: 0.35,
          radius: 6,
          w: 9,
          h: box.h - 8,
          shape: 'bone',
          rule: 'blue',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.8,
          color: '#38b6ff',
        });
      } else if (phase === 1) {
        // Phase 1: Zack's Rhythm Drill — cleanly spaced Blue -> Orange -> Blue full-box sweeps
        const sequence: Array<'blue' | 'orange'> = ['blue', 'orange', 'blue'];
        for (let i = 0; i < sequence.length; i++) {
          const rule = sequence[i];
          bullets.push({
            x: box.x + box.w + 20 + i * 54,
            y: cy,
            vx: -60 * spd,
            vy: 0,
            radius: 6,
            w: 10,
            h: box.h - 6,
            shape: 'bone',
            rule,
            damage: 8,
            kind: 'bone',
            age: 0,
            maxAge: 4.0,
            color: rule === 'orange' ? '#ff9632' : '#38b6ff',
          });
        }
      } else if (phase === 2) {
        // Phase 2: Guard Trap Pocket — white top/bottom bone fences + horizontal Orange bone sweep downward
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + 12 + i * 22,
            y: box.y - 8 - (i % 2) * 16,
            vx: 0,
            vy: 56 * spd,
            radius: 4,
            w: 6,
            h: 18,
            shape: 'bone',
            rule: 'normal',
            damage: 8,
            kind: 'bone',
            age: 0,
            maxAge: 3.6,
            color: '#ffffff',
          });
        }
        bullets.push({
          x: cx,
          y: box.y - 20,
          vx: 0,
          vy: 48 * spd,
          delay: 0.45,
          radius: 6,
          w: box.w - 10,
          h: 9,
          shape: 'bone',
          rule: 'orange',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.8,
          color: '#ff9632',
        });
      } else if (phase === 3) {
        // Phase 3: Cross-Cadence Trap — horizontal Orange sweep first (keep moving!), then staggered vertical Blue sweep (freeze!)
        bullets.push({
          x: box.x - 16,
          y: cy,
          vx: 62 * spd,
          vy: 0,
          radius: 6,
          w: 9,
          h: box.h - 8,
          shape: 'bone',
          rule: 'orange',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.5,
          color: '#ff9632',
        });
        bullets.push({
          x: cx,
          y: box.y - 16,
          vx: 0,
          vy: 50 * spd,
          delay: 0.9,
          radius: 6,
          w: box.w - 10,
          h: 9,
          shape: 'bone',
          rule: 'blue',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.9,
          color: '#38b6ff',
        });
        // Two gentle guide white bones along opposite corners
        for (let i = 0; i < 2; i++) {
          bullets.push({
            x: i === 0 ? box.x + 14 : box.x + box.w - 14,
            y: box.y + box.h + 10,
            vx: 0,
            vy: -48 * spd,
            delay: 0.2 + i * 0.4,
            radius: 4.5,
            w: 7,
            h: 20,
            shape: 'bone',
            rule: 'normal',
            damage: 8,
            kind: 'bone',
            age: 0,
            maxAge: 3.6,
            color: '#ffffff',
          });
        }
      } else {
        // Phase 4: Grand Rookie Finale — bouncing corner bones + cleanly spaced Blue then Orange combo
        for (let i = 0; i < 2; i++) {
          bullets.push({
            x: i === 0 ? box.x + 10 : box.x + box.w - 10,
            y: box.y + 12,
            vx: (i === 0 ? 48 : -48) * spd,
            vy: 38 * spd,
            bounce: true,
            delay: 0.25,
            radius: 4.5,
            w: 11,
            h: 11,
            shape: 'bone',
            rule: 'normal',
            damage: 8,
            kind: 'bone',
            age: 0,
            maxAge: 3.6,
            color: '#ffffff',
          });
        }
        bullets.push({
          x: box.x - 16,
          y: cy,
          vx: 60 * spd,
          vy: 0,
          radius: 6,
          w: 9,
          h: box.h - 8,
          shape: 'bone',
          rule: 'blue',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.8,
          color: '#38b6ff',
        });
        bullets.push({
          x: box.x - 78,
          y: cy,
          vx: 60 * spd,
          vy: 0,
          radius: 6,
          w: 9,
          h: box.h - 8,
          shape: 'bone',
          rule: 'orange',
          damage: 8,
          kind: 'bone',
          age: 0,
          maxAge: 3.9,
          color: '#ff9632',
        });
      }
      break;
    }
    case 'aaron': {
      const speedMul = provoked ? 1.18 : 1;
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Flexing dumbbell waves from both sides
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 12 + (i % 3) * 24,
            vx: (fromLeft ? 1 : -1) * (46 + (i % 2) * 14) * speedMul,
            vy: Math.sin(i + turnNumber) * 16,
            radius: 4.5,
            damage: 9,
            kind: 'dumbbell',
            age: 0,
            maxAge: 3.4,
            color: '#d8e8ff',
          });
        }
      } else {
        // Heavy arcing sweat-weights with gravity bounce
        for (let i = 0; i < 4; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x + 12 : box.x + box.w - 12,
            y: box.y + 14,
            vx: (fromLeft ? 44 : -44) * speedMul,
            vy: -24,
            gravity: 118,
            bounce: true,
            delay: i * 0.25,
            radius: 5,
            damage: 9,
            kind: 'dumbbell',
            age: 0,
            maxAge: 3.5,
            color: '#b8d4ff',
          });
        }
      }
      break;
    }
    case 'woshua': {
      const speedMul = provoked ? 1.2 : 1;
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Rising soap bubbles + 1 cleansing green bubble (unless provoked!)
        for (let i = 0; i < 8; i++) {
          const isCleanHeal = !provoked && i === 4;
          bullets.push({
            x: box.x + 12 + (i * (box.w - 24)) / 7,
            y: box.y + box.h + 8 + (i % 3) * 10,
            vx: 0,
            vy: (-40 - (i % 3) * 9) * speedMul,
            waveAmp: 16,
            waveFreq: 4.2,
            waveAxis: 'x',
            radius: isCleanHeal ? 4.5 : 4,
            damage: isCleanHeal ? 0 : 8,
            kind: isCleanHeal ? 'heal_pellet' : 'bubble',
            age: 0,
            maxAge: 3.5,
            color: isCleanHeal ? '#44e064' : '#88f0ff',
          });
        }
      } else {
        // High-pressure rinse spray from upper corners
        for (let i = 0; i < 7; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x + 8 : box.x + box.w - 8,
            y: box.y - 6,
            vx: (fromLeft ? 34 : -34) * speedMul,
            vy: (44 + (i % 3) * 8) * speedMul,
            delay: Math.floor(i / 2) * 0.24,
            radius: 4,
            damage: 8,
            kind: 'bubble',
            age: 0,
            maxAge: 3.4,
            color: '#9ef5ff',
          });
        }
      }
      break;
    }
    case 'moldbygg': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Heavy falling slime blobs that bounce slowly
        for (let i = 0; i < 7; i++) {
          bullets.push({
            x: box.x + 14 + ((i * 19 + turnNumber * 11) % (box.w - 28)),
            y: box.y - 6 - i * 14,
            vx: (i % 2 === 0 ? 1 : -1) * 18,
            vy: 42 + (i % 2) * 10,
            radius: 4.5,
            damage: 8,
            kind: 'blob',
            bounce: true,
            age: 0,
            maxAge: 3.4,
            color: '#7bf5cf',
          });
        }
      } else {
        // Expanding slow slime ring that forces stepping through wide gaps
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + turnNumber * 0.4;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 24,
            vy: -Math.sin(a) * 20,
            radius: 5,
            damage: 8,
            kind: 'blob',
            age: 0,
            maxAge: 3.5,
            color: '#63e6be',
          });
        }
      }
      break;
    }
    case 'shyren': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Melodic sine-wave notes from the right (plus a soothing green note when calmed!)
        for (let i = 0; i < 7; i++) {
          const isHarmony = Boolean(ctx.spareable) && i === 3;
          bullets.push({
            x: box.x + box.w + 8 + i * 18,
            y: cy + Math.sin(i * 1.1 + turnNumber) * 22,
            vx: -54,
            vy: 0,
            waveAmp: 18,
            waveFreq: 4.4,
            waveAxis: 'y',
            radius: 4,
            damage: isHarmony ? 0 : 8,
            kind: isHarmony ? 'heal_pellet' : 'note',
            age: 0,
            maxAge: 3.6,
            color: isHarmony ? '#44e064' : i % 2 === 0 ? '#7de0ff' : '#e5b8ff',
          });
        }
      } else {
        // Twin-voice duet from left & right with calm vertical rhythm
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 10 - i * 10 : box.x + box.w + 10 + i * 10,
            y: box.y + 14 + (i % 3) * 24,
            vx: fromLeft ? 48 : -48,
            vy: 0,
            waveAmp: 12,
            waveFreq: 5,
            waveAxis: 'y',
            radius: 4,
            damage: 8,
            kind: 'note',
            age: 0,
            maxAge: 3.5,
            color: fromLeft ? '#7de0ff' : '#e5b8ff',
          });
        }
      }
      break;
    }
    case 'mad_dummy': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Chaotic bouncing bolts + spinning knife
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + turnNumber * 0.5;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 32,
            vy: -Math.sin(a) * 28,
            radius: 4.5,
            damage: 9,
            kind: 'pellet',
            bounce: true,
            age: 0,
            maxAge: 3.4,
            color: '#ffe44d',
          });
        }
        bullets.push({
          x: box.x - 12,
          y: cy,
          vx: 62,
          vy: 16,
          delay: 0.35,
          radius: 5,
          damage: 9,
          kind: 'blade',
          bounce: true,
          age: 0,
          maxAge: 3.5,
          color: '#ffffff',
        });
      } else {
        // Furious homing dummy missiles with crisp telegraphing
        for (let i = 0; i < 5; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 12 : box.x + box.w + 12,
            y: box.y + 14 + i * 14,
            vx: fromLeft ? 54 : -54,
            vy: 0,
            homing: i % 2 === 0,
            delay: 0.25 + i * 0.2,
            radius: 4.5,
            damage: 9,
            kind: 'pellet',
            age: 0,
            maxAge: 3.5,
            color: i % 2 === 0 ? '#ff6677' : '#ffe44d',
          });
        }
      }
      break;
    }
    case 'undyne_boss': {
      // UNDYNE'S SIGNATURE IDENTITY: Royal Guard Captain spear pressure, 4-direction telegraphed ambushes, cyan/gold tempo shifts & homing javelins.
      // (No orange bone sweeps — Blue+Orange bone combos remain uniquely Zack's!)
      const phase = turnNumber % 5;
      const spd = route === 'genocide' ? 1.12 : 1;
      if (phase === 0) {
        // Telegraphed crossfire cyan spears + 1 delayed heavy javelin through the center
        for (let i = 0; i < 5; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 14 : box.x + box.w + 14,
            y: box.y + 14 + i * 14,
            vx: (fromLeft ? 74 : -74) * spd,
            vy: 0,
            delay: 0.25 + i * 0.14,
            radius: 4.5,
            damage: 10,
            kind: 'spear',
            age: 0,
            maxAge: 3.7,
            color: '#5cf2ff',
          });
        }
        bullets.push({
          x: box.x - 24,
          y: cy,
          vx: 112 * spd,
          vy: 0,
          delay: 1.1,
          radius: 5.5,
          damage: 10,
          kind: 'spear',
          age: 0,
          maxAge: 4,
          color: '#38b6ff',
        });
      } else if (phase === 1) {
        // Rising floor spears with cyan/gold tempo shifts (telegraphed in sequence!)
        for (let i = 0; i < 6; i++) {
          const isGold = i % 3 === 1;
          bullets.push({
            x: box.x + 14 + i * 20,
            y: box.y + box.h + 10,
            vx: 0,
            vy: (isGold ? -78 : -58) * spd,
            delay: 0.2 + (i % 3) * 0.26,
            radius: 4.5,
            damage: 10,
            kind: 'spear',
            age: 0,
            maxAge: 3.7,
            color: isGold ? '#ffe44d' : '#5cf2ff',
          });
        }
      } else if (phase === 2) {
        // Encircling javelin ring with a guaranteed escape gap + golden homing spears
        const gapIndex = turnNumber % 7;
        for (let i = 0; i < 7; i++) {
          if (i === gapIndex) continue;
          const a = (i / 7) * Math.PI * 2 + turnNumber * 0.35;
          const isHoming = i % 3 === 0;
          bullets.push({
            x: cx + Math.cos(a) * 58,
            y: cy + Math.sin(a) * 46,
            vx: -Math.cos(a) * 32 * spd,
            vy: -Math.sin(a) * 28 * spd,
            delay: isHoming ? 0.45 : 0.2,
            radius: 4,
            damage: 10,
            kind: 'spear',
            homing: isHoming,
            age: 0,
            maxAge: 3.6,
            color: isHoming ? '#ffe44d' : '#5cf2ff',
          });
        }
      } else if (phase === 3) {
        // 4-direction Captain Ambush: telegraphed spears converging in two crisp waves
        const dirs = [
          { x: box.x - 14, y: cy - 16, vx: 78 * spd, vy: 0, d: 0.35 },
          { x: box.x + box.w + 14, y: cy + 16, vx: -78 * spd, vy: 0, d: 0.35 },
          { x: cx - 22, y: box.y - 14, vx: 0, vy: 70 * spd, d: 0.9 },
          { x: cx + 22, y: box.y + box.h + 14, vx: 0, vy: -70 * spd, d: 0.9 },
          { x: box.x - 14, y: cy + 18, vx: 82 * spd, vy: 0, d: 1.4 },
          { x: box.x + box.w + 14, y: cy - 18, vx: -82 * spd, vy: 0, d: 1.4 },
        ];
        for (let i = 0; i < dirs.length; i++) {
          const item = dirs[i];
          bullets.push({
            x: item.x,
            y: item.y,
            vx: item.vx,
            vy: item.vy,
            delay: item.d,
            radius: 4.5,
            damage: 10,
            kind: 'spear',
            age: 0,
            maxAge: 3.9,
            color: i >= 4 ? '#ffe44d' : '#5cf2ff',
          });
        }
      } else {
        // Heroic diagonal volley with accelerating golden leader spears
        for (let i = 0; i < 6; i++) {
          const side = i % 2 === 0;
          const isGold = i === 2 || i === 5;
          bullets.push({
            x: side ? box.x - 12 : box.x + box.w + 12,
            y: box.y + 12 + (i % 3) * 24,
            vx: (side ? 62 : -62) * spd,
            vy: (i % 2 === 0 ? 1 : -1) * 18,
            accelX: isGold ? (side ? 26 : -26) : 0,
            delay: 0.2 + Math.floor(i / 2) * 0.25,
            radius: 4.5,
            damage: 10,
            kind: 'spear',
            age: 0,
            maxAge: 3.7,
            color: isGold ? '#ffe44d' : '#5cf2ff',
          });
        }
      }
      break;
    }
    case 'vulkin': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Swaying magma drops
        for (let i = 0; i < 7; i++) {
          bullets.push({
            x: box.x + 12 + i * 16,
            y: box.y - 6 - i * 12,
            vx: 0,
            vy: 48,
            waveAmp: 18,
            waveFreq: 4,
            waveAxis: 'x',
            radius: 4,
            damage: 9,
            kind: 'lava',
            age: 0,
            maxAge: 3.5,
            color: i % 2 === 0 ? '#ff7b29' : '#ffe44d',
          });
        }
      } else {
        // Volcanic eruption from bottom center arcing outward
        for (let i = 0; i < 6; i++) {
          bullets.push({
            x: cx + (i - 2.5) * 10,
            y: box.y + box.h + 4,
            vx: (i - 2.5) * 18,
            vy: -82 - (i % 2) * 12,
            gravity: 112,
            delay: (i % 3) * 0.22,
            radius: 4,
            damage: 9,
            kind: 'lava',
            age: 0,
            maxAge: 3.6,
            color: i % 2 === 0 ? '#ff6a1a' : '#ffe44d',
          });
        }
      }
      break;
    }
    case 'tsunderplane': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Swooping diagonal darts + 1 green "near-miss" pass
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          const isGreen = i === 2;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 10 + (i % 3) * 24,
            vx: fromLeft ? 64 : -64,
            vy: (i < 3 ? 1 : -1) * 20,
            delay: Math.floor(i / 2) * 0.2,
            radius: 4.5,
            damage: isGreen ? 0 : 10,
            kind: isGreen ? 'heal_pellet' : 'plane',
            age: 0,
            maxAge: 3.5,
            color: isGreen ? '#5cf2a8' : '#e6f2ff',
          });
        }
      } else {
        // Formation flyby with accelerating turbo pass
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + box.w + 14 + i * 16,
            y: box.y + 12 + i * 15,
            vx: -52,
            vy: 0,
            accelX: -24,
            delay: 0.25 + i * 0.14,
            radius: 4.5,
            damage: 10,
            kind: 'plane',
            age: 0,
            maxAge: 3.5,
            color: '#d9ecff',
          });
        }
      }
      break;
    }
    case 'pyrope': {
      const speedMul = provoked ? 1.2 : 1;
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Bouncing fire bombs + sweeping orange jump-rope (keep moving!)
        for (let i = 0; i < 4; i++) {
          bullets.push({
            x: box.x + 14 + i * 24,
            y: box.y + 10,
            vx: (i % 2 === 0 ? 50 : -50) * speedMul,
            vy: 44 * speedMul,
            bounce: true,
            delay: 0.25,
            radius: 4.5,
            damage: 10,
            kind: 'bomb',
            age: 0,
            maxAge: 3.5,
            color: '#ff9632',
          });
        }
        bullets.push({
          x: box.x - 18,
          y: cy,
          vx: 58 * speedMul,
          vy: 0,
          delay: 0.35,
          radius: 6,
          w: 8,
          h: box.h - 10,
          shape: 'bone',
          rule: 'orange',
          damage: 10,
          kind: 'fire',
          age: 0,
          maxAge: 3.7,
          color: '#ff9632',
        });
      } else {
        // Double jump-rope orange fire sweeps + spark embers
        for (let i = 0; i < 2; i++) {
          bullets.push({
            x: cx,
            y: box.y - 16 - i * 48,
            vx: 0,
            vy: 50 * speedMul,
            radius: 6,
            w: box.w - 12,
            h: 8,
            shape: 'bone',
            rule: 'orange',
            damage: 10,
            kind: 'fire',
            age: 0,
            maxAge: 3.7,
            color: '#ff9632',
          });
        }
        for (let i = 0; i < 4; i++) {
          bullets.push({
            x: box.x + 16 + i * 24,
            y: box.y + box.h + 10,
            vx: (i % 2 === 0 ? 12 : -12),
            vy: -48 * speedMul,
            radius: 3.5,
            damage: 10,
            kind: 'bomb',
            age: 0,
            maxAge: 3.4,
            color: '#ffe44d',
          });
        }
      }
      break;
    }
    case 'royal_guards': {
      // Twin armored spears + synchronized blue/orange guard drills
      const phase = turnNumber % 2;
      for (let i = 0; i < 6; i++) {
        const fromLeft = i % 2 === 0;
        bullets.push({
          x: fromLeft ? box.x - 12 : box.x + box.w + 12,
          y: box.y + 12 + (i % 3) * 24,
          vx: fromLeft ? 62 : -62,
          vy: 0,
          delay: 0.2 + Math.floor(i / 2) * 0.26,
          radius: 4.5,
          damage: 11,
          kind: 'blade',
          age: 0,
          maxAge: 3.6,
          color: '#e8e8f8',
        });
      }
      bullets.push({
        x: box.x - 20,
        y: cy,
        vx: 56,
        vy: 0,
        delay: 0.45,
        radius: 6,
        w: 9,
        h: box.h - 8,
        shape: 'bone',
        rule: phase === 0 ? 'blue' : 'orange',
        damage: 11,
        kind: 'spear',
        age: 0,
        maxAge: 3.8,
        color: phase === 0 ? '#38b6ff' : '#ff9632',
      });
      break;
    }
    case 'muffet_boss': {
      // Purple SOUL: fair yet exciting 3-cobweb-lane rhythms matching Undertale's energy!
      const lanes = [box.y + 18, cy, box.y + box.h - 18];
      const pattern = turnNumber % 5;
      const isGenocide = ctx.route === 'genocide';
      const dmg = isGenocide ? 10 : 8;
      const spdMult = isGenocide ? 1.12 : 1;

      if (pattern === 0) {
        // PADRÃO 0: Aranhas em ritmo constante com croissant alternado
        for (let i = 0; i < 8; i++) {
          const laneIdx = (i + turnNumber) % 3;
          const fromLeft = i % 2 === 0;
          const isCroissant = i === 3 || i === 6;
          bullets.push({
            x: fromLeft ? box.x - 14 : box.x + box.w + 14,
            y: lanes[laneIdx],
            vx: (fromLeft ? (isCroissant ? 64 : 56) : -(isCroissant ? 64 : 56)) * spdMult,
            vy: 0,
            delay: 0.25 + i * 0.44,
            radius: isCroissant ? 5 : 4.4,
            damage: dmg,
            kind: isCroissant ? 'blade' : 'spider',
            age: 0,
            maxAge: 4.4,
            color: isCroissant ? '#f5b85d' : '#e29eff',
          });
        }
      } else if (pattern === 1) {
        // PADRÃO 1: Duplas rápidas fechando 2 teias + croissant com retorno visível
        for (let w = 0; w < 3; w++) {
          const safeLane = (w + turnNumber) % 3;
          for (let l = 0; l < 3; l++) {
            if (l === safeLane) continue;
            const fromLeft = w % 2 === 0;
            bullets.push({
              x: fromLeft ? box.x - 14 : box.x + box.w + 14,
              y: lanes[l],
              vx: (fromLeft ? 58 : -58) * spdMult,
              vy: 0,
              delay: 0.3 + w * 0.78,
              radius: 4.6,
              damage: dmg,
              kind: 'spider',
              age: 0,
              maxAge: 4.4,
              color: '#e29eff',
            });
          }
        }
        bullets.push({
          x: box.x - 14,
          y: lanes[(turnNumber + 1) % 3],
          vx: 66 * spdMult,
          vy: 0,
          accelX: -26 * spdMult,
          delay: 0.65,
          radius: 5.2,
          damage: dmg,
          kind: 'blade',
          age: 0,
          maxAge: 4.4,
          color: '#f5b85d',
        });
      } else if (pattern === 2) {
        // PADRÃO 2: HORA DO MASCOTE (Muffin Cupcake Pet em onda legível + poucas aranhas na teia superior)
        bullets.push({
          x: box.x + box.w + 22,
          y: lanes[1] + 6,
          vx: -34 * spdMult,
          vy: 0,
          waveAmp: 15,
          waveFreq: 3.1,
          waveAxis: 'y',
          delay: 0.55,
          radius: 12,
          damage: dmg + 2,
          kind: 'spider',
          age: 0,
          maxAge: 4.8,
          color: '#ff52b8',
        });
        for (let i = 0; i < 4; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 12 : box.x + box.w + 12,
            y: lanes[i % 2 === 0 ? 0 : 2],
            vx: (fromLeft ? 45 : -45) * spdMult,
            vy: 0,
            delay: 0.55 + i * 0.72,
            radius: 4.2,
            damage: dmg,
            kind: 'spider',
            age: 0,
            maxAge: 4.5,
            color: '#c84bff',
          });
        }
      } else if (pattern === 3) {
        // PADRÃO 3: Rosquinhas quicantes suaves + duas aranhas guias
        for (let i = 0; i < 2; i++) {
          const leftSide = i % 2 === 0;
          bullets.push({
            x: leftSide ? box.x + 14 : box.x + box.w - 14,
            y: i === 0 ? box.y + 12 : box.y + box.h - 12,
            vx: (leftSide ? 36 : -36) * spdMult,
            vy: (i === 0 ? 30 : -30) * spdMult,
            bounce: true,
            delay: 0.4 + i * 0.55,
            radius: 5,
            damage: dmg,
            kind: 'ring',
            age: 0,
            maxAge: 4.4,
            color: '#ff9ae0',
          });
        }
        for (let s = 0; s < 3; s++) {
          bullets.push({
            x: s % 2 === 0 ? box.x - 14 : box.x + box.w + 14,
            y: lanes[(s + turnNumber) % 3],
            vx: (s % 2 === 0 ? 46 : -46) * spdMult,
            vy: 0,
            delay: 0.75 + s * 0.9,
            radius: 4.2,
            damage: dmg,
            kind: 'spider',
            age: 0,
            maxAge: 4.4,
            color: '#e29eff',
          });
        }
      } else {
        // PADRÃO 4: Desfile alternado bem telegrafado entre as 3 teias
        for (let i = 0; i < 6; i++) {
          const lane = (i + Math.floor(i / 2)) % 3;
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 14 : box.x + box.w + 14,
            y: lanes[lane],
            vx: (fromLeft ? 50 : -48) * spdMult,
            vy: 0,
            delay: 0.38 + i * 0.62,
            radius: 4.4,
            damage: dmg,
            kind: i % 3 === 2 ? 'blade' : 'spider',
            age: 0,
            maxAge: 4.6,
            color: i % 3 === 2 ? '#f5b85d' : '#e29eff',
          });
        }
      }
      break;
    }
    case 'final_froggit': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Disciplined triple leaping frogs
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + 14 + i * 22,
            y: box.y + box.h - 10,
            vx: i % 2 === 0 ? 36 : -36,
            vy: -80,
            gravity: 118,
            bounce: true,
            delay: i * 0.14,
            radius: 4.5,
            damage: 11,
            kind: 'frog',
            age: 0,
            maxAge: 3.6,
            color: '#ffffff',
          });
        }
      } else {
        // Precision mystic fly crossfire
        for (let i = 0; i < 8; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 12 + (i % 4) * 18,
            vx: fromLeft ? 64 : -64,
            vy: 0,
            waveAmp: 12,
            waveFreq: 5,
            waveAxis: 'y',
            delay: Math.floor(i / 2) * 0.25,
            radius: 4,
            damage: 11,
            kind: 'fly',
            age: 0,
            maxAge: 3.6,
            color: '#e6f7ff',
          });
        }
      }
      break;
    }
    case 'knight_knight': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Sunburst ring closing evenly
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + turnNumber * 0.35;
          bullets.push({
            x: cx + Math.cos(a) * 54,
            y: cy + Math.sin(a) * 44,
            vx: -Math.cos(a) * 28,
            vy: -Math.sin(a) * 24,
            radius: 4.5,
            damage: 12,
            kind: 'sun_orb',
            age: 0,
            maxAge: 3.6,
            color: i % 2 === 0 ? '#ffe44d' : '#96d8ff',
          });
        }
      } else {
        // Heavy morningstar pendulum + falling lullaby crescents
        for (let i = 0; i < 6; i++) {
          bullets.push({
            x: box.x + 14 + i * 19,
            y: box.y - 8 - (i % 3) * 14,
            vx: 0,
            vy: 46,
            waveAmp: 20,
            waveFreq: 3.8,
            waveAxis: 'x',
            radius: 4.5,
            damage: 12,
            kind: 'sun_orb',
            age: 0,
            maxAge: 3.6,
            color: i % 2 === 0 ? '#96d8ff' : '#ffe44d',
          });
        }
      }
      break;
    }
    case 'madjick': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        // Homing arcane orbs + rotating diamond ring
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 26,
            vy: -Math.sin(a) * 24,
            delay: i % 3 === 0 ? 0.3 : 0,
            radius: 4.5,
            damage: 11,
            kind: 'magic_orb',
            homing: i % 3 === 0,
            age: 0,
            maxAge: 3.6,
            color: i % 3 === 0 ? '#7de0ff' : '#d699ff',
          });
        }
      } else {
        // Twin arcane mirrors firing crisscrossing waves
        for (let i = 0; i < 6; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 14 + (i % 3) * 22,
            vx: fromLeft ? 54 : -54,
            vy: (i % 2 === 0 ? 14 : -14),
            waveAmp: 14,
            waveFreq: 4.5,
            waveAxis: 'y',
            delay: Math.floor(i / 2) * 0.28,
            radius: 4.5,
            damage: 11,
            kind: 'magic_orb',
            age: 0,
            maxAge: 3.6,
            color: fromLeft ? '#d699ff' : '#7de0ff',
          });
        }
      }
      break;
    }
    case 'mettaton_boss': {
      // METTATON EX REMAKE: 5 dramatic show-phases! Shootable Disco Bombs, Leg Sweeps, Starlight Boxes, Heart Core Finale & Orange Spotlights!
      const phase = turnNumber % 5;
      if (phase === 0) {
        // ATO 1: Mini-Metts & Bombas de Disco (atire com [Z]!) + corações laterais
        for (let i = 0; i < 6; i++) {
          bullets.push({
            x: box.x + 12 + i * 20,
            y: box.y - 4 - (i % 2) * 12,
            vx: Math.sin(i + turnNumber) * 14,
            vy: 36 + (i % 2) * 8,
            radius: 5.5,
            damage: 9,
            kind: 'disco_bomb',
            shootable: true,
            hp: 1,
            age: 0,
            maxAge: 4.2,
            color: i % 2 === 0 ? '#ff66b2' : '#ffe44d',
          });
        }
        for (let i = 0; i < 3; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 10 : box.x + box.w + 10,
            y: box.y + 18 + i * 22,
            vx: fromLeft ? 56 : -56,
            vy: 0,
            delay: 0.35 + i * 0.6,
            radius: 4.5,
            damage: 8,
            kind: 'heart_wave',
            age: 0,
            maxAge: 3.8,
            color: '#ffffff',
          });
        }
      } else if (phase === 1) {
        // ATO 2: Passarela de Pernas Glamourosas (varreduras alternadas azuis/laranjas) + bombas atiráveis
        for (let i = 0; i < 3; i++) {
          const isOrange = i % 2 === 1;
          bullets.push({
            x: i % 2 === 0 ? box.x - 14 : box.x + box.w + 14,
            y: cy,
            vx: i % 2 === 0 ? 60 : -60,
            vy: 0,
            delay: 0.35 + i * 0.95,
            radius: 5.5,
            w: 9,
            h: box.h - 12,
            shape: 'bone',
            rule: isOrange ? 'orange' : 'blue',
            damage: 9,
            kind: 'heart_wave',
            age: 0,
            maxAge: 3.9,
            color: isOrange ? '#ff9632' : '#38b6ff',
          });
        }
        for (let b = 0; b < 3; b++) {
          bullets.push({
            x: box.x + 22 + b * 36,
            y: box.y - 6,
            vx: 0,
            vy: 38,
            delay: 0.4 + b * 0.45,
            radius: 5.5,
            damage: 8,
            kind: 'disco_bomb',
            shootable: true,
            hp: 1,
            age: 0,
            maxAge: 3.9,
            color: '#ffe44d',
          });
        }
      } else if (phase === 2) {
        // ATO 3: Caixa de Estrelas MTT (chuva diagonal cruzada + discos atiráveis)
        for (let i = 0; i < 5; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 8 : box.x + box.w + 8,
            y: box.y + 12 + i * 14,
            vx: fromLeft ? 54 : -54,
            vy: i % 2 === 0 ? 18 : -18,
            delay: 0.25 + i * 0.4,
            radius: 5.2,
            damage: 9,
            kind: 'disco_bomb',
            shootable: true,
            hp: 1,
            age: 0,
            maxAge: 4.0,
            color: '#ff66b2',
          });
        }
      } else if (phase === 3) {
        // ATO 4: CORAÇÃO-NÚCLEO! Raios pulsantes convergentes do centro + bombas amarelas
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + turnNumber * 0.35;
          bullets.push({
            x: cx + Math.cos(a) * 58,
            y: cy + Math.sin(a) * 44,
            vx: -Math.cos(a) * 32,
            vy: -Math.sin(a) * 26,
            delay: 0.3 + (i % 2) * 0.45,
            radius: 4.5,
            damage: 9,
            kind: 'heart_wave',
            age: 0,
            maxAge: 3.9,
            color: i % 2 === 0 ? '#ff66b2' : '#5cf2ff',
          });
        }
        bullets.push({
          x: cx,
          y: box.y - 6,
          vx: 0,
          vy: 30,
          radius: 7,
          damage: 9,
          kind: 'disco_bomb',
          shootable: true,
          hp: 1,
          age: 0,
          maxAge: 4.2,
          color: '#ffe44d',
        });
      } else {
        // ATO 5: Grand Finale Holofote! Bombas em leque + feixe laranja contínuo
        for (let i = 0; i < 5; i++) {
          bullets.push({
            x: box.x + 14 + i * 22,
            y: box.y - 6,
            vx: (i - 2) * 14,
            vy: 42,
            delay: 0.2 + i * 0.25,
            radius: 5.5,
            damage: 9,
            kind: 'disco_bomb',
            shootable: true,
            hp: 1,
            age: 0,
            maxAge: 4.0,
            color: '#ff66b2',
          });
        }
        bullets.push({
          x: box.x - 14,
          y: cy,
          vx: 62,
          vy: 0,
          delay: 0.55,
          radius: 5.5,
          w: 9,
          h: box.h - 10,
          shape: 'bone',
          rule: 'orange',
          damage: 9,
          kind: 'heart_wave',
          age: 0,
          maxAge: 3.8,
          color: '#ff9632',
        });
      }
      break;
    }
    case 'mettaton_neo': {
      // Forma de última defesa: ele permanece imóvel diante de você.
      return bullets;
    }
    case 'amalgamate_endogeny': {
      const pattern = turnNumber % 2;
      if (pattern === 0) {
        for (let i = 0; i < 6; i++) {
          bullets.push({
            x: box.x + 12 + i * 18,
            y: box.y - 6 - i * 12,
            vx: 0,
            vy: 42,
            waveAmp: 20,
            waveFreq: 4.6,
            waveAxis: 'x',
            radius: 4.5,
            damage: 9,
            kind: 'amalgamate_wave',
            age: 0,
            maxAge: 3.5,
            color: i % 2 === 0 ? '#eef3ff' : '#a8b8d8',
          });
        }
      } else {
        // Pulsing distorted pack-paw ring
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + turnNumber * 0.4;
          bullets.push({
            x: cx + Math.cos(a) * 52,
            y: cy + Math.sin(a) * 42,
            vx: -Math.cos(a) * 26,
            vy: -Math.sin(a) * 22,
            radius: 4.5,
            damage: 9,
            kind: 'amalgamate_wave',
            age: 0,
            maxAge: 3.5,
            color: i % 2 === 0 ? '#ffffff' : '#b8c8e8',
          });
        }
      }
      break;
    }
    case 'blue_boss': {
      // Blue Natsuki na rota Genocida usa integralmente a arquitetura da Fase 1 (blueBattle.ts)
      const round = Math.max(0, Math.min(26, ctx.blueDodgeCount ?? turnNumber));
      const blueBox = scaleBlueBox(245, 175);
      bullets.push(...previewBlueBulletsForRound(round, blueBox));
      break;
    }
    case 'asgore_boss': {
      // ASGORE: Heavy, solemn royal ceremony — telegraphed trident sweeps, twin fire rings, parting curtains & embers.
      const softened = (ctx.asgoreTalkCount ?? 0) >= 2;
      const dmg = softened ? 8 : 11;
      const phase = turnNumber % 4;
      if (phase === 0) {
        // Ceremonial Telegraphed Blue/Orange Trident Sweeps
        for (let i = 0; i < 3; i++) {
          const isOrange = i % 2 === 1;
          bullets.push({
            x: box.x + box.w + 22 + i * 48,
            y: cy,
            vx: -62,
            vy: 0,
            delay: 0.35,
            radius: 6.5,
            w: 11,
            h: box.h - 6,
            shape: 'bone',
            rule: isOrange ? 'orange' : 'blue',
            damage: dmg,
            kind: 'trident_sweep',
            age: 0,
            maxAge: 4.0,
            color: isOrange ? '#ff9632' : '#38b6ff',
          });
        }
      } else if (phase === 1) {
        // Twin Staggered Royal Fire Rings with clean escape gaps
        const gap1 = turnNumber % 8;
        const gap2 = (gap1 + 4) % 8;
        for (let i = 0; i < 8; i++) {
          if (i !== gap1) {
            const a = (i / 8) * Math.PI * 2 + turnNumber * 0.35;
            bullets.push({
              x: cx + Math.cos(a) * 58,
              y: cy + Math.sin(a) * 46,
              vx: -Math.cos(a) * 32,
              vy: -Math.sin(a) * 28,
              radius: 4.5,
              damage: dmg,
              kind: 'fire_spiral',
              age: 0,
              maxAge: 3.5,
              color: '#ffcf66',
            });
          }
          if (i !== gap2) {
            const b = (i / 8) * Math.PI * 2 + turnNumber * 0.35 + 0.35;
            bullets.push({
              x: cx + Math.cos(b) * 58,
              y: cy + Math.sin(b) * 46,
              vx: -Math.cos(b) * 30,
              vy: -Math.sin(b) * 26,
              delay: 0.65,
              radius: 4.5,
              damage: dmg,
              kind: 'fire_spiral',
              age: 0,
              maxAge: 3.9,
              color: '#ff7b29',
            });
          }
        }
      } else if (phase === 2) {
        // Parting Flame Curtain sweeping out from top with clear undulating gap
        const safeCol = 2 + (turnNumber % 4);
        for (let i = 0; i < 8; i++) {
          if (i === safeCol) continue;
          bullets.push({
            x: box.x + 10 + i * 14,
            y: box.y - 6 - (i % 3) * 14,
            vx: 0,
            vy: 50,
            waveAmp: 12,
            waveFreq: 3.5,
            waveAxis: 'x',
            radius: 4,
            damage: dmg,
            kind: 'fire',
            age: 0,
            maxAge: 3.6,
            color: i % 2 === 0 ? '#ffb84d' : '#ff7b29',
          });
        }
      } else {
        // Diagonal Royal Trident Arcs + Rising Embers
        for (let i = 0; i < 4; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 14 : box.x + box.w + 14,
            y: box.y + 16 + i * 16,
            vx: fromLeft ? 68 : -68,
            vy: fromLeft ? 10 : -10,
            delay: 0.3 + i * 0.22,
            radius: 5,
            damage: dmg,
            kind: 'trident_sweep',
            age: 0,
            maxAge: 3.8,
            color: '#ff3b4f',
          });
        }
        for (let e = 0; e < 4; e++) {
          bullets.push({
            x: box.x + 18 + e * 26,
            y: box.y + box.h + 10,
            vx: 0,
            vy: -42,
            waveAmp: 14,
            waveFreq: 4,
            waveAxis: 'x',
            radius: 3.5,
            damage: dmg,
            kind: 'fire',
            age: 0,
            maxAge: 3.6,
            color: '#ffe44d',
          });
        }
      }
      break;
    }
    case 'omega_flowey_boss': {
      const phase = turnNumber % 3;
      if (phase === 0) {
        // Vine lashes from edges + friendliness pellet burst
        for (let i = 0; i < 4; i++) {
          const fromLeft = i % 2 === 0;
          bullets.push({
            x: fromLeft ? box.x - 16 : box.x + box.w + 16,
            y: box.y + 14 + i * 18,
            vx: fromLeft ? 74 : -74,
            vy: i % 2 === 0 ? 10 : -10,
            delay: 0.25 + i * 0.14,
            radius: 5,
            w: 18,
            h: 6,
            shape: 'bone',
            damage: 11,
            kind: 'vine_lash',
            age: 0,
            maxAge: 3.7,
            color: '#52c44d',
          });
        }
        // Green soul heal pellet when low or periodically!
        if (turnNumber % 2 === 1 || playerHp <= 18) {
          bullets.push({
            x: cx,
            y: box.y - 10,
            vx: 0,
            vy: 38,
            radius: 5,
            damage: 0,
            kind: 'heal_pellet',
            age: 0,
            maxAge: 4.0,
            color: '#44e064',
          });
        }
      } else if (phase === 1) {
        // Chaotic bouncing nightmare pellets
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + turnNumber * 0.6;
          bullets.push({
            x: cx + Math.cos(a) * 56,
            y: cy + Math.sin(a) * 44,
            vx: -Math.cos(a) * 38,
            vy: -Math.sin(a) * 32,
            bounce: true,
            radius: 4.5,
            damage: 11,
            kind: 'pellet',
            age: 0,
            maxAge: 3.5,
            color: i % 2 === 0 ? '#ff3355' : '#ffe44d',
          });
        }
      } else {
        // Double telegraphed laser sweep + heal pellet from soul help
        bullets.push({
          x: box.x - 24,
          y: cy - 16,
          vx: 88,
          vy: 0,
          delay: 0.45,
          radius: 6,
          w: 28,
          h: 10,
          shape: 'bone',
          damage: 12,
          kind: 'gaster_blaster',
          age: 0,
          maxAge: 3.6,
          color: '#ff2a3c',
        });
        bullets.push({
          x: box.x + box.w + 24,
          y: cy + 16,
          vx: -88,
          vy: 0,
          delay: 0.45,
          radius: 6,
          w: 28,
          h: 10,
          shape: 'bone',
          damage: 12,
          kind: 'gaster_blaster',
          age: 0,
          maxAge: 3.6,
          color: '#ff2a3c',
        });
        bullets.push({
          x: box.x + 18 + (turnNumber % 3) * 32,
          y: box.y - 8,
          vx: 0,
          vy: 36,
          radius: 5,
          damage: 0,
          kind: 'heal_pellet',
          age: 0,
          maxAge: 4.0,
          color: '#44e064',
        });
      }
      break;
    }
    case 'asriel_boss': {
      // ASRIEL DREEMURR — Deus da Hipermorte (Fase 1) & Anjo da Morte (Fases 2-3) & Despedida (Fase 4)
      const phase = ctx.asrielPhase ?? (((turnNumber % 4) + 1) as 1 | 2 | 3 | 4);
      const palette = ['#ff66b2', '#ffe44d', '#5cf2ff', '#a8ff78', '#d699ff'];

      if (phase === 1) {
        // Fase 1 (God of Hyperdeath): cicla Star Blazing, Shocker Breaker e Chaos Saber!
        const sub = turnNumber % 3;
        if (sub === 0) {
          for (let i = 0; i < 10; i++) {
            bullets.push({
              x: box.x + 10 + ((i * 15 + turnNumber * 7) % (box.w - 20)),
              y: box.y - 8 - (i % 4) * 14,
              vx: i % 2 === 0 ? 10 : -10,
              vy: 56,
              waveAmp: 18,
              waveFreq: 3.6,
              waveAxis: 'x',
              delay: i * 0.12,
              radius: 4.5,
              damage: 8,
              kind: 'star_blazing',
              age: 0,
              maxAge: 4.0,
              color: palette[i % palette.length],
            });
          }
        } else if (sub === 1) {
          for (let i = 0; i < 5; i++) {
            bullets.push({
              x: box.x + 16 + ((i * 25 + turnNumber * 13) % (box.w - 28)),
              y: box.y - 22,
              vx: 0,
              vy: 112,
              delay: 0.45 + i * 0.34,
              radius: 6,
              w: 10,
              h: 34,
              shape: 'bone',
              damage: 8,
              kind: 'lightning',
              age: 0,
              maxAge: 3.8,
              color: i % 2 === 0 ? '#ffe44d' : '#5cf2ff',
            });
          }
        } else {
          for (let s = 0; s < 4; s++) {
            const fromLeft = s % 2 === 0;
            bullets.push({
              x: fromLeft ? box.x - 16 : box.x + box.w + 16,
              y: box.y + 14 + s * 17,
              vx: fromLeft ? 74 : -74,
              vy: 0,
              delay: 0.3 + s * 0.34,
              radius: 5,
              damage: 8,
              kind: 'sword_slash',
              age: 0,
              maxAge: 3.8,
              color: s % 2 === 0 ? '#d699ff' : '#ffffff',
            });
          }
        }
      } else if (phase === 2) {
        // Fase 2 (Angel of Death / Forma Final): ataques cósmicos intensos com raios + sabres + chuva estelar
        const sub = turnNumber % 2;
        if (sub === 0) {
          for (let i = 0; i < 5; i++) {
            bullets.push({
              x: box.x + 14 + ((i * 26 + turnNumber * 19) % (box.w - 28)),
              y: box.y - 20,
              vx: 0,
              vy: 120,
              delay: 0.4 + i * 0.28,
              radius: 6,
              w: 10,
              h: 36,
              shape: 'bone',
              damage: 9,
              kind: 'lightning',
              age: 0,
              maxAge: 3.9,
              color: i % 2 === 0 ? '#ffe44d' : '#ff66b2',
            });
          }
          for (let s = 0; s < 3; s++) {
            const fromLeft = s % 2 === 0;
            bullets.push({
              x: fromLeft ? box.x - 16 : box.x + box.w + 16,
              y: box.y + 16 + s * 22,
              vx: fromLeft ? 76 : -76,
              vy: 0,
              delay: 0.35 + s * 0.36,
              radius: 5,
              damage: 8,
              kind: 'sword_slash',
              age: 0,
              maxAge: 3.9,
              color: '#ffffff',
            });
          }
        } else {
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + turnNumber * 0.4;
            bullets.push({
              x: cx + Math.cos(a) * 62,
              y: cy + Math.sin(a) * 48,
              vx: -Math.cos(a) * 38,
              vy: -Math.sin(a) * 34,
              delay: i * 0.08,
              radius: 4.8,
              damage: 8,
              kind: 'star_blazing',
              age: 0,
              maxAge: 3.9,
              color: palette[i % palette.length],
            });
          }
        }
      } else if (phase === 3) {
        // Fase 3: Ressonância das Almas Perdidas — anel convergente com fenda + orbe de cura
        const gap = turnNumber % 9;
        for (let i = 0; i < 9; i++) {
          if (i === gap) continue;
          const a = (i / 9) * Math.PI * 2 + turnNumber * 0.35;
          bullets.push({
            x: cx + Math.cos(a) * 58,
            y: cy + Math.sin(a) * 46,
            vx: -Math.cos(a) * 35,
            vy: -Math.sin(a) * 30,
            radius: 4.5,
            damage: 8,
            kind: 'star_blazing',
            age: 0,
            maxAge: 3.8,
            color: palette[i % palette.length],
          });
        }
        bullets.push({
          x: box.x + 20 + ((turnNumber * 29) % (box.w - 40)),
          y: box.y - 8,
          vx: 0,
          vy: 34,
          radius: 5,
          damage: 0,
          kind: 'heal_pellet',
          age: 0,
          maxAge: 4.0,
          color: '#44e064',
        });
      } else {
        // Fase 4: Despedida — lágrimas lentas e estrelas que enfraquecem enquanto Asriel cede
        for (let i = 0; i < 8; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          bullets.push({
            x: cx + side * (16 + (i % 4) * 11),
            y: box.y - 8 - i * 12,
            vx: side * 8,
            vy: 28,
            radius: 4,
            damage: 5,
            kind: i % 2 === 0 ? 'tear' : 'star_blazing',
            age: 0,
            maxAge: 3.9,
            color: i % 2 === 0 ? '#87bfff' : '#ffe6ff',
          });
        }
      }
      break;
    }
    case 'froggit_whimsun': {
      bullets.push(
        { x: box.x + 20, y: box.y + box.h - 8, vx: 30, vy: -78, gravity: 130, bounce: true, radius: 4.5, damage: 4, kind: 'frog', age: 0, maxAge: 3.4, color: '#ffffff' },
        { x: box.x + box.w - 18, y: box.y - 4, vx: -18, vy: 40, waveAmp: 16, waveFreq: 3.5, waveAxis: 'x', delay: 0.35, radius: 4, damage: 4, kind: 'moth', age: 0, maxAge: 3.6, color: '#f2e6ff' },
        { x: cx, y: box.y - 6, vx: 0, vy: 46, delay: 0.5, radius: 4.5, damage: 4, kind: 'moth', age: 0, maxAge: 3.6, color: '#f2e6ff' },
        { x: box.x - 6, y: box.y + box.h / 2, vx: 48, vy: 0, delay: 1.05, radius: 4.5, damage: 4, kind: 'fly', age: 0, maxAge: 3.6, color: '#ffffff' },
        // Gentle full-box moth sweeps so corners require moving too
        { x: box.x + 12, y: box.y - 6, vx: 0, vy: 50, delay: 0.25, radius: 4.5, damage: 4, kind: 'moth', age: 0, maxAge: 3.4, color: '#f2e6ff' },
        { x: box.x + box.w - 12, y: box.y - 6, vx: 0, vy: 50, delay: 0.6, radius: 4.5, damage: 4, kind: 'moth', age: 0, maxAge: 3.4, color: '#f2e6ff' },
        { x: box.x + 12, y: box.y + box.h + 6, vx: 0, vy: -50, delay: 0.95, radius: 4.5, damage: 4, kind: 'fly', age: 0, maxAge: 3.4, color: '#ffffff' },
        { x: box.x + box.w - 12, y: box.y + box.h + 6, vx: 0, vy: -50, delay: 1.25, radius: 4.5, damage: 4, kind: 'fly', age: 0, maxAge: 3.4, color: '#ffffff' }
      );
      break;
    }
    case 'snowdrake_icecap': {
      for (let i = 0; i < 4; i++) {
        bullets.push({
          x: i % 2 === 0 ? box.x - 8 : box.x + box.w + 8,
          y: box.y + 18 + i * 16,
          vx: i % 2 === 0 ? 54 : -54,
          vy: 0,
          delay: 0.3 + i * 0.45,
          radius: 4.5,
          damage: 5,
          kind: i % 2 === 0 ? 'ice' : 'crystal',
          age: 0,
          maxAge: 3.6,
          color: i % 2 === 0 ? '#bfe9ff' : '#8ce0ff',
        });
      }
      bullets.push(
        { x: cx, y: box.y - 6, vx: 0, vy: 52, delay: 0.65, radius: 4.5, damage: 5, kind: 'crystal', age: 0, maxAge: 3.4, color: '#8ce0ff' },
        { x: box.x + 12, y: box.y - 6, vx: 0, vy: 54, delay: 0.4, radius: 4.5, damage: 5, kind: 'ice', age: 0, maxAge: 3.4, color: '#bfe9ff' },
        { x: box.x + box.w - 12, y: box.y - 6, vx: 0, vy: 54, delay: 0.85, radius: 4.5, damage: 5, kind: 'ice', age: 0, maxAge: 3.4, color: '#bfe9ff' },
        { x: box.x - 8, y: box.y + box.h - 10, vx: 58, vy: 0, delay: 1.15, radius: 4.5, damage: 5, kind: 'crystal', age: 0, maxAge: 3.4, color: '#8ce0ff' },
        { x: box.x - 8, y: box.y + 10, vx: 58, vy: 0, delay: 0.95, radius: 4.5, damage: 5, kind: 'crystal', age: 0, maxAge: 3.4, color: '#8ce0ff' }
      );
      break;
    }
    case 'aaron_woshua': {
      for (let i = 0; i < 5; i++) {
        bullets.push({
          x: box.x + 14 + i * 22,
          y: box.y - 8,
          vx: i % 2 === 0 ? 12 : -12,
          vy: 42,
          delay: 0.25 + i * 0.42,
          radius: 5,
          damage: 6,
          kind: i % 2 === 0 ? 'bubble' : 'heal_pellet',
          age: 0,
          maxAge: 3.8,
          color: i % 2 === 0 ? '#85e6ff' : '#44e064',
        });
        if (i % 2 === 1) bullets[bullets.length - 1].damage = 0;
      }
      bullets.push(
        { x: cx, y: box.y - 6, vx: 0, vy: 50, delay: 0.8, radius: 5, damage: 6, kind: 'bubble', age: 0, maxAge: 3.4, color: '#85e6ff' },
        { x: box.x + 10, y: box.y - 6, vx: 0, vy: 48, delay: 0.45, radius: 5, damage: 6, kind: 'bubble', age: 0, maxAge: 3.4, color: '#85e6ff' },
        { x: box.x + box.w - 10, y: box.y - 6, vx: 0, vy: 48, delay: 0.7, radius: 5, damage: 6, kind: 'bubble', age: 0, maxAge: 3.4, color: '#85e6ff' },
        { x: box.x - 8, y: box.y + box.h - 10, vx: 56, vy: 0, delay: 1.1, radius: 5, damage: 6, kind: 'bubble', age: 0, maxAge: 3.4, color: '#85e6ff' }
      );
      break;
    }
    case 'vulkin_tsunderplane': {
      for (let i = 0; i < 4; i++) {
        bullets.push({
          x: i < 2 ? box.x + 28 + i * 48 : box.x - 10,
          y: i < 2 ? box.y + box.h + 4 : box.y + 24 + (i - 2) * 26,
          vx: i < 2 ? (i === 0 ? 16 : -16) : 64,
          vy: i < 2 ? -96 : 0,
          gravity: i < 2 ? 140 : 0,
          delay: 0.3 + i * 0.48,
          radius: 4.8,
          damage: 7,
          kind: i < 2 ? 'lava' : 'plane',
          age: 0,
          maxAge: 3.8,
          color: i < 2 ? '#ff7a2a' : '#ff9ae0',
        });
      }
      bullets.push(
        { x: box.x + box.w + 8, y: box.y + box.h / 2, vx: -62, vy: 0, delay: 0.9, radius: 5, damage: 7, kind: 'plane', age: 0, maxAge: 3.4, color: '#ff9ae0' },
        { x: box.x - 8, y: box.y + 10, vx: 64, vy: 0, delay: 0.4, radius: 5, damage: 7, kind: 'plane', age: 0, maxAge: 3.4, color: '#ff9ae0' },
        { x: box.x + box.w + 8, y: box.y + box.h - 10, vx: -64, vy: 0, delay: 0.75, radius: 5, damage: 7, kind: 'plane', age: 0, maxAge: 3.4, color: '#ff9ae0' },
        { x: box.x + 12, y: box.y + box.h + 6, vx: 0, vy: -58, delay: 1.05, radius: 5, damage: 7, kind: 'lava', age: 0, maxAge: 3.4, color: '#ff7a2a' },
        { x: box.x + box.w - 12, y: box.y + box.h + 6, vx: 0, vy: -58, delay: 1.25, radius: 5, damage: 7, kind: 'lava', age: 0, maxAge: 3.4, color: '#ff7a2a' }
      );
      break;
    }
  }

  return bullets;
}

