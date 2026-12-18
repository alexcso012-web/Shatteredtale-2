import { zackEvent } from '../zackPuzzles';
import { DialogueLine, StoryFlags } from '../types';
import { getKilledKeyCharacters, getSparedKeyCharacters, getStoryRouteTone } from '../rules';

export function getSnowdinEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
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
          text: '* "BIBLIOTECA DE SNOWDIN" (A placa está escrita "BIBILOTECA", e alguém riscou por cima tentando consertar).',
          voice: 'narrator',
        },
      ];

    case 'talk_town_bunny': {
      const deadSnowdin = flags.doggoOutcome === 'killed' || flags.dogsCoupleOutcome === 'killed' || flags.greaterDogOutcome === 'killed';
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
      if (seen > 0) {
        return [
          {
            text: '* Se passar pela casa dos irmãos Natsuki depois, aposto que o Zack vai querer te mostrar a coleção de receitas dele!',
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
          text: '* E o Blue... bom, às vezes ele some por horas e aparece cansado do nada, mas sempre dá um jeito de fazer todo mundo rir.',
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
      if (seen > 0) {
        return [
          {
            text: '* Política do bairro: se a neve apertar, entra no Grillby\'s e finge que a conta é problema do amanhã.',
            speaker: 'Urso de Snowdin',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ouvi dizer que a realidade anda pregando peças nos túneis ultimamente, mas aqui em Snowdin a gente prefere esquentar as mãos perto do Grillby.',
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
      if (seen > 0) {
        return [
          {
            text: '* O Blue tentou me ensinar a fazer piada ruim, mas o Zack disse que primeiro eu tenho que aprender a fazer espaguete!',
            speaker: 'Garoto Monstro',
            portrait: 'snowdin_npc',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ei! Você viu o Zack?! As orelhas e o cachecol dele são tão irados! Eu quero usar ossos laranjas quando crescer igual ele!',
          speaker: 'Garoto Monstro',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];

    case 'talk_snowdin_shopkeeper':
      return [
        {
          text:
            route === 'genocide' || flags.snowdinKillsCount >= 4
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
        return [
          {
            text: '* valeu pela companhia, garota. o zack deve estar esperando lá na saída leste da cidade... vai mostrar pra ele o que você sabe fazer.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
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
            text: '* mas você continua empurrando essa linha do tempo pra um lugar bem feio. o zack tá lá na saída leste ainda acreditando em você. não transforma a bondade dele em erro.',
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
            text: '* Para aí, humana. O pessoal da vila se trancou em casa... e os cães da patrulha não voltaram do turno.',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Eu sei que só tô na Guarda Real há duas semanas, e talvez eu pareça ingênuo pro Blue... mas eu NÃO vou te deixar seguir machucando todo mundo!',
            speaker: 'Zack',
            portrait: 'zack_determined',
            voice: 'zack',
          },
          {
            text: '* Mesmo agora, eu ainda acho que você pode escolher parar! Mas se não baixar a arma... vai ter que encarar meus ossos azuis e laranjas primeiro!',
            speaker: 'Zack',
            portrait: 'zack_proud',
            voice: 'zack',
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

    default:
      return null;
  }
}
