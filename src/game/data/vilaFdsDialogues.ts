import { DialogueLine, StoryFlags } from '../types';
import { getStoryRouteTone } from '../rules';
import {
  countSparedVilaResidents,
  getRuinsChainState,
  hasRuinsActNote,
  isMyLadyEventActive,
  isNeutralLooseChain,
} from '../vilaFds';
import { MY_LADY_GENOCIDE_DOOR_MESSAGE } from '../genocideBattles';

export function getVilaFdsEventDialogue(
  eventId: string,
  flags: StoryFlags
): DialogueLine[] | null {
  const tone = getStoryRouteTone(flags);

  switch (eventId) {
    // === 3.2 VISTA DA ANTIGA CAPITAL ===
    case 'inspect_overlook_view':
      return [
        {
          text: '* Você olha pela luneta em direção ao abismo distante.',
          voice: 'narrator',
        },
        {
          text: '* Além das muralhas roxas das Ruínas, centenas de telhados e torres silenciosas se estendem sob o teto da caverna. Pequenas luzes âmbar cintilam lá embaixo como brasas antigas.',
          voice: 'narrator',
        },
        {
          text: '* Por um segundo, você sente o peso de um reino inteiro que um dia coube naquela paisagem.',
          voice: 'narrator',
          onCompleteAction: flags.ruinsOverlookSeen ? undefined : 'mark_ruins_overlook_seen',
        },
        ...(flags.ruinsOverlookSeen
          ? []
          : [
              {
                text: '* ...Não se impressiona fácil, né? Nem eu. Mas confesso: essa cidade sempre pareceu grande demais pra ficar escondida debaixo de uma montanha.',
                speaker: 'Chara' as const,
                portrait: 'chara_neutral' as const,
                voice: 'chara' as const,
              },
            ]),
      ];

    case 'inspect_overlook_bench':
      return [
        {
          text: '* Um banco de pedra polido por gerações que vinham só olhar as luzes lá embaixo em silêncio.',
          voice: 'narrator',
        },
        ...(tone === 'pacifist'
          ? [
              {
                text: '* Ainda dá para ouvir um vento suave subindo do vale. Um bom lugar para respirar antes de continuar.',
                voice: 'narrator' as const,
              },
            ]
          : []),
      ];

    case 'inspect_overlook_plaque':
      return [
        {
          text: '* Uma lápide de pedra antiga, com letras gastas pelo tempo: "Quando o silêncio cresceu nas Ruínas, ainda assim acendemos lanternas para o vale."',
          voice: 'narrator',
        },
      ];

    case 'inspect_overlook_flowers':
      return [
        {
          text: '* Pequenas flores douradas nascem na fresta da sacada, voltadas para o brilho distante da cidade.',
          voice: 'narrator',
        },
      ];

    // === 3.3 FENDA SILENCIOSA (MISTÉRIO DAS RACHADURAS) ===
    case 'inspect_crack_chamber_core':
      return [
        {
          text: '* Um rasgo imóvel flutua no centro da sala. Não é frio nem quente — apenas ausente, como o espaço entre duas frases apagadas.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Há riscos finos no chão ao redor, como se alguém tivesse tentado medir o tamanho de algo que continua mudando.',
          voice: 'narrator',
        },
        {
          text: '* ...Não gosto daqui. Parece que a parede está tentando lembrar de uma cena que nunca aconteceu direito.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'inspect_crack_echo_note':
      return [
        {
          text: '* Uma lasca de pedra lisa traz três palavras arranhadas com pressa: "NÃO FORCE O..." — o restante se desfez em poeira púrpura.',
          voice: 'narrator',
        },
        {
          text: '* Mesmo aqui dentro, o ar cheira levemente a ozônio.',
          voice: 'narrator',
        },
      ];

    case 'collect_crack_secret':
      if (flags.ruinsCrackSecretFound) {
        return [
          {
            text: '* Apenas o eco suave da fenda permanece no lugar.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Preso entre duas camadas de pedra rachada, você encontra um pequeno estilhaço translúcido e algumas moedas antigas caídas fora do tempo.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Você encontrou 20G e um Doce de Monstro estranhamente fresco!',
          voice: 'narrator',
          onCompleteAction: 'collect_ruins_crack_secret',
        },
        {
          text: '* Achou tesouro numa rachadura do universo? Claro que achou. Curiosidade humana nunca tem limite.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    // === 3.5 DETALHES DA VENDA DAS ARANHAS ===
    case 'inspect_spider_jar':
      return [
        {
          text: '* Um pote de vidro cheio de moedas de vários tamanhos e teias organizadas por cor. Um bilhete diz: "Cada moeda ajuda uma prima a atravessar o frio!"',
          voice: 'narrator',
        },
        ...(flags.spiderBought
          ? [
              {
                text: '* Sua última moeda repousa bem no topo, abraçada por uma aranhinha sonolenta.',
                voice: 'narrator' as const,
              },
            ]
          : []),
      ];

    case 'inspect_spider_notice':
      if (tone === 'genocide') {
        return [
          {
            text: '* O quadro de seda está quase vazio. Um aviso apressado pende torto: "Fomos embora por hoje."',
            voice: 'narrator',
          },
        ];
      }
      if (!flags.spiderWebSecretFound && flags.spiderBought) {
        return [
          {
            text: '* Por trás do quadro de preços há um envelope de seda amarrado com carinho: "Para clientes de coração doce — recado da nossa tia lá onde faz calor: obrigada por apoiar o comércio!"',
            voice: 'narrator',
          },
          {
            text: '* Caiu uma moedinha de agradecimento de dentro do laço! (+5G)',
            voice: 'narrator',
            onCompleteAction: 'collect_spider_web_secret',
          },
        ];
      }
      return [
        {
          text: '* Um pequeno quadro feito de teia firme exibe desenhos caprichados de rosquinhas, canecas de cidra e uma seta rabiscada: "Obrigada por não pisar na bancada!"',
          voice: 'narrator',
        },
      ];

    // === 3.6 SEGREDO NO PORÃO ===
    case 'inspect_basement_loose_brick':
      if (flags.basementSecretFound) {
        return [
          {
            text: '* O tijolo solto volta ao lugar devagar. Dentro do pequeno nicho continuam o desenho desbotado e a flor prensada.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Um tijolo da parede norte cede ao seu toque. Atrás dele há um pequeno nicho escuro, quase esquecido pela poeira.',
          voice: 'narrator',
        },
        {
          text: '* Dentro repousam uma flor dourada prensada entre páginas gastas e um desenho infantil feito a giz de cera: duas mãos pequenas sob uma árvore de folhas vermelhas.',
          voice: 'narrator',
        },
        {
          text: '* No verso, com uma letra delicada e trêmula, alguém escreveu: "Se eu não souber deixá-los partir, que ao menos saibam que foram amados."',
          voice: 'narrator',
          onCompleteAction: 'mark_basement_secret_found',
        },
        {
          text: '* ...Não fica olhando pra isso por muito tempo. Ela não gostaria que você encontrasse esse canto.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    // === 4.1 CORRENTE DO PÁTIO DA CASA DE TORIEL ===
    case 'inspect_courtyard_chain': {
      const state = getRuinsChainState(flags);
      if (state === 'broken') {
        return [
          {
            text: '* Os elos de ferro estão partidos no chão de pedra. Nenhuma chave será necessária.',
            voice: 'narrator',
          },
          {
            text: '* E ainda achavam que uma corrente ia segurar você.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
          },
        ];
      }
      if (state === 'unlocked') {
        return [
          {
            text: '* A corrente já está solta. O caminho para a casa de Toriel está livre.',
            voice: 'narrator',
          },
        ];
      }
      if (flags.myLadyKeyReceived) {
        return [
          {
            text: '* Você segura a chave delicada entregue por My Lady diante do cadeado das correntes.',
            voice: 'narrator',
            choices: [
              {
                label: 'Destrancar as correntes',
                triggerAction: 'unlock_courtyard_chain',
              },
              {
                label: 'Ainda não',
              },
            ],
          },
        ];
      }
      if (isNeutralLooseChain(flags)) {
        return [
          {
            text: '* Correntes pesadas cruzam a passagem para a casa de Toriel, mas um dos elos parece frouxo e enferrujado.',
            voice: 'narrator',
          },
          {
            text: '* Há um caminho iluminado a oeste que leva até a Vila FDS — talvez alguém lá tenha a chave... ou você pode forçar o elo solto.',
            voice: 'narrator',
            choices: [
              {
                label: 'Forçar o elo solto',
                triggerAction: 'force_neutral_chain',
              },
              {
                label: 'Explorar a Vila FDS primeiro',
              },
            ],
          },
        ];
      }
      return [
        {
          text: '* Pesadas correntes de ferro trancam a passagem para a casa de Toriel. Não cedem por mais que você puxe.',
          voice: 'narrator',
        },
        {
          text: '* A oeste, um caminho de paralelepípedos e lanternas quentes se abre entre as rochas: a placa aponta para a Vila FDS.',
          voice: 'narrator',
        },
        {
          text: '* Parece que o atalho acabou. Vamos dar uma olhada nessa vila ali do lado.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];
    }

    // === 4.2 VILA FDS (ÁREA EXTERNA) ===
    case 'vila_fds_arrival':
      if (tone === 'genocide') {
        return [
          {
            text: '* As lanternas da Vila FDS piscam fracas em uma rua completamente deserta.',
            voice: 'narrator',
          },
          {
            text: '* Nenhuma porta se abre. Só o som do canal ecoa entre as pedras.',
            voice: 'narrator',
          },
        ];
      }
      {
        const sparedCount = countSparedVilaResidents(flags);
        return [
          {
            text: '* Uma pequena vila escondida sob as raízes das Ruínas se abre à sua frente: pontes de madeira, um canal calmo, lanternas quentes e casas feitas sob medida para cada morador.',
            voice: 'narrator',
          },
          {
            text:
              sparedCount > 0
                ? '* Você sente um alívio inesperado — alguns rostos conhecidos moram bem por aqui.'
                : '* Lá no extremo oeste, uma casa diferente de todas as outras chama sua atenção com seu telhado acolhedor e janelas iluminadas.',
            voice: 'narrator',
          },
        ];
      }

    case 'inspect_vila_sign':
      return [
        {
          text: '* "Bem-vinda à Vila FDS! Ao oeste: Casa de My Lady. Ao redor da praça: nossos vizinhos das Ruínas. Cuide bem das flores!"',
          voice: 'narrator',
        },
        ...(tone === 'genocide'
          ? [
              {
                text: '* Alguém riscou a palavra "Bem-vinda" às pressas.',
                voice: 'narrator' as const,
              },
            ]
          : []),
      ];

    case 'inspect_vila_fountain':
      if (tone === 'genocide') {
        return [
          {
            text: '* A fonte está parada. A água turva reflete apenas janelas fechadas e uma rua completamente vazia.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Uma fonte pequena de pedra onde a água do canal borbulha devagar. Algumas moedas douradas brilham no fundo.',
          voice: 'narrator',
        },
        ...(tone === 'pacifist'
          ? [
              {
                text: '* Você quase ouve o som das lanternas balançando com o vento suave da vila.',
                voice: 'narrator' as const,
              },
            ]
          : []),
      ];

    case 'inspect_ghost_mailbox':
      return [
        {
          text: '* Uma caixa de correio pintada de azul-claro com o bilhete: "Mudei para perto das cachoeiras em Waterfall para ouvir o eco... se incomodei, desculpa mesmo..."',
          voice: 'narrator',
        },
        {
          text: '* Há um pequeno adesivo de fone de ouvido colado na lateral.',
          voice: 'narrator',
        },
      ];

    case 'inspect_vila_bench':
      if (tone === 'genocide') {
        return [
          {
            text: '* Um banco vazio voltado para o canal silencioso. Ninguém veio descansar aqui hoje.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Um banco de madeira voltado para o canal. Alguém esqueceu um cachimbo de bolhas e uma folha dobrada em forma de barquinho.',
          voice: 'narrator',
        },
      ];

    case 'inspect_vila_lantern':
      if (tone === 'genocide') {
        return [
          {
            text: '* Uma lanterna de ferro apagada. O vidro frio balança devagar com o vento morto da vila.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Uma lanterna de ferro que irradia uma luz âmbar acolhedora, mantendo a vila quente mesmo longe da superfície.',
          voice: 'narrator',
        },
      ];

    case 'save_point_vila_fds':
      return [
        {
          text: '* O murmúrio do canal e as janelas acesas da Vila FDS tornam as Ruínas menos solitárias. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    // === 4.3 CASAS DOS MONSTROS POUPADOS ===
    // --- Casa do Froggit ---
    case 'talk_vila_froggit': {
      const threatened = hasRuinsActNote(flags, 'froggit', 'threaten');
      const complimented = hasRuinsActNote(flags, 'froggit', 'compliment');
      if (threatened && !complimented) {
        return [
          {
            text: '* Ribbit... (Ah! É você, humana! Confesso que tomei um susto lá atrás com aquela sua cara séria...)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (Mas você não me machucou, então... quer um pouco de chá? Ainda estou tentando não tremer com a xícara.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ribbit, ribbit! (Entra, entra! Desculpa a bagunça, eu estava lustando minha melhor xícara de cerâmica.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
        {
          text: complimented
            ? '* (Ainda estou corado por causa daquele elogio à minha postura! Anotei no meu caderno para nunca esquecer.)'
            : '* (Fora dos corredores da Toriel a gente gosta mesmo é de tomar chá calmo e anotar recados. Se vir a My Lady lá no oeste, diga que mandei um ribbit!)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
      ];
    }
    case 'inspect_froggit_hammock':
      return [{ text: '* Uma rede verde trançada com folhas secas. Do tamanho exato de um sapo cansado depois de vigiar o corredor.', voice: 'narrator' }];
    case 'inspect_froggit_tea':
      return [{ text: '* Uma mesinha baixa com duas xícaras minúsculas — uma cheia de chá de ervas das Ruínas, outra cheia de vapor perfumado.', voice: 'narrator' }];
    case 'inspect_froggit_notes':
      return [{ text: '* Um quadro cheio de lembretes: "1. Elogiar posture. 2. Avisar sobre botões amarelos. 3. Regar musgo da entrada. 4. Não engolir moscas de visita."', voice: 'narrator' }];
    case 'inspect_froggit_jar':
      return [{ text: '* Um pote de vidro tapado com rolha furada. Faz um zumbidinho educado quando você balança perto.', voice: 'narrator' }];
    case 'inspect_froggit_plant':
      return [{ text: '* Uma plantinha de sombra com uma gota de água descansando na folha. Parece feliz.', voice: 'narrator' }];

    // --- Casa da Whimsun ---
    case 'talk_vila_whimsun': {
      const consoled = hasRuinsActNote(flags, 'whimsun', 'console');
      return [
        {
          text: '* O-oi... você entrou mesmo... desculpa se o vento da porta assustou você.',
          speaker: 'Whimsun',
          portrait: 'whimsun_npc',
          voice: 'monster',
        },
        {
          text: consoled
            ? '* Obrigada por não ter rido quando eu chorei lá atrás. Suas palavras realmente me ajudaram a voltar para casa em paz.'
            : '* Eu adoro ler poesia aqui perto do abajur. Ninguém grita comigo aqui dentro.',
          speaker: 'Whimsun',
          portrait: 'whimsun_npc',
          voice: 'monster',
        },
      ];
    }
    case 'inspect_whimsun_bed':
      return [{ text: '* Uma cama tão macia que parece feita de nuvens de seda e poeira de flor.', voice: 'narrator' }];
    case 'inspect_whimsun_books':
      return [{ text: '* Cadernos de poemas curtos: "Como pedir desculpa em 12 passos", "Pétalas ao vento" e "Por que asas tremem".', voice: 'narrator' }];
    case 'inspect_whimsun_vase':
      return [{ text: '* Flores claras com pétalas quase translúcidas. Elas brilham quando você respira perto.', voice: 'narrator' }];
    case 'inspect_whimsun_lamp':
      return [{ text: '* Um abajur de papel bem leve. Qualquer sopro faz a luz dançar pela parede.', voice: 'narrator' }];
    case 'inspect_whimsun_tea':
      return [{ text: '* Uma bandeja com chá de camomila morninho e dois biscoitos bem pequenos.', voice: 'narrator' }];

    // --- Gruta da Moldsmal ---
    case 'talk_vila_moldsmal': {
      const imitated = hasRuinsActNote(flags, 'moldsmal', 'imitate');
      const flirted = hasRuinsActNote(flags, 'moldsmal', 'flirt');
      return [
        {
          text: '* *blorp... blorp...* (Moldsmal balança no compasso calmo da água.)',
          speaker: 'Moldsmal',
          portrait: 'moldsmal_npc',
          voice: 'monster',
        },
        {
          text: imitated
            ? '* *blorp!* (Ela reconhece você na hora e dá uma reboladinha acolhedora, toda orgulhosa!)'
            : flirted
              ? '* *bloooorp~* (A gelatina cora levemente em tom de limão e faz bolhinhas felizes.)'
              : '* *blorp.* (Ela parece perfeitamente contente só ouvindo música e descansando na própria poça.)',
          speaker: 'Moldsmal',
          portrait: 'moldsmal_npc',
          voice: 'monster',
        },
      ];
    }
    case 'inspect_moldsmal_vinyl':
      return [{ text: '* Uma vitrola velha girando devagar. Toca só um ruído quentinho de gotas d’água e acordes muito suaves.', voice: 'narrator' }];
    case 'inspect_moldsmal_pebbles':
      return [{ text: '* Um banco de madeira úmida com uma coleção impeccável de seixos lisinhos organizados do mais claro ao mais escuro.', voice: 'narrator' }];
    case 'inspect_moldsmal_bubbles':
      return [{ text: '* Um vidro cheio de água com sabão de limão. As bolhas nunca parecem estourar rápido aqui.', voice: 'narrator' }];
    case 'inspect_moldsmal_water':
      return [{ text: '* Um regador usado exclusivamente para manter as poças da sala na umidade perfeita.', voice: 'narrator' }];

    // --- Estufa do Vegetoid ---
    case 'talk_vila_vegetoid': {
      const devoured = hasRuinsActNote(flags, 'vegetoid', 'devour');
      const dinner = hasRuinsActNote(flags, 'vegetoid', 'dinner');
      return [
        {
          text: '* Ah! Uma visita com postura saudável! Fico feliz que tenha encontrado a estufa.',
          speaker: 'Vegetoid',
          portrait: 'vegetoid_npc',
          voice: 'monster',
        },
        {
          text: devoured
            ? '* Ainda lembro da sua pressa na hora de aceitar minha refeição... hahaha! Pelo menos comeu verduras direitinho!'
            : dinner
              ? '* Você pegou minha refeição verde sem reclamar! Hoje estou preparando uma sopa especial com ervas frescas.'
              : '* Lembre-se: coma suas verduras e beba água enquanto explora as Ruínas!',
          speaker: 'Vegetoid',
          portrait: 'vegetoid_npc',
          voice: 'monster',
        },
      ];
    }
    case 'inspect_vegetoid_soup':
      return [{ text: '* Uma panela borbulhando com sopa de legumes, tomilho e algo que cheira surpreendentemente delicioso.', voice: 'narrator' }];
    case 'inspect_vegetoid_pantry':
      return [{ text: '* Prateleiras cheias de temperos secos, sementes e uma placa firme: "ZERO DOCES ARTIFICIAIS NESTA CASA."', voice: 'narrator' }];
    case 'inspect_vegetoid_planter':
      return [{ text: '* Cenourinhas jovens brotando sob a luz úmida da estufa. Alguém canta para elas todos os dias.', voice: 'narrator' }];
    case 'inspect_vegetoid_herbs':
      return [{ text: '* Vasos de hortelã, manjericão e salsa com plaquinhas manuscritas cuidadosas.', voice: 'narrator' }];
    case 'inspect_vegetoid_can':
      return [{ text: '* Um regador de latão polido até brilhar.', voice: 'narrator' }];

    // --- Torre de Loox ---
    case 'talk_vila_loox': {
      const provoked = hasRuinsActNote(flags, 'loox', 'pick_on');
      return [
        {
          text: '* ...Oh. Você encontrou minha torre. Pode entrar, desde que mantenha os modos.',
          speaker: 'Loox',
          portrait: 'loox_npc',
          voice: 'monster',
        },
        {
          text: provoked
            ? '* Ainda me lembro daquela provocação lá nas Ruínas... mas você acabou recuando e respeitando meu espaço. Eu reconheço isso.'
            : '* Quase todo mundo só sabe fazer piada sobre o meu olho. Obrigado por simplesmente conversar comigo como gente normal.',
          speaker: 'Loox',
          portrait: 'loox_npc',
          voice: 'monster',
        },
      ];
    }
    case 'inspect_loox_window':
      return [{ text: '* Uma janela alta em arco com vitral circular. A luz roxa das Ruínas entra por ela desenhando um anel no tapete.', voice: 'narrator' }];
    case 'inspect_loox_lenses':
      return [{ text: '* Flanela macia, frascos de solução para limpeza e três monóculos de reserva alinhados com precisão milimétrica.', voice: 'narrator' }];
    case 'inspect_loox_books':
      return [{ text: '* Livros de astronomia antiga, geometria de anéis e etiqueta: "Como responder perguntas óbvias com dignidade".', voice: 'narrator' }];
    case 'inspect_loox_chair':
      return [{ text: '* Uma poltrona de veludo roxo com a marca exata de alguém que lê até tarde.', voice: 'narrator' }];
    case 'inspect_loox_chess':
      return [{ text: '* Uma mesa de xadrez com as peças no meio de uma partida silenciosa contra o próprio espelho.', voice: 'narrator' }];

    // === 5. CASA DE MY LADY (6 CÔMODOS + PUZZLE DO COLAR) ===
    case 'talk_mylady': {
      if (tone === 'genocide') {
        return [{ text: `* ${MY_LADY_GENOCIDE_DOOR_MESSAGE}`, voice: 'narrator' }];
      }
      if (!isMyLadyEventActive(flags)) {
        return [{ text: '* A sala está silenciosa demais.', voice: 'narrator' }];
      }
      if (flags.myLadyKeyReceived) {
        return [
          {
            text: '* Ei! Conseguiu abrir aquelas correntes lá no pátio da Toriel?',
            speaker: 'My Lady',
            portrait: 'mylady_happy',
            voice: 'mylady',
          },
          {
            text: '* Pode voltar aqui quando quiser tomar um café e fingir comigo que eu sou só uma criatura mística totalmente comum! Haha!',
            speaker: 'My Lady',
            portrait: 'mylady_smug',
            voice: 'mylady',
          },
        ];
      }
      if (flags.myLadyNecklaceFound) {
        return [
          {
            text: '* ESPERA... esse brilho... VOCÊ ACHOU!!',
            speaker: 'My Lady',
            portrait: 'mylady_happy',
            voice: 'mylady',
          },
          {
            text: '* Oh, obrigada, obrigada de verdade! Minha esposa ia rir por uma semana inteira se descobrisse que eu perdi ele de novo.',
            speaker: 'My Lady',
            portrait: 'mylady_warm',
            voice: 'mylady',
          },
          {
            text: '* Ela sempre me salva de perder minhas coisas... e, bom, às vezes parece que ela segura esse mundo inteiro no lugar só com café e paciência.',
            speaker: 'My Lady',
            portrait: 'mylady_smug',
            voice: 'mylady',
          },
          {
            text: '* Como prometido: aqui está a chave das correntes do pátio! Boa sorte lá na casa da Toriel, tá?',
            speaker: 'My Lady',
            portrait: 'mylady_happy',
            voice: 'mylady',
            onCompleteAction: 'give_mylady_key',
          },
          {
            text: '* (...Ela tem uma auréola brilhando em cima da cabeça e ainda jura que não é humana. Olha, eu respeito o comprometimento.)',
            speaker: 'Chara',
            portrait: 'chara_amused',
            voice: 'chara',
          },
        ];
      }
      if (!flags.myLadyMet) {
        return [
          {
            text: '* Oh! Uma visita! Pode entrar, pode entrar — só não repara no café em cima da mesa.',
            speaker: 'My Lady',
            portrait: 'mylady_warm',
            voice: 'mylady',
          },
          {
            text: '* Você deve estar me olhando estranho, né? Ah, já sei! Não se preocupa: eu NÃO sou humana, tá? Nada a ver!',
            speaker: 'My Lady',
            portrait: 'mylady_smug',
            voice: 'mylady',
          },
          {
            text: '* Olha só isso aqui em cima — tá vendo? Uma auréola! Monstro? Anjo? Criatura totalmente comum do subsolo! Zero humana!',
            speaker: 'My Lady',
            portrait: 'mylady_happy',
            voice: 'mylady',
          },
          {
            text: '* (...Frisk, eu tô me segurando pra não rir. Ela tem literalmente uma sala de estar de novela e um abajur igual aos lá de cima.)',
            speaker: 'Chara',
            portrait: 'chara_amused',
            voice: 'chara',
          },
          {
            text: '* ...Ai, na verdade, você caiu numa hora meio bagunçada. Eu perdi um colar muito importante — foi minha esposa que me deu.',
            speaker: 'My Lady',
            portrait: 'mylady_worried',
            voice: 'mylady',
          },
          {
            text: '* Ele significa tudo pra mim. E se você me ajudar a achar ele pela casa, eu te dou a chave que abre aquelas correntes lá da passagem pra casa da Toriel!',
            speaker: 'My Lady',
            portrait: 'mylady_warm',
            voice: 'mylady',
            onCompleteAction: 'start_mylady_quest',
          },
        ];
      }
      // Progressive hints when player talks to My Lady again while searching
      if (flags.myLadyBathroomClue) {
        return [
          {
            text: '* Ela achou o colar perto da pia e guardou no escritório?! Ai, típica dela... salva minha vida toda vez!',
            speaker: 'My Lady',
            portrait: 'mylady_happy',
            voice: 'mylady',
          },
          {
            text: '* Dá uma olhada na caixinha de veludo do lado da mesa lá no escritório — é só seguir pelo corredor à direita!',
            speaker: 'My Lady',
            portrait: 'mylady_warm',
            voice: 'mylady',
          },
        ];
      }
      const hintStep = Number(flags.myLadyHintLevel ?? 0);
      if (hintStep === 0) {
        return [
          {
            text: '* Ainda não achou? Hmm... deixa eu pensar! Eu sempre tiro o colar quando vou mexer com água ou antes de dormir.',
            speaker: 'My Lady',
            portrait: 'mylady_worried',
            voice: 'mylady',
            onCompleteAction: 'advance_mylady_hint',
          },
          {
            text: '* Dá uma olhada na cozinha à esquerda e no corredor à direita — lá tem acesso pro quarto, pro banheiro e pro escritório!',
            speaker: 'My Lady',
            portrait: 'mylady_warm',
            voice: 'mylady',
          },
        ];
      }
      return [
        {
          text: '* Minha esposa costuma deixar bilhetinhos quando arruma as minhas bagunças... se eu deixei perto de alguma pia, olha lá no banheiro!',
          speaker: 'My Lady',
          portrait: 'mylady_warm',
          voice: 'mylady',
        },
        {
          text: '* E se ela guardou num lugar seguro, provavelmente foi lá no escritório onde ela passa a noite toda desenhando... quero dizer, trabalhando!',
          speaker: 'My Lady',
          portrait: 'mylady_smug',
          voice: 'mylady',
        },
      ];
    }

    // Sala de estar
    case 'inspect_mylady_sofa':
      return [{ text: '* Um sofá incrivelmente macio com uma manta dobrada e uma almofada em forma de estrela. Você nunca viu um sofá tão "não humano".', voice: 'narrator' }];
    case 'inspect_mylady_tv':
      return [{ text: '* Uma televisão ligada no mudo mostrando uma tela de título em pixel art... espera, não. É só um jogo retrô pausado numa caverna roxa.', voice: 'narrator' }];
    case 'inspect_mylady_photo':
      return [
        {
          text: '* Um porta-retrato acolhedor mostra My Lady rindo abraçada com uma mulher sorridente. No pescoço de My Lady brilha um delicado colar com pingente de coração-estrela.',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_photo_seen',
        },
        {
          text: '* No verso da foto está escrito: "Para o meu pedacinho de paz em qualquer realidade."',
          voice: 'narrator',
        },
      ];
    case 'inspect_mylady_books':
      return [{ text: '* Cadernos grossos cheios de esboços de mapas, listas de diálogos e histórias de aventura. Em um marcador rosa se lê: "NÃO ESQUECER O COLAR PERTO DA PIA".', voice: 'narrator' }];
    case 'inspect_mylady_lamp':
      return [{ text: '* Uma luminária de chão com luz dourada quente. Parece aquecer a sala inteira.', voice: 'narrator' }];
    case 'inspect_mylady_coffee_table':
      return [{ text: '* Uma caneca morna com café doce e um biscoito meio comido. Do lado, um porta-copos com desenho de coração.', voice: 'narrator' }];
    case 'inspect_mylady_plant':
      return [{ text: '* Um vasinho muito bem cuidado — tem até um adesivo escrito "NÃO SOU HUMANO, SOU UMA PLANTA".', voice: 'narrator' }];

    // Cozinha
    case 'inspect_mylady_stove':
      return [{ text: '* Um fogão moderno e limpo. Há um pano de prato bordado com pequenos anjinhos.', voice: 'narrator' }];
    case 'inspect_mylady_fridge':
      return [
        {
          text: '* A geladeira está coberta de ímãs e bilhetinhos carinhosos. Um deles chama atenção: "Não esquece de almoçar e para de mexer nas rachaduras do mapa às 3h da manhã. — Sua esposa ♥"',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_kitchen_clue',
        },
        {
          text: '* ...Aham. Tudo totalmente normal nessa casa.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];
    case 'inspect_mylady_kitchen_sink':
      return [
        {
          text: '* Pratos limpos secando no escorredor. Nenhum sinal do colar aqui — você lembra de ter visto apenas a espuma ainda fresca.',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_kitchen_clue',
        },
      ];
    case 'inspect_mylady_pantry':
      return [{ text: '* Café, canela, chocolate meio amargo, biscoitos e... uma caixa etiquetada "COMBUSTÍVEL DE MADRUGADA".', voice: 'narrator' }];
    case 'inspect_mylady_kitchen_window':
      return [{ text: '* Pela janela dá para ver o jardim florido e as lanternas quentes da Vila FDS lá fora.', voice: 'narrator' }];
    case 'inspect_mylady_dining_table':
      return [{ text: '* Duas canecas combinando descansam na mesa: uma diz "My Lady", a outra tem uma estrelinha dourada desenhada à mão.', voice: 'narrator' }];
    case 'inspect_mylady_kitchen_flowers':
      return [{ text: '* Um buquê fresco em um jarro de vidro — claramente escolhido com muito carinho.', voice: 'narrator' }];

    // Corredor
    case 'inspect_mylady_hall_mirror':
      return [
        {
          text: '* Você se olha no espelho do corredor. Ao fundo, um quadro de flores douradas e uma porta bem organizada deixam o lar acolhedor.',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_hallway_clue',
        },
      ];
    case 'inspect_mylady_hall_painting':
      return [{ text: '* Um quadro colorido de uma paisagem calma. A moldura tem um pequeno coração riscado no canto inferior direito.', voice: 'narrator' }];
    case 'inspect_mylady_key_dish':
      return [
        {
          text: '* Um pratinho de cerâmica para chaves. Dentro há um post-it dobrado: "Se sumir de novo, olha perto da pia do banheiro ou na gaveta do escritório!"',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_hallway_clue',
        },
      ];
    case 'inspect_mylady_hall_vase':
      return [{ text: '* Flores claras que deixam o corredor perfumado.', voice: 'narrator' }];

    // Quarto Principal
    case 'inspect_mylady_bed':
      return [{ text: '* Uma cama de casal espaçosa e perfeitamente confortável, com dois travesseiros macios e uma colcha quentinha.', voice: 'narrator' }];
    case 'inspect_mylady_wardrobe':
      return [{ text: '* Casacos em tons suaves, suéteres aconchegantes e uma jaqueta um pouco maior cheirando a café e lar.', voice: 'narrator' }];
    case 'inspect_mylady_dresser':
      return [
        {
          text: '* O porta-joias sobre a cômoda está aberto... mas vazio. Dentro resta apenas um papelzinho: "Tirei antes de entrar no banheiro — preciso lembrar de nunca deixar perto do ralo."',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_bedroom_clue',
        },
      ];
    case 'inspect_mylady_nightstand':
      return [{ text: '* Um abajur quentinho e um caderno fechado com um marcador de estrela dourada. Na capa diz: "Ideias boas para não esquecer".', voice: 'narrator' }];
    case 'inspect_mylady_bed_frame':
      return [{ text: '* Um rascunho emoldurado de duas mãos dadas cercadas por estrelinhas: "Nossa melhor história juntas."', voice: 'narrator' }];
    case 'inspect_mylady_bed_chest':
      return [{ text: '* Cobertores extras e uma caixinha cheia de cartas antigas bem guardadas.', voice: 'narrator' }];

    // Banheiro
    case 'inspect_mylady_tub':
      return [{ text: '* Uma banheira clara com toalhas dobradas em tons pastéis e um patinho de borracha com uma minúscula auréola desenhada de caneta.', voice: 'narrator' }];
    case 'inspect_mylady_bath_sink':
      return [
        {
          text: '* Bem ao lado da torneira há uma marquinha redonda na poeira fina — exatamente o formato de um colar apoiado ali há pouco tempo!',
          voice: 'narrator',
          onCompleteAction: 'mark_mylady_bathroom_clue',
        },
        {
          text: '* Um bilhetinho preso no canto do espelho diz: "Amor, achei seu colar perto do ralo de novo! Guardei na caixinha de veludo no escritório pra ficar seguro. — Sua esposa ♥"',
          voice: 'narrator',
        },
      ];
    case 'inspect_mylady_laundry':
      return [{ text: '* Uma cesta organizada de roupas macias. Só cheiro de amaciante — nenhum pingente perdido aqui dentro.', voice: 'narrator' }];
    case 'inspect_mylady_bath_shelf':
      return [{ text: '* Frascos perfumados e um sabonete em forma de florzinha.', voice: 'narrator' }];

    // Escritório / Ateliê
    case 'inspect_mylady_desk':
      return [
        {
          text: '* Uma escrivaninha cheia de anotações e dois monitores acesos. Numa tela há um rascunho de sprites em pixel art de uma vila iluminada; na outra, um bloco de notas cheio de falas riscadas e corações.',
          voice: 'narrator',
        },
        {
          text: '* ...Espera. Aquela tela ali parece... deixa pra lá. Melhor não mexer nos arquivos de quem cria as coisas.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'inspect_mylady_whiteboard':
      return [
        {
          text: '* Um quadro branco cheio de setas coloridas e lembretes: "1. Dar casa pros monstros poupados. 2. Consertar as rachaduras (talvez). 3. Fazer a My Lady admitir que parece humana (impossível)."',
          voice: 'narrator',
        },
      ];
    case 'inspect_mylady_office_books':
      return [{ text: '* Pastas grossas rotuladas por capítulo, folhas de música rascunhadas e um caderninho escondido atrás delas: "Coisas que eu amo na My Lady". Você fecha com cuidado e sorri.', voice: 'narrator' }];
    case 'inspect_mylady_office_coffee':
      return [{ text: '* Uma garrafa térmica quase cheia ao lado de um bloco de post-its em forma de estrela.', voice: 'narrator' }];
    case 'inspect_mylady_office_frame':
      return [{ text: '* Um desenho fofo emoldurado de uma anjinha de cabelo curtinho meio loiro segurando uma caneca de café. Assinado no canto com um coração-estrela.', voice: 'narrator' }];
    case 'inspect_mylady_necklace_box':
      if (!isMyLadyEventActive(flags)) {
        return [{ text: '* Uma caixinha de veludo fechada. Melhor deixá-la em paz.', voice: 'narrator' }];
      }
      if (flags.myLadyNecklaceFound) {
        return [{ text: '* A caixinha de veludo agora está vazia. O colar já está em segurança com você.', voice: 'narrator' }];
      }
      if (!flags.myLadyQuestStarted) {
        return [
          {
            text: '* Uma caixinha de veludo delicada repousa ao lado da escrivaninha. Melhor conversar com a dona da casa antes de mexer nas coisas dela.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você abre a caixinha de veludo com cuidado... lá dentro brilha um lindo colar com pingente de coração-estrela!',
          voice: 'narrator',
        },
        {
          text: flags.myLadyBathroomClue
            ? '* Exatamente como o bilhete no banheiro disse — a esposa de My Lady guardou ele aqui para não cair no ralo!'
            : '* Há um bilhetinho dobrado embaixo dele: "Guardei longe da pia do banheiro pra não perder no ralo. — Sua esposa ♥"',
          voice: 'narrator',
          onCompleteAction: 'collect_mylady_necklace',
        },
        {
          text: '* Achado! Agora devolve logo pra "não humana" antes que ela perca até a auréola.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    default:
      return null;
  }
}
