import { PlayerStats, PortraitId, RoomId, StoryFlags } from './types';

export interface CharaLine {
  text: string;
  portrait: Extract<PortraitId, 'chara_neutral' | 'chara_amused' | 'chara_cold'>;
}

const ENEMY_COMMENTS: Record<string, { spared: CharaLine; killed: CharaLine }> = {
  froggit: {
    spared: { text: '* Você poupou um Froggit que nem entendeu o elogio. Clássico.', portrait: 'chara_amused' },
    killed: { text: '* Um sapo a menos pra dar conselho óbvio nas Ruínas.', portrait: 'chara_neutral' },
  },
  whimsun: {
    spared: { text: '* Whimsun saiu tremendo de alívio. Dá quase pena assustar uma borboleta tão dramática.', portrait: 'chara_neutral' },
    killed: { text: '* Nem deu tempo dela terminar de chorar. Eficiente... e meio cruel.', portrait: 'chara_cold' },
  },
  moldsmal: {
    spared: { text: '* Você literalmente rebolou com uma gelatina. Não me olha esperando aplauso.', portrait: 'chara_amused' },
    killed: { text: '* Poof. Gelatina virou poeira antes mesmo de ter opinião.', portrait: 'chara_neutral' },
  },
  loox: {
    spared: { text: '* Finalmente alguém que olha para o Loox sem provocações baratas. Que chato... mas fofo.', portrait: 'chara_neutral' },
    killed: { text: '* Olho fechado pra sempre. Pelo menos não vai mais lançar anéis irritantes.', portrait: 'chara_cold' },
  },
  vegetoid: {
    spared: { text: '* Você elogiou comida saudável. Espero que não comece a comer brócolis no lugar de chocolate.', portrait: 'chara_amused' },
    killed: { text: '* Virou salada de poeira. Bem nutritivo.', portrait: 'chara_neutral' },
  },
  napstablook: {
    spared: { text: '* O fantasma de cartola me dá paz de espírito. A gente entende o valor de sumir do mapa.', portrait: 'chara_amused' },
    killed: { text: '* Nem adianta bater em fantasma, sabia? Pelo menos ele ficou envergonhado.', portrait: 'chara_neutral' },
  },
  snowdrake: {
    spared: { text: '* Você riu de uma piada de neve terrível. O senso de humor humano nunca me surpreende.', portrait: 'chara_amused' },
    killed: { text: '* Sem mais piadas ruins na floresta. O silêncio até melhorou.', portrait: 'chara_cold' },
  },
  chilldrake: {
    spared: { text: '* O rebelde de óculos escuros baixou a guarda por uma piada. Humanos caem em qualquer coisa.', portrait: 'chara_amused' },
    killed: { text: '* Tão descolado... e tão rápido pra virar poeira.', portrait: 'chara_cold' },
  },
  icecap: {
    spared: { text: '* Ignorar o chapéu dele doeu mais do que um golpe. Eu respeito a maldade sutil.', portrait: 'chara_amused' },
    killed: { text: '* O chapéu derreteu junto com o ego.', portrait: 'chara_neutral' },
  },
  doggo: {
    spared: { text: '* Um guarda que só enxerga o que se mexe. E ainda assim continua de plantão.', portrait: 'chara_amused' },
    killed: { text: '* Ele nem te viu chegando. Literalmente.', portrait: 'chara_cold' },
  },
  lesser_dog: {
    spared: { text: '* O pescoço dele quase furou o teto da caverna. Confesso que eu ri um pouco.', portrait: 'chara_amused' },
    killed: { text: '* ...Foi só um cachorrinho que queria cafuné. Só dizendo.', portrait: 'chara_cold' },
  },
  dogamy_dogaressa: {
    spared: { text: '* Rolar na neve pra cheirar igual a cachorro. Sua dignidade ficou lá em cima na superfície.', portrait: 'chara_amused' },
    killed: { text: '* Separou o casal. Até pra mim isso deu um clima estranho.', portrait: 'chara_cold' },
  },
  greater_dog: {
    spared: { text: '* Um cachorro gigante dentro de uma armadura só querendo atenção. Monstros são bem melhores que humanos.', portrait: 'chara_amused' },
    killed: { text: '* A armadura ficou vazia rápido demais.', portrait: 'chara_cold' },
  },
  aaron: {
    spared: { text: '* Flexionar músculos até ele ir embora... eu prefiro fingir que não assisti aquilo.', portrait: 'chara_amused' },
    killed: { text: '* Todo aquele músculo não segurou um único golpe.', portrait: 'chara_neutral' },
  },
  woshua: {
    spared: { text: '* Um monstro obcecado por limpeza em uma caverna úmida. Corajoso.', portrait: 'chara_neutral' },
    killed: { text: '* E agora o chão está cheio de poeira. A ironia.', portrait: 'chara_amused' },
  },
  shyren: {
    spared: { text: '* Você fez um show improviso debaixo d’água. Melhor do que qualquer banda humana.', portrait: 'chara_amused' },
    killed: { text: '* A música parou. Esse eco em Waterfall vai ficar bem vazio.', portrait: 'chara_cold' },
  },
  mad_dummy: {
    spared: { text: '* Só um fantasma nervoso brigando com um primo. Napstablook resolveu melhor do que você.', portrait: 'chara_amused' },
    killed: { text: '* Ele gritava demais mesmo. Pelo menos deu pra rir.', portrait: 'chara_neutral' },
  },
  vulkin: {
    spared: { text: '* Você abraçou um pequeno vulcão. Corajosa... ou meio sem juízo.', portrait: 'chara_amused' },
    killed: { text: '* O vulcãozinho apagou. Meio triste, né? ...Não que eu ligue.', portrait: 'chara_cold' },
  },
  tsunderplane: {
    spared: { text: '* "N-não é como se eu quisesse ser poupada!" ...Eu não suporto aviões tímidos.', portrait: 'chara_amused' },
    killed: { text: '* Derrubou um avião que só queria elogio.', portrait: 'chara_neutral' },
  },
  pyrope: {
    spared: { text: '* Aumentar o calor no meio de Hotland? Pelo menos o drama combinou.', portrait: 'chara_amused' },
    killed: { text: '* Menos faísca irritante voando na minha cara.', portrait: 'chara_neutral' },
  },
  royal_guards: {
    spared: { text: '* RG 01 e RG 02 finalmente se entenderam. Melhor do que ficar brigando por armadura.', portrait: 'chara_amused' },
    killed: { text: '* Dois guardas de armadura brilhante. Um erro estratégico enorme ficarem juntos.', portrait: 'chara_cold' },
  },
  muffet_boss: {
    spared: { text: '* Doce caro demais, mas pelo menos ela não nos serviu no chá.', portrait: 'chara_neutral' },
    killed: { text: '* As aranhas lá fora não vão gostar nada dessa notícia.', portrait: 'chara_cold' },
  },
  final_froggit: {
    spared: { text: '* Um Froggit que lê poesia existencial no CORE. Só em Shatteredtale mesmo.', portrait: 'chara_amused' },
    killed: { text: '* Filosofia não bloqueia faca.', portrait: 'chara_cold' },
  },
  knight_knight: {
    spared: { text: '* Cantar pra dormir uma armadura inteira... tá funcionando mais que espada.', portrait: 'chara_neutral' },
    killed: { text: '* Caiu pesada no chão metálico. Bom trabalho.', portrait: 'chara_neutral' },
  },
  madjick: {
    spared: { text: '* Falar claro com um mago enigmático deixou ele sem reação. Bela jogada.', portrait: 'chara_amused' },
    killed: { text: '* As esferas mágicas sumiram junto com o truque.', portrait: 'chara_neutral' },
  },
  froggit_whimsun: {
    spared: { text: '* Uma dupla inteira poupada sem perder a paciência. Estou impressionada.', portrait: 'chara_amused' },
    killed: { text: '* Dois de uma vez. Não deixa nem a poeira esfriar.', portrait: 'chara_cold' },
  },
  snowdrake_icecap: {
    spared: { text: '* Um contando piada ruim e o outro olhando pro chapéu. E você ainda sobreviveu.', portrait: 'chara_amused' },
    killed: { text: '* A dupla de comédia foi cancelada antes da estreia.', portrait: 'chara_cold' },
  },
  aaron_woshua: {
    spared: { text: '* Suor e sabão na mesma batalha. Pelo menos acabou rápido.', portrait: 'chara_amused' },
    killed: { text: '* Nem a limpeza do Woshua tira esse rastro agora.', portrait: 'chara_cold' },
  },
  vulkin_tsunderplane: {
    spared: { text: '* Um vulcão carente e um avião tímido. O CORE devia dar férias pra eles.', portrait: 'chara_amused' },
    killed: { text: '* Calor e turbulência encerrados.', portrait: 'chara_neutral' },
  },
  amalgamate_endogeny: {
    spared: { text: '* ...Você deu carinho pra algo que ninguém teve coragem de encarar. Boa, Frisk.', portrait: 'chara_neutral' },
    killed: { text: '* Nem a morte sabe direito o que fazer com aquilo.', portrait: 'chara_cold' },
  },
  moldbygg: {
    spared: { text: '* Paz viscosa no meio de Waterfall. Quem sou eu pra julgar.', portrait: 'chara_amused' },
    killed: { text: '* Só deixou mais umidade no chão.', portrait: 'chara_neutral' },
  },
};

export function getCharaComment(
  roomId: RoomId,
  roomLabel: string,
  route: 'pacifist' | 'neutral' | 'genocide',
  flags: StoryFlags,
  stats: PlayerStats,
  inventoryCount: number,
  seed: number
): CharaLine {
  // Conhecimento ESTRITAMENTE limitado ao que Frisk já vivenciou nesta run!
  const metBlue = Boolean(flags.blueFirstMet || flags.bridgeBrothersMet || flags.blueGrillbysDone);
  const metZack = Boolean(flags.bridgeBrothersMet || flags.zackBossDone || flags.zackOutcome !== 'none');
  const metUndyne = Boolean(flags.undyneAmbushDone || flags.undyneBossDone || flags.undyneOutcome !== 'none');
  const metAlphys = Boolean(flags.hotlandLabIntroDone || flags.quizShowDone || flags.hotlandCompleted);
  const metMettaton = Boolean(flags.quizShowDone || flags.cookingShowDone || flags.mettatonBossDone);
  const metToriel = Boolean(flags.torielMet);
  const inHotlandOrBeyond =
    roomId.startsWith('hotland_') ||
    roomId.startsWith('core_') ||
    roomId.startsWith('mtt_') ||
    roomId.startsWith('true_lab_') ||
    roomId.startsWith('new_home_') ||
    roomId === 'judgement_hall' ||
    roomId === 'throne_room' ||
    roomId === 'barrier_room' ||
    roomId === 'surface_overlook';

  const pool: CharaLine[] = [];

  // 1) Comentário específico da sala (prioridade alta, sem spoilers!)
  if (roomId === 'ruins_start') {
    pool.push({ text: '* Flores douradas amortecendo uma queda feia. O cheiro de pedra antiga não mudou... só essa rachadura estranha.', portrait: 'chara_neutral' });
  } else if (roomId === 'ruins_switches') {
    pool.push({ text: '* Botões marcados na parede. E ainda assim humanos conseguem errar a ordem.', portrait: 'chara_amused' });
  } else if (roomId === 'ruins_tree_courtyard') {
    pool.push({ text: '* Essa árvore seca nunca perde a última folha. Quase me lembra a sua teimosia.', portrait: 'chara_neutral' });
  } else if (roomId === 'toriel_home_kitchen') {
    if (flags.torielFlavorChoice === 'cinnamon') {
      pool.push({ text: '* Cheiro de canela pela casa inteira. Ela realmente prestou atenção... e ainda nenhuma barra de chocolate pra mim.', portrait: 'chara_amused' });
    } else if (flags.torielFlavorChoice === 'butterscotch') {
      pool.push({ text: '* Caramelo quente na cozinha inteira. Pelo menos alguém aqui escuta o que você responde.', portrait: 'chara_amused' });
    } else {
      pool.push({ text: '* Cheiro de canela, caramelo... e nenhuma barra de chocolate pra mim. Que injustiça.', portrait: 'chara_amused' });
    }
  } else if (roomId === 'toriel_home_hallway') {
    pool.push({ text: '* Um corredor comprido demais para tão pouca gente. Olha o espelho se quiser conferir quem ainda sobrou.', portrait: 'chara_neutral' });
  } else if (roomId === 'toriel_home_bedroom') {
    pool.push({ text: '* Uma cama quentinha esperando, mas você sempre prefere fuçar tudo antes.', portrait: 'chara_neutral' });
  } else if (roomId === 'toriel_home_toriel_room') {
    pool.push({ text: '* Um diário de caracóis, um cacto e um retrato quebrado. Tudo aqui tenta não lembrar de ontem.', portrait: 'chara_neutral' });
  } else if (roomId === 'toriel_home_garden') {
    pool.push({ text: '* Flores douradas bem cuidadas demais para um subsolo tão frio. Acho que tem algo brilhando ali no canto.', portrait: 'chara_amused' });
  } else if (roomId === 'ruins_overlook') {
    pool.push({ text: '* ...A antiga capital lá embaixo. Tão longe, e mesmo assim dá pra sentir o peso de todas as histórias que ficaram naquela cidade.', portrait: 'chara_neutral' });
  } else if (roomId === 'ruins_crack_chamber') {
    pool.push({ text: '* Uma câmara que nem devia existir dentro das paredes. Esse mundo está ficando mais estranho cada vez que você mexe nas fendas.', portrait: 'chara_cold' });
  } else if (roomId === 'vila_fds') {
    pool.push(
      route === 'genocide'
        ? { text: '* Uma vila inteira com as cortinas fechadas. Engraçado como todo mundo aprende a ficar quieto rápido.', portrait: 'chara_cold' }
        : { text: '* Casas diferentes, lanternas quentes e um canal subterrâneo. Finalmente um canto das Ruínas que não parece um corredor de pedra.', portrait: 'chara_amused' }
    );
  } else if (roomId === 'vila_house_froggit') {
    pool.push({ text: '* Um Froggit com lista de tarefas e chá quente. Se organização matasse, esse sapo seria invencível.', portrait: 'chara_amused' });
  } else if (roomId === 'vila_house_whimsun') {
    pool.push({ text: '* Cortinas de seda e silêncio gentil. Fala baixo aqui dentro, vai que a casa inteira resolve chorar.', portrait: 'chara_neutral' });
  } else if (roomId === 'vila_house_moldsmal') {
    pool.push({ text: '* Um toca-discos, pedrinhas e umidade. Minimalismo de gelatina — confesso que tem charme.', portrait: 'chara_amused' });
  } else if (roomId === 'vila_house_vegetoid') {
    pool.push({ text: '* Tudo aqui cheira a sopa verde e terra fresca. Eu continuo votando no chocolate.', portrait: 'chara_amused' });
  } else if (roomId === 'vila_house_loox') {
    pool.push({ text: '* Lentes, livros velhos e uma janela enorme. Até um olho gigante precisa de um lugar pra pensar.', portrait: 'chara_neutral' });
  } else if (roomId === 'mylady_living') {
    pool.push({ text: '* "Definitivamente não humana"... com uma auréola dourada flutuando na sala de estar. Adorei a audácia.', portrait: 'chara_amused' });
  } else if (roomId === 'mylady_kitchen') {
    pool.push({ text: '* Uma cozinha normal demais para o subsolo. Quase dá pra esquecer que estamos embaixo de uma montanha.', portrait: 'chara_neutral' });
  } else if (roomId === 'mylady_hallway') {
    pool.push({ text: '* Cada detalhe dessa casa parece alguém guardando carinho dentro das paredes.', portrait: 'chara_neutral' });
  } else if (roomId === 'mylady_bedroom') {
    pool.push({ text: '* Um quarto aconchegante e bem vivido. Se você perdeu um colar, sempre tem um jeito de deixar rastro.', portrait: 'chara_amused' });
  } else if (roomId === 'mylady_bathroom') {
    pool.push({ text: '* Pia, espelho e sabonete. Dá uma olhada boa antes de sair desistindo.', portrait: 'chara_neutral' });
  } else if (roomId === 'mylady_office') {
    pool.push({ text: '* Um escritório cheio de ideias rabiscadas e caixas bem guardadas. Quase me sinto lendo os bastidores desse lugar.', portrait: 'chara_amused' });
  } else if (roomId === 'snowdin_forest_entry') {
    pool.push(
      metBlue
        ? { text: '* Um galho quebrado e aquele lobo fingindo que só quer tirar um cochilo. Fica esperta.', portrait: 'chara_amused' }
        : { text: '* Neve fresca e silêncio demais. Esse galho no caminho não quebrou sozinho.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'snowdin_zack_gauntlet' && metZack) {
    pool.push({ text: '* O Zack colocou o coração inteiro nesse puzzle. Dá uma risada discreta se ele não ver.', portrait: 'chara_amused' });
  } else if (roomId === 'snowdin_grillbys') {
    pool.push(
      metBlue
        ? { text: '* Ketchup direto do vidro. E ainda dizem que os humanos é que têm hábitos estranhos.', portrait: 'chara_amused' }
        : { text: '* Um bar quentinho no meio da neve. Cheiro de fritura e conversa boa.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'snowdin_brothers_house' && metZack && metBlue) {
    pool.push({ text: '* Um quarto cheio de troféus de guarda, o outro cheio de contas não pagas. Combinação impecável.', portrait: 'chara_neutral' });
  } else if (roomId === 'snowdin_library') {
    pool.push(
      route === 'genocide'
        ? { text: '* Estantes cheias e nenhum leitor. Até o erro na placa parece mais triste agora.', portrait: 'chara_cold' }
        : { text: '* Finalmente um lugar que leva leitura a sério — mesmo com a placa escrita errado lá fora.', portrait: 'chara_amused' }
    );
  } else if (roomId === 'snowdin_frozen_river') {
    pool.push(
      Number(flags.snowdinFishCount ?? 0) > 0
        ? { text: '* Você realmente ficou pescando no meio do frio. Ao menos não mordeu a isca junto.', portrait: 'chara_amused' }
        : { text: '* Água gelada, um píer rangendo e zero pressa. Bem a cara de Snowdin.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'snowdin_secret_glade') {
    pool.push({ text: '* Uma clareira fora dos mapas. Quieta demais... gosto da paz, só não confio muito nessas fendas.', portrait: 'chara_neutral' });
  } else if (roomId === 'snowdin_zack_atelier') {
    pool.push(
      flags.zpWindAltSolved
        ? { text: '* Calibrar uma bússola ao contrário e ainda vencer o puzzle? Admiro a petulância.', portrait: 'chara_amused' }
        : route === 'genocide'
          ? { text: '* O pátio dos ventos está vazio. Nenhum aplauso dessa vez.', portrait: 'chara_cold' }
          : { text: '* Cata-ventos, discos e orgulho de recruta. Usa a cabeça antes de girar tudo.', portrait: 'chara_amused' }
    );
  } else if (roomId === 'snowdin_zack_outpost') {
    pool.push(
      flags.zpScaleAltSolved
        ? { text: '* Empilhar neve numa balança oficial de guarda... eu realmente precisava ver isso.', portrait: 'chara_amused' }
        : route === 'genocide'
          ? { text: '* Sinos parados e caixas frias. Silêncio absoluto.', portrait: 'chara_cold' }
          : { text: '* Três desafios seguidos só pra ele se exibir. Pelo menos nenhum deles é injusto.', portrait: 'chara_amused' }
    );
  } else if (roomId === 'waterfall_caverns') {
    pool.push({ text: '* Pedras úmidas e ecos distantes. Parece haver alguma passagem escondida por essas paredes.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_gerson_shop' && flags.gersonVisited) {
    pool.push({ text: '* O velho Gerson já viu guerras de verdade. Não ousa mentir na frente de quem sobreviveu a humanos.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_temmie_village') {
    pool.push({ text: '* "FACULDADI"... Eu juro que não aguento mais ouvir "hOI", mas respeito o espírito empreendedor.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_wish_cavern') {
    pool.push({ text: '* As pedras brilham como estrelas que nunca existiram. Até eu fico quieta aqui.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_piano_hall') {
    pool.push({ text: '* Um piano antigo no meio da chuva subterrânea. Tenta não desafinar tudo.', portrait: 'chara_amused' });
  } else if (roomId === 'gaster_limbo' && flags.gasterLimboVisited) {
    pool.push({ text: '* ...Que lugar desconfortável. O ar aqui parece fora de qualquer linha do tempo.', portrait: 'chara_cold' });
  } else if (roomId === 'hotland_lab') {
    pool.push(
      metAlphys
        ? { text: '* Ramen instantâneo, mangás e uma cientista em pânico. Um laboratório bem autêntico.', portrait: 'chara_amused' }
        : { text: '* Um laboratório cheio de telas piscando e pacotes de macarrão instantâneo. Cadê a dona?', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'hotland_vent_corridor') {
    pool.push({ text: '* Vapor quente demais. E olha bem pra quem você encontra por aqui — alguns nunca esquecem o próprio nome.', portrait: 'chara_amused' });
  } else if (roomId === 'mtt_resort_alley') {
    pool.push({ text: '* Duas adolescentes vendendo lixo chique atrás de um resort. Muito melhor do que qualquer shopping humano.', portrait: 'chara_amused' });
  } else if (roomId === 'core_crossroads') {
    pool.push({ text: '* Três relés energizando essa sala. Ligar todos deve destrancar alguma coisa lá ao norte.', portrait: 'chara_amused' });
  } else if (roomId === 'core_laser_bridge') {
    pool.push({ text: '* Lasers sincronizados e um terminal de override. Ou você desvia, ou usa a cabeça.', portrait: 'chara_neutral' });
  } else if (roomId === 'core_observatory' && metBlue) {
    pool.push({ text: '* Olha essas anotações... parece que até alguém que vive bocejando sente o peso de lembrar de tudo.', portrait: 'chara_neutral' });
  } else if (roomId === 'core_secret_vault') {
    pool.push({ text: '* Um arquivo secreto no coração do CORE. Cada linha sobre a rachadura me deixa ainda mais curiosa.', portrait: 'chara_amused' });
  } else if (roomId === 'true_lab_power') {
    pool.push({ text: '* Esse gerador alimenta mais arrependimento do que eletricidade.', portrait: 'chara_cold' });
  } else if (roomId === 'new_home_house') {
    pool.push({ text: '* Cada cômodo aqui parece esperar por alguém que nunca voltou.', portrait: 'chara_neutral' });
  } else if (roomId === 'new_home_basement_coffins') {
    pool.push({ text: '* Um deles tem meu nome. Fica à vontade pra encarar — já superei.', portrait: 'chara_cold' });
  } else if (roomId === 'judgement_hall') {
    pool.push(
      metBlue
        ? { text: '* Janelas douradas, poeira flutuando... e aquele lobo sabendo demais sobre cada passo seu.', portrait: 'chara_amused' }
        : { text: '* Janelas douradas e silêncio absoluto. Esse corredor tem cheiro de acerto de contas.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'throne_room') {
    pool.push({ text: '* Flores douradas crescendo debaixo dos pés do rei. Tudo termina onde começou.', portrait: 'chara_neutral' });
  } else if (roomId === 'ruins_mosaic_hall') {
    pool.push({ text: '* Mosaicos velhos tentando contar uma história que quase ninguém lembra direito.', portrait: 'chara_neutral' });
  } else if (roomId === 'snowdin_undyne_house') {
    pool.push(
      metUndyne
        ? { text: '* Só o posto de treino da Guarda em Snowdin. A casa de verdade dela fica em Blook Acres, perto da água.', portrait: 'chara_neutral' }
        : { text: '* Um posto cheio de marcas de lança e zero panelas. Claramente é só pra treino.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'waterfall_shyren_stage') {
    pool.push({ text: '* Acústica de caverna. Se alguém cantar direito aqui, até a pedra presta atenção.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_river_crossing') {
    pool.push({ text: '* Água corrente e uma balsa de madeira. Relaxa... só não cai da borda.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_mushroom_maze') {
    pool.push({ text: '* Cogumelos que ligam quando você toca. Pelo menos dá pra enxergar o próprio pé.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_secret_chamber') {
    pool.push({ text: '* ...Você realmente foi parar atrás da cachoeira. Admiro quem procura onde ninguém olha.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_chase_crystals') {
    pool.push({
      text: route === 'genocide'
        ? '* Cristais partidos no caminho. Ela corre mais rápido quando sente medo.'
        : '* Corredores estreitos e lanças voando. Olhe bem antes de atravessar cada abertura.',
      portrait: route === 'genocide' ? 'chara_cold' : 'chara_neutral',
    });
  } else if (roomId === 'waterfall_chase_platforms') {
    pool.push({
      text: route === 'genocide'
        ? '* Passarela rangendo sobre o abismo. Não escorregue agora.'
        : '* Essas tábuas vibram antes de ceder. Escolha o tempo certo ou pegue o desvio.',
      portrait: route === 'genocide' ? 'chara_cold' : 'chara_neutral',
    });
  } else if (roomId === 'waterfall_chase_bridge') {
    pool.push({
      text: route === 'genocide'
        ? '* A ponte inteira vibra. Ela não vai abrir espaço dessa vez.'
        : '* Um passo em falso aqui molha bastante. Os juncos nas laterais ajudam a respirar.',
      portrait: route === 'genocide' ? 'chara_cold' : 'chara_neutral',
    });
  } else if (roomId === 'waterfall_chase_ravine') {
    pool.push({ text: '* Um desfiladeiro estreito e lanças no ar. Excelente lugar pra não tropeçar.', portrait: 'chara_cold' });
  } else if (roomId === 'waterfall_blook_acres') {
    pool.push({ text: '* Um bairro calmo demais no fundo da caverna. Quase dá vontade de ficar quieto.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_snail_farm') {
    pool.push({ text: '* Corrida de caracóis. A emoção mais lenta de todo o Subsolo.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_undyne_house') {
    pool.push(
      metUndyne
        ? { text: '* A casa de verdade da Undyne. Metade quartel da Guarda, metade cozinha prestes a virar lenda urbana.', portrait: 'chara_amused' }
        : { text: '* Casa com cheiro de ferro, macarrão queimado e gente determinada.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'waterfall_undyne_kitchen') {
    pool.push({ text: '* Uma cozinha reforçada para sobreviver a quem cozinha como quem luta.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_undyne_dining') {
    pool.push({ text: '* Quatro cadeiras e uma mesa simples. Quase dá pra esquecer o resto do Subsolo.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_undyne_bedroom') {
    pool.push({ text: '* Bem mais calmo aqui dentro. Até capitães precisam de um canto sem armadura.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_undyne_training') {
    pool.push({ text: '* Marcas de lança por todo lado. Excelente lugar pra testar reflexos.', portrait: 'chara_amused' });
  } else if (roomId === 'waterfall_echo_grotto') {
    pool.push({ text: '* Esses cristais repetem até o silêncio. Cuidado com o que sussurra por aqui.', portrait: 'chara_neutral' });
  } else if (roomId === 'waterfall_napsta_house') {
    pool.push({ text: '* Finalmente um lugar com boa música e zero vontade de socializar. Me senti em casa.', portrait: 'chara_amused' });
  } else if (roomId === 'hotland_lab_annex') {
    pool.push(
      metAlphys
        ? { text: '* Um anexo trancado debaixo do laboratório. Todo cientista esconde o que mais dá medo.', portrait: 'chara_neutral' }
        : { text: '* Uma sala limpa demais perto de tanta bagunça. Estranho.', portrait: 'chara_neutral' }
    );
  } else if (roomId === 'new_home_garden_memory') {
    pool.push({ text: '* As flores douradas daqui parecem bem mais quietas do que as lá do começo. O tempo pesa.', portrait: 'chara_neutral' });
  } else if (roomId === 'new_home_library') {
    pool.push({ text: '* Arquivos reais cheios de boas intenções e decisões difíceis. Leitura leve pra um fim de jornada.', portrait: 'chara_amused' });
  } else if (roomId === 'surface_overlook') {
    pool.push({ text: '* ...Que céu irritante. Brilhante demais. Pelo menos os monstros gostaram.', portrait: 'chara_neutral' });
  }

  // 2) Último inimigo enfrentado — SOMENTE enquanto Frisk ainda estiver na região daquele inimigo!
  // (Evita Chara comentar sobre Muffet no CORE ou sobre Froggit em Snowdin.)
  const enemyRegion: Record<string, string> = {
    froggit: 'ruins', whimsun: 'ruins', moldsmal: 'ruins', loox: 'ruins', vegetoid: 'ruins', napstablook: 'ruins', froggit_whimsun: 'ruins',
    snowdrake: 'snowdin', chilldrake: 'snowdin', icecap: 'snowdin', doggo: 'snowdin', lesser_dog: 'snowdin', dogamy_dogaressa: 'snowdin', greater_dog: 'snowdin', snowdrake_icecap: 'snowdin',
    aaron: 'waterfall', woshua: 'waterfall', moldbygg: 'waterfall', shyren: 'waterfall', mad_dummy: 'waterfall', aaron_woshua: 'waterfall',
    vulkin: 'hotland', tsunderplane: 'hotland', pyrope: 'hotland', royal_guards: 'hotland', muffet_boss: 'hotland', vulkin_tsunderplane: 'hotland',
    final_froggit: 'core', knight_knight: 'core', madjick: 'core',
    amalgamate_endogeny: 'true_lab',
  };
  const currentRegion =
    roomId.startsWith('ruins_') ||
    roomId.startsWith('toriel_home_') ||
    roomId.startsWith('vila_') ||
    roomId.startsWith('mylady_')
      ? 'ruins'
      : roomId.startsWith('snowdin_')
      ? 'snowdin'
      : roomId.startsWith('waterfall_')
      ? 'waterfall'
      : roomId.startsWith('core_')
      ? 'core'
      : roomId.startsWith('true_lab_')
      ? 'true_lab'
      : roomId.startsWith('hotland_') || roomId.startsWith('mtt_')
      ? 'hotland'
      : 'other';
  if (flags.lastEnemyId && ENEMY_COMMENTS[flags.lastEnemyId] && enemyRegion[flags.lastEnemyId] === currentRegion) {
    const ec = ENEMY_COMMENTS[flags.lastEnemyId];
    if (flags.lastEnemyOutcome === 'killed') pool.push(ec.killed);
    else if (flags.lastEnemyOutcome === 'spared') pool.push(ec.spared);
  }

  // 3) Reações estritamente baseadas em marcos já alcançados
  if (metToriel && flags.torielOutcome === 'killed') {
    pool.push({ text: '* Ela tentou te segurar pelo braço e não durou muito. Humanos aprendem rápido a cortar laços.', portrait: 'chara_cold' });
  } else if (metToriel && flags.torielOutcome === 'spared') {
    pool.push({ text: '* Você deixou Toriel para trás sem um arranhão. Ela provavelmente ainda está preocupada com você.', portrait: 'chara_neutral' });
  }
  if (metZack && flags.zackOutcome === 'killed') {
    pool.push({ text: '* O cachecol vermelho parou de esvoaçar. Até o silêncio da neve ficou mais pesado.', portrait: 'chara_cold' });
  } else if (metZack && flags.zackOutcome === 'spared') {
    pool.push({ text: '* Zack acha que vocês viraram grandes aliados em tempo recorde. Ele tem um coração grande demais.', portrait: 'chara_amused' });
  }
  if (metUndyne && flags.undyneOutcome === 'killed') {
    pool.push({ text: '* A capitã se recusou a cair... e mesmo assim você empurrou mais fundo.', portrait: 'chara_cold' });
  } else if (metUndyne && flags.undyneOutcome === 'spared' && metBlue) {
    pool.push({ text: '* A Undyne finge que é toda aço, mas fica desconcertada toda vez que mencionam o Blue.', portrait: 'chara_amused' });
  }
  if (metMettaton && flags.mettatonOutcome === 'killed') {
    pool.push({ text: '* O show acabou no meio da música. A audiência teria ficado furiosa.', portrait: 'chara_cold' });
  } else if (metMettaton && flags.mettatonOutcome === 'spared') {
    pool.push({ text: '* Mettaton EX quase roubou a cena inteira. Admito: o drama valeu.', portrait: 'chara_amused' });
  }
  if (flags.alphysFanficRead && metAlphys) {
    pool.push({ text: '* Sério que você leu o caderno secreto da Alphys? Eu ainda tô rindo daquela cena dramática.', portrait: 'chara_amused' });
  }
  if (flags.blueUndyneDateDone && metBlue && metUndyne) {
    pool.push({ text: '* O encontro no terraço... finalmente alguém parou de enrolar nesse subsolo.', portrait: 'chara_amused' });
  }
  if (flags.gasterLimboVisited) {
    pool.push({ text: '* Aquele homem no limbo me deu calafrios... e ele ainda trapaceia no xadrez.', portrait: 'chara_cold' });
  }
  if (flags.gersonVisited) {
    pool.push({ text: '* Gerson conhece histórias que nem os livros dos humanos têm coragem de guardar.', portrait: 'chara_neutral' });
  }
  if (flags.clamGirlMet) {
    pool.push({ text: '* Aquela criatura-concha falou de "outra realidade"... não gosto quando mexem no roteiro.', portrait: 'chara_cold' });
  }
  if (flags.coreConduitsSolved && inHotlandOrBeyond) {
    pool.push({ text: '* Você realmente ligou todos os relés do CORE. E dizem que eu é que sou curiosa.', portrait: 'chara_amused' });
  }
  if (currentRegion === 'ruins') {
    if (flags.ruinsOverlookSeen && roomId === 'ruins_overlook') {
      pool.push({ text: '* Acho que até eu poderia ficar olhando essas luzes distantes mais um minuto.', portrait: 'chara_neutral' });
    }
    if (flags.ruinsCrackSecretFound) {
      pool.push({ text: '* Um pedaço de mundo que tentou se esconder atrás da pedra. Só não fica cutucando demais.', portrait: 'chara_cold' });
    }
    if (flags.basementSecretFound) {
      pool.push({ text: '* ...Aquele tijolo solto no porão. Algumas lembranças a Toriel prefere guardar longe dos olhos.', portrait: 'chara_neutral' });
    }
    if (flags.spiderWebSecretFound) {
      pool.push({ text: '* Até as aranhas sabem retribuir gentileza melhor do que metade da superfície.', portrait: 'chara_amused' });
    }
    if (flags.myLadyNecklaceFound && !flags.myLadyKeyReceived) {
      pool.push({ text: '* O colar está no bolso. Bora devolver logo pra "não-humana" antes que ela dê outra desculpa pra auréola.', portrait: 'chara_amused' });
    } else if (flags.myLadyKeyReceived && !flags.myLadyChainUnlocked) {
      pool.push({ text: '* A chave da corrente já tá na sua mão. Toriel deve estar quase surtando de esperar.', portrait: 'chara_amused' });
    }
    if (flags.ruinsLeafSolved && flags.ruinsPillarsSolved && flags.switchesSolved && flags.sparesCount >= 3 && flags.killsCount === 0) {
      pool.push({ text: '* Todos os puzzles resolvidos e ninguém virou poeira ainda. Eu admito: isso é bem raro.', portrait: 'chara_amused' });
    } else if (flags.killsCount > 0 && flags.killsCount < 3 && flags.sparesCount > 0) {
      pool.push({ text: '* Um pouco de gentileza, um pouco de poeira. Decide logo que tipo de história você quer contar aqui embaixo.', portrait: 'chara_neutral' });
    }
  }

  // 4) Estado atual (HP, arma, inventário) — nunca menciona personagens desconhecidos!
  if (stats.hp <= Math.max(4, Math.floor(stats.maxHp * 0.35))) {
    pool.push({ text: `* Ei, ${stats.hp}/${stats.maxHp} de HP? Come alguma coisa antes que eu fique sem companhia.`, portrait: 'chara_cold' });
  }
  if (stats.weaponId === 'real_knife' || stats.weaponId === 'worn_dagger') {
    pool.push({ text: '* Ótima escolha de lâmina. Leve, silenciosa... e muito nostálgica.', portrait: 'chara_amused' });
  } else if (stats.weaponId === 'toy_knife') {
    pool.push({ text: '* Uma faca de plástico. Bem, é o que tem pra começar.', portrait: 'chara_neutral' });
  } else if (stats.weaponId === 'burnt_pan') {
    pool.push({ text: '* Uma frigideira queimada. Nada diz "diplomacia" como panela de ferro.', portrait: 'chara_amused' });
  } else if (stats.weaponId === 'torn_notebook') {
    pool.push({ text: '* Rabiscos velhos de batalha. Cheira a pó de caverna e memórias.', portrait: 'chara_neutral' });
  }
  if (inventoryCount === 0) {
    pool.push({ text: '* Inventário vazio. Se a coisa apertar, vai ter que confiar só nos reflexos.', portrait: 'chara_neutral' });
  }
  if (flags.droppedItemsJson && flags.droppedItemsJson !== '[]') {
    pool.push({ text: '* Deixando itens pelo chão? Depois não reclama se eu comer o que sobrar.', portrait: 'chara_amused' });
  }

  // 5) Tom geral da rota (sempre sem spoilers!)
  if (pool.length === 0) {
    if (route === 'genocide') {
      pool.push(
        { text: `* (${roomLabel}) Silencioso... do jeito que humanos barulhentos nunca sabem ficar.`, portrait: 'chara_amused' },
        { text: '* Olha só você, tão eficiente. Continua assim se quiser ver até onde vai.', portrait: 'chara_cold' }
      );
    } else if (route === 'pacifist') {
      pool.push(
        { text: `* (${roomLabel}) Todo esse cuidado com os monstros... ainda bem que não são humanos.`, portrait: 'chara_amused' },
        { text: '* Se encontrar chocolate por aí, lembra de mim. Não tô brincando.', portrait: 'chara_neutral' }
      );
    } else {
      pool.push(
        { text: `* (${roomLabel}) Meio-termo sempre deixa todo mundo mais nervoso. Eu aprovo o caos leve.`, portrait: 'chara_amused' },
        { text: '* Vamos ver o que você escolhe na próxima esquina.', portrait: 'chara_neutral' }
      );
    }
  }

  return pool[Math.abs(seed) % pool.length];
}
