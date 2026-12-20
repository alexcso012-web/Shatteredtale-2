import { getKilledKeyCharacters, getSparedKeyCharacters, getStoryRouteTone, isFerryDestinationUnlocked } from '../rules';
import { DialogueLine, StoryFlags } from '../types';
import { getWaterfallV34Dialogue } from './waterfallV34Dialogues';
import {
  GERSON_GENOCIDE_DIALOGUE_LINES,
  KID_MONSTER_GENOCIDE_EXTRA_LINES,
  KID_MONSTER_GENOCIDE_FIRST_LINES,
  KID_MONSTER_GENOCIDE_UNDYING_LINES,
  KID_MONSTER_GENOCIDE_ZACK_DEAD_LINES,
  UNDYNE_GENOCIDE_INTRO_LINES,
} from '../genocideBattles';

export function getWaterfallEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const v34 = getWaterfallV34Dialogue(eventId, flags);
  if (v34) return v34;
  const routeTone = getStoryRouteTone(flags);
  const seen = Number(flags[`seen_${eventId}`] ?? 0);
  switch (eventId) {
    // =========================================================================
    // BLUE & ZACK'S HOUSE IN SNOWDIN + KITCHEN COOKING MINI-EVENT
    // =========================================================================
    case 'sign_town_brothers_house':
      return [
        {
          text: '* "Casa de Blue & Zack — Se encontrar uma meia perdida no teto, não encoste. Faz parte do sistema de segurança."',
          voice: 'narrator',
        },
      ];

    case 'inspect_house_fridge':
      return [
        {
          text: '* Uma geladeira impecavelmente organizada pelo Zack: potes etiquetados, molho de tomate caseiro... e três frascos de ketchup escondidos atrás do alface.',
          voice: 'narrator',
        },
      ];

    case 'inspect_house_sink':
      return [
        {
          text: '* Louça lavada e empilhada por tamanho. Um bilhete diz: "BLUE, O CONCEITO DE PIA NÃO É DECORAÇÃO."',
          voice: 'narrator',
        },
      ];

    case 'inspect_house_couch':
      return [
        {
          text: '* Um sofá azul bem afundado no canto esquerdo. Cheira a soneca prolongada e pelo de lobo.',
          voice: 'narrator',
        },
      ];

    case 'inspect_house_pet_rock':
      return [
        {
          text: '* Sobre a mesinha há uma pedra com polvilho colorido em cima. O cartão do Zack diz: "ALIMENTAR DUAS VEZES AO DIA".',
          voice: 'narrator',
        },
      ];

    case 'inspect_blue_bed':
      return [
        {
          text: '* O quarto do Blue. Um colchão desarrumado cercado por cadernos amassados, fones quebrados e um casaco reserva.',
          voice: 'narrator',
        },
      ];

    case 'inspect_blue_notes':
      return [
        {
          text: '* Anotações técnicas antigas com equações de física e assinatura: "Pesquisa Real — Supervisor: B. Natsuki / Assistente: Alphys".',
          voice: 'narrator',
        },
        {
          text: '* Na margem, um rabisco pequeno da Alphys diz: "Volta pro laboratório quando puder, chefe... tá estranho trabalhar sem você."',
          voice: 'narrator',
        },
        {
          text: '* ...Cientista Real? Aquele preguiçoso de pantufas? Esse universo realmente resolveu improvisar.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_blue_lab_blueprint':
      return [
        {
          text: '* Uma planta de laboratório dobrada no chão com marcas leves de giz azul e um esboço de escudo geométrico.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'inspect_zack_bed':
      return [
        {
          text: '* O quarto do Zack. Cama esticada com dobras militares, cachecol extra dobrado e uma estrela de papel colada na cabeceira.',
          voice: 'narrator',
        },
      ];

    case 'inspect_zack_manual':
      return [
        {
          text: '* "Guia de Treinamento da Guarda Real — Anotações da Capitã Undyne!" Há post-its em quase todas as páginas.',
          voice: 'narrator',
        },
        {
          text: '* Em uma página está sublinhado três vezes: "NUNCA DESISTIR! CORRER CONTRA O VENTO! PROTEGER QUEM VOCÊ AMA!"',
          voice: 'narrator',
        },
      ];

    case 'inspect_zack_guard_corner':
      return [
        {
          text: '* Uma foto antiga emoldurada: Undyne jovem sorrindo confiante, Zack imitando a pose dela e Blue bocejando num banco de parque atrás dos dois.',
          voice: 'narrator',
        },
      ];

    case 'talk_blue_house_post_cooking':
      return [
        {
          text:
            flags.cookingQuality === 'perfect'
              ? '* tá bom, tenho que admitir... esse macarrão de vocês ficou assustadoramente bom. só não conta pro zack que eu repeti escondido.'
              : '* sobrevivi ao experimento culinário de vocês dois. honestamente, já passei por batalhas menos arriscadas.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text:
            flags.undyneOutcome === 'killed'
              ? '* ...waterfall ficou quieta demais sem ela. não quero fingir que nada aconteceu.'
              : flags.undyneOutcome === 'spared'
                ? '* pelo menos você e a undyne resolveram as coisas sem virar pó. isso já é raro por aqui.'
                : '* ...se for descer fundo por waterfall, fica de olho na undyne. ela parece toda durona com a armadura, mas... se importa mais do que deixa transparecer.',
          speaker: 'Blue Natsuki',
          portrait: flags.undyneOutcome === 'killed' ? 'blue_serious' : 'blue_calm',
          voice: 'blue',
        },
      ];

    case 'zack_kitchen_cooking': {
      if (flags.zackOutcome === 'killed') {
        return [
          {
            text: '* A cozinha está silenciosa. Uma panela vazia descansa sobre o fogão desligado.',
            voice: 'narrator',
          },
          {
            text: '* ...Ninguém veio cozinhar hoje. Bem, menos barulho para a gente.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
          },
        ];
      }
      if (flags.cookingEventDone) {
        return [
          {
            text: '* Humana! Que ótimo ver você por aqui de novo! O Blue fingiu que não gostou, mas limpou o prato inteiro do nosso macarrão!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
          {
            text: '* ei. eu tava só economizando louça pro meu irmão dedicado não ter que lavar dois pratos.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
          {
            text: '* Pode contar com essa cozinha sempre que precisar descansar antes de continuar por Waterfall!',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* HUMANA! Você veio visitar a nossa casa! Bem-vinda à Residência Oficial da Dupla Natsuki!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* Eu ia preparar um macarrão especial para o Blue—ele anda dormindo mal ultimamente e sempre pula as refeições se eu não insistir.',
          speaker: 'Zack',
          portrait: 'zack_determined',
          voice: 'zack',
        },
        {
          text: '* Quer cozinhar comigo?! A Capitã Undyne disse que trabalho em equipe deixa qualquer prato 200% mais heroico! Qual base devemos usar primeiro?',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          choices: [
            {
              label: 'Molho de tomate clássico e manjericão',
              triggerAction: 'cook_step_classic',
            },
            {
              label: 'Misturar especiarias misteriosas + ketchup!',
              triggerAction: 'cook_step_chaos',
            },
            {
              label: 'Talvez outra hora',
            },
          ],
        },
      ];
    }

    case 'cooking_stage_2_classic':
      return [
        {
          text: '* Excelente escolha, parceira! Agora o fogo: devemos mexer devagar para apurar o sabor ou aumentar no máximo?',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
          choices: [
            {
              label: 'Mexer devagar em fogo baixo',
              triggerAction: 'finish_cooking_perfect',
            },
            {
              label: 'TURBINAR O FOGÃO AO MÁXIMO!',
              triggerAction: 'finish_cooking_chaotic',
            },
          ],
        },
      ];

    case 'cooking_stage_2_chaos':
      return [
        {
          text: '* OOH, OUSADIA CULINÁRIA! A panela está borbulhando em neon! Qual o toque final, chefe?',
          speaker: 'Zack',
          portrait: 'zack_shocked',
          voice: 'zack',
          choices: [
            {
              label: 'Equilibrar com manteiga e sal',
              triggerAction: 'finish_cooking_perfect',
            },
            {
              label: 'Jogar mais queijo e agitar tudo!',
              triggerAction: 'finish_cooking_chaotic',
            },
          ],
        },
      ];

    case 'cooking_finale_perfect':
      return [
        {
          text: '* O aroma quente de massa fresca e ervas preenche toda a sala de estar.',
          voice: 'narrator',
        },
        {
          text: '* zack... quanto tempo ainda falta pra isso? o cheiro tá bom demais pra ser só fachada de treino.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* BLUE! Acabamos de terminar! A humana ajudou em cada passo — senta aí antes que esfrie!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* valeu, pivete. e zack... obrigado por lembrar de mim, como sempre. ...só não espera que eu elogie em voz alta de novo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* Zack embrulhou uma porção especial para a sua viagem! Você recebeu [Macarrão do Zack] (+32 HP).',
          voice: 'narrator',
        },
      ];

    case 'cooking_finale_chaotic':
      return [
        {
          text: '* CLANG! PUF! Uma nuvem de vapor vermelho sobe quase até o teto antes de assentarem o prato no balcão!',
          voice: 'narrator',
        },
        {
          text: '* ...zack. por que a panela tá soltando fumaça roxa? quanto tempo ainda falta pro almoço ou devo chamar o corpo de bombeiros?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_anxious',
          voice: 'blue',
        },
        {
          text: '* É TEMPERO DE DETERMINAÇÃO, IRMÃO! E olha—sobrou uma porção inteira com energia concentrada para a humana levar!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: '* surpreendentemente... não tá ruim. só não deixa a undyne saber que vocês quase derreteram a coifa. valeus, dupla.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* Você recebeu [Macarrão do Zack] (+32 HP)!',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // ACT 3: WATERFALL — ENTRY, KID MONSTER & PUZZLES
    // =========================================================================
    case 'inspect_waterfall_gate_sign':
      return [
        {
          text: '* Placa de Fronteira: "Ao norte: As Cavernas de Waterfall. Cuidado com poças fundas e lanças patrulheiras."',
          voice: 'narrator',
        },
      ];

    case 'waterfall_entry_intro': {
      const floweyLine: DialogueLine =
        routeTone === 'genocide'
          ? {
              text: '* ...A poeira de Snowdin ainda está grudada nos seus sapatos, não é? H-heh... a Capitã da Guarda Real não vai ficar parada te olhando. ...Só não olhe pra mim com essa cara.',
              speaker: 'Flowey',
              portrait: 'flowey_hesitant',
              voice: 'flowey',
              glitch: true,
            }
          : routeTone === 'neutral'
            ? {
                text:
                  flags.zackOutcome === 'killed'
                    ? '* Snowdin inteira ficou muda depois do que você fez com o Zack. Acha mesmo que a Undyne não ouviu os ecos até aqui?'
                    : '* Algumas escolhas duras lá atrás, outras misericordiosas... Que bagunça interessante. Quero ver como a Undyne decide lidar com você.',
                speaker: 'Flowey',
                portrait: 'flowey_wicked',
                voice: 'flowey',
              }
            : {
                text: '* Aproveite o brilho bonitinho enquanto pode, Frisk. Aqui a capitã da Guarda Real não é nada gentil igual ao irmãozinho esquelético lá atrás.',
                speaker: 'Flowey',
                portrait: 'flowey_smug',
                voice: 'flowey',
              };
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* As cavernas de Waterfall parecem anormalmente silenciosas. Até o som da cachoeira soa distante sob um ar pesado.'
              : '* A brisa gelada de Snowdin dá lugar ao som contínuo de quedas d\'água e ao brilho azulado de cogumelos e cristais.',
          voice: 'narrator',
          onCompleteAction: 'mark_waterfall_entered',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* Cavernas molhadas, ecos curtos... e uma guarda real pronta para testar se essa determinação continua afiada.'
              : '* Ah, Waterfall. Pedras molhadas, ecos dramáticos e segredos que ninguém pediu para ouvir.',
          speaker: 'Chara',
          portrait: routeTone === 'genocide' ? 'chara_cold' : 'chara_neutral',
          voice: 'chara',
        },
        floweyLine,
      ];
    }

    case 'save_waterfall_entry':
      return [
        {
          text: '* O som rítmico da cachoeira ecoa pelas cavernas azuis. Você sente a curiosidade guiar seus passos. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_wf_cascade':
      return [
        {
          text: flags.wfSecretChamberFound
            ? '* A cortina d\'água se abriu levemente, revelando um vão estreito de pedra seca.'
            : '* Água luminosa despenca do teto da caverna. O eco aqui soa oco... como se a queda d\'água fosse apenas uma cortina.',
          voice: 'narrator',
        },
      ];

    case 'inspect_wf_mushroom':
      return [
        {
          text: '* Um cogumelo bioluminescente. Ao tocar seu chapéu, ele pisca suavemente no ritmo das gotas.',
          voice: 'narrator',
        },
      ];

    case 'inspect_wf_crystal':
      return [
        {
          text: '* Um cristal antigo incrustado na rocha. Seu brilho reflete pequenas estrelas no teto escuro.',
          voice: 'narrator',
        },
      ];

    case 'inspect_waterfall_entry_crack':
      return [
        {
          text: '* Uma fissura arroxeada vibra discretamente perto da água. Até os ecos parecem hesitar ao passar por ela.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'echo_entry_flower':
      return [
        {
          text: '* Você se inclina perto da Flor Ecoante. Ela sussurra com uma voz energética:',
          voice: 'narrator',
        },
        {
          text: '* "Zack! Para de tentar pular a cachoeira inteira de armadura, você vai enferrujar antes do turno! ...E Blue, acorda dessa pedra!"',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'undyne',
        },
      ];

    case 'echo_caverns_flower':
      return [
        {
          text: '* A Flor Ecoante repete baixinho: "Se ao menos pudéssemos ver o céu de verdade um dia... estrelas reais acima da água."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'echo_piano_hint':
      return [
        {
          text: '* A Flor Ecoante canta quatro notas cristalinas: "Leste... Oeste... Norte... e por fim o Sul. Quando as quatro cantam juntas, a pedra cede."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'inspect_wf_piano_statue':
      return [
        {
          text: flags.wfPianoSolved
            ? '* A estátua molhada parece sorrir sob a luz dos cristais. A barreira ao leste está aberta.'
            : '* Uma estátua antiga coberta pela água da caverna. Quatro placas de nota cercam sua base: Norte, Leste, Oeste e Sul.',
          voice: 'narrator',
        },
      ];

    case 'wf_note_1':
      return [{ text: '* Você toca a nota do NORTE (Dó agudo).', voice: 'narrator', onCompleteAction: 'press_wf_note_1' }];
    case 'wf_note_2':
      return [{ text: '* Você toca a nota do LESTE (Mi suave).', voice: 'narrator', onCompleteAction: 'press_wf_note_2' }];
    case 'wf_note_3':
      return [{ text: '* Você toca a nota do OESTE (Sol profundo).', voice: 'narrator', onCompleteAction: 'press_wf_note_3' }];
    case 'wf_note_4':
      return [{ text: '* Você toca a nota do SUL (Si cristalino).', voice: 'narrator', onCompleteAction: 'press_wf_note_4' }];

    case 'sign_wf_history':
      return [
        {
          text: '* Inscrição antiga: "Flores Ecoantes guardam as últimas palavras ditas perto delas. Escolha bem o que deixa para trás."',
          voice: 'narrator',
        },
      ];

    case 'kid_first_meeting':
      if (routeTone === 'genocide') {
        const lines: DialogueLine[] = [
          ...KID_MONSTER_GENOCIDE_FIRST_LINES.map((l) => ({ ...l })),
          ...KID_MONSTER_GENOCIDE_EXTRA_LINES.map((l) => ({ ...l })),
        ];
        if (lines.length > 0) {
          lines[lines.length - 1] = {
            ...lines[lines.length - 1],
            onCompleteAction: 'complete_kid_meeting',
          };
        }
        return lines;
      }
      return [
        {
          text: '* Opa! Cuidado aí—WHOA!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
        {
          text: '* ...Hehe, caí de cara no chão de novo! Ei, você não é daqui, né? Tenta descobrir onde fica o melhor lugar pra ver a UNDYNE?!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
        {
          text:
            flags.zackOutcome === 'killed'
              ? '* Estranho... o Zack costumava aparecer por aqui pra treinar com a Undyne toda semana, mas hoje ninguém viu ele. A Undyne pareceu bem séria hoje cedo...'
              : '* Ela virou capitã da Guarda Real faz só uns meses, mas todo mundo já respeita ela! Eu vi ela no parque treinando com o Zack — e o Blue cochilando num banco atrás!',
          speaker: 'Kid Monster',
          portrait: flags.zackOutcome === 'killed' ? 'kid_worried' : 'kid_excited',
          voice: 'kid',
        },
        {
          text: '* Ei! Vamos juntos até a ponte das Sementes! Se a Undyne aparecer patrulhando, a gente vê de camarote!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
          onCompleteAction: 'complete_kid_meeting',
        },
      ];

    case 'sign_bridge_seeds':
      return [
        {
          text: '* "Sementes-Ponte: Quando plantadas perto do rio, alinham-se formando uma passagem firme sobre a correnteza. Colete as 4 sementes da margem."',
          voice: 'narrator',
        },
      ];

    case 'echo_seeds_flower':
      return [
        {
          text: '* "Você sabia? Até as coisas mais quietas da caverna florescem quando encontram o caminho certo."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'place_seed_1':
      return [
        {
          text: '* Você pegou a 1ª Semente-Ponte e a lançou nas águas rasas. Ela se alinha junto à margem!',
          voice: 'narrator',
          onCompleteAction: 'collect_bridge_seed_1',
        },
      ];

    case 'place_seed_2':
      return [
        {
          text: '* Você pegou a 2ª Semente-Ponte! Os brotos luminosos começam a se conectar sobre a correnteza.',
          voice: 'narrator',
          onCompleteAction: 'collect_bridge_seed_2',
        },
      ];

    case 'place_seed_3':
      return [
        {
          text: '* Você pegou a 3ª Semente-Ponte! Falta pouco para completar a travessia.',
          voice: 'narrator',
          onCompleteAction: 'collect_bridge_seed_3',
        },
      ];

    case 'place_seed_4':
      return [
        {
          text: '* Você pegou a 4ª Semente-Ponte!',
          voice: 'narrator',
          onCompleteAction: 'collect_bridge_seed_4',
        },
      ];

    case 'pickup_ballet_shoes':
      return [
        {
          text: '* Escondidas entre os juncos brilhantes, você encontra [Sapatilhas de Balé] (+6 ATK quando equipadas)!',
          voice: 'narrator',
          onCompleteAction: 'collect_ballet_shoes',
        },
      ];

    case 'undyne_tall_grass_ambush':
      if (flags.undyneAmbushDone || Number(flags['seen_undyne_tall_grass_ambush'] ?? 0) > 0) {
        return getWaterfallEventDialogue('talk_undyne_ambush_followup', flags);
      }
      return [
        {
          text: '* VZAP! Uma lança azul brilhante atravessa o juncal a centímetros dos seus pés!',
          voice: 'narrator',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* Parada aí mesmo! Eu senti o cheiro da poeira antes mesmo de você cruzar a divisa de Snowdin!'
              : flags.zackOutcome === 'killed'
                ? '* Parada aí! O Zack não voltou da patrulha hoje... e tudo aponta direto para você!'
                : '* Parada aí mesmo! Eu ouvi passos pesados demais para serem só dos monstros daqui.',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* NGAHHH!! Se acha que vou deixar você varrer Waterfall do mapa igual fez lá atrás, pode esquecer!'
              : '* NGAHHH!! Então a humana de quem todo mundo em Snowdin andava falando finalmente desceu para Waterfall!',
          speaker: 'Undyne',
          portrait: routeTone === 'genocide' ? 'undyne_fierce' : 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* U-UNDYNE?! Você é ainda mais incrível de perto!!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
        {
          text: '* ...Ei, garoto? O que você está fazendo no meio desse mato úmido?! Saia de perto da humana antes que se machuque!',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* ...Tsc. Sai daqui AGORA, garoto! Eu não vou lutar com uma criança no meio do fogo cruzado. E você, humana... eu vou te caçar no topo da cachoeira!'
              : '* ...Tsc. Não vou fazer uma cena na frente de uma criança que me admira. Mas não ache que escapou, humana!',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
          onCompleteAction: 'complete_undyne_ambush',
        },
        {
          text: '* UAU! Ela olhou direto pra cá e até se preocupou comigo! A Undyne é a melhor capitã do mundo!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
      ];

    case 'talk_undyne_ambush_followup':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...Não encosta em mais ninguém, humana. No topo da cachoeira, eu vou te partir em duas.'
              : '* Hmph! Não fique encarando! Eu já disse que não vou começar uma luta no meio deste juncal cheio de crianças. Segue em frente se tiver coragem!',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
      ];

    case 'talk_napsta_waterfall':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* ...oh. você chegou até aqui. desculpa... eu estava indo ficar na minha casa um pouco...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
            onCompleteAction: flags.napstaWaterfallMet ? undefined : 'mark_napsta_waterfall_met',
          },
        ];
      }
      return [
        {
          text:
            flags.napstablookOutcome === 'spared'
              ? '* oh... oi de novo. eu ainda tô usando o chapéu de lágrimas de vez em quando... obrigado por antes.'
              : flags.napstablookOutcome === 'fought'
                ? '* oh... oi. não se preocupa com antes... eu sou um fantasma, não dói de verdade. só fiquei um pouco sem jeito...'
                : '* oh... desculpa estar no caminho... eu vim aqui ouvir as gotas caírem e compor uns sons tristes.',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
          onCompleteAction: flags.napstaWaterfallMet ? undefined : 'mark_napsta_waterfall_met',
        },
        {
          text:
            seen > 0
              ? '* às vezes o barulho da água é mais confortável que conversar... sinta-se à vontade pra deitar no chão e olhar o teto se quiser.'
              : '* se passar por perto da minha fazenda de caracóis... não repara na bagunça. meu primo vive gritando lá perto dos destroços.',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
      ];

    // =========================================================================
    // HUB, WISH CAVERN (BLUE + ALPHYS SEEDS), ONIONSAN, TEMMIE, GARBAGE SHORE
    // =========================================================================
    case 'save_waterfall_hub':
      return [
        {
          text: '* As águas se dividem entre cavernas brilhantes e corredores silenciosos. Você está pronta para explorar cada desvio. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'sign_hub_directions':
      return [
        {
          text: '* "Norte: Caverna dos Desejos | Sul: Margem dos Destroços | Leste: Corredores Profundos"',
          voice: 'narrator',
        },
      ];

    case 'echo_hub_flower':
      return [
        {
          text: '* "Ei, Alphys... você ainda fica acordada até tarde no laboratório tomando chá frio? ...Espero que esteja comendo direito."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'blue',
        },
      ];

    case 'talk_onionsan':
      if (routeTone === 'genocide') {
        return [
          {
            text:
              seen === 0
                ? '* Oi... oi? A água ficou gelada de repente, ouviu?! Todo mundo se escondeu no fundo do lago... eu também vou mergulhar bem fundo!'
                : '* *blub...* Só bolhas sobem da água agora. Onionsan não quer conversa.',
            speaker: 'Onionsan',
            portrait: 'waterfall_npc',
            voice: 'monster',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text:
              routeTone === 'pacifist'
                ? '* Ainda por aqui, ouviu?! Se o Blue e a Undyne passarem de novo, vou torcer pra eles finalmente pararem de discutir sobre flexões!'
                : '* Ainda por aqui, ouviu?! A correnteza anda agitada hoje — toma cuidado perto dos corredores fundos.',
            speaker: 'Onionsan',
            portrait: 'waterfall_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Oi, oi! Eu sou o Onionsan, ouviu?! A água aqui da Encruzilhada é bem rasa, mas dá pra conversar com todo mundo que passa!',
          speaker: 'Onionsan',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
        {
          text:
            routeTone === 'pacifist'
              ? '* Outro dia vi aquela capitã de armadura azul treinando correndo na água... e o menino-lobo de moletom ficou sentado na pedra contando quantas vezes ela espirrava água nele. Eles são muito engraçados juntos!'
              : '* Hoje cedo vi a capitã de armadura azul passando correndo com cara fechada... nem parou pra dar oi pros peixes.',
          speaker: 'Onionsan',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'talk_temmie_shop':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...h-hOI?! Temmie sente vibe MUITO assustadora!! mas Temmie ainda precisa de DINHEIROS pra faculdadi... leva logo e não machuca Temmie!!'
              : flags.temmieQuestDone
                ? '* hOI AMIGUINHA!! Temmie agora é universitária chique!! Quer mais Flocos?!'
                : seen > 0
                  ? '* hOI DE NOVO!! Mais compras pra faculdadi da TEMMIE?!'
                  : '* hOI!! bem vinda à LOJinha da TEMMIE!! Temmie precisa de DINHEIROS pra faculdadi!!',
          speaker: 'Temmie',
          portrait: 'temmie',
          voice: 'monster',
          choices: [
            { label: 'Flocos Temmie (5G)', triggerAction: 'buy_temmie_flakes' },
            { label: 'Chá do Mar (18G)', triggerAction: 'buy_sea_tea' },
            { label: 'Óculos Nublados (30G)', triggerAction: 'buy_cloudy_glasses' },
            ...(routeTone !== 'genocide' && !flags.temmieQuestDone
              ? [
                  {
                    label: 'Apoiar a FACULDADI!',
                    reply: [
                      {
                        text: '* OH!! VOCÊ TROUXE IDEIAS DE NEGÓCIO PRA TEMMIE?! "Vender Flocos na superfície"? GENIAL!!',
                        speaker: 'Temmie',
                        portrait: 'temmie' as const,
                        voice: 'monster' as const,
                      },
                      {
                        text: '* Aqui!! Toma bolsa-agradecimento da futura doutora Temmie!!',
                        speaker: 'Temmie',
                        portrait: 'temmie' as const,
                        voice: 'monster' as const,
                        onCompleteAction: 'complete_temmie_quest',
                      },
                    ],
                  },
                ]
              : [
                  {
                    label: 'Só dar oi pra Temmie',
                    reply: [
                      {
                        text:
                          routeTone === 'genocide'
                            ? '* Temmie aceita o oi de longe!! bem de longe!!'
                            : '* Temmie está MUITO orgulhosa de dizer oi!!',
                        speaker: 'Temmie',
                        portrait: 'temmie' as const,
                        voice: 'monster' as const,
                      },
                    ],
                  },
                ]),
          ],
        },
      ];

    case 'talk_temmie_lore':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...hOI... Temmie se esconde atrás do cogumelo brillante... muito silêncio...'
              : '* hOI!! Você conheceu os dois irmãos fofos da neve?! O mais novo usa cachecol vermelho e grita muito alto!! O outro dorme na parede!!',
          speaker: 'Temmie',
          portrait: 'temmie',
          voice: 'monster',
        },
      ];

    case 'echo_temmie_flower':
      return [
        {
          text: '* "hOI! ...não, espera, o eco tá repetindo errado! hOI!"',
          voice: 'narrator',
        },
      ];

    case 'sign_temmie_village':
      return [
        {
          text: '* Bem-vinda à Vila da Temmie! (A placa foi rabiscada com desenhos de gatinhos e a palavra "FACULDADI".)',
          voice: 'narrator',
        },
      ];

    case 'inspect_temmie_crack':
      return [
        {
          text: '* Mesmo aqui no meio dos cogumelos da Temmie, uma fissura prateada corta a rocha. Até os lugares mais bobos guardam cicatrizes do tempo.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'talk_waterfall_resident':
      if (routeTone === 'genocide') {
        return [
          {
            text:
              seen === 0
                ? '* Por favor... a Undyne mandou a gente evacuar para o fundo das cavernas. Não tira mais ninguém daqui...'
                : '* ...Ele apenas treme em silêncio perto dos cristais.',
            speaker: 'Morador de Waterfall',
            portrait: 'waterfall_npc',
            voice: 'monster',
          },
        ];
      }
      if (routeTone === 'neutral') {
        return [
          {
            text:
              flags.zackOutcome === 'killed'
                ? '* Ouvi rumores horríveis vindo de Snowdin sobre aquele garoto alegre da Guarda Real... A Undyne vai ficar devastada se for verdade.'
                : seen > 0
                  ? '* Os ecos da caverna andam inquietos hoje. Espero que a Capitã Undyne saiba o que está fazendo.'
                  : '* Antes de a Undyne assumir a Guarda Real, parecia que ninguém tinha energia pra erguer a cabeça. Hoje ela passou em alerta máximo.',
            speaker: 'Morador de Waterfall',
            portrait: 'waterfall_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* Se vir o Zack de novo, diz que todos em Waterfall adoram o jeito animado dele! Ele faz bem pra Undyne.'
              : '* Antes de a Undyne assumir a Guarda Real, parecia que ninguém mais tinha energia pra erguer a cabeça. Agora até os cristais brilham mais forte quando ela passa.',
          speaker: 'Morador de Waterfall',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'talk_blue_wish_cavern': {
      if (routeTone === 'genocide') {
        return [
          {
            text:
              seen === 0
                ? '* ...Você realmente veio até a sala dos desejos com esse cheiro de poeira nas mãos? Que ironia de péssimo gosto.'
                : '* ...Não tem nenhum desejo sobrando aqui pra quem apaga tudo que toca. Continua andando.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            onCompleteAction: flags.blueWaterfallTalked ? undefined : 'mark_blue_waterfall_talked',
          },
          ...(seen === 0
            ? [
                {
                  text: '* Olha bem pro teto de cristais, pivete. A única coisa brilhando aqui agora são pedras falsas... e a paciência da Undyne lá na frente tá por um fio.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_serious' as const,
                  voice: 'blue' as const,
                },
              ]
            : []),
        ];
      }
      if (routeTone === 'neutral' && flags.zackOutcome === 'killed') {
        return [
          {
            text:
              seen === 0
                ? '* ...Não fala comigo como se nada tivesse acontecido em Snowdin.'
                : '* ...Só vai embora daqui antes que eu perca o resto da calma que ainda tenho.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            onCompleteAction: flags.blueWaterfallTalked ? undefined : 'mark_blue_waterfall_talked',
          },
        ];
      }
      if (flags.blueWaterfallTalked) {
        return [
          {
            text:
              routeTone === 'neutral'
                ? '* ...é. nem todo mundo por aqui saiu ileso do seu caminho, né? ainda assim, esses cristais lembram que o mundo é maior que a nossa pressa.'
                : '* ...sabe o que é engraçado? quando eu olhava pra essas pedras brilhantes antigamente, eu só via trabalho acumulado do laboratório.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          },
          {
            text:
              routeTone === 'neutral'
                ? '* só pensa bem no que vai escolher lá no topo com a undyne.'
                : '* hoje em dia... acho que aprendi a só sentar e olhar um pouco.',
            speaker: 'Blue Natsuki',
            portrait: routeTone === 'neutral' ? 'blue_serious' : 'blue_smirk',
            voice: 'blue',
          },
        ];
      }
      return [
        {
          text:
            routeTone === 'neutral'
              ? '* ...olha só quem apareceu. você deixou algumas marcas feias pelo caminho, pivete, mas ainda parou pra olhar o teto.'
              : '* opa. sabia que eu ia te achar olhando pro teto aqui também, pivete.',
          speaker: 'Blue Natsuki',
          portrait: routeTone === 'neutral' ? 'blue_serious' : 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* as pessoas chamam isso de "sala dos desejos", porque esses cristais no teto parecem estrelas de verdade. bonito até pra quem dorme o dia inteiro, né?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* o que quer perguntar enquanto eu finjo que estou em patrulha?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
          choices: [
            {
              label: 'Perguntar sobre o laboratório antigo',
              reply: [
                {
                  text: '* ...ah. alguém leu as anotações lá em casa, né? eu já fui o Cientista Real, faz um bom tempo. antes de cansar de olhar pra máquinas que não consertam tudo.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_serious',
                  voice: 'blue',
                },
                {
                  text: '* a Alphys era minha assistente. brilhante, ansiosa demais, cheia de caderno de anime e café frio. quando eu me afastei, ela assumiu o cargo. sei que ela sente minha falta lá... um dia desses eu passo em Hotland pra dar um oi.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Perguntar sobre a Undyne',
              reply:
                routeTone === 'pacifist'
                  ? [
                      {
                        text: '* a capitã peixe? ah, ela vive tentando me arrastar pra fazer flexão na lama porque acha que eu tô traumatizado ou sem energia. mal sabe ela que preguiça é arte refinada.',
                        speaker: 'Blue Natsuki',
                        portrait: 'blue_smirk',
                        voice: 'blue',
                      },
                      {
                        text: '* ...ela é uma amiga incrível do zack e minha desde pequenos. só isso. anda logo antes que ela jogue outra lança na sua direção, tá?',
                        speaker: 'Blue Natsuki',
                        portrait: 'blue_calm',
                        voice: 'blue',
                      },
                    ]
                  : [
                      {
                        text: '* a undyne leva o cargo de capitã a sério demais. se ela achar que você é uma ameaça real pro pessoal daqui, não vai segurar um único golpe.',
                        speaker: 'Blue Natsuki',
                        portrait: 'blue_serious',
                        voice: 'blue',
                      },
                    ],
            },
            {
              label: 'Só apreciar as estrelas',
              reply: [
                {
                  text: '* boa escolha. às vezes o silêncio vale mais que mil respostas.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ],
            },
          ],
          onCompleteAction: 'mark_blue_waterfall_talked',
        },
      ];
    }

    case 'echo_wish_flower_1':
      return [
        {
          text: '* "Desejo que o Zack finalmente consiga cozinhar sem explodir a cozinha... mas não conta que eu disse isso."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'blue',
        },
      ];

    case 'echo_wish_flower_2':
      return [
        {
          text: '* "Desejo ser forte o suficiente pra proteger todo mundo que eu gosto... até aquele lobo preguiçoso que nunca treina direito!"',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'undyne',
        },
      ];

    case 'inspect_wish_ceiling':
      return [
        {
          text: '* Milhares de cristais azuis pontilham a abóbada como uma noite estrelada subterrânea.',
          voice: 'narrator',
        },
      ];

    case 'pickup_astronaut_food':
      return [
        {
          text: '* Dentro de um pequeno cooler abandonado você encontra [Comida de Astronauta] (+24 HP)!',
          voice: 'narrator',
          onCompleteAction: 'collect_astronaut_food',
        },
      ];

    case 'pickup_old_tutu':
      return [
        {
          text: '* Atrás da cascata você encontra um [Tutu Velho] (+7 DEF quando equipado)!',
          voice: 'narrator',
          onCompleteAction: 'collect_old_tutu',
        },
      ];

    case 'echo_garbage_flower':
      return [
        {
          text: '* "Não jogue fora coisas que ainda funcionam... às vezes só falta alguém olhando direito."',
          speaker: 'Flor Ecoante',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
      ];

    case 'mad_dummy_confrontation':
      return [
        {
          text: '* EI! VOCÊ AÍ! Pensa que eu não sei o que aconteceu com o meu primo lá nas Ruínas?!',
          speaker: 'Boneco Furioso',
          portrait: 'waterfall_npc',
          voice: 'monster',
        },
        {
          text: '* Eu estou FURIOSO! FURIOSO! FURIOSO!! Vou transformar essa sua calma em algodão rasgado!',
          speaker: 'Boneco Furioso',
          portrait: 'waterfall_npc',
          voice: 'monster',
          onCompleteAction: 'start_mad_dummy_battle',
        },
      ];

    case 'flowey_waterfall_shore':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Ei! Você apareceu de repente... quer dizer— claro que eu sabia que você vinha pra margem!',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
          },
          {
            text: '* Nós somos uma dupla imbatível, né? Ninguém vai nos parar, né?! ...S-só promete que quando acabarmos com todos eles, você não vai olhar pra mim igual olhou pro Zack.',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
            onCompleteAction: 'complete_flowey_shore',
          },
        ];
      }
      return [
        {
          text: '* Olha só... lixo boiando, planos quebrados e você perambulando pela beira d\'água.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text:
            routeTone === 'pacifist'
              ? '* Ainda tentando salvar todo mundo como se fosse a heroína perfeita? Quero ver quanto dura quando a Undyne jogar lanças de verdade na sua cara!'
              : '* Já sujou as mãos pelo caminho, não é? Meio-termo é tão patético... ou poupa todo mundo ou vai até o fim!',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
        },
        {
          text: '* ...Espera. Por que eu ainda estou te dando conselho? Eu devia era-- ...Esquece. Some daqui antes que eu mude de ideia.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
          onCompleteAction: 'complete_flowey_shore',
        },
      ];

    // =========================================================================
    // MYSTERIOUS GRAY DOOR & W.D. GASTER'S LIMBO + CHESS SCENE
    // =========================================================================
    case 'sign_corridor_anomaly':
      return [
        {
          text: '* O eco das gotas d\'água aqui soa meio segundo atrasado... como se o corredor lembrasse de outro lugar.',
          voice: 'narrator',
        },
      ];

    case 'reveal_gaster_door':
      return [
        {
          text: '* Ao tocar a fenda cinzenta na parede, o ar ao redor perde a cor por um instante... e uma porta estreita e silenciosa se materializa diante de você.',
          voice: 'narrator',
          glitch: true,
          onCompleteAction: 'open_gaster_door',
        },
        {
          text: '* ...Essa porta não devia estar no mapa. Vai entrar mesmo assim? Bem a sua cara.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_gaster_door_outside':
      return [
        {
          text: '* Uma porta cinzenta perfeitamente imóvel. Basta caminhar através dela.',
          voice: 'narrator',
        },
      ];

    case 'inspect_limbo_exit_door':
      return [
        {
          text:
            flags.gasterReturnRoom === 'hotland_vent_corridor'
              ? '* A saída de volta para o setor de vapores de Hotland.'
              : '* A saída de volta para o corredor úmido de Waterfall.',
          voice: 'narrator',
        },
      ];

    case 'gaster_chess_scene':
      if (routeTone !== 'pacifist') {
        return [
          {
            text: '* Num vazio silencioso além do código das cavernas, há apenas uma mesa de xadrez monocromática... e duas figuras sentadas frente a frente.',
            voice: 'narrator',
          },
          {
            text: '* ...Espera. Você também achou essa porta? Pensei que essa fenda fosse o único lugar onde eu não precisaria olhar pra sua cara.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
          {
            text: '* Interessante. Mesmo quando o Subterrâneo sangra em poeira, a curiosidade humana encontra brechas até no limbo.',
            speaker: 'W.D. Gaster',
            portrait: 'gaster_calm',
            voice: 'gaster',
          },
          {
            text: '* Nossa partida acabou por hoje, Blue. Um rei sem peças ao redor já sabe como o tabuleiro termina.',
            speaker: 'W.D. Gaster',
            portrait: 'gaster_calm',
            voice: 'gaster',
          },
          {
            text: '* ...Tsc. Não precisa jogar na cara, doutor. Eu ainda não terminei de mover as minhas peças.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            onCompleteAction: 'complete_gaster_chess_scene',
          },
        ];
      }
      return [
        {
          text: '* Num vazio silencioso além do código das cavernas, há apenas uma mesa de xadrez monocromática... e duas figuras sentadas frente a frente.',
          voice: 'narrator',
        },
        {
          text: '* ...Espera. Como você achou essa porta tão fácil? Achava que só eu tinha chave pra esse fim de mundo, doutor.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_anxious',
          voice: 'blue',
        },
        {
          text: '* Fascinante. A humana carrega uma curiosidade que até fendas instáveis acabam cedendo para acomodar.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
        {
          text: '* Enquanto você observava o Subterrâneo, nós terminávamos nossa terceira partida. Meu turno... cavalo para f6.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_smirk',
          voice: 'gaster',
        },
        {
          text: '* ...ei, espera aí. esse cavalo não tava na outra ponta do tabuleiro dois segundos atrás?! o senhor tá roubando de novo!',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* Apenas otimizando probabilidades no limbo, Blue. A propósito... ouvi dizer que a Capitã Undyne comentou o quanto seu "treinamento de agilidade" seria bonito ao pôr do sol em Waterfall.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_smirk',
          voice: 'gaster',
        },
        {
          text: '* QUÊ?! E-ELA DISSE— quer dizer— PFF, COMO ASSIM— não tem nada a ver com—',
          speaker: 'Blue Natsuki',
          portrait: 'blue_flustered',
          voice: 'blue',
        },
        {
          text: '* ...*clique*. Xeque na sua rainha. Obrigado pela distração conveniente.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_smirk',
          voice: 'gaster',
        },
        {
          text: '* AAHHH!! ISSO FOI GOLPE BAIXO!! NINGUÉM JOGA LIMPO NESSA DIMENSÃO!!',
          speaker: 'Blue Natsuki',
          portrait: 'blue_flustered',
          voice: 'blue',
          onCompleteAction: 'complete_gaster_chess_scene',
        },
      ];

    case 'talk_gaster_limbo':
      return [
        {
          text: '* Não tema a aparência deste espaço, Frisk. Meu código está entrelaçado demais a este limbo para que eu caminhe livremente lá fora.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* As variáveis desta linha do tempo colapsaram para o silêncio. Cada poeira apagada aproxima a única partida que Blue realmente detesta jogar.'
              : routeTone === 'pacifist' && flags.hotlandEntered
                ? '* Mesmo nos corredores superaquecidos de Hotland e sob as câmeras da Dra. Alphys, você preservou laços frágeis. Talvez até Blue e Undyne encontrem um intervalo sincero.'
                : routeTone === 'pacifist'
                  ? '* Observei seus passos pelas Ruínas e por Snowdin. Poupar quem guarda mágoas exige uma paciência rara... especialmente quando Zack finalmente se sente visto.'
                  : '* Suas decisões pelas regiões deixaram ecos contraditórios. Algumas peças ainda respiram, outras já saíram do tabuleiro para sempre.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
        ...(routeTone === 'pacifist'
          ? [
              {
                text: '* Quanto a Undyne e Blue... dois orgulhosos teimosos que se preocupam um com o outro sem saber como dizer. Um jogo de xadrez muito mais divertido do que o nosso.',
                speaker: 'W.D. Gaster',
                portrait: 'gaster_smirk' as const,
                voice: 'gaster' as const,
              },
            ]
          : []),
        {
          text: '* ...Eu não controlo esta realidade, criança. Apenas observo... e de vez em quando roubo um peão do meu convidado favorito.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];

    case 'talk_blue_in_limbo':
      if (routeTone !== 'pacifist') {
        return [
          {
            text:
              routeTone === 'genocide'
                ? '* ...Aqui dentro o tempo não anda. Talvez seja o único lugar onde o que você fez lá fora ainda não chegou.'
                : '* ...Eu venho pra cá quando preciso pensar longe de todo mundo. Especialmente hoje.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
          {
            text:
              flags.zackOutcome === 'killed'
                ? '* Não espere que eu brinque com você aqui dentro, humana. Sai pela porta cinzenta.'
                : '* Se ainda pretende seguir adiante... pensa bem no peso das suas escolhas antes de chegar à Capital.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
        ];
      }
      return [
        {
          text: '* ...nem uma palavra sobre o meu rosto vermelho lá fora, tá ouvindo? foi só calor da partida. aqui nem tem ar direito, então faz sentido.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_flustered',
          voice: 'blue',
        },
        {
          text:
            flags.hotlandEntered
              ? '* se viu a alphys no laboratório, não deixa ela se culpar por tudo, tá? ela era brilhante comigo e é brilhante sozinha também... só precisa acreditar nisso.'
              : '* eu consigo entrar aqui quando preciso espairecer sem o zack me cobrando as meias do chão... e sem a undyne me perseguindo com haltere. só não fala pro velhote que eu até curto a companhia dele.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];

    case 'inspect_limbo_chess':
      return [
        {
          text: '* Um tabuleiro de xadrez de mármore pálido e obsidiana. Um dos cavalos pretos parece ter três movimentos de vantagem inexplicáveis.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // CRYSTAL PUZZLE, QUIET BRIDGE (KID CLIFF), UNDYNE BOSS & HOTLAND GATE
    // =========================================================================
    case 'sign_crystal_puzzle':
      return [
        {
          text: '* "Câmara da Ressonância: Desperte os 3 cristais azuis para dissipar a barreira de quartzo."',
          voice: 'narrator',
        },
      ];

    case 'activate_crystal_1':
      return [
        {
          text: flags.crystalTone1
            ? '* O primeiro cristal já ressoa numa nota clara e aguda.'
            : '* Você toca o 1º Cristal! Uma nota azul pura ecoa pela câmara.',
          voice: 'narrator',
          onCompleteAction: flags.crystalTone1 ? undefined : 'trigger_crystal_1',
        },
      ];

    case 'activate_crystal_2':
      return [
        {
          text: flags.crystalTone2
            ? '* O segundo cristal já vibra em harmonia.'
            : '* Você toca o 2º Cristal! A vibração faz pequenas ondas na água.',
          voice: 'narrator',
          onCompleteAction: flags.crystalTone2 ? undefined : 'trigger_crystal_2',
        },
      ];

    case 'activate_crystal_3':
      return [
        {
          text: flags.crystalTone3
            ? '* O terceiro cristal brilha intensamente.'
            : '* Você toca o 3º Cristal! O acorde ressonante preenche a caverna.',
          voice: 'narrator',
          onCompleteAction: flags.crystalTone3 ? undefined : 'trigger_crystal_3',
        },
      ];

    case 'kid_cliff_event':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* ...Não... a ponte está vazia lá embaixo... só o som da água.',
            speaker: 'Kid Monster',
            portrait: 'kid_worried',
            voice: 'kid',
          },
          {
            text: '* Todo mundo foi embora. A Undyne gritou para eu correr também... mas eu escorreguei!',
            speaker: 'Kid Monster',
            portrait: 'kid_worried',
            voice: 'kid',
          },
          {
            text: '* AAAH! SOCORRO!!',
            speaker: 'Kid Monster',
            portrait: 'kid_worried',
            voice: 'kid',
          },
          {
            text: '* Kid Monster está pendurado na madeira escorregadia acima do abismo!',
            voice: 'narrator',
            choices: [
              {
                label: 'Puxar Kid Monster de volta rapidamente',
                triggerAction: 'save_kid_from_cliff',
              },
              {
                label: 'Dar um passo para trás e observar',
                triggerAction: 'ignore_kid_at_cliff',
              },
            ],
          },
        ];
      }
      return [
        {
          text: '* Ei! Olha lá na frente, é a Undyne!! Ela tá esperando perto do precipício!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
        {
          text: '* HUMANA! Não importa quanto você corra— WHOA, GAROTO, CUIDADO COM A BEIRADA MOLHADA!!',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
        {
          text: '* AAAH! EU ESCORREGUEI! SOCORRO!!',
          speaker: 'Kid Monster',
          portrait: 'kid_worried',
          voice: 'kid',
        },
        {
          text: '* Kid Monster está pendurado na madeira escorregadia acima do abismo!',
          voice: 'narrator',
          choices: [
            {
              label: 'Puxar Kid Monster de volta rapidamente',
              triggerAction: 'save_kid_from_cliff',
            },
            {
              label: 'Dar um passo para trás e observar',
              triggerAction: 'ignore_kid_at_cliff',
            },
          ],
        },
      ];

    case 'kid_cliff_saved_followup':
      return [
        {
          text: '* Você segura os ombros de Kid Monster com firmeza e o puxa de volta para a ponte!',
          voice: 'narrator',
        },
        {
          text: '* Ufa... v-valeu por me segurar!! Você não é má nada... e-eu vou falar pra todo mundo!',
          speaker: 'Kid Monster',
          portrait: 'kid_worried',
          voice: 'kid',
        },
        {
          text: '* ...Hmph. Então você ainda sabe estender a mão antes de pensar em si mesma. Isso não muda o meu dever... mas nos vemos lá em cima no Pico.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
      ];

    case 'kid_cliff_ignored_followup':
      return [
        {
          text: '* Undyne salta pela ponte num piscar de olhos e arranca Kid Monster do abismo por um triz!',
          voice: 'narrator',
        },
        {
          text: '* ...Você ficou parada olhando. Sério?! Sai daqui, garoto—vá pra casa AGORA. E você, humana... acabou a paciência!',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
      ];

    case 'save_undyne_peak':
      return [
        {
          text: '* O vento que sobe das águas ilumina o elmo azul de Undyne à frente. O confronto se aproxima. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'undyne_peak_confrontation': {
      const killed = getKilledKeyCharacters(flags);
      if (routeTone === 'genocide') {
        const lines: DialogueLine[] = UNDYNE_GENOCIDE_INTRO_LINES.map((l) => ({ ...l }));
        if (lines.length > 0) {
          lines[lines.length - 1] = {
            ...lines[lines.length - 1],
            onCompleteAction: 'start_undyne_boss_battle',
          };
        }
        return lines;
      }
      return [
        {
          text: '* Então chegou até aqui, humana. Diante da fronteira de Hotland, este é o ponto final da sua caminhada.',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
        },
        {
          text:
            killed.length > 0
              ? `* Eu recebi os relatórios! Você derrubou ${killed.join(', ')} pelo caminho — e ainda tem coragem de encarar a Capitã da Guarda Real?!`
              : flags.kidCliffSaved
                ? '* Confesso que fiquei surpresa lá na ponte. Você salvou aquele garoto sem hesitar... igualzinha às histórias de que todos gostam.'
                : '* Eu vi sua frieza naquela ponte! E sei exatamente o tipo de ameaça que alguém indiferente representa para o meu povo!',
          speaker: 'Undyne',
          portrait: killed.length === 0 && flags.kidCliffSaved ? 'undyne_empathetic' : 'undyne_fierce',
          voice: 'undyne',
        },
        {
          text:
            routeTone === 'pacifist'
              ? '* Como Capitã da Guarda Real, eu jurei proteger cada sonho deste Subterrâneo—o entusiasmo do Zack, a esperança das crianças... e até a paz de quem finge não se importar com nada!'
              : '* Como Capitã da Guarda Real, meu dever não muda por causa de dúvidas. Mostre-me que tipo de humana você realmente é!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* NGAHHH!! Mostre-me tudo o que você tem, humana!',
          speaker: 'Undyne',
          portrait: 'undyne_fierce',
          voice: 'undyne',
          onCompleteAction: 'start_undyne_boss_battle',
        },
      ];
    }

    case 'talk_undyne_post_battle':
      if (routeTone === 'neutral') {
        return [
          {
            text:
              seen > 0
                ? '* Vai logo para Hotland antes que eu mude de ideia! E prova que mereceu essa chance!'
                : '* ...Hmph. Você não fugiu e aguentou minhas lanças até o fim. Mesmo com o que aconteceu lá atrás... vou dar uma chance pra ver o que você faz em Hotland.',
            speaker: 'Undyne',
            portrait: 'undyne_fierce',
            voice: 'undyne',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* O que ainda tá fazendo aqui?! Vai lá ver a Alphys em Hotland — só não deixa ela se esconder atrás dos monitores o dia todo!'
              : '* ...Tá bom! Você venceu minha resistência, humana! Não vou fingir que não fiquei impressionada com o seu coração!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text:
            routeTone === 'pacifist' && flags.undyneMentionedBlue > 0
              ? '* E... ei! Se por acaso cruzar com aquele lobo preguiçoso de novo, diz pra ele que o treino de quinta NÃO foi cancelado! ...O quê?! Eu tô perfeitamente calma, tá?!'
              : '* O Zack tava certo sobre você. Se passar lá por Hotland depois, toma cuidado... a Dra. Alphys às vezes exagera nos mecanismos de segurança, hehe.',
          speaker: 'Undyne',
          portrait: routeTone === 'pacifist' && flags.undyneMentionedBlue > 0 ? 'undyne_blush' : 'undyne_empathetic',
          voice: 'undyne',
        },
      ];

    case 'save_hotland_border':
      return [
        {
          text: '* O ar começa a esquentar suavemente ao redor dos cristais azuis. A próxima etapa do Subterrâneo espera adiante. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_hotland_crack':
      return [
        {
          text: '* Uma fissura profunda onde a água de Waterfall encontra o calor vulcânico distante. As linhas desse universo continuam tentando se fechar.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'inspect_alphys_note':
      return [
        {
          text: '* Um bilhete amarelo preso num terminal enferrujado: "Undyne!! Ajustei os painéis térmicos de Hotland! Ah, e se você vir o Blue... diz que deixei um chá quente na mesa do laboratório caso ele resolva aparecer..." — Ass: Alphys.',
          voice: 'narrator',
        },
        {
          text: '* Parece que a atual Cientista Real anda ocupada... e um pouco solitária. Será que vamos vê-la adiante?',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'finish_waterfall_gate': {
      const spared = getSparedKeyCharacters(flags);
      const undyneLine: DialogueLine =
        routeTone === 'genocide'
          ? {
              text: '* ...Você realmente derrubou até a Undyne. Sem tremer, sem piscar. H-heh... eu devia estar rindo, né? Então por que minhas pétalas estão geladas?',
              speaker: 'Flowey',
              portrait: 'flowey_hesitant',
              voice: 'flowey',
              glitch: true,
            }
          : flags.undyneOutcome === 'killed'
            ? {
                text: '* ...Uau. Até a capitã heróica de armadura virou poeira nas suas mãos. Só cuidado para o calor de Hotland não derreter essa sua apatia.',
                speaker: 'Flowey',
                portrait: 'flowey_wicked',
                voice: 'flowey',
              }
            : routeTone === 'neutral'
              ? {
                  text: `* Poupou ${spared.length > 0 ? spared.join(', ') : 'a Undyne'}, mas deixou outros pra trás... Você gosta mesmo de deixar todo mundo em dúvida, né?`,
                  speaker: 'Flowey',
                  portrait: 'flowey_smug',
                  voice: 'flowey',
                }
              : {
                  text: '* Sério?! Até a Undyne você conseguiu dobrar com essa historinha de compaixão?! Que nojo. Esse lugar tá ficando açucarado demais.',
                  speaker: 'Flowey',
                  portrait: 'flowey_smug',
                  voice: 'flowey',
                };
      return [
        undyneLine,
        {
          text:
            routeTone === 'genocide'
              ? '* ...Espera. Eu prometi que ficaríamos juntos até o final, não foi? É... claro que foi. N-não me deixa para trás em Hotland...'
              : '* ...Ainda assim... vendo você protegendo ou enfrentando todo mundo aqui... por um segundo eu lembrei de quando também acreditava que podia mudar tudo.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text:
            routeTone === 'genocide'
              ? '* O vapor de Hotland já está à frente. Vamos terminar o que começamos.'
              : '* Chega de nostalgia. As portas de Hotland já estão abertas — vamos ver se você sobrevive ao próximo ato, Frisk.',
          speaker: 'Chara',
          portrait: routeTone === 'genocide' ? 'chara_cold' : 'chara_amused',
          voice: 'chara',
          onCompleteAction: 'finish_chapter_3',
        },
      ];
    }

    case 'kid_follower_chat':
      if (routeTone === 'genocide') {
        if (flags.undyingSeen) {
          return KID_MONSTER_GENOCIDE_UNDYING_LINES.map((l) => ({ ...l }));
        }
        if (flags.zackOutcome === 'killed') {
          return KID_MONSTER_GENOCIDE_ZACK_DEAD_LINES.map((l) => ({ ...l }));
        }
        return KID_MONSTER_GENOCIDE_EXTRA_LINES.map((l) => ({ ...l }));
      }
      return [
        {
          text:
            flags.undyneAmbushDone
              ? '* Cara, você viu a armadura da Undyne brilhando no juncal?! Queria conseguir correr tão rápido quanto ela sem tropeçar...'
              : '* O Zack disse que a Undyne treinou ele lá no parque de Snowdin antes de virar capitã! Um dia ainda vou entrar pra Guarda Real também!',
          speaker: 'Kid Monster',
          portrait: 'kid_excited',
          voice: 'kid',
        },
      ];

    case 'talk_gerson_shop': {
      if (routeTone === 'genocide') {
        const introLines: DialogueLine[] = GERSON_GENOCIDE_DIALOGUE_LINES.slice(0, -1).map((t) => ({
          text: `* ${t}`,
          speaker: 'Gerson',
          portrait: 'gerson',
          voice: 'monster',
        }));
        const lastLine = GERSON_GENOCIDE_DIALOGUE_LINES[GERSON_GENOCIDE_DIALOGUE_LINES.length - 1];
        return [
          ...introLines,
          {
            text: `* ${lastLine}`,
            speaker: 'Gerson',
            portrait: 'gerson',
            voice: 'monster',
            onCompleteAction: 'mark_gerson_visited',
            choices: [
              { label: 'Caderno Rasgado (55G)', triggerAction: 'buy_gerson_notebook' },
              { label: 'Óculos Nublados (30G)', triggerAction: 'buy_gerson_glasses' },
              { label: 'Chá do Mar (18G)', triggerAction: 'buy_gerson_tea' },
              { label: 'Sair' },
            ],
          },
        ];
      }
      return [
        {
          text: flags.gersonVisited
            ? '* Wah ha ha! Voltou pra olhar as relíquias do velho Martelo da Justiça? Senta aí, tenho histórias pra uma tarde inteira.'
            : '* Wah ha ha! Bem-vinda à loja do Gerson! Já lutei contra humanos antes de você sequer sonhar em cair aqui. E olha só, ainda tô vendendo tranqueira!',
          speaker: 'Gerson',
          portrait: 'gerson',
          voice: 'monster',
          onCompleteAction: 'mark_gerson_visited',
          choices: [
            { label: 'Caderno Rasgado (55G)', triggerAction: 'buy_gerson_notebook' },
            { label: 'Óculos Nublados (30G)', triggerAction: 'buy_gerson_glasses' },
            { label: 'Chá do Mar (18G)', triggerAction: 'buy_gerson_tea' },
            {
              label: 'A Guerra e o Símbolo Delta',
              reply: [
                {
                  text: '* Ah, quer saber do velho mundo? Quando a guerra entre monstros e humanos estourou, eu era apenas um recruta teimoso. O rei Asgore segurou todos nós de pé.',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
                {
                  text: '* O Símbolo Delta já teve mil interpretações. Uns dizem que o anjo nos trará liberdade... outros, que vai esvaziar o Subterrâneo. Cabe a você escolher qual capítulo vira verdade.',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Sobre Undyne e a Guarda Real',
              reply: [
                {
                  text: '* A Undyne? Aquela garota me lembra meu próprio orgulho antigo — só que ela luta com o coração inteiro.',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
                {
                  text: '* Ela costumava vir aqui treinar e me encher de perguntas sobre heróis. E quando o garoto lobo aparece trazendo chá... wah ha ha, nem a armadura aguenta!',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Sobre as Fendas',
              reply: [
                {
                  text: '* Hum... você também anda ouvindo esse zumbido roxo saindo das paredes? Até os ecos desta caverna esqueceram alguns nomes.',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
                {
                  text: '* Se algum dia achar um corredor branco onde o tempo para... não aceite revanche de xadrez de quem trapaça nos bispos.',
                  speaker: 'Gerson',
                  portrait: 'gerson',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];
    }

    case 'inspect_gerson_lore':
      return [
        {
          text: '* Uma placa entalhada em pedra antiga: "O Símbolo Delta representa a profecia do anjo que libertará os monstros — mas alguns capítulos já foram rasgados por resets demais."',
          voice: 'narrator',
        },
        {
          text: '* Poético. Pena que o anjo aqui adora mexer onde não deve.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_gerson_crack':
      return [
        {
          text: '* Uma fissura fina atravessa a parede atrás do balcão do Gerson. Por um instante, você ouve o som de peças de xadrez batendo numa mesa vazia.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* O velho tartaruga finge não ver. Esperto ele.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'talk_clam_girl':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...Você está muito longe de conhecer quem eu vim mencionar. Uma pena. Este universo está rachando pela sua pressa.'
              : '* Oh, você tem uma carinha familiar! Vim de outra esquina de Waterfall só para te dizer: o destino sempre abre espaço para conhecer a vizinha certa.',
          speaker: 'Clam Girl',
          portrait: 'clam_girl',
          voice: 'monster',
          onCompleteAction: 'mark_clam_girl_met',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* Talvez numa próxima linha do tempo... se ainda houver alguma inteira.'
              : '* Digo... a filha da minha vizinha, Suzy, ia adorar alguém como você! Embora, aqui entre nós, eu sinta que uma versão sua em outro backup já passou por isso antes.',
          speaker: 'Clam Girl',
          portrait: 'clam_girl',
          voice: 'monster',
          glitch: routeTone !== 'pacifist',
        },
      ];

    case 'talk_river_person':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Tra la la... o rio está frio demais hoje. Mas eu ainda carrego almas teimosas para onde quiserem ir.'
              : '* Tra la la... venha no meu barco! Cuidado com o homem que fala com as mãos... ou talvez ele já esteja assistindo ao nosso passeio.',
          speaker: 'River Person',
          portrait: 'river_person',
          voice: 'monster',
          choices: [
            ...(isFerryDestinationUnlocked('snowdin', flags)
              ? [{ label: 'Ir para Snowdin', triggerAction: 'ferry_snowdin' }]
              : []),
            ...(isFerryDestinationUnlocked('waterfall', flags)
              ? [{ label: 'Ir para Waterfall', triggerAction: 'ferry_waterfall' }]
              : []),
            ...(isFerryDestinationUnlocked('hotland', flags)
              ? [{ label: 'Ir para Hotland', triggerAction: 'ferry_hotland' }]
              : []),
            {
              label: 'Ouvir um segredo',
              reply: [
                {
                  text:
                    flags.gasterLimboVisited
                      ? '* Tra la la... você já jogou xadrez no branco eterno. Não deixe ele trocar os bispos quando você piscar.'
                      : flags.blueUndyneDateDone
                        ? '* Tra la la... o lobo de espada e a peixa de lança. Até o rio sorriu quando os dois pararam de brigar.'
                        : flags.zackOutcome === 'killed'
                          ? '* Tra la la... o cachecol vermelho ficou vazio na neve. Até o rio lembra quem costumava sorrir em Snowdin.'
                          : '* Tra la la... o garoto de cachecol vermelho só sabe ossos azuis e laranjas — mas tem um coração do tamanho de Snowdin.',
                  speaker: 'River Person',
                  portrait: 'river_person',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];

    // =========================================================================
    // TEMMIE VILLAGE EXPANSION
    // =========================================================================
    case 'talk_temmie_artist':
      return [
        {
          text: '* oI!! eu pintO parede cum cogumelo brilhanti!! A Temmie Chef disse q parece molhO, mas é ARTE!!',
          speaker: 'Temmie Artista',
          portrait: 'waterfall_npc',
          voice: 'narrator',
        },
        {
          text: '* E se vc acordAr a Temmie Sonolenta, diz q eu fiz um quadro do travesseirO dela!!',
          speaker: 'Temmie Artista',
          portrait: 'waterfall_npc',
          voice: 'narrator',
        },
      ];
    case 'talk_temmie_chef':
      return [
        {
          text: '* receitA secreTa: picA papel coloridU, põe amor, servI em tigela invisíveL!! Não deixa a Temmie Artista pintar meu prato de novO!!',
          speaker: 'Temmie Chef',
          portrait: 'waterfall_npc',
          voice: 'narrator',
        },
      ];
    case 'talk_temmie_sleepy':
      return [
        {
          text: '* zZz... a Temmie Rival falou q eu sou lentA... zZz... tô economizandU energia pra faculdadi... zZz...',
          speaker: 'Temmie Sonolenta',
          portrait: 'waterfall_npc',
          voice: 'narrator',
        },
      ];
    case 'talk_temmie_rival':
      return flags.temmieRivalDone
        ? [
            {
              text: '* hMPH! ...tá bom, vai, vc é legal. dividimU o último floco de papel cum a Temmie Chef!',
              speaker: 'Temmie Rival',
              portrait: 'waterfall_npc',
              voice: 'narrator',
            },
          ]
        : [
            {
              text: '* hOI! EU sou a Temmie MAIS rápida desta vila!! Até mais rápida q a pintura da Artista!! Duvida que vc consegue piscar mais rápido que eu?!',
              speaker: 'Temmie Rival',
              portrait: 'waterfall_npc',
              voice: 'narrator',
            },
            {
              text: '* Vocês fazem um duelo absurdamente sério de encarar. Temmie Rival ri, admite empate e entrega uma moedinha brilhante (+25G)!',
              voice: 'narrator',
              onCompleteAction: 'complete_temmie_rival',
            },
          ];
    case 'inspect_temmie_museum':
      return flags.temmieMuseumBonusTaken
        ? [
            {
              text: '* "MUSEU DA TEMMIE": agora inclui o seu nome em uma plaquinha de papelão escrita com giz de cera azul!',
              voice: 'narrator',
            },
          ]
        : [
            {
              text: '* "MUSEU DA TEMMIE": um botão brilhante, uma concha desenhada pela Artista, um floco premiado pela Chef e uma foto de uma Temmie séria de gravata.',
              voice: 'narrator',
            },
            {
              text: '* Você encontra um envelope escrito "FUNDOS DE TURISTA — OBRIGADU!!" e ganha +30G como agradecimento pela visita!',
              voice: 'narrator',
              onCompleteAction: 'collect_temmie_museum_bonus',
            },
          ];

    // =========================================================================
    // GRUTA DO ECO (ENIGMA & RECOMPENSA)
    // =========================================================================
    case 'echo_grotto_clue':
      return [
        {
          text: '* A flor-eco sussurra: "Primeiro desperte o cristal do silêncio (esquerda), depois o da maré (direita)..."',
          voice: 'narrator',
        },
      ];
    case 'touch_echo_crystal_1':
      return [
        {
          text: flags.wfEchoCrystal1
            ? '* O cristal do silêncio já canta em tom suave.'
            : '* Você toca o cristal da esquerda! A caverna inteira respira com o som azul.',
          voice: 'narrator',
          onCompleteAction: flags.wfEchoCrystal1 ? undefined : 'echo_grotto_step_1',
        },
      ];
    case 'touch_echo_crystal_2':
      return [
        {
          text: flags.wfEchoGrottoSolved
            ? '* Os dois cristais ecoam em perfeita harmonia!'
            : flags.wfEchoCrystal1
              ? '* Você toca o cristal da direita! Uma luz serena revela uma relíquia da gruta!'
              : '* O som se apaga rápido... desperte primeiro o cristal da esquerda!',
          voice: 'narrator',
          onCompleteAction: flags.wfEchoCrystal1 && !flags.wfEchoGrottoSolved ? 'echo_grotto_step_2' : undefined,
        },
      ];
    case 'pickup_echo_grotto_reward':
      return [
        {
          text: '* Você encontrou um Chá do Mar cristalino e 30G escondidos na Gruta do Eco!',
          voice: 'narrator',
          onCompleteAction: 'collect_echo_grotto_reward',
        },
      ];

    // =========================================================================
    // CASA DE NAPSTABLOOK
    // =========================================================================
    case 'inspect_napsta_bed':
      return [
        {
          text: '* Você se deita ao lado de Napstablook por alguns instantes... as estrelas do teto giram devagar. Você se sente estranhamente em paz (+HP cheio).',
          voice: 'narrator',
          onCompleteAction: 'napsta_house_rest',
        },
      ];
    case 'toggle_napsta_stereo':
      return [
        {
          text: '* O estéreo alterna entre "Spooktune", "Spookwave" e "Ghouliday". Qualidade fantasmagórica impecável!',
          voice: 'narrator',
          onCompleteAction: 'toggle_napsta_music',
        },
      ];
    case 'inspect_napsta_fridge':
      return [
        {
          text: '* Dentro há um sanduíche fantasma flutuando levemente. Parece delicioso... se sua mão conseguisse atravessar.',
          voice: 'narrator',
        },
      ];
    case 'inspect_napsta_space_poster':
      return [
        {
          text: '* Um pôster cósmico cheio de estrelas cintilantes. Alguém rabiscou baixinho no canto: "um dia talvez eu vá".',
          voice: 'narrator',
        },
      ];
    case 'talk_napsta_house':
      if (flags.wfShyrenOutcome === 'killed') {
        return [
          {
            text: '* ...ei... você ouviu? o palco dos cristais ficou mudo hoje...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
          {
            text: '* ...a shyren sempre cantava nessa hora... acho que vou desligar a música um pouco...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
        ];
      }
      if (flags.wfShyrenOutcome === 'harmonized') {
        return [
          {
            text: '* oh... você voltou... ainda tô editando a gravação daquele dueto com a shyren...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
          {
            text: '* até o mettaton ia achar legal a batida... obrigado mesmo por ouvir ela com a gente...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
        ];
      }
      if (flags.wfShyrenOutcome === 'spared') {
        return [
          {
            text: '* oh... a shyren me contou que alguém finalmente deixou ela cantar em paz...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
          {
            text: '* se quiser ficar ouvindo música e olhando o teto... fica à vontade...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
        ];
      }
      if (flags.wfShyrenOutcome === 'fled') {
        return [
          {
            text: '* oh... a shyren passou por aqui bem nervosa... disse que queria cantar, mas saiu correndo cedo demais...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
          {
            text: flags.wfBlookTapeLinked
              ? '* se quiser tentar de novo no palco do eco... leva aquela batida calma na cabeça...'
              : '* talvez da próxima vez, se for devagar com o ritmo, ela fique até o fim...',
            speaker: 'Napstablook',
            portrait: 'napstablook',
            voice: 'napstablook',
          },
        ];
      }
      return [
        {
          text: flags.wfBlookTapeLinked
            ? '* oh... você achou a fita na minha caixa de correio... eu fiz aquela batida pra ajudar a shyren a não ter vergonha...'
            : '* oh... você veio mesmo me visitar... desculpa a bagunça...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
        {
          text: '* se quiser ficar ouvindo música e olhando o teto... fica à vontade...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
      ];

    default:
      return null;
  }
}
