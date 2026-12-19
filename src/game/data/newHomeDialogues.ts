import { classifyAct5Route, getKilledKeyCharacters, getSparedKeyCharacters, getStoryRouteTone, isEligibleForTrueLab } from '../rules';
import { BLUE_DIALOGUES, getBlueDeathSequence, loadBlueMemory } from '../blueBattle';
import { DialogueLine, StoryFlags } from '../types';

export function getNewHomeEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const route = classifyAct5Route(flags);
  const routeTone = getStoryRouteTone(flags);
  const seen = Number(flags[`seen_${eventId}`] ?? 0);

  // Override optional NPC talks during True Pacifist post-barrier free roam
  if (flags.postGameUnlocked) {
    if (eventId === 'talk_snowdin_bunny' || eventId === 'talk_town_bear' || eventId === 'talk_snowdin_kid') {
      return [
        {
          text: '* As luzes da Barreira caíram! Todo mundo em Snowdin já está fazendo as malas para ver o céu de verdade pela primeira vez!',
          speaker: 'Morador de Snowdin',
          portrait: 'snowdin_npc',
          voice: 'monster',
        },
      ];
    }
    if (eventId === 'talk_grillby_bartender') {
      return [
        {
          text: '* ...Vou abrir uma filial ao ar livre na superfície. Já estou treinando hambúrgueres sob luz natural.',
          speaker: 'Grillby',
          portrait: 'grillby',
          voice: 'monster',
        },
      ];
    }
    if (eventId === 'talk_alphys_lab_after_quiz' || eventId === 'talk_alphys_resort_date') {
      return [
        {
          text: '* F-Frisk! Ainda bem que você passou por aqui antes de subir para o pôr do sol! Eu e as famílias dos Amalgamados finalmente conversamos sem segredos.',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
      ];
    }
  }

  switch (eventId) {
    // =========================================================================
    // BRIDGE FROM ACT 4 CAPITAL ELEVATOR INTO ACT 5
    // =========================================================================
    case 'finish_hotland_act4': {
      if (isEligibleForTrueLab(flags) && !flags.trueLabCompleted) {
        return [
          {
            text: '* *BIP-BIP!* O telefone vibra justo diante do elevador da Capital.',
            voice: 'narrator',
          },
          {
            text: '* F-Frisk, espera! Antes de enfrentar o Rei Asgore... eu não consigo mais esconder o que aconteceu no andar inferior do meu laboratório.',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          {
            text: '* A porta com a placa de "Banheiro" no Laboratório de Hotland leva ao True Lab. Vá até lá descobrir a verdade... eu deixei destrancado para você.',
            speaker: 'Alphys',
            portrait: 'alphys_shy',
            voice: 'alphys',
            choices: [
              {
                label: 'Ir ao True Lab no Laboratório da Alphys',
                triggerAction: 'enter_true_lab_from_core',
              },
              {
                label: 'Explorar o CORE antes',
              },
            ],
          },
        ];
      }
      if (route === 'genocide') {
        return [
          {
            text: '* O elevador da Capital aguarda em silêncio absoluto. Falta pouco para o fim desta linha do tempo.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
            choices: [
              {
                label: 'Subir para New Home (Ato Final)',
                triggerAction: 'enter_new_home_from_core',
              },
              {
                label: 'Ainda não',
              },
            ],
          },
        ];
      }
      return [
        {
          text: '* O Grande Elevador da Capital conecta diretamente o CORE a New Home, onde a Sala do Julgamento e o Rei Asgore aguardam.',
          voice: 'narrator',
          choices: [
            {
              label: 'Subir para New Home (Ato 5)',
              triggerAction: 'enter_new_home_from_core',
            },
            {
              label: 'Ficar em Hotland mais um pouco',
            },
          ],
        },
      ];
    }

    // =========================================================================
    // TRUE LAB (TRUE PACIFIST PATH)
    // =========================================================================
    case 'true_lab_arrival':
      return [
        {
          text: '* O elevador despenca bem abaixo do laboratório comum. O ar aqui é frio, úmido e cheira a ferro antigo.',
          voice: 'narrator',
        },
        {
          text: '* Que lugar escondido e mórbido. Aposto que todos aqueles relatórios "oficiais" da Alphys tinham páginas arrancadas por um motivo.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
          onCompleteAction: 'mark_true_lab_entered',
        },
      ];

    case 'save_true_lab_entry':
      return [
        {
          text: '* Monitores pálidos zumbem no escuro enquanto você lê o silêncio deste laboratório esquecido. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_true_lab_entry_1':
      return [
        {
          text: '* As luzes fluorescentes piscam com um zumbido elétrico enquanto a tela liga sozinha.',
          voice: 'narrator',
        },
        {
          text: '* REGISTRO #01–#05: "O rei pediu pesquisas sobre as ALMAS e um meio de quebrar a Barreira sem depender de sete mortes humanas."',
          voice: 'narrator',
        },
        {
          text: '* "Isolei a substância que sustenta as almas humanas após a morte. Dei a ela o nome de DETERMINAÇÃO."',
          voice: 'narrator',
        },
        {
          text: '* REGISTRO #08 (anexado às pressas): "Os primeiros monstros caídos acordaram... mas a matéria física deles não está suportando o brilho. Não sei mais o que responder às famílias."',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'inspect_true_lab_tapes':
      return [
        {
          text: '* Fitas antigas marcadas com caligrafia infantil descansam junto ao terminal. Nenhuma delas pertence às experiências recentes.',
          voice: 'narrator',
        },
        {
          text: '* "...promete que vai continuar sorrindo com o seu plano?" ...A voz trêmula nas gravações ecoa de uma época muito anterior.',
          voice: 'narrator',
        },
        {
          text: '* ...Não precisa encarar essas fitas por tanto tempo, Frisk. Passado enterrado não muda quem está segurando o controle agora.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'interact_true_lab_vending':
      return [
        {
          text: flags.popatoChispsTaken
            ? '* A máquina velha do True Lab já não tem mais pacotes sobrando.'
            : '* Você aperta o único botão que ainda funciona na máquina enferrujada e pega um pacote de Popato Chisps! (+11 HP).',
          voice: 'narrator',
          onCompleteAction: flags.popatoChispsTaken ? undefined : 'collect_popato_chisps',
        },
      ];

    case 'inspect_true_lab_crack':
      return [
        {
          text: '* Uma fissura pálida atravessa o piso metálico, quase idêntica às marcas encontradas em Waterfall e Hotland.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Mesmo aqui embaixo, as rachaduras deste mundo lembram quem mexeu onde não devia antes de nós chegarmos.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_true_lab_dt_logs':
      return [
        {
          text: '* REGISTRO #12–#16: "Os corpos dos monstros caídos acordaram... mas sem massa física suficiente para suportar a Determinação, eles começaram a derreter juntos."',
          voice: 'narrator',
        },
        {
          text: '* "Não tive coragem de contar às famílias. Se eu falhar, quem vai perdoar o que sobrou deles?"',
          voice: 'narrator',
        },
      ];

    case 'inspect_true_lab_flowey_log':
      return [
        {
          text: '* REGISTRO #08 & #18: "Injetei Determinação no primeiro receptáculo dourado do jardim do rei... mas a flor desapareceu do vaso. Não sinto alma nenhuma nela."',
          voice: 'narrator',
        },
        {
          text: '* ...Aha. Então foi assim que aquela erva daninha ganhou vida própria.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'amalgamate_encounter':
      if (flags.amalgamateDone) {
        return [
          {
            text: '* A criatura branca observa você com calma no corredor.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* O ar atrás das cubas escurece. Uma silhueta feita de vários rostos e patas fundidas desliza pelo piso metálico em sua direção!',
          voice: 'narrator',
        },
        {
          text: '* *...au... quem... tá aí...?* — A voz sai misturada em ecos trêmulos. Ela não parece querer machucar — só está assustada e confusa.',
          speaker: 'Amalgamado',
          portrait: 'amalgamate',
          voice: 'amalgamate',
          onCompleteAction: 'start_amalgamate_battle',
        },
      ];

    case 'post_amalgamate_pacify':
      return [
        {
          text: '* Depois de ser acalmada com cuidado, a criatura se enrosca pacificamente perto das cubas e libera a passagem para a sala do gerador.',
          voice: 'narrator',
        },
      ];

    case 'talk_amalgamate_pacified':
      return [
        {
          text: '* *...obri...gada... cheiro bom...* — O Amalgamado encosta de leve em sua mão antes de voltar a descansar.',
          speaker: 'Amalgamado',
          portrait: 'amalgamate',
          voice: 'amalgamate',
        },
      ];

    case 'save_true_lab_power':
      return [
        {
          text: '* O gerador central do True Lab pulsa em espera diante do último registro da Alphys. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_true_lab_final_log':
      return [
        {
          text: '* REGISTRO FINAL: "Chega de mentiras. Se existir alguém capaz de ouvir do outro lado, eu vou devolver cada um deles para suas famílias — custe o que custar."',
          voice: 'narrator',
        },
      ];

    case 'use_tl_sink_1':
      return [{ text: '* Você gira a torneira da pia 1. Um jato fraco de água turva escorre — algo tilinta lá dentro.', voice: 'narrator', onCompleteAction: 'tl_sink_1' }];
    case 'use_tl_sink_2':
      return [{ text: '* Você abre a pia 2. A tubulação estala e cospe uma névoa gelada.', voice: 'narrator', onCompleteAction: 'tl_sink_2' }];
    case 'use_tl_sink_3':
      return [{ text: '* Você aciona a pia 3.', voice: 'narrator', onCompleteAction: 'tl_sink_3' }];
    case 'inspect_tl_sinks_log':
      return [{ text: '* REGISTRO 07: "Deixei a Chave VERMELHA no encanamento enquanto as três pias estavam em manutenção. Ligue todas para soltar a trava."', voice: 'narrator' }];

    case 'inspect_tl_bed_empty':
      return [{ text: '* Um lençol amassado e ainda frio. Ninguém dormiu aqui há semanas.', voice: 'narrator' }];
    case 'inspect_tl_bed_key':
      return [
        {
          text: flags.trueLabYellowKey
            ? '* O travesseiro já está vazio. Você pegou a Chave AMARELA daqui.'
            : '* Sob o travesseiro amarelado, você encontra a Chave AMARELA do gerador!',
          voice: 'narrator',
          onCompleteAction: flags.trueLabYellowKey ? undefined : 'tl_get_yellow_key',
        },
      ];
    case 'inspect_tl_bed_creepy':
      return [{ text: '* Os lençóis se mexem um segundo... mas quando você olha direito, é só o vento do ventilador atrás da parede.', voice: 'narrator' }];
    case 'inspect_tl_bedroom_log':
      return [{ text: '* REGISTRO 11: "Eu não consigo mais pregar os olhos. Escondi a Chave AMARELA debaixo do travesseiro do canto pra ninguém ligar isso antes da hora."', voice: 'narrator' }];
    case 'inspect_tl_secret_console':
      return [
        {
          text: '* Um console auxiliar piscando no canto escuro... O monitor mostra um eco das suas próprias pegadas entrando neste quarto — três segundos ANTES de você chegar.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* REGISTRO APAGADO #09: "Alguém deixou um recado sem assinatura na mesa do Blue: \'Você já testou o que acontece quando uma mente lembra demais?\' A luz apagou logo em seguida."',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* ...Silêncio pesado. Parece que até este andar respira quando ninguém está olhando.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'toggle_tl_fan':
      return [
        {
          text: flags.trueLabFanCleared
            ? '* O exaustor industrial já está ligado — a névoa se dissipou.'
            : '* Você puxa a alavanca do exaustor! A névoa densa do corredor recua e revela a porta para a ala dos banheiros!',
          voice: 'narrator',
          onCompleteAction: flags.trueLabFanCleared ? undefined : 'tl_clear_fan',
        },
      ];

    case 'inspect_tl_bathtub':
      return [
        {
          text: flags.trueLabGreenKey
            ? '* A cortina da banheira balança vazia. Você já pegou a Chave VERDE.'
            : '* Você afasta a cortina da banheira com o coração acelerado... atrás dela repousa a Chave VERDE!',
          voice: 'narrator',
          onCompleteAction: flags.trueLabGreenKey ? undefined : 'tl_get_green_key',
        },
      ];

    case 'inspect_tl_blue_key_fridge':
      return [
        {
          text: flags.trueLabBlueKey
            ? '* Só garrafas vazias e um cheiro de gelo antigo.'
            : '* No fundo do refrigerador descongelado, envolta em papel de teste, está a Chave AZUL!',
          voice: 'narrator',
          onCompleteAction: flags.trueLabBlueKey ? undefined : 'tl_get_blue_key',
        },
      ];

    case 'inspect_tl_bath_log':
      return [{ text: '* REGISTRO 16: "Com as quatro chaves (Vermelha, Amarela, Verde e Azul), o gerador volta a funcionar. Só falta coragem para encarar todos lá em cima."', voice: 'narrator' }];

    case 'interact_true_lab_generator': {
      if (flags.trueLabPowerRestored) {
        return [
          {
            text: '* O gerador já foi restaurado. O elevador para New Home aguarda logo ao norte.',
            voice: 'narrator',
          },
        ];
      }
      const missing: string[] = [];
      if (!flags.trueLabRedKey) missing.push('Vermelha (Pias)');
      if (!flags.trueLabYellowKey) missing.push('Amarela (Dormitório)');
      if (!flags.trueLabGreenKey) missing.push('Verde (Banheira)');
      if (!flags.trueLabBlueKey) missing.push('Azul (Geladeira)');
      if (missing.length > 0) {
        return [
          {
            text: `* O painel do gerador pede quatro chaves de segurança! Faltam: ${missing.join(', ')}.`,
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você encaixa as quatro chaves coloridas e religa o disjuntor principal! As luzes de emergência do True Lab acendem de uma vez e o elevador ao norte desperta.',
          voice: 'narrator',
        },
        {
          text: '* *F-Frisk...* — A voz da Alphys sai pelos alto-falantes, trêmula mas firme. — *Você viu tudo, não viu? Obrigada por não fugir de mim depois disso.*',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
        {
          text: '* Vou contar tudo às famílias ainda hoje e nos encontramos perto do castelo. O elevador aí na frente leva direto para New Home!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
          onCompleteAction: 'restore_true_lab_power',
        },
      ];
    }

    case 'enter_true_lab_elevator':
      if (!flags.trueLabPowerRestored) {
        return [
          {
            text: '* O elevador está sem energia. Ligue o gerador central primeiro.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* As portas do elevador se fecham com um clique pesado. Enquanto você sobe para New Home, vinhas estranhas crescem lá embaixo selando o retorno ao CORE.',
          voice: 'narrator',
          onCompleteAction: 'ride_true_lab_to_new_home',
        },
      ];

    // =========================================================================
    // NEW HOME, HOUSE & 7 COFFINS
    // =========================================================================
    case 'new_home_arrival':
      return [
        {
          text:
            route === 'genocide'
              ? '* A Capital inteira está vazia e silenciosa sob uma luz cinzenta imóvel.'
              : '* New Home se ergue em tons solenes de cinza e dourado — silenciosa, vasta e carregada de lembranças antigas.',
          voice: 'narrator',
          onCompleteAction: 'mark_new_home_entered',
        },
      ];

    case 'save_new_home_entry':
      return [
        {
          text: '* As torres silenciosas de New Home observam sua caminhada final pela capital dos monstros. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_vine_barrier':
      return [
        {
          text: '* Vinhas espessas com espinhos selaram o elevador de volta para o CORE. Só há um caminho à frente agora.',
          voice: 'narrator',
        },
      ];

    case 'inspect_new_home_vista':
      return [
        {
          text: '* Da balaustrada de pedra, toda a cidade cinzenta parece suspensa em memórias. Mesmo longe das Ruínas, esta arquitetura lembra outro lar.',
          voice: 'narrator',
        },
      ];

    // Jardim das Flores Douradas (New Home)
    case 'inspect_nh_garden_sign':
      return [
        {
          text: '* Uma placa antiga meio coberta de pétalas: "Desperte as três flores em harmonia — Oeste, Centro e Leste — para lembrar o eco que dorme aqui."',
          voice: 'narrator',
        },
      ];
    case 'touch_nh_flower_1':
      return [
        {
          text: flags.nhFlower1
            ? '* A flor dourada do oeste brilha com um tom sereno.'
            : '* Você toca a flor do oeste. Uma nota cálida de sino ressoa pelo jardim!',
          voice: 'narrator',
          onCompleteAction: flags.nhFlower1 ? undefined : 'nh_flower_step_1',
        },
      ];
    case 'touch_nh_flower_2':
      return [
        {
          text: flags.nhFlower2
            ? '* A flor central já guarda seu eco dourado.'
            : '* Você toca a flor do centro! Pétalas giram no ar em silêncio.',
          voice: 'narrator',
          onCompleteAction: flags.nhFlower2 ? undefined : 'nh_flower_step_2',
        },
      ];
    case 'touch_nh_flower_3':
      return [
        {
          text: flags.nhFlower3
            ? '* As três flores já cantam juntas em paz.'
            : '* Você toca a flor do leste!',
          voice: 'narrator',
          onCompleteAction: flags.nhFlower3 ? undefined : 'nh_flower_step_3',
        },
      ];
    case 'inspect_nh_garden_bench':
      return [
        {
          text:
            route === 'genocide'
              ? '* Um banco coberto de poeira. As flores abaixo parecem ter perdido a cor.'
              : '* Um banco de pedra esculpido para duas crianças pequenas. Alguém deixou duas fitas amarradas no braço de madeira — ainda firmes.',
          voice: 'narrator',
        },
        ...(route !== 'genocide'
          ? [
              {
                text: '* ...Eu lembro de sentar aqui tentando fazer Asriel parar de chorar por causa de um machucado no joelho. Ele sempre ria fácil.',
                speaker: 'Chara',
                portrait: 'chara_neutral' as const,
                voice: 'chara' as const,
              },
            ]
          : []),
      ];
    case 'inspect_nh_garden_crack':
      return [
        {
          text: '* Uma rachadura minúscula pulsa sob as raízes douradas, quase invisível à luz suave da capital.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Tudo o que começou lá nas Ruínas também deixou marcas aqui. O fim está logo ali adiante.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    // Arquivo Real (New Home)
    case 'inspect_nh_lib_souls':
      return [
        {
          text: '* CRÔNICAS DAS SETE ALMAS: registros cuidadosos de cada criança humana que atravessou o Subterrâneo — Paciência, Bravura, Integridade, Perseverança, Bondade e Justiça.',
          voice: 'narrator',
        },
        {
          text: '* Na margem da última página, uma nota escrita a tinta fresca: "Se a sétima alma recusar o ódio, talvez não precisemos de mais nenhuma cápsula."',
          voice: 'narrator',
        },
      ];
    case 'inspect_nh_lib_war':
      return [
        {
          text: '* CORRESPONDÊNCIA DE GERSON PARA ASGORE: "Velho amigo, medo transforma bons reis em prisioneiros das próprias promessas. Ainda há tempo de escutar."',
          voice: 'narrator',
        },
      ];
    case 'inspect_nh_lib_science':
      return [
        {
          text: '* REGISTRO DE NOMIAÇÃO REAL: "A pedido do antigo Cientista Real Blue Natsuki, transfere-se oficialmente a direção do laboratório para a Dra. Alphys."',
          voice: 'narrator',
        },
        {
          text: '* No verso, um bilhete de Blue: "Cuida bem deles, Al. E não esquece de dormir antes das três da manhã."',
          voice: 'narrator',
        },
      ];
    case 'inspect_nh_lib_letters':
      return [
        {
          text: '* Uma escrivaninha impecável com cartas jamais enviadas endereçadas às Ruínas. Nenhuma delas foi rasgada.',
          voice: 'narrator',
        },
      ];
    case 'pickup_nh_archive_reward':
      return [
        {
          text: '* Sob um livro dourado, você encontra um Starfait Estelar (+34 HP) e 60G guardados como provisão real de emergência!',
          voice: 'narrator',
          onCompleteAction: 'collect_nh_archive_reward',
        },
      ];

    case 'talk_new_home_story_1':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* ...A rua está vazia. Apenas o eco seco de uma história antiga sobre a primeira criança humana paira nas pedras cinzentas.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* Nunca nos esquecemos do jeito que o pequeno príncipe Asriel sorria ao lado daquela criança humana.'
              : '* Ah, viajante... você sabe por que esta cidade parece tão quieta? Muito tempo atrás, a primeira criança humana caiu no Subterrâneo.',
          speaker: 'Morador de New Home',
          portrait: 'town_npc',
          voice: 'monster',
        },
        ...(seen === 0
          ? [
              {
                text: '* O pequeno príncipe Asriel a encontrou e a trouxe para o castelo. O rei e a rainha passaram a cuidar dos dois como filhos.',
                speaker: 'Morador de New Home',
                portrait: 'town_npc' as const,
                voice: 'monster' as const,
              },
              {
                text: '* Durante anos, o Subterrâneo inteiro voltou a sorrir — como se os monstros e os humanos finalmente dividissem um único lar.',
                speaker: 'Morador de New Home',
                portrait: 'town_npc' as const,
                voice: 'monster' as const,
              },
            ]
          : []),
      ];

    case 'talk_new_home_story_2':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Ninguém ficou na calçada para contar a tragédia da superfície. A história já foi substituída pelo seu silêncio.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* As flores douradas ainda crescem no jardim do rei, lembrando o último desejo daquela criança.'
              : '* Mas a criança adoeceu gravemente... e pediu apenas para ver as flores douradas de sua aldeia na superfície antes de partir.',
          speaker: 'Contadora de Histórias',
          portrait: 'hotland_npc',
          voice: 'monster',
        },
        ...(seen === 0
          ? [
              {
                text: '* Tomado pela dor, Asriel absorveu sua alma, atravessou a Barreira carregando o corpo humano... e foi atacado por humanos que acharam que ele a tinha matado.',
                speaker: 'Contadora de Histórias',
                portrait: 'hotland_npc' as const,
                voice: 'monster' as const,
              },
            ]
          : []),
      ];

    case 'talk_new_home_story_3':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* O último banco da avenida está vazio. O vento carrega poeira cinza em direção ao corredor dourado.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? route === 'true_pacifist'
                ? '* Sinto que o peso daquela noite antiga está finalmente prestes a mudar com a sua chegada, criança.'
                : '* O rei Asgore nunca quis essa guerra. Se puder... escute o coração cansado dele lá dentro.'
              : '* Ele tinha poder para destruir todos ali... mas não revidou. Voltou ferido ao jardim do rei e virou pó sobre as flores douradas.',
          speaker: 'Morador Antigo',
          portrait: 'town_npc',
          voice: 'monster',
        },
        ...(seen === 0
          ? [
              {
                text: '* Naquela mesma noite, o rei Asgore perdeu seus dois filhos. Foi quando o decreto contra os humanos começou.',
                speaker: 'Morador Antigo',
                portrait: 'town_npc' as const,
                voice: 'monster' as const,
              },
            ]
          : []),
      ];

    case 'inspect_asgore_fireplace':
      return [
        {
          text: '* Uma lareira apagada há muito tempo — idêntica em forma à da casa de Toriel nas Ruínas.',
          voice: 'narrator',
        },
      ];

    case 'inspect_asgore_bookshelf':
      return [
        {
          text: '* Diários antigos sobre jardinagem de flores douradas e cópias desgastadas de velhos álbuns familiares.',
          voice: 'narrator',
        },
      ];

    case 'inspect_asgore_kitchen':
      return [
        {
          text: '* Xícaras de chá dourado alinhadas em ordem impecável. Tudo aqui parece esperar por visitas que nunca voltaram.',
          voice: 'narrator',
        },
      ];

    case 'inspect_asriel_chara_beds':
      return [
        {
          text:
            route === 'genocide'
              ? '* Duas camas pequenas lado a lado. Nenhuma delas importa mais agora.'
              : '* Duas camas antigas de tamanho infantil dividem o quarto silencioso. Uma coroa de flores secas repousa na cabeceira.',
          voice: 'narrator',
        },
      ];

    case 'inspect_asgore_mirror':
      return route === 'genocide'
        ? [
            {
              text: '* Você olha para o espelho rachado sobre a parede.',
              voice: 'narrator',
            },
            {
              text: '* Sou eu, Chara.',
              speaker: 'Chara',
              portrait: 'chara_cold',
              voice: 'chara',
              glitch: true,
            },
          ]
        : [
            {
              text: '* Apesar de tudo o que rachou neste universo, ainda é você.',
              voice: 'narrator',
            },
          ];

    case 'pickup_new_home_gear':
      return route === 'genocide'
        ? [
            {
              text: '* Você recolhe a Adaga Verdadeira (+18 ATK) e O Medalhão (+16 DEF) guardados no baú antigo.',
              speaker: 'Chara',
              portrait: 'chara_cold',
              voice: 'chara',
              onCompleteAction: 'collect_new_home_gear',
            },
          ]
        : [
            {
              text: '* Você encontra a Adaga Gasta (+15 ATK) e o Medalhão de Coração (+15 DEF) guardados com cuidado em um embrulho.',
              voice: 'narrator',
              onCompleteAction: 'collect_new_home_gear',
            },
          ];

    case 'save_coffins_hall':
      return [
        {
          text: '* Sete caixões de pedra repousam em fila solene antes do último corredor dourado. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_coffins_other':
      return [
        {
          text: '* Seis caixões marcados com corações de cores distintas — Paciência, Bravura, Integridade, Perseverança, Bondade e Justiça.',
          voice: 'narrator',
        },
      ];

    case 'inspect_coffin_chara':
      if (route === 'genocide') {
        return [
          {
            text: '* Um caixão de pedra com um coração vermelho gravado na tampa. "Chara". Está tão confortável quanto parece.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
          },
        ];
      }
      if (route === 'true_pacifist') {
        return [
          {
            text: '* Um caixão antigo marcado com um coração vermelho... a tampa foi empurrada para o lado há anos, deixando um espaço vazio lá dentro.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* O sétimo caixão traz um coração vermelho gasto pelo tempo e um nome quase apagado pela poeira.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // JUDGEMENT HALL — BLUE NATSUKI
    // =========================================================================
    case 'judgement_hall_confrontation': {
      if (flags.judgementDone) {
        return getNewHomeEventDialogue('talk_blue_post_judgement', flags);
      }

      if (route === 'genocide') {
        const blueMem = loadBlueMemory();
        if (blueMem.deaths >= 1) {
          const seq = getBlueDeathSequence(blueMem.deaths, blueMem.lastIntroIdx);
          return seq.map((line, i) => ({
            text: line.text,
            speaker: 'BLUE',
            portrait: 'blue_serious',
            voice: 'blue',
            ...(i === seq.length - 1
              ? { onCompleteAction: 'start_blue_boss_battle' }
              : {}),
          }));
        }

        const preBattleLines: DialogueLine[] = BLUE_DIALOGUES.preBattleSpeech.map((line, i) => ({
          text: line.text,
          speaker: 'BLUE',
          portrait: 'blue_serious',
          voice: 'blue',
          ...(i === BLUE_DIALOGUES.preBattleSpeech.length - 1
            ? { onCompleteAction: 'start_blue_boss_battle' }
            : {}),
        }));
        const introLines: DialogueLine[] = [
          ...BLUE_DIALOGUES.introSequence.map((line) => ({
            text: line.text,
            speaker: 'BLUE',
            portrait: 'blue_serious' as const,
            voice: 'blue' as const,
          })),
          {
            text: BLUE_DIALOGUES.choiceQuestion.text,
            speaker: 'BLUE',
            portrait: 'blue_serious',
            voice: 'blue',
            choices: BLUE_DIALOGUES.choiceQuestion.options.map((opt) => ({
              label: opt,
              reply: [
                ...BLUE_DIALOGUES.choiceQuestion.responses[opt].map((r) => ({
                  text: r.text,
                  speaker: 'BLUE',
                  portrait: 'blue_serious' as const,
                  voice: 'blue' as const,
                })),
                ...preBattleLines,
              ],
            })),
          },
        ];
        return introLines;
      }

      if (route === 'true_pacifist') {
        return [
          {
            text: '* A luz dourada da Sala do Julgamento banha o corredor inteiro. Encostado numa coluna, Blue Natsuki solta um suspiro longo — aliviado de verdade.',
            voice: 'narrator',
          },
          {
            text: '* ...olha só pra você. inteira até a capital, sem nenhuma gota de poeira grudada na roupa. quase me dá vontade de levantar da coluna pra aplaudir... quase.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
          {
            text: '* eu lembro de outros resets, frisk. lembro de vezes em que eu ficava esperando alguém virar a esquina pronto pro pior... então ver você escolher poupar todo mundo aqui vale mais do que você imagina.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          },
          {
            text: flags.blueUndyneDateDone
              ? '* Aliás... o Zack mandou dizer que já preparou meia panela de espaguete pra comemorar, e a Undyne tá tentando fingir que não sorriu o dia todo depois daquele terraço. A Alphys também finalmente tirou aquele peso das costas lá embaixo.'
              : '* O Zack não para de falar de você lá em casa, e a Alphys finalmente teve coragem de encarar a verdade lá no laboratório.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_flustered',
            voice: 'blue',
          },
          {
            text: '* Vai em frente, humana. O Asgore tá esperando lá atrás no jardim. E... seja lá o que aconteça diante da Barreira, você não vai estar sozinha.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
            onCompleteAction: 'complete_judgement_pass',
          },
        ];
      }

      // NEUTRAL JUDGEMENT (Detailed evaluation citing both killed & spared key characters!)
      const killedList = getKilledKeyCharacters(flags);
      const sparedList = getSparedKeyCharacters(flags);

      const lines: DialogueLine[] = [
        {
          text: '* Blue Natsuki está parado entre as colunas douradas, observando você em silêncio por alguns segundos.',
          voice: 'narrator',
        },
        {
          text: '* ...Chegamos até a última reta dessa linha do tempo. Sem piada pronta hoje — só uma olhada honesta pro caminho que ficou atrás de você.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

      if (flags.zackOutcome === 'killed') {
        lines.push({
          text: '* ...o Zack caiu em Snowdin. Meu irmãozinho ficou estendido na neve tentando acreditar até o fim que você era amiga dele. Eu não vou esquecer isso nunca.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        });
        if (sparedList.length > 0) {
          lines.push({
            text: `* Você ainda poupou ${sparedList.join(', ')} pelo caminho — o que só deixa mais difícil entender por que não recuou diante dele.`,
            speaker: 'Blue Natsuki',
            portrait: 'blue_serious',
            voice: 'blue',
          });
        }
      } else if (flags.killsCount === 0) {
        lines.push({
          text: `* Você não tirou nenhuma vida pelo caminho — poupou ${sparedList.length > 0 ? sparedList.join(', ') : 'todos que cruzaram sua estrada'} — e isso pesa muito a seu favor.`,
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        });
        lines.push({
          text: '* Mesmo assim, alguns laços ficaram pelo meio antes de você subir até aqui. Sem ajudar a Alphys lá embaixo no laboratório secreto, a Barreira hoje só vai cobrar a resposta de sempre diante do rei.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        });
      } else {
        const names = killedList.length > 0 ? killedList.join(', ') : 'monstros pelo caminho';
        lines.push({
          text: `* Você acumulou LV ${flags.lv} e ${flags.killsCount} queda(s) — deixando cicatrizes que incluem ${names}.`,
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        });
        if (sparedList.length > 0) {
          lines.push({
            text: `* Ao mesmo tempo, escolheu poupar ${sparedList.join(', ')}. O que significa que você sabia muito bem que dava para resolver sem violência.`,
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          });
        }
      }

      lines.push({
        text:
          flags.zackOutcome === 'killed'
            ? '* Não vou sujar esse chão com outra briga inútil agora, mas saiba que nada do que você fizer na próxima sala apaga o que tirou de Snowdin. Passe.'
            : '* Guarde na consciência tudo o que escolheu salvar — e tudo o que deixou para trás. A Sala do Trono fica logo adiante.',
        speaker: 'Blue Natsuki',
        portrait: flags.zackOutcome === 'killed' ? 'blue_serious' : 'blue_calm',
        voice: 'blue',
        onCompleteAction: 'complete_judgement_pass',
      });

      return lines;
    }

    case 'talk_blue_post_judgement':
      if (route === 'true_pacifist') {
        return [
          {
            text: '* Vai lá, Frisk. Asgore não é um monstro cruel — ele só carregou tempo demais o peso de uma promessa que não queria ter feito.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_calm',
            voice: 'blue',
          },
        ];
      }
      return [
        {
          text:
            flags.zackOutcome === 'killed'
              ? '* ...Eu não tenho mais nada para conversar com você.'
              : '* Cada escolha que te trouxe até aqui vai ser testada diante da Barreira.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    // =========================================================================
    // THRONE ROOM & BARRIER (ASGORE, FLOWEY, TRUE PACIFIST REUNION)
    // =========================================================================
    case 'save_throne_room':
      return [
        {
          text: '* Pétalas douradas cobrem o chão diante do trono real. O fim desta jornada está logo além do arco norte. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_king_throne':
      return [
        {
          text: '* O trono solitário do Rei Asgore. Um segundo trono idêntico permanece coberto ao lado, intocado há décadas.',
          voice: 'narrator',
        },
      ];

    case 'talk_asgore_throne':
      if (route === 'genocide') {
        return [
          {
            text: '* Olá? Que barulho é esse...? Que estranho, uma florzinha acabou de passar chorando e me avisando sobre algo... Venha até a Barreira quando estiver pronto.',
            speaker: 'Asgore',
            portrait: 'asgore_calm',
            voice: 'asgore',
          },
        ];
      }
      return [
        {
          text:
            seen > 0
              ? '* Tome todo o tempo que precisar, criança. As flores douradas esperam com paciência.'
              : '* Oh! Olá, criança... Que visita inesperada! Aceita uma xícara de chá enquanto rego as flores douradas?',
          speaker: 'Asgore',
          portrait: 'asgore_calm',
          voice: 'asgore',
        },
        ...(seen === 0
          ? [
              {
                text:
                  route === 'true_pacifist'
                    ? '* Você carrega um olhar estranhamente gentil — parecido com o de alguém que amei há muito tempo. Se ainda quiser rever amigos antes da Barreira, vá com calma.'
                    : '* Você provavelmente já sabe o que nos espera além daquela porta norte. Se ainda tiver assuntos pendentes pelo Subterrâneo, vá resolvê-los com calma — eu não vou a lugar nenhum.',
                speaker: 'Asgore',
                portrait: 'asgore_sad' as const,
                voice: 'asgore' as const,
              },
            ]
          : []),
      ];

    case 'inspect_the_barrier':
      return [
        {
          text: '* Uma parede colossal de luz branca e dourada separa o Subterrâneo do céu da superfície.',
          voice: 'narrator',
        },
      ];

    case 'inspect_soul_capsules':
      return [
        {
          text: '* Seis recipientes preservam as seis almas humanas que caíram antes de você. O sétimo pedestal está vazio.',
          voice: 'narrator',
        },
      ];

    case 'barrier_asgore_confrontation': {
      if (flags.asgoreDefeated || flags.barrierBroken) {
        return [
          {
            text: '* O silêncio preenche a câmara da Barreira.',
            voice: 'narrator',
          },
        ];
      }
      if (route === 'genocide') {
        return [
          {
            text: '* Asgore vira-se com um meio-sorriso cansado diante dos sete pedestais...',
            voice: 'narrator',
          },
          {
            text: '* Antes mesmo que ele consiga dizer "olá", um corte frio atravessa a sala e transforma o rei em poeira.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
          },
          {
            text: '* N-não... N-NÃO! Por favor, não me mata!! Eu posso ser útil, eu juro!! Olha, eu até sorri igual antes—',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
          },
          {
            text: '* Sem hesitar, a lâmina cai outra vez. Não resta mais nada no salão branco além da nossa própria sombra.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
            onCompleteAction: 'start_genocide_chara_cutscene',
          },
        ];
      }

      return [
        {
          text: '* Asgore fecha os olhos sob a luz ofuscante da Barreira e convoca as seis almas humanas ao redor da sala.',
          voice: 'narrator',
        },
        {
          text:
            route === 'true_pacifist'
              ? '* Criança... sinto uma esperança que não sentia há anos, e ainda assim carrego o juramento feito ao meu povo. Queria que houvesse outro caminho sem erguer meu tridente.'
              : '* Criança... não há prazer algum no que sou obrigado a fazer. Queria que existisse outra maneira de libertar meu povo sem tirar sua vida.',
          speaker: 'Asgore',
          portrait: 'asgore_sad',
          voice: 'asgore',
        },
        {
          text: '* Pense neste momento como uma visita ao dentista. Se ainda precisar se despedir ou preparar algo antes do fim... me diga agora.',
          speaker: 'Asgore',
          portrait: 'asgore_fierce',
          voice: 'asgore',
          choices: [
            {
              label: 'Estou pronta (Enfrentar Asgore)',
              triggerAction: 'start_asgore_battle',
            },
            {
              label: 'Aguardar um instante',
            },
          ],
        },
      ];
    }

    case 'post_asgore_neutral_choice':
      return [
        {
          text: '* O tridente dourado cai ao chão. Asgore ajoelha-se ofegante diante de você com um olhar cansado.',
          voice: 'narrator',
        },
        {
          text: '* ...Vá. Tome minha alma, criança... e volte para a superfície antes que seja tarde.',
          speaker: 'Asgore',
          portrait: 'asgore_sad',
          voice: 'asgore',
          choices: [
            {
              label: 'Poupar Asgore',
              triggerAction: 'neutral_flowey_ambush',
            },
            {
              label: 'Finalizar Asgore',
              triggerAction: 'neutral_flowey_ambush',
            },
          ],
        },
      ];

    case 'neutral_flowey_ambush_dialogue':
      return [
        {
          text: '* *HAHAHA!!* VOCÊ REALMENTE ACHOU QUE ELE IA TE DEIXAR IR EMBORA ASSIM?!',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* Um disparo de pétalas destrói a última resistência de Asgore — e num piscar de olhos, Flowey absorve TODAS AS SEIS ALMAS HUMANAS!!',
          voice: 'narrator',
        },
        {
          text: '* AGORA EU SOU UM DEUS! VAMOS VER QUANTOS RESETS VOCÊ AGUENTA ANTES DE DESISTIR!!',
          speaker: 'Omega Flowey',
          portrait: 'omega_flowey',
          voice: 'flowey',
          onCompleteAction: 'start_omega_flowey_battle',
        },
      ];

    case 'post_omega_flowey_choice':
      return [
        {
          text: '* As seis almas se rebelam e arrancam o poder de Flowey! Caído em pétalas rasgadas, ele encara você incrédulo.',
          voice: 'narrator',
        },
        {
          text: '* ...Por que você tá parada aí? Anda! Termina logo! Eu já não tenho mais nada!!',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          choices: [
            {
              label: 'Poupar Flowey',
              triggerAction: 'finish_neutral_spare_flowey',
            },
            {
              label: 'Destruir Flowey',
              triggerAction: 'finish_neutral_kill_flowey',
            },
          ],
        },
      ];

    // =========================================================================
    // TRUE PACIFIST INTERRUPTION, REUNION & ASRIEL CLIMAX
    // =========================================================================
    case 'true_pacifist_toriel_interrupt':
      return [
        {
          text: '* Quando o tridente treme pela última vez, uma labareda firme corta o ar e empurra Asgore para trás!',
          voice: 'narrator',
        },
        {
          text: '* CHEGA!! Já basta dessa covardia disfarçada de dever, Asgore!!',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* Nenhuma criança precisa morrer para pagar pelos nossos erros — eu não vou permitir isso outra vez!',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* T-Tori?! Você voltou...!',
          speaker: 'Asgore',
          portrait: 'asgore_sad',
          voice: 'asgore',
        },
        {
          text: '* Achou mesmo que eu ia deixar essa luta acontecer sem mim?! Nós corremos o Subsolo inteiro atrás de você!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* POSITIVO! E eu trouxe minha receita de reserva e uma prancheta de mediação oficial, caso alguém precise de uma pausa!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: flags.blueUndyneDateDone
            ? '* heh. parece que a nossa equipe inteira resolveu aparecer na mesma cena, né capitã? ...e alphys, obrigada por ter reunido todo mundo.'
            : '* parece que todo mundo veio junto mesmo. ...alphys, você conseguiu.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* P-pessoal... eu finalmente contei tudo às famílias e trouxe todos que você ajudou — até Mettaton, Muffet e o pessoal de Snowdin estão lá fora torcendo!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
        {
          text: '* ...Que cena comovente. *HAHAHA!* Obrigado por juntar TODOS OS MONSTROS DO SUBTERRÂNEO em um único lugar pra mim!!',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* Vinhas negras brotam do mármore branco e prendem Toriel, Asgore, Undyne, Zack, Blue e Alphys! Flowey dispara contra você—',
          voice: 'narrator',
        },
        {
          text: '* ...MAS TORIEL, BLUE, ZACK, UNDYNE, ALPHYS E ASGORE bloqueiam os golpes com sua própria magia! "Nós acreditamos em você, Frisk!!"',
          voice: 'narrator',
        },
        {
          text: '* TCH! Idiotas!! Mesmo com tudo isso, ainda tenho as seis almas humanas... E AGORA TENHO A ALMA DE TODOS OS MONSTROS TAMBÉM!!',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* A luz explode em cores infinitas... e diante de você surge o rosto do príncipe perdido: ASRIEL DREEMURR!',
          speaker: 'Asriel Dreemurr',
          portrait: 'asriel_kid',
          voice: 'asriel',
          onCompleteAction: 'start_asriel_boss_battle',
        },
      ];

    // =========================================================================
    // POST-BARRIER LIBERATION & OPTIONAL SUBTERRÂNEO REVISIT
    // =========================================================================
    case 'postgame_reunion_guide':
      return [
        {
          text: '* A Barreira foi destruída em mil fragmentos de luz. Todo o Subterrâneo agora é livre!',
          voice: 'narrator',
        },
        {
          text: '* Você pode falar com seus amigos aqui na Sala do Trono, revisitar Ruínas, Snowdin, Waterfall e Hotland para ouvir todos comemorando... ou caminhar direto para o norte rumo ao Pôr do Sol!',
          voice: 'narrator',
        },
      ];

    case 'talk_postgame_toriel':
      return [
        {
          text: '* Meu coração ainda parece leve demais para acreditar... Obrigada por nunca desistir de nenhum de nós, minha pequena.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
      ];

    case 'talk_postgame_asgore':
      return [
        {
          text: '* Hoje pela primeira vez em eras, não há peso sobre essas flores douradas... Quando quiser ver o sol, estaremos bem atrás de você.',
          speaker: 'Asgore',
          portrait: 'asgore_calm',
          voice: 'asgore',
        },
      ];

    case 'talk_postgame_blue':
      return [
        {
          text: '* ...olha só, pirralha. a gente conseguiu mesmo quebrar esse ciclo maldito de resets sem perder ninguém.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* ah, se quiser dar um pulo lá naquele corredor cinzento de Waterfall antes de sair... eu ainda passo por lá de vez em quando.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    case 'talk_postgame_zack':
      return [
        {
          text: '* EU FALEI QUE TODOS PODIAM VIRAR AMIGOS SE TENTÁSSEMOS O BASTANTE!! Agora preciso aprender a dirigir um carro na superfície!!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'talk_postgame_undyne':
      return [
        {
          text: '* A primeira coisa que vou fazer lá fora é levar a Alphys e o Blue pra ver o mar de verdade — sem teto de caverna nenhum acima da cabeça!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
      ];

    case 'talk_postgame_alphys':
      return [
        {
          text: '* E-eu ainda fico nervosa perto de tanta gente... mas ninguém virou as costas pra mim. E os Amalgamados já estão voltando pras famílias!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
      ];

    case 'talk_new_home_postgame_citizen':
      return [
        {
          text: '* As ruas de New Home nunca pareceram tão vivas! As famílias já estão arrumando cestas para o primeiro piquenique na superfície!',
          speaker: 'Morador Feliz',
          portrait: 'town_npc',
          voice: 'monster',
        },
      ];

    case 'talk_blue_postgame_gaster_door':
      return [
        {
          text: '* ...sabia que você ia acabar aparecendo por aqui antes de ir lá fora.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* eu tentei sentir a frequência dele atrás dessa porta depois que a barreira caiu. ...mas ele continua preso aí dentro, espalhado entre as fendas do tempo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
          glitch: true,
        },
        {
          text: '* mesmo com todo o poder das almas antes, ele não pôde voltar pro nosso lado. ...mas tudo bem. não vou ficar olhando pra trás enquanto o Zack e todo mundo estão esperando lá fora no sol.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];

    case 'post_blue_genocide_dialogue':
      return [
        ...BLUE_DIALOGUES.victoryEnding.map((line) => ({
          text: line.text,
          speaker: 'BLUE',
          portrait: 'blue_serious' as const,
          voice: 'blue' as const,
        })),
        {
          text: '* Você ganhou 99999 de EXP. A sala do trono espera adiante.',
          voice: 'narrator',
        },
      ];

    case 'surface_sunset_arrival':
    case 'trigger_surface_sunset_finale':
      return [
        {
          text: '* Uma brisa morna de fim de tarde traz o cheiro de grama viva e horizonte aberto. O sol dourado se põe além das colinas diante de todos vocês.',
          voice: 'narrator',
          onCompleteAction: 'start_surface_sunset_cutscene',
        },
      ];

    default:
      return null;
  }
}
