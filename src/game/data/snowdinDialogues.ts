import { zackEvent } from '../zackPuzzles';
import { DialogueLine, StoryFlags } from '../types';
import { canUnlockSnowdinTraining, getKilledKeyCharacters, getSparedKeyCharacters, getStoryRouteTone } from '../rules';
import { getSnowdinV32EventDialogue } from './snowdinV32Dialogues';
import { countZackNewPuzzlesSolved } from '../snowdinV32';
import { GENOCIDE_QC_SHOP } from '../genocideBattles';

export function getSnowdinEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const v32 = getSnowdinV32EventDialogue(eventId, flags);
  if (v32) return v32;
  const zack = zackEvent(eventId, flags);
  if (zack) return zack;
  const route = getStoryRouteTone(flags);
  const seen = Number(flags[`seen_${eventId}`] ?? 0);
  switch (eventId) {
    case 'save_snowdin_entry':
      return [
        {
          text: '* O vento gelado de Snowdin sopra pelos pinheiros. Cheira a neve fresca... e a algo metálico sob o gelo.',
          voice: 'narrator',
        },
        {
          text: '* A sua DETERMINAÇÃO se ajusta ao frio cortante. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_snowdin_twig':
      return [
        {
          text: '* Um galho pesado caído no meio da trilha de neve.',
          voice: 'narrator',
        },
      ];

    case 'snowdin_twig_snap':
      return [
        {
          text: '* CRACK! Um galho grosso se parte atrás de você segundos depois que passa por ele.',
          voice: 'narrator',
          onCompleteAction: 'mark_twig_broken',
        },
        {
          text: '* ...A menos que árvores tenham aprendido a pisar forte, tem alguém seguindo a gente.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'inspect_snowdin_crack':
      return [
        {
          text: '* Sob a neve compactada, uma rachadura roxa emite um estalo quase inaudível.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Nem a neve consegue esconder essas falhas direito. Pelo menos a paisagem aqui é mais viva que aquelas pedras roxas.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'blue_first_encounter': {
      if (Number(flags['seen_blue_first_encounter'] ?? 0) > 0) {
        return getSnowdinEventDialogue('talk_blue_entry_followup', flags);
      }
      const torielHint =
        route === 'genocide' || (flags.torielOutcome === 'killed' && flags.killsCount >= 3)
          ? '* ...neve fria, poeira nos sapatos e zero barulho vindo das Ruínas. você tá mesmo com pressa de acabar com tudo, né?'
          : flags.torielOutcome === 'killed'
          ? '* ...você tem um rastro frio nos ombros, garota. neve não esconde tudo.'
          : flags.killsCount > 0
          ? '* você saiu das Ruínas inteira, mas o cheiro de poeira na roupa entrega que nem todo mundo teve a mesma sorte.'
          : '* você saiu das Ruínas inteira e sem cheiro de cinzas. raro de se ver.';
      return [
        {
          text: '* Passos calmos rangem na neve atrás de você. As orelhas de lobo de um garoto de casaco azul balançam sob o capuz.',
          voice: 'narrator',
        },
        {
          text:
            route === 'genocide'
              ? '* ei. para um segundo aí, viajante. não é todo dia que alguém atravessa essa porta com esse olhar vazio.'
              : '* ei. calma aí, viajante. ninguém costumava passar por esse portão tão... quieta.',
          speaker: 'Blue Natsuki',
          portrait: route === 'genocide' ? 'blue_serious' : 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* sou o blue. blue natsuki. eu deveria estar de vigia por aqui... mas, sinceramente, vigiar árvores não paga bem o bastante pra ficar de pé o dia todo.',
          speaker: 'Blue Natsuki',
          portrait: route === 'genocide' ? 'blue_calm' : 'blue_smirk',
          voice: 'blue',
        },
        {
          text: torielHint,
          speaker: 'Blue Natsuki',
          portrait: route === 'genocide' ? 'blue_serious' : 'blue_anxious',
          voice: 'blue',
        },
        {
          text: '* ...espera. é impressão minha ou você anda como quem já decorou onde ficam os buracos da trilha? tanto faz. meu irmão mais novo está logo ali na ponte.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text:
            route === 'genocide'
              ? '* o zack entrou pra guarda real há duas semanas. ele acredita no melhor de todo mundo... então um conselho de graça: pensa bem no que vai fazer diante dele.'
              : '* o zack entrou pra guarda real há duas semanas e leva isso bem a sério. se ele aparecer fazendo pose... só entra na brincadeira, tá? ele ficaria chateado se você ignorasse o esforço.',
          speaker: 'Blue Natsuki',
          portrait: route === 'genocide' ? 'blue_serious' : 'blue_smirk',
          voice: 'blue',
          onCompleteAction: 'mark_blue_first_met',
        },
        {
          text: '* Um garoto-monstro com orelhas de lobo... meio humano, talvez? O cheiro da alma dele é estranho.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    }

    case 'talk_blue_entry_followup': {
      const talkCount = Number(flags['seen_talk_blue_entry_followup'] ?? 0);
      if (route === 'genocide') {
        return [
          {
            text:
              talkCount % 2 === 0
                ? '* já nos falamos, viajante. a ponte fica pro leste. e cuidado com o que decide fazer daqui pra frente.'
                : '* ...não vou ficar batendo papo no meio desse silêncio todo. segue logo.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
        ];
      }
      const casualLines = [
        '* pode ir seguindo pro leste, viajante. o zack já deve estar treinando pose na ponte.',
        '* ah, eu? só estou garantindo que ninguém roube a neve. trabalho exaustivo.',
        '* dica de amigo: se o zack perguntar se você gostou da armadura dele, diz que sim. o sorriso dele ilumina a floresta inteira.',
        '* ...não fica me olhando assim, não vou repetir o discurso de boas-vindas. minhas orelhas já estão congelando.',
      ];
      return [
        {
          text: casualLines[talkCount % casualLines.length],
          speaker: 'Blue Natsuki',
          portrait: talkCount % 2 === 0 ? 'blue_calm' : 'blue_smirk',
          voice: 'blue',
        },
      ];
    }

    case 'inspect_blue_sentry':
      return [
        {
          text: '* Um posto de vigia coberto de neve. Dentro há um pote vazio de ketchup e uma almofada amassada.',
          voice: 'narrator',
        },
      ];

    case 'sign_bridge_zack':
      return [
        {
          text: '* "ATENÇÃO! PONTE DE SEGURANÇA MÁXIMA DA GUARDA REAL! (Ass: Zack, Soldado Aprendiz)"',
          voice: 'narrator',
        },
      ];

    case 'brothers_bridge_cutscene':
      if (Number(flags['seen_brothers_bridge_cutscene'] ?? 0) > 0) {
        return [
          {
            text: '* Ei! Nos vemos na trilha lá na frente — os meus puzzles estão quase prontos!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* PARE AÍ, HUMANA! ...Ou... espera, você tem cara de quem acabou de sair de uma caminhada longa.',
          speaker: 'Zack',
          portrait: 'zack_determined',
          voice: 'zack',
        },
        {
          text: '* oi de novo, pirralha. te falei que meu irmão era pontual.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* BLUE! Você devia estar patrulhando a entrada, não deixando alguém atravessar sua ponte sem nem checar o posto!',
          speaker: 'Zack',
          portrait: 'zack_shocked',
          voice: 'zack',
        },
        {
          text: '* ei, tecnicamente eu chequei. ela passou no teste de "não tropeçar na neve". já é mais do que eu faço antes do almoço.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* Grr! Escuta aqui, humana! Eu sou ZACK, o recruta mais dedicado da Guarda Real há inteiras DUAS semanas!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: '* Vou capturar você de maneira 100% justa, respeitosa e com quebra-cabeças devidamente sinalizados! Nada de truques sujos!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* E Blue, pelo amor da neve, vê se estica as pernas e aparece no meu puzzle depois! O descanso eterno não conta como turno!',
          speaker: 'Zack',
          portrait: 'zack_determined',
          voice: 'zack',
          onCompleteAction: 'mark_bridge_brothers_met',
        },
        {
          text: '* ...fazer o quê. o moleque tem energia por nós dois. vai com calma aí na frente, tá?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_anxious',
          voice: 'blue',
        },
      ];

    case 'inspect_doggo_booth':
      return [
        {
          text: '* Um posto com tigelas de petiscos e placas riscadas dizendo "SÓ SE MOVA SE EU NÃO ESTIVER OLHANDO".',
          voice: 'narrator',
        },
      ];

    case 'sign_blue_magic_hint':
      return [
        {
          text: '* Dica rabiscada com letra apressada: "ATAQUES AZUIS = FIQUE PARADA! ATAQUES LARANJAS = CONTINUE SE MOVENDO!"',
          voice: 'narrator',
        },
      ];

    case 'doggo_encounter_dialogue':
      return [
        {
          text: '* ...Algo... algo se MEXEU! Meu faro não erra nunca... se mexeu, eu ataco!',
          speaker: 'Doggo',
          portrait: 'doggo',
          voice: 'dog',
          onCompleteAction: 'start_doggo_battle',
        },
      ];

    case 'sign_zack_puzzle':
      return [
        {
          text: '* "PUZZLE DO RECRUTA ZACK: O gelo bloqueia os apressados! Puxe as DUAS alavancas na borda do gelo para baixar as lanças!"',
          voice: 'narrator',
        },
      ];

    case 'talk_zack_puzzle':
      if (route === 'genocide' || flags.snowdinKillsCount >= 2) {
        return [
          {
            text: '* Ei... a floresta ficou quieta demais desde que você passou pela ponte. Você tá bem? Se precisar conversar, eu sei ouvir também!',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* De qualquer jeito, o puzzle ainda precisa das duas alavancas azuis. Regras justas valem para todo mundo!',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* Se escorregar no gelo não desanima! Até o Blue já caiu sentado aqui tentando cortar caminho!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* Aha! Admirando a minha engenharia de gelo? Puxe as duas alavancas azuis ao redor da pista congelada!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: '* Eu mesmo poli o gelo para você ter certeza de que é um desafio digno da Guarda Real!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'talk_blue_puzzle':
      if (route === 'genocide' || flags.snowdinKillsCount >= 2) {
        return [
          {
            text: '* ...ei. o doggo parou de responder no rádio do posto há dez minutos. engraçado como a floresta esvazia rápido perto de você.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
          {
            text: '* tenta não estragar o dia do meu irmão mais novo, beleza?',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* já anotei sua cara de "por que o blue tá aqui parado". resposta curta: economizar energia.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
        ];
      }
      return [
        {
          text: '* ei. se o zack perguntar, eu tô "supervisionando o flanco sul". na verdade o vento aqui é bom pra pensar.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* ...aliás, só o zack domina aqueles ossos azuis e laranjas em combo: quando brilhar azul ciano, fica parada; se vier laranja, não para de andar.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    case 'pull_snow_lever_1':
      return [
        {
          text: flags.snowLever1
            ? '* A alavanca norte já está congelada na posição ativa.'
            : '* Você puxa a alavanca norte! Um estalo ecoa sob o gelo.',
          voice: 'narrator',
          onCompleteAction: flags.snowLever1 ? undefined : 'activate_snow_lever_1',
        },
      ];

    case 'pull_snow_lever_2':
      return [
        {
          text: flags.snowLever2
            ? '* A alavanca sul já está acionada.'
            : '* Você puxa a alavanca sul com firmeza!',
          voice: 'narrator',
          onCompleteAction: flags.snowLever2 ? undefined : 'activate_snow_lever_2',
        },
      ];

    case 'save_snowdin_trail':
      return [
        {
          text: '* Pegadas de cães patrulheiros cruzam toda a neve fofa. Você sente sua energia voltar! Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'dogs_couple_encounter':
      return [
        {
          text: '* Quem ousa invadir nossa ronda romântica?! Cheira a... uma criança perdida? Cheira a humano!',
          speaker: 'Dogamy & Dogaressa',
          portrait: 'dog_couple',
          voice: 'dog',
          onCompleteAction: 'start_dogs_couple_battle',
        },
      ];

    case 'interact_snowman':
      if (flags.snowmanPieceTaken) {
        return [
          {
            text: '* Por favor... leve aquele pedacinho meu para conhecer o mundo além de Snowdin!',
            speaker: 'Boneco de Neve',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Olá, viajante! Eu adoraria ver o resto do Subterrâneo, mas... não posso me mover.',
          speaker: 'Boneco de Neve',
          portrait: 'snowdin_npc',
          voice: 'monster',
          choices: [
            {
              label: 'Pegar um pedaço (45 HP)',
              triggerAction: 'take_snowman_piece',
            },
            {
              label: 'Deixar ele inteiro',
              reply: [
                {
                  text: '* O boneco de neve sorri gentilmente na brisa fria.',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];

    case 'lesser_dog_encounter':
      return [
        {
          text: '* Um cãozinho de armadura bloqueia a neve, abanando o rabo em expectativa de carinho!',
          voice: 'narrator',
          onCompleteAction: 'start_lesser_dog_battle',
        },
      ];

    case 'greater_dog_encounter':
      return [
        {
          text: '* Uma armadura gigantesca avança pela ponte... e um focinho pequeno e feliz aparece lá dentro!',
          voice: 'narrator',
          onCompleteAction: 'start_greater_dog_battle',
        },
      ];

    case 'inspect_bridge_crack':
      return [
        {
          text: '* Uma fissura escura vibra à beira do penhasco. Por um segundo, você juraria ter ouvido o eco de uma conversa que ainda não aconteceu.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* ...Ignora isso. Essa cidade logo à frente pelo menos parece acolhedora.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'sign_zack_gauntlet':
      return [
        {
          text: '* "PROVA DE PATRULHA DO ZACK — Ative os três painéis (Azul, Laranja e Branco) para comprovar agilidade de guarda e liberar a estrada até os cães de patrulha!"',
          voice: 'narrator',
        },
      ];

    case 'press_zg_blue':
      return [{ text: '* Você pressiona o painel AZUL! (Parar e observar antes de avançar!)', voice: 'narrator', onCompleteAction: 'press_zg_blue' }];
    case 'press_zg_orange':
      return [{ text: '* Você pressiona o painel LARANJA! (Seguir firme em movimento!)', voice: 'narrator', onCompleteAction: 'press_zg_orange' }];
    case 'press_zg_white':
      return [{ text: '* Você pressiona o painel BRANCO! (Manter a cabeça fria na nevasca!)', voice: 'narrator', onCompleteAction: 'press_zg_white' }];

    case 'talk_zack_gauntlet':
      if (flags.zackGauntletSolved) {
        return [
          {
            text: '* IMPRESSIONANTE, HUMANA! Em duas semanas de Guarda Real, ninguém completou meu circuito de sinalização tão rápido! Os cães logo à frente vão adorar conhecer você... bom, ou tentar morder você de forma regulamentar.',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* PARE! Antes da cidade, você precisa passar pela minha Prova Oficial de Patrulha! Ative os três painéis coloridos — eu mesmo conferi a fiação duas vezes!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
      ];

    case 'talk_blue_gauntlet': {
      const trainingUnlocked = canUnlockSnowdinTraining(flags);
      if (route === 'genocide') {
        return [
          {
            text:
              flags.zackOutcome === 'killed'
                ? '* ...o vento daqui não para de assoprar desde aquele dia. não tenho mais piada pros painéis dele.'
                : '* ...não encosta nos painéis do zack com essa cara. ele passou a noite inteira lixando cada canto achando que ia ajudar alguém.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
        ];
      }
      if (flags.snowdinTrainingDone) {
        return [
          {
            text:
              seen > 0
                ? '* ei, pirralha. se o zack perguntar, eu testei todos os painéis dormindo encostado no azul.'
                : '* valeu por me salvar daquele treino da capitã lá trás. minhas costas ainda estão agradecendo.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
        ];
      }
      if (trainingUnlocked) {
        return [
          {
            text: '* agora que a poeira de waterfall baixou, a capitã encasquetou de fazer um treino em equipe aqui em snowdin. topa dar uma olhada?',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
            choices: [
              {
                label: 'Ver treino com Undyne',
                reply: [
                  {
                    text: '* Ei! BLUE!! O que eu disse sobre tirar cochilo encostado no painel de patrulha?!',
                    speaker: 'Undyne',
                    portrait: 'undyne_confident',
                    voice: 'undyne',
                  },
                  {
                    text: '* oi, capitã. tecnicamente eu tô testando a estabilidade térmica da parede. trabalho super importante.',
                    speaker: 'Blue Natsuki',
                    portrait: 'blue_flustered',
                    voice: 'blue',
                  },
                  {
                    text: '* HAHA! O MEU IRMÃO É O MESTRE DA ESTRATÉGIA INVISÍVEL! Mas quando é pra me ensinar a desviar de lança, ele corre pra trás de mim!',
                    speaker: 'Zack',
                    portrait: 'zack_proud',
                    voice: 'zack',
                  },
                  {
                    text: '* (De longe, entre os pinheiros, uma silhueta amarela de jaleco anota freneticamente algo num caderno cor-de-rosa antes de sumir na neve.)',
                    voice: 'narrator',
                    onCompleteAction: 'mark_snowdin_training_done',
                  },
                ],
              },
              {
                label: 'Seguir para o puzzle',
                reply: [
                  {
                    text: '* sábia escolha. quanto menos a undyne lembrar do meu horário de treino, melhor pra nós dois.',
                    speaker: 'Blue Natsuki',
                    portrait: 'blue_calm',
                    voice: 'blue',
                  },
                ],
              },
            ],
          },
        ];
      }
      return [
        {
          text:
            flags.zackOutcome === 'killed'
              ? '* ...esses painéis ainda têm a marca das luvas do zack. segue em frente. eu prefiro ficar aqui um pouco.'
              : seen > 0
                ? '* ei, pirralha. se o zack perguntar, eu testei todos os painéis dormindo encostado no azul.'
                : '* o zack passou a madrugada inteira lixando essas placas com luva de inverno. aperta os três botões só pra ver o sorriso dele.',
          speaker: 'Blue Natsuki',
          portrait: flags.zackOutcome === 'killed' ? 'blue_serious' : 'blue_smirk',
          voice: 'blue',
        },
      ];
    }

    case 'save_snowdin_town':
      return [
        {
          text: '* Luzes mornas, risadas e o cheiro de madeira queimada enchem a praça de Snowdin. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_holiday_tree':
      return [
        {
          text: '* Uma enorme árvore decorada no coração da cidade. Um presente embrulhado em azul tem um bilhete: "Pro Zack não esquecer de dormir — Blue".',
          voice: 'narrator',
        },
      ];

    case 'sign_town_inn':
      return [{ text: '* "POUSADA NEVADO — Quartos quentes para viajantes cansados!"', voice: 'narrator' }];

    case 'sign_town_shop':
      return [{ text: '* "EMPÓRIO DE SNOWDIN — Comida, roupas quentes e equipamento!"', voice: 'narrator' }];

    case 'sign_town_grillbys':
      return [{ text: '* "GRILLBY\'S — Fritas quentes e conversa boa (sem fiado pro Blue)."', voice: 'narrator' }];

    case 'sign_town_librarby':
      return [
        {
          text: '* "BIBLIOTECA DE SNOWDIN — ABERTA!" (A placa ainda diz "BIBILOTECA", e alguém colou uma setinha apontando para a porta logo ao lado.)',
          voice: 'narrator',
        },
      ];

    case 'talk_town_bunny': {
      const deadSnowdin = flags.doggoOutcome === 'killed' || flags.dogsCoupleOutcome === 'killed' || flags.greaterDogOutcome === 'killed';
      const pzDone = countZackNewPuzzlesSolved(flags);
      if (route === 'genocide' || flags.snowdinKillsCount >= 4) {
        return [
          {
            text: '* P-por favor... eu só vim pegar o casaco do meu irmãozinho antes de correr pra casa... o Zack mandou todo mundo se abrigar!',
            speaker: 'Coelha Moradora',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (deadSnowdin) {
        return [
          {
            text: '* Ei... você viu os cães da Guarda Real voltando da trilha? Faz horas que ninguém aparece no Grillby\'s...',
            speaker: 'Coelha Moradora',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (pzDone >= 3 && seen > 0) {
        return [
          {
            text: '* Então foi você que resolveu os puzzles novos do Zack lá no norte? Ele passou pela praça contando pros quatro ventos!',
            speaker: 'Coelha Moradora',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (seen > 1) {
        return [
          {
            text: '* A Biblioteca logo aqui atrás tem umas fábulas ótimas e o rio ao sul da ponte está ótimo pra relaxar se o vento acalmar.',
            speaker: 'Coelha Moradora',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* O Empório vive com biscoitos novos nesta época, e a árvore da praça sempre recebe mais fitas quando a cidade está tranquila!',
            speaker: 'Coelha Moradora',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* O Zack assumiu a patrulha da cidade há umas duas semanas e nunca vi ninguém tão empolgado com placas de trânsito e puzzles!',
          speaker: 'Coelha Moradora',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
        {
          text: '* E o Blue... bom, o pessoal da praça sempre vê ele dando uma passada rápida no Grillby\'s e contando uma piada antes de sumir na neve.',
          speaker: 'Coelha Moradora',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];
    }

    case 'talk_town_bear':
      if (route === 'genocide' || flags.snowdinKillsCount >= 4) {
        return [
          {
            text: '* O frio hoje não é do vento, criança. É do medo que você trouxe na ponta das botas. Vai embora da nossa praça.',
            speaker: 'Urso de Snowdin',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (flags.snowdinFishCount > 0 && seen > 0) {
        return [
          {
            text: '* Soube que você andou jogando a linha no Rio Congelado! Já tirou mais bota velha ou mais moeda perdida hoje?',
            speaker: 'Urso de Snowdin',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* Política do bairro: se a neve apertar, entra no Grillby\'s e finge que a conta é problema do amanhã. E se quiser silêncio, a biblioteca tá logo ali.',
            speaker: 'Urso de Snowdin',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* O tempo anda esquisito nas trilhas lá fora, mas aqui em Snowdin a gente prefere esquentar as mãos perto do Grillby.',
          speaker: 'Urso de Snowdin',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];

    case 'talk_town_kid':
      if (route === 'genocide' || flags.snowdinKillsCount >= 4) {
        return [
          {
            text: '* ...O Zack disse pra eu ficar longe da estrada porque uma pessoa perigosa tava vindo... você não vai machucar ele, né?!',
            speaker: 'Garoto Monstro',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (countZackNewPuzzlesSolved(flags) >= 5) {
        return [
          {
            text: '* UAU!! Você venceu TODOS os cinco desafios novos do Zack?! Me ensina como se gira aqueles cata-ventos!!',
            speaker: 'Garoto Monstro',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* Eu queria ser patrulheiro igual aos cães da guarda! Mas por enquanto só deixo meu boneco de neve olhando a entrada da cidade.',
            speaker: 'Garoto Monstro',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ei! Você viu o Zack?! A armadura e o cachecol dele são tão irados! Todo mundo da praça gosta de ver ele treinando pose!',
          speaker: 'Garoto Monstro',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];

    case 'talk_snowdin_shopkeeper': {
      if (route === 'genocide') {
        const takenItems = typeof flags.genoShopQcItemsTaken === 'string' && flags.genoShopQcItemsTaken
          ? flags.genoShopQcItemsTaken.split(',').filter(Boolean)
          : [];
        const goldTaken = Boolean(flags.genoShopQcGoldTaken);
        const remainingItems = GENOCIDE_QC_SHOP.items.filter((it) => !takenItems.includes(it.id));
        const choices = [
          { label: 'Ler bilhete no balcão', triggerAction: 'loot_qc_note' },
          ...remainingItems.map((it) => ({
            label: it.label,
            triggerAction: `loot_qc_${it.id}`,
          })),
          ...(!goldTaken
            ? [{ label: `Pegar ${GENOCIDE_QC_SHOP.registerGold}G do caixa`, triggerAction: 'loot_qc_gold' }]
            : []),
          { label: 'Sair' },
        ];
        return [
          {
            text: `* O Empório está completamente vazio e silencioso. Sobre o balcão há apenas um bilhete escrito às pressas: ${GENOCIDE_QC_SHOP.note}`,
            voice: 'narrator',
            choices,
          },
        ];
      }
      return [
        {
          text:
            flags.snowdinKillsCount >= 4
              ? '* A-ah... por favor, leve o que precisar e pague se quiser... só não machuque ninguém na cidade...'
              : '* Olá, docinho! Que frio lá fora, né? Tenho comida quentinha e equipamento de viagem:',
          speaker: 'Vendedora de Snowdin',
          portrait: 'snowdin_shop',
          voice: 'monster',
          choices: [
            { label: 'Picolé Bonito (15G)', triggerAction: 'buy_nice_cream' },
            { label: 'Pãozinho Canela (25G)', triggerAction: 'buy_cinnamon_bun' },
            { label: 'Luva Resistente (50G)', triggerAction: 'buy_tough_glove' },
            { label: 'Bandana Corajosa (50G)', triggerAction: 'buy_manly_bandanna' },
            { label: 'Só olhando / Sair' },
          ],
        },
      ];
    }

    case 'talk_snowdin_innkeeper':
      return [
        {
          text:
            route === 'genocide' || flags.snowdinKillsCount >= 4
              ? '* ...Estamos trancando os quartos de cima por precaução. Se só quiser descansar em silêncio, use a cama da direita e siga viagem.'
              : '* Bem-vinda à Pousada Nevado! Como você parece ter andado bastante pelas Ruínas, a cama da direita está livre de graça para um cochilo.',
          speaker: 'Estalajadeira',
          portrait: 'snowdin_shop',
          voice: 'monster',
        },
      ];

    case 'interact_inn_bed':
      return [
        {
          text: '* Lençóis fofos e cheirando a lavanda congelada. Quer tirar um cochilo revitalizante?',
          voice: 'narrator',
          choices: [
            { label: 'Descansar na pousada', triggerAction: 'sleep_snowdin_inn' },
            { label: 'Continuar andando' },
          ],
        },
      ];

    case 'talk_grillby_bartender':
      return [
        {
          text: '* ...',
          speaker: 'Grillby',
          portrait: 'grillby',
          voice: 'grillby',
        },
        {
          text:
            route === 'genocide'
              ? '* Grillby mantém as chamas baixas e observa cada movimento seu em silêncio tenso.'
              : '* Grillby limpa um copo com cuidado e acena calorosamente para você.',
          voice: 'narrator',
        },
      ];

    case 'talk_doggo_grillbys':
      if (flags.doggoOutcome === 'killed') {
        return [
          {
            text: '* O banquinho onde Doggo costumava descansar está vazio.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* Se você não mexer nem uma pestana, eu juro que te pago uma tigela de petiscos depois!'
              : '* Ei! Se você sentar quietinha aí no banquinho, juro que consigo fingir que você sempre foi parte do balcão!',
          speaker: 'Doggo',
          portrait: 'doggo',
          voice: 'dog',
        },
      ];

    case 'talk_patron_grillbys':
      if (route === 'genocide' || flags.snowdinKillsCount >= 3) {
        return [
          {
            text: '* ...O Blue entrou aqui pálido há pouco, nem pediu ketchup. Só perguntou se o Zack já tinha voltado da fronteira.',
            speaker: 'Cliente do Grillby',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* Entre nós: o Blue vive dizendo que é preguiçoso, mas quando o Zack caiu no gelo semana passada, ele chegou lá antes de todo mundo.'
              : '* O Blue passa aqui quase todo fim de tarde. Ele fica brincando sobre o Zack, mas você percebe que ele sempre confere a porta quando está nervoso.',
          speaker: 'Cliente do Grillby',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];

    case 'talk_blue_grillbys':
      if (flags.grillbysVisited) {
        if (flags.zackOutcome === 'killed') {
          return [
            {
              text: '* ...o banquinho do lado ainda tá vazio. não tenho mais nada pra te oferecer aqui.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_serious',
              voice: 'blue',
            },
          ];
        }
        if (route === 'genocide') {
          return [
            {
              text: flags.zackBossDone
                ? '* ...já deu de papo por hoje. segue o teu caminho antes que eu mude de ideia.'
                : '* ...eu já disse o que tinha pra dizer. o zack ainda tá lá fora acreditando em você.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_serious',
              voice: 'blue',
            },
          ];
        }
        return [
          {
            text: flags.zackBossDone
              ? '* valeu pela companhia, garota. o grillby disse que, se você voltar vivo da superfície, a conta ainda continua no meu nome.'
              : '* valeu pela companhia, garota. o zack deve estar esperando lá na saída leste da cidade... vai mostrar pra ele o que você sabe fazer.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          },
        ];
      }
      if (route === 'genocide') {
        return [
          {
            text: '* ...o bar inteiro esvaziou antes mesmo de você empurrar a porta. só sobrou o cheiro de gordura velha e a minha paciência por um fio.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
          {
            text: '* senta aí se quiser. não vou oferecer piada nem crédito grátis hoje.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            choices: [
              {
                label: 'Hambúrguer (27 HP)',
                triggerAction: 'grillbys_order_burg',
              },
              {
                label: 'Batata Frita (27 HP)',
                triggerAction: 'grillbys_order_fries',
              },
            ],
          },
        ];
      }
      return [
        {
          text: '* opa, olha só quem resolveu fugir do vento. senta aí, a primeira rodada de hoje vai pra minha conta... ou melhor, pro meu crédito negativo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* o que vai querer pra esquentar o estômago? hambúrguer na chapa ou batata frita?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
          choices: [
            {
              label: 'Hambúrguer (27 HP)',
              triggerAction: 'grillbys_order_burg',
            },
            {
              label: 'Batata Frita (27 HP)',
              triggerAction: 'grillbys_order_fries',
            },
          ],
        },
      ];

    case 'blue_grillbys_part2': {
      const killed = getKilledKeyCharacters(flags);
      if (route === 'genocide') {
        return [
          {
            text: '* ...você nem tocou no ketchup. justo. acho que o clima não tá mesmo pra piada hoje.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          },
          {
            text: '* eu tenho dezesseis anos, cara. eu só queria tirar um cochilo em paz e ver meu irmão crescer feliz na Guarda Real.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            glitch: true,
          },
          {
            text:
              flags.zackOutcome === 'killed'
                ? '* ...e você arrancou até isso dele. não esquece o que fez aqui em snowdin.'
                : flags.zackBossDone
                  ? '* mas você continua empurrando essa linha do tempo pra um lugar bem feio. uma hora alguém vai cobrar a conta.'
                  : '* mas você continua empurrando essa linha do tempo pra um lugar bem feio. o zack tá lá na saída leste ainda acreditando em você. não transforma a bondade dele em erro.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            onCompleteAction: 'mark_grillbys_visited',
          },
        ];
      }
      if (killed.length > 0) {
        return [
          {
            text: '* ...hehe. comida boa ajuda a espantar o frio. pena que não apaga tudo lá fora.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_anxious',
            voice: 'blue',
          },
          {
            text: `* eu soube do que aconteceu com ${killed.slice(0, 2).join(' e ')}. não vou dar sermão aqui na frente do Grillby... mas sei que você consegue escolher melhor do que isso.`,
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
            glitch: true,
          },
          {
            text: '* o zack tá te esperando depois da saída leste. seja honesta com ele, tá bom?',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
            onCompleteAction: 'mark_grillbys_visited',
          },
        ];
      }
      return [
        {
          text: '* ...hehe. nada mal, né? só toma cuidado com o ketchup daqui—o vidro tem mania de escapar da tampa.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* ...ei. posso te perguntar uma coisa séria só por um segundo?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_anxious',
          voice: 'blue',
          glitch: true,
        },
        {
          text: '* ultimamente tudo parece estar... deslizando fora do lugar. como se alguém tivesse puxado um fio solto no fundo do mundo e ninguém mais quisesse admitir.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_anxious',
          voice: 'blue',
        },
        {
          text: '* eu fico contando piada ruim o tempo todo porque se eu parar pra pensar demais, dá a impressão de que até amanhã pode reiniciar do zero de novo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* ...mas esquece isso. você não precisa carregar o peso das minhas paranoias. o zack tá te esperando depois da saída leste. seja honesta com ele, tá bom?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
          onCompleteAction: 'mark_grillbys_visited',
        },
      ];
    }

    case 'zack_boss_confrontation': {
      const killed = getKilledKeyCharacters(flags);
      const spared = getSparedKeyCharacters(flags);
      if (route === 'genocide') {
        return [
          {
            text: '* ...Então é verdade.',
            speaker: 'Zack',
            portrait: 'zack_shocked',
            voice: 'zack',
          },
          {
            text: '* Snowdin está vazia. Os moradores se trancaram... e os cães da patrulha não voltaram.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Eu sou da Guarda Real há duas semanas. Achei que treinar ataques legais já era o bastante.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Eu gosto do meu irmão. Eu gosto dessa cidade. E ainda quero acreditar que qualquer um pode mudar.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* ...Mas eu não posso fechar os olhos e fingir que nada aconteceu.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Você não vai me convencer com sorrisos fáceis. Eu não confio em você agora.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Se eu tiver que convencer você na força pra proteger quem sobrou... que seja.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Não importa o que aconteça... vou proteger Snowdin!',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Olha só. O pequeno guarda resolveu levar o trabalho a sério.',
            speaker: 'Chara',
            voice: 'narrator',
            onCompleteAction: 'start_zack_boss_battle',
          },
        ];
      }
      if (killed.length > 0) {
        return [
          {
            text: '* Alto lá, humana! Eu ouvi rumores difíceis sobre o caminho que você trilhou até aqui...',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: `* Eu sei que ${killed[0]} não está mais por perto... mas isso não significa que você precisa continuar errando!`,
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Como recruta da Guarda Real, vou testar o seu coração com um duelo justo de ossos azuis e laranjas! Me prova que você ainda pode mudar!',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
            onCompleteAction: 'start_zack_boss_battle',
          },
        ];
      }
      return [
        {
          text: '* Alto lá, humana! A névoa branca desta fronteira é o palco perfeito para o nosso duelo honrado!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text:
            spared.length > 0
              ? `* Eu soube que você tratou ${spared.slice(0, 2).join(' e ')} com respeito! Isso só me deixa mais animado pra te enfrentar de igual para igual!`
              : '* Eu sei que você passou pela floresta sem machucar ninguém — e isso só me deixa mais animado para um duelo justo!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* Como membro oficial da Guarda Real há DUAS semanas inteiras, é meu dever testar a força da sua determinação!',
          speaker: 'Zack',
          portrait: 'zack_determined',
          voice: 'zack',
        },
        {
          text: '* Prepare-se para os meus ossos azuis e laranjas — minha especialidade exclusiva! Vamos ver o ritmo do seu coração!',
          speaker: 'Zack',
          portrait: 'zack_determined',
          voice: 'zack',
          onCompleteAction: 'start_zack_boss_battle',
        },
      ];
    }

    case 'talk_brothers_post_zack':
      if (flags.zackOutcome === 'spared') {
        return [
          {
            text: '* mandar bem lá dentro foi pouco, hein? você conseguiu deixar até o zack sem palavras por cinco segundos inteiros.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
          {
            text: '* EU NÃO FIQUEI SEM PALAVRAS! Só estava reorganizando meu discurso de amizade estratégica! ...Volta pra nos visitar antes de ir pra Waterfall, humana!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* ...o vento aqui ficou bem mais frio do que eu esperava. segue o seu caminho pra frente, garota.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    case 'save_waterfall_border':
      return [
        {
          text: '* O brilho azul distante das cavernas de Waterfall se reflete na última camada de neve. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_waterfall_crack':
      return [
        {
          text: '* Na fronteira entre Snowdin e Waterfall, uma fenda roxa pulsa em silêncio. Quanto mais fundo você desce, mais nítidas ficam as cicatrizes desse mundo.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'finish_snowdin_gate': {
      const killed = getKilledKeyCharacters(flags);
      const outcomeLine: DialogueLine =
        route === 'genocide'
          ? {
              text: '* ...Snowdin inteira ficou silenciosa. Até o cachecol do garoto virou lembrança na neve. ...Ei, Frisk—você não está pensando em vir atrás de mim no fim, está?',
              speaker: 'Flowey',
              portrait: 'flowey_hesitant',
              voice: 'flowey',
              glitch: true,
            }
          : flags.zackOutcome === 'killed' || killed.length > 0
            ? {
                text: `* ...Interessante. ${killed.slice(0, 2).join(' e ')} fora do caminho, mas ainda assim um rastro estranho de escolhas pela metade. Nem você sabe o que quer ser, sabe?`,
                speaker: 'Flowey',
                portrait: 'flowey_wicked',
                voice: 'flowey',
              }
            : {
                text: '* Amiguinha de todo mundo em Snowdin, hein? Que tocante. Quase me dá vontade de vomitar pólen.',
                speaker: 'Flowey',
                portrait: 'flowey_smug',
                voice: 'flowey',
              };
      return [
        outcomeLine,
        {
          text: '* Mas aproveite essa calma enquanto dura, Frisk. As águas de Waterfall lembram de coisas que nem os resets apagaram direito.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* ...Cada região aqui parece carregar um eco do que aconteceu com este universo. Adiante ficam as águas de Waterfall — siga para o norte quando estiver pronta.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
          onCompleteAction: 'finish_chapter_2',
        },
      ];
    }

    case 'talk_nicecream_guy':
      return [
        {
          text:
            route === 'genocide'
              ? '* ...Oi? Quer um Nice Cream? ...Eu tentei escrever um elogio no palito, mas as mãos tão tremendo demais hoje.'
              : '* Oi!! Quer um Nice Cream? Cada palito vem com uma mensagem pra deixar o seu dia mais doce! "Você consegue fazer qualquer coisa se acreditar!"',
          speaker: 'Vendedor de Nice Cream',
          portrait: 'nicecream',
          voice: 'monster',
          choices:
            route === 'genocide'
              ? undefined
              : [
                  {
                    label: 'Que fofo! Obrigada!',
                    reply: [
                      {
                        text: '* Eba!! Fico tão feliz! Se passar por Snowdin de novo, volta sempre que quiser um sorriso!',
                        speaker: 'Vendedor de Nice Cream',
                        portrait: 'nicecream',
                        voice: 'monster',
                      },
                    ],
                  },
                  {
                    label: 'Agora não, obrigada',
                  },
                ],
        },
      ];

    // =========================================================================
    // GRILLBY'S EXPANSION
    // =========================================================================
    case 'talk_fuku_grillbys':
      if (route === 'genocide') {
        return [
          {
            text: '* ...As mesas estão todas vazias hoje. Melhor eu voltar logo pro calor da cozinha.',
            speaker: 'Fuku Fire',
            portrait: 'snowdin_npc',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            flags.zackOutcome === 'killed'
              ? '* ...Ninguém falou mais no Zack desde ontem. O fogo do Grillby mal tá esquentando hoje...'
              : flags.zackOutcome === 'spared'
                ? '* Ei! Eu ouvi falar da luta com o Zack! Até o fogo do Grillby ficou mais animado hoje! Quer conversar sobre o quê?'
                : '* O Grillby quase nunca fala, mas ele sabe ouvir melhor que qualquer um em Snowdin. Quer bater um papo?',
          speaker: 'Fuku Fire',
          portrait: 'snowdin_npc',
          voice: 'narrator',
          choices: [
            {
              label: 'Sobre os irmãos',
              reply: [
                {
                  text:
                    flags.zackOutcome === 'killed'
                      ? '* O Blue só senta ali no canto e não pede nem ketchup mais. Ninguém sabe o que dizer.'
                      : '* O Zack passa aqui prometendo cozinhar pro bairro inteiro, e o Blue paga tudo com um sorriso preguiçoso... depois que o mês vira!',
                  speaker: 'Fuku Fire',
                  portrait: 'snowdin_npc',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Sobre o clima',
              reply: [
                {
                  text: flags.waterfallCompleted
                    ? '* Ouvi dizer que o ar de Hotland está mais forte que nunca. Ainda bem que aqui a gente tem fritas quentes!'
                    : '* Nevasca forte lá fora, mas dentro do Grillby parece sempre fim de tarde.',
                  speaker: 'Fuku Fire',
                  portrait: 'snowdin_npc',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];
    case 'talk_grillbys_villager':
      if (route === 'genocide') {
        return [
          {
            text: '* ...Estávamos juntando as coisas pra evacuar. Não quero confusão com você.',
            speaker: 'Moradora',
            portrait: 'town_npc',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* O hambúrguer derrete na boca e as batatas vêm sempre quentinhas! Quer saber uma fofoca de Snowdin?',
          speaker: 'Moradora',
          portrait: 'town_npc',
          voice: 'narrator',
          choices: [
            {
              label: 'Fiado do Blue',
              reply: [
                {
                  text: '* Ele deixa uma pilha gigante de notas todo mês, mas quando alguém fica sem ouro pra jantar, o próprio Blue paga escondido!',
                  speaker: 'Moradora',
                  portrait: 'town_npc',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Sobre a Undyne',
              reply: [
                {
                  text:
                    flags.undyneOutcome === 'killed'
                      ? '* ...Todo mundo ficou quieto quando as notícias de Waterfall chegaram. Snowdin nunca achou que ia ficar sem a capitã.'
                      : flags.undyneOutcome === 'spared'
                        ? '* Dizem que ela anda vindo aqui atrás do Blue com desculpa de "patrulha"... e sai sempre sorrindo!'
                        : '* A capitã Undyne assusta meio mundo treinando na neve, mas é quem mais protege esta cidade.',
                  speaker: 'Moradora',
                  portrait: 'town_npc',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];
    case 'inspect_grillbys_jukebox':
      return [
        {
          text: '* Uma jukebox antiga cheia de discos de inverno e jazz quente. Você aperta o botão e o ritmo enche o salão!',
          voice: 'narrator',
          onCompleteAction: 'toggle_grillbys_jukebox',
        },
      ];
    case 'inspect_grillbys_menu':
      return [
        {
          text: '* CARDÁPIO: Hambúrguer (15G) | Batata Quente (15G) | Ketchup Especial do Blue (grátis, mas só em copo de vidro).',
          voice: 'narrator',
        },
      ];
    case 'inspect_grillbys_ketchup':
      return [
        {
          text: '* Fileiras e fileiras de ketchup. Todas exatamente com o rótulo virado para o lado do Blue.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // CASA DE UNDYNE & EVENTO DE TREINAMENTO DE SNOWDIN
    // =========================================================================
    case 'inspect_undyne_training_dummy':
      return [
        {
          text: '* Um boneco de treino todo chamuscado e cheio de marcas de lança. Há um bilhete colado: "NÃO BATA FRACO!"',
          voice: 'narrator',
        },
      ];
    case 'inspect_undyne_spear_rack':
      return [
        {
          text: '* Uma coleção impressionante de lanças ornamentais — e uma colher de pau pintada de azul claro no meio delas.',
          voice: 'narrator',
        },
      ];
    case 'inspect_undyne_cooking_pot':
      return [
        {
          text: '* Uma panela gigantesca ainda morna. Cheira a macarrão com entusiasmo excessivo e um pouquinho de fumaça.',
          voice: 'narrator',
        },
      ];
    case 'inspect_undyne_brothers_photo':
      return [
        {
          text: '* Uma foto emoldurada de Undyne erguendo Zack no ombro enquanto Blue revira os olhos com um sorriso discreto no canto.',
          voice: 'narrator',
        },
      ];
    case 'talk_undyne_house':
      if (flags.undyneOutcome === 'killed' || route === 'genocide') {
        return [
          {
            text: '* (A casa está vazia e fria. As lanças na parede parecem guardar um silêncio pesado.)',
            voice: 'narrator',
          },
        ];
      }
      if (flags.undyneOutcome === 'spared' && canUnlockSnowdinTraining(flags)) {
        return [
          {
            text: '* HA! Bem-vinda ao meu QG avançado em Snowdin! Se quiser treinar reflexo com a gente, fala com o Zack ou o Blue aí do lado!',
            speaker: 'Undyne',
            portrait: 'undyne_confident',
            voice: 'undyne',
          },
          {
            text: '* Nada como amizade de verdade: lanças, suor e uma panela de espaguete pronta depois!',
            speaker: 'Undyne',
            portrait: 'undyne_blush',
            voice: 'undyne',
          },
        ];
      }
      if (flags.undyneOutcome === 'spared') {
        return [
          {
            text:
              flags.zackOutcome === 'killed'
                ? '* ...Não estou com clima pra treino hoje. Só vim pegar minhas coisas e pensar um pouco.'
                : '* HA! Dei uma passada aqui em Snowdin pra conferir os troféus. Quando tudo lá fora acalmar, a gente marca o treino!',
            speaker: 'Undyne',
            portrait: flags.zackOutcome === 'killed' ? 'undyne_fierce' : 'undyne_confident',
            voice: 'undyne',
          },
        ];
      }
      return [
        {
          text: '* (A casa está cheia de troféus de força e anotações de patrulha. Parece que a dona está de plantão em Waterfall.)',
          voice: 'narrator',
        },
      ];
    case 'start_snowdin_training_event':
      if (!canUnlockSnowdinTraining(flags)) {
        return [
          {
            text:
              flags.undyneOutcome === 'killed' || flags.zackOutcome === 'killed' || route === 'genocide'
                ? '* (O pátio de treino está silencioso. Ninguém vai aparecer para essa aula.)'
                : '* (A casa ainda está vazia. Esse treino só poderá acontecer depois que você resolver tudo com Undyne e Zack em paz.)',
            voice: 'narrator',
          },
        ];
      }
      return flags.snowdinTrainingDone
        ? [
            {
              text: '* Você já concluiu o treino triplo! O Zack ainda exibe a medalha de papelão que a Undyne cortou.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_smirk',
              voice: 'blue',
            },
          ]
        : [
            {
              text: '* OK, RECRUTAS!! Hoje o treino é EM EQUIPE: desvie das ideias do Zack, para de bocejar Blue, e NÃO derrube a panela!',
              speaker: 'Undyne',
              portrait: 'undyne_fierce',
              voice: 'undyne',
            },
            {
              text: '* EU TÔ PRONTO! Fiz três alongamentos e um osso azul de aquecimento! Capitã, repara na postura!',
              speaker: 'Zack Natsuki',
              portrait: 'zack_proud',
              voice: 'zack',
            },
            {
              text: '* ...eu só tô aqui pra garantir que ninguém atravesse a parede de madeira. mas admite, undyne: você sempre sorri mais quando tá dando aula.',
              speaker: 'Blue Natsuki',
              portrait: 'blue_smirk',
              voice: 'blue',
            },
            {
              text: '* O-O QUÊ?! EU NÃO TÔ SORRINDO, ISSO É EXPRESSÃO DE GUERRA!! ...Fala pra ele, humana!',
              speaker: 'Undyne',
              portrait: 'undyne_blush',
              voice: 'undyne',
              choices: [
                {
                  label: 'Vocês combinam',
                  reply: [
                    {
                      text: '* E-EI!! Foco no treino, pivete!! ...Quer dizer, obrigada?!',
                      speaker: 'Undyne',
                      portrait: 'undyne_blush',
                      voice: 'undyne',
                    },
                    {
                      text: '* heh. parece que a gente perdeu a discussão antes de começar, capitã.',
                      speaker: 'Blue Natsuki',
                      portrait: 'blue_flustered',
                      voice: 'blue',
                    },
                    {
                      text: '* VOCÊS DOIS ESTÃO FICANDO VERMELHOS?! ISSO É O PODER DO TREINAMENTO INTENSO!!',
                      speaker: 'Zack Natsuki',
                      portrait: 'zack_happy',
                      voice: 'zack',
                    },
                  ],
                },
                {
                  label: 'Elogiar o Zack',
                  reply: [
                    {
                      text: '* FINALMENTE ALGUÉM RECONHECE A MINHA FORMA MAGNÂNIMA! ACHO QUE MERECEMOS UMA PAUSA DE ESPAGUETE!',
                      speaker: 'Zack Natsuki',
                      portrait: 'zack_happy',
                      voice: 'zack',
                    },
                    {
                      text: '* boa escolha, pivete. desviar do assunto com espaguete sempre salva a pele.',
                      speaker: 'Blue Natsuki',
                      portrait: 'blue_calm',
                      voice: 'blue',
                    },
                  ],
                },
              ],
            },
            {
              text: '* Vocês treinam por uma hora inteira entre risadas, lanças e ossos luminosos! Sua determinação se fortalece (+HP cheio e +40G)!',
              voice: 'narrator',
              onCompleteAction: 'complete_snowdin_training',
            },
          ];

    default:
      return null;
  }
}
