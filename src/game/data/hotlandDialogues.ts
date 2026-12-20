import { canUnlockBlueUndyneDate, getKilledKeyCharacters, getStoryRouteTone } from '../rules';
import { DialogueLine, StoryFlags } from '../types';
import { BURGERPANTS_GENOCIDE_DIALOGUE_LINES, GENOCIDE_ALLEY_SHOP } from '../genocideBattles';

function getDateBlockerReason(flags: StoryFlags): 'undyne' | 'zack' | 'toriel' | 'kills' | 'bond' {
  if (flags.undyneOutcome === 'killed') return 'undyne';
  if (flags.zackOutcome === 'killed') return 'zack';
  if (flags.torielOutcome === 'killed') return 'toriel';
  if (flags.killsCount > 0 || flags.rgOutcome === 'killed' || flags.muffetOutcome === 'killed') return 'kills';
  return 'bond';
}

export function getHotlandEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const routeTone = getStoryRouteTone(flags);
  const seen = Number(flags[`seen_${eventId}`] ?? 0);
  switch (eventId) {
    // =========================================================================
    // BORDER TRANSITION & HOTLAND ENTRY
    // =========================================================================
    case 'cross_into_hotland_milestone':
      return [
        {
          text: '* O vapor azul de Waterfall fica para trás. Diante de você, pontes de aço pairam sobre um abismo de magma alaranjado.',
          voice: 'narrator',
        },
        {
          text: '* Bem-vinda a Hotland, Frisk. Cuidado com as câmeras, lasers e cientistas ansiosas.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
          onCompleteAction: 'mark_waterfall_completed',
        },
      ];

    case 'hotland_entry_intro':
      return [
        {
          text: '* Uma onda de ar quente sobe dos canais de lava abaixo das passarelas.',
          voice: 'narrator',
        },
        {
          text:
            flags.killsCount === 0
              ? '* ...Você conseguiu passar por Waterfall sem derramar poeira de ninguém. Vamos ver se o calor daqui não testa essa sua paciência.'
              : '* O cheiro de poeira e ozônio combina com este lugar. Vamos ver quem tenta bloquear seu caminho agora.',
          speaker: 'Chara',
          portrait: flags.killsCount === 0 ? 'chara_neutral' : 'chara_amused',
          voice: 'chara',
          onCompleteAction: 'mark_hotland_entered',
        },
      ];

    case 'save_hotland_entry':
      return [
        {
          text: '* O zumbido das turbinas geotérmicas vibra sob seus pés. Apesar do calor, sua DETERMINAÇÃO permanece firme. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_hotland_cooler':
      return [
        {
          text: '* Um bebedouro industrial com copos empilhados ao lado. A água está surpreendentemente gelada... e alguém colou um adesivo da Guarda Real nele.',
          voice: 'narrator',
        },
      ];

    case 'inspect_hotland_entry_crack':
      return [
        {
          text: '* Uma rachadura alaranjada no piso metálico solta faíscas estáticas quando você se aproxima.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Memórias de outro laboratório... outras linhas que não deveriam existir aqui. Melhor seguirmos em frente.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'flowey_hotland_cameo':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* V-você chegou rápido demais... Alphys está tentando evacuar metade de Hotland lá dentro!',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
          },
          {
            text: '* ...Eu pensei que queria ver tudo queimar, mas olhando nos seus olhos agora... você não tá nem se divertindo, tá?',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
          },
          {
            text: '* E-eu vou avisar o rei— quer dizer, eu vou na frente limpar o caminho! Não chega perto de mim agora!',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
            onCompleteAction: 'complete_flowey_hotland',
          },
        ];
      }
      return [
        {
          text: '* Olha só quem sobreviveu à umidade de Waterfall e resolveu torrar em Hotland.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text:
            routeTone === 'pacifist'
              ? '* Que fofa, ainda bancando a salvadora exemplar. Deixa eu te contar um segredo: a Dra. Alphys mal consegue olhar nos olhos de alguém, e o robô dela adora audiência acima de tudo.'
              : '* Metade poupados, metade em poeira... Você não se decide nunca, né? Pelo menos o robô da Alphys vai adorar esse drama todo.',
          speaker: 'Flowey',
          portrait: routeTone === 'pacifist' ? 'flowey_smug' : 'flowey_wicked',
          voice: 'flowey',
        },
        {
          text: '* ...Espere. Esse calor... faz tempo que não sinto o cheiro das câmaras térmicas. Por que— ...Esquece. Some daqui antes que eu perca o foco!',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
          onCompleteAction: 'complete_flowey_hotland',
        },
      ];

    // =========================================================================
    // ALPHYS'S LAB, PHONE UPGRADE & METTATON QUIZ
    // =========================================================================
    case 'alphys_lab_first_meeting':
      if (flags.quizShowDone) {
        return [
          {
            text:
              routeTone === 'genocide'
                ? '* O estúdio está vazio. O terminal de evacuação da Alphys pisca em vermelho.'
                : '* O estúdio do laboratório já está livre, Frisk! A saída leste leva aos painéis de vapor.',
            speaker: routeTone === 'genocide' ? undefined : 'Alphys',
            portrait: routeTone === 'genocide' ? undefined : 'alphys_shy',
            voice: routeTone === 'genocide' ? 'narrator' : 'alphys',
          },
        ];
      }
      if (routeTone === 'genocide') {
        return [
          {
            text: '* V-você já está aqui?! Eu ainda nem terminei de enviar o alerta de evacuação para os setores inferiores!!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          {
            text: '* A Undyne... os sensores dela simplesmente sumiram no pico de Waterfall! Eu... eu deixei o módulo de emergência aberto no seu celular porque os painéis do laboratório travaram com o alerta!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
            onCompleteAction: 'upgrade_alphys_phone',
          },
          {
            text: '* METTATON!! EU AVISEI PRA NÃO ATIVAR O MODO DE ESTÚDIO AGORA!!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          {
            text: '* Calma, querida cientista... Se este é o fim da transmissão, eu pelo menos vou ganhar tempo para a evacuação com um QUIZ DE EMERGÊNCIA AO VIVO!',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
            onCompleteAction: 'start_quiz_show',
          },
        ];
      }
      return [
        {
          text: '* E-eh?! A humana já passou por Waterfall?! E-eu pensei que ainda teria mais vinte minutos para recalibrar as câmeras e— ah, oi!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
        {
          text: '* Eu sou a Dra. Alphys, a Cientista Real! B-bom... na verdade eu fui assistente do Blue por anos antes dele simplesmente sair do cargo e... é, agora eu cuido de tudo aqui.',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
        {
          text:
            routeTone === 'neutral'
              ? '* E-eu vi algumas lutas bem tensas nos monitores... m-mas mesmo assim quero acreditar que você não quer destruir tudo! Deixa eu atualizar seu celular para ajudar nos lasers!'
              : '* E-eu acompanhei suas lutas nos monitores! Principalmente... uh... se você é amiga do Blue e da Undyne, talvez eu possa confiar em você! Deixa eu melhorar seu celular rapidinho!',
          speaker: 'Alphys',
          portrait: routeTone === 'neutral' ? 'alphys_nervous' : 'alphys_excited',
          voice: 'alphys',
          onCompleteAction: 'upgrade_alphys_phone',
        },
        {
          text: '* Pronto!! Instalei mensagens de texto, Caixa Dimensional portátil e um módulo tático para barreiras de laser no seu menu [C / Celular]!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
        {
          text: '* Só... só tem um probleminha minúsculo com um projeto antigo de entretenimento que ganhou ego próprio—',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
        {
          text: '* OOOOOOH YEAH!! LUZES! CÂMERAS! DRAMA AO VIVO!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* Bem-vindos ao meu programa, queridos telespectadores! Esta noite temos uma convidada humana de verdade no QUIZ DO METTATON! Errou... leva choque dramático! Acertou... ganha glamour!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
          onCompleteAction: 'start_quiz_show',
        },
      ];

    case 'start_quiz_show_event':
      return [
        {
          text: '* Hora do show, querida! Vamos testar seus conhecimentos ao vivo para todo o Subterrâneo!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
          onCompleteAction: 'start_quiz_show',
        },
      ];

    case 'post_quiz_show_dialogue':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Cada segundo desse programa comprou mais tempo nos abrigos, querida. Nos vemos no próximo setor — antes que você alcance mais alguém.',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* E-eu não quero falar com você... só vou trancar o laboratório atrás de mim e tirar todo mundo daqui. Para... para de seguir em frente!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ];
      }
      return [
        {
          text: '* BRAVO! Que audiência deliciosa! O show não pode parar, querida — nos vemos na cozinha mais quente de Hotland!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* Ufa... v-você mandou super bem lá no palco! M-mesmo quando eu quase deixei escapar aquelas coisas da Undyne e do Blue...',
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          voice: 'alphys',
        },
        {
          text: '* P-pode ir pela porta leste! Eu vou continuar te orientando pelo celular sempre que precisar!',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
      ];

    case 'talk_alphys_lab_after_quiz':
      if (routeTone === 'genocide') {
        return [
          {
            text:
              seen === 0
                ? '* Por favor... eu já evacuei quem eu consegui para o abrigo. Só siga em frente e não olhe para as câmeras...'
                : '* Alphys treme atrás dos monitores apagados e não responde mais.',
            speaker: seen === 0 ? 'Alphys' : undefined,
            portrait: seen === 0 ? 'alphys_nervous' : undefined,
            voice: seen === 0 ? 'alphys' : 'narrator',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text:
              routeTone === 'neutral'
                ? '* O módulo do celular funciona nos lasers do corredor adiante. Toma cuidado por lá, tá?'
                : '* O-oi de novo, Frisk! Quer perguntar alguma coisa sobre o laboratório, o Blue... ou o meu anime favorito?',
            speaker: 'Alphys',
            portrait: 'alphys_shy',
            voice: 'alphys',
            choices:
              routeTone === 'neutral'
                ? undefined
                : [
                    {
                      label: 'Sobre o Blue',
                      reply: [
                        {
                          text: '* A-ah, o Blue? Ele foi meu mentor aqui antes de pedir demissão... Ele era brilhante em física temporal, mas vivia dizendo que algumas verdades dão dor de cabeça demais.',
                          speaker: 'Alphys',
                          portrait: 'alphys_shy',
                          voice: 'alphys',
                        },
                        {
                          text: '* Às vezes acho que ele só virou preguiçoso pra disfarçar o quanto ainda vigia tudo por baixo dos panos.',
                          speaker: 'Alphys',
                          portrait: 'alphys_nervous',
                          voice: 'alphys',
                        },
                      ],
                    },
                    {
                      label: 'Sobre o Anexo DT',
                      reply: [
                        {
                          text: '* O Anexo sul? É... eu tranquei a porta porque os sensores de Energia, Resfriamento e Arquivo ficam em nós separados na sala!',
                          speaker: 'Alphys',
                          portrait: 'alphys_nervous',
                          voice: 'alphys',
                        },
                        {
                          text: '* Se você religar os três nós aqui do laboratório, pode olhar minhas anotações antigas lá embaixo... só não julga a bagunça!',
                          speaker: 'Alphys',
                          portrait: 'alphys_shy',
                          voice: 'alphys',
                        },
                      ],
                    },
                    {
                      label: 'Sobre animes',
                      reply: [
                        {
                          text: '* OH!! VOCÊ PERGUNTOU!! Mew Mew Kissy Cutie 1 é uma obra-prima sobre amizade! Já a sequência... a gente finge que não existe!!',
                          speaker: 'Alphys',
                          portrait: 'alphys_excited',
                          voice: 'alphys',
                        },
                      ],
                    },
                  ],
          },
        ];
      }
      return [
        {
          text: '* Ei, se o seu inventário encher, abre a [Caixa Dimensional] pelo Celular no menu [C]! Eu liguei o estoque direto na rede do laboratório.',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
        {
          text:
            routeTone === 'neutral'
              ? '* E... tenta não machucar ninguém no caminho até o CORE, tá bom? Já teve susto demais nos relatórios hoje...'
              : '* E... s-se vir o Blue por aí... diz que eu NÃO mexi nas anotações antigas dele. Quer dizer, só organizei por ordem alfabética e coloquei divisórias coloridas...',
          speaker: 'Alphys',
          portrait: routeTone === 'neutral' ? 'alphys_nervous' : 'alphys_shy',
          voice: 'alphys',
        },
      ];

    case 'use_lab_diag_1':
      return [
        {
          text: flags.labDiag1
            ? '* Nó de Energia já está calibrado (luz verde).'
            : '* Você ativa o Nó 1 — Energia! Os monitores ao redor zumbem mais forte.',
          voice: 'narrator',
          onCompleteAction: flags.labDiag1 ? undefined : 'lab_diag_step_1',
        },
      ];
    case 'use_lab_diag_2':
      return [
        {
          text: flags.labDiag2
            ? '* Nó de Resfriamento já está estável.'
            : '* Você ativa o Nó 2 — Resfriamento! Um sopro frio percorre as tubulações do laboratório.',
          voice: 'narrator',
          onCompleteAction: flags.labDiag2 ? undefined : 'lab_diag_step_2',
        },
      ];
    case 'use_lab_diag_3':
      return [
        {
          text: flags.labDiag3
            ? '* Nó de Arquivo já está sincronizado.'
            : '* Você ativa o Nó 3 — Arquivo! Os registros de energia se alinham.',
          voice: 'narrator',
          onCompleteAction: flags.labDiag3 ? undefined : 'lab_diag_step_3',
        },
      ];

    case 'inspect_annex_dt_terminal':
      return [
        {
          text: '* RELATÓRIO DE ANÁLISE #04: "As leituras das fissuras em Snowdin, Waterfall e Hotland compartilham a mesma assinatura temporal que as pesquisas antigas do Blue."',
          voice: 'narrator',
        },
        {
          text: '* Nota à mão da Alphys: "Ele pediu para eu prometer que não ia contar pro Zack... eu não sei se consigo guardar segredo pra sempre."',
          voice: 'narrator',
        },
      ];
    case 'inspect_annex_blue_journal':
      return [
        {
          text: '* Um caderno azul gasto com café seco na capa: "Se um dia a linha do tempo rachar de novo, lembre-se: não confie em máquinas, confie nas pessoas que ainda te chamam pelo nome."',
          voice: 'narrator',
        },
        {
          text: '* A letra muda nas últimas páginas — parece mais cansada, porém teimosa em manter uma piada no rodapé.',
          voice: 'narrator',
        },
      ];
    case 'inspect_annex_vat':
      return [
        {
          text: '* Uma cápsula de contenção desativada. Pequenas partículas douradas ainda flutuam devagar lá dentro.',
          voice: 'narrator',
        },
      ];
    case 'pickup_lab_annex_cache':
      return [
        {
          text: '* No armário de emergência do Anexo, você encontra um Sanduíche Herói Lendário (+42 HP) e 50G em verba de pesquisa esquecida!',
          voice: 'narrator',
          onCompleteAction: 'collect_lab_annex_cache',
        },
      ];

    case 'inspect_lab_monitors':
      return [
        {
          text: '* Um paredão de monitores exibe pontos estratégicos de Snowdin, Waterfall e Hotland em tempo real — além de uma prateleira de DVDs de anime cuidadosamente catalogados por ordem de choro.',
          voice: 'narrator',
        },
        {
          text: '* Curioso... há uma janela minimizada com um gráfico de frequência cardíaca toda vez que a Undyne passa perto da sala de treinamento.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_blue_old_workstation':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Uma estação de pesquisa abandonada às pressas. As canecas estão frias e um alarme vermelho pisca num monitor rachado.',
            voice: 'narrator',
          },
          {
            text: '* O antigo dono desta mesa nunca voltou ao laboratório. Melhor seguir em frente.',
            speaker: 'Chara',
            portrait: 'chara_neutral',
            voice: 'chara',
          },
        ];
      }
      return [
        {
          text: '* Uma estação de pesquisa desativada coberta por diagramas de física e canecas vazias de café.',
          voice: 'narrator',
        },
        {
          text: '* A-ah... essa era a mesa do Blue antes dele renunciar ao cargo de Cientista Real.',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
        {
          text: '* Ele parecia cansado de mexer com teorias pesadas e só queria cuidar do irmão e sumir no parque. Eu sinto falta de trabalhar com ele... ele me ensinava as coisas sem me fazer sentir boba.',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
      ];

    case 'inspect_alphys_fanfic':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Cadernos esquecidos atrás de um osciloscópio, agora cobertos por folhas soltas com listas de evacuação riscadas às pressas.',
            voice: 'narrator',
          },
          {
            text: '* Não há ninguém escondido aqui para se envergonhar. Só restou o silêncio do laboratório.',
            speaker: 'Chara',
            portrait: 'chara_neutral',
            voice: 'chara',
          },
        ];
      }
      return [
        {
          text: '* Cadernos cor-de-rosa empilhados às pressas atrás de um osciloscópio. Na capa lê-se: "Lanças & Ossos Sob a Chuva de Waterfall — Cap. 14 (RASCUNHO PRIVADO)".',
          voice: 'narrator',
        },
        {
          text: '* N-NÃO LEIA ISSO!! É-É UMA SIMULAÇÃO DE DIÁLOGO TÁTICO ENTRE A GUARDA REAL E EX-PESQUISADORES!!',
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          voice: 'alphys',
        },
        {
          text: '* ("...ele ajusta o casaco azul enquanto a Capitã segura a lança vermelha com um olhar impossivelmente determinado...") ...Fascinante.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_lab_fridge':
      return [
        {
          text: '* Macarrão instantâneo de vários sabores, latas de refrigerante quente e dois bilhetes colados: "Alphys, coma comida de verdade às vezes! — Blue" e "SE VOCÊ DORMIR NO LABORATÓRIO DE NOVO EU TE ARREMESSO NO RIO — Undyne".',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // VENT CORRIDOR, LASERS, VENDOR & OPTIONAL GASTER DOOR
    // =========================================================================
    case 'sign_hotland_box':
      return [
        {
          text: '* "MTT ENIGMA DE TRANSMISSÃO — Ative os 3 terminais na ordem do estúdio: Esquerda → Direita → Centro para liberar a câmera principal!"',
          voice: 'narrator',
        },
      ];

    case 'hit_hl_box_1':
      return [{ text: '* Você pressiona o terminal ESQUERDO do palco.', voice: 'narrator', onCompleteAction: 'hit_hl_box_1' }];
    case 'hit_hl_box_2':
      return [{ text: '* Você pressiona o terminal CENTRAL do palco.', voice: 'narrator', onCompleteAction: 'hit_hl_box_2' }];
    case 'hit_hl_box_3':
      return [{ text: '* Você pressiona o terminal DIREITO do palco.', voice: 'narrator', onCompleteAction: 'hit_hl_box_3' }];

    case 'talk_mettaton_box_puzzle':
      return [
        {
          text: flags.hotlandBoxSolved
            ? '* FABULOSO, QUERIDA! A audiência adora quando a estrela não quebra no primeiro desafio de palco! Pode seguir para a cozinha!'
            : '* OH, SIM! Chegou a hora de um pequeno quadro relâmpago! Acione os terminais em Esquerda → Direita → Centro antes que meu produtor troque de canal!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
      ];

    case 'sign_hotland_conveyor':
      return [
        {
          text: '* "CORREDOR DE ESTEIRAS MTT — Inverta os três relés direcionais para alinhar o fluxo de energia e destravar a passagem até o Covil da Muffet."',
          voice: 'narrator',
        },
      ];

    case 'toggle_hl_conv_1':
      return [{ text: '* Você ajusta o relé direcional 1 (Oeste)!', voice: 'narrator', onCompleteAction: 'toggle_hl_conv_1' }];
    case 'toggle_hl_conv_2':
      return [{ text: '* Você ajusta o relé direcional 2 (Centro)!', voice: 'narrator', onCompleteAction: 'toggle_hl_conv_2' }];
    case 'toggle_hl_conv_3':
      return [{ text: '* Você ajusta o relé direcional 3 (Leste)!', voice: 'narrator', onCompleteAction: 'toggle_hl_conv_3' }];

    case 'inspect_hl_conv_terminal':
      return [
        {
          text: flags.hotlandConveyorSolved
            ? '* Todos os três relés de esteira estão sincronizados. A porta leste está destravada!'
            : '* Terminal de monitoramento: ainda há relés de esteira desligados nesta sala.',
          voice: 'narrator',
        },
      ];

    case 'activate_vent_switch_1':
      return [
        {
          text: flags.ventSwitch1
            ? '* O painel oeste de resfriamento já está ativado.'
            : '* Você puxa a alavanca térmica 1! O vapor do corredor recua com um assobio metálico.',
          voice: 'narrator',
          onCompleteAction: flags.ventSwitch1 ? undefined : 'activate_vent_switch_1',
        },
      ];

    case 'activate_vent_switch_2':
      return [
        {
          text: flags.ventSwitch2
            ? '* O painel leste já está operando.'
            : '* Você aciona o segundo relé! As turbinas diminuem a rotação e parte dos lasers pisca.',
          voice: 'narrator',
          onCompleteAction: flags.ventSwitch2 ? undefined : 'activate_vent_switch_2',
        },
      ];

    case 'inspect_laser_console':
      if (flags.ventPuzzleSolved || flags.hotlandLasersDisabled) {
        return [
          {
            text: '* Os lasers da barreira já estão desligados. O caminho até o Estúdio Culinário está livre.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Console da Barreira Laser em Alerta Máximo: "Desative os 2 relés de vapor no piso ou force uma quebra pelo módulo de emergência."'
              : '* Console da Barreira Laser: "Desative os 2 relés de vapor no piso ou utilize o Módulo Tático do Celular da Alphys."',
          voice: 'narrator',
          choices: flags.phoneUpgraded
            ? [
                {
                  label:
                    routeTone === 'genocide'
                      ? 'Forçar desbloqueio de emergência'
                      : 'Usar Módulo Tático da Alphys agora',
                  triggerAction: 'disable_hotland_lasers_now',
                },
                {
                  label: 'Fechar terminal',
                },
              ]
            : undefined,
        },
      ];

    case 'reveal_hotland_gaster_door':
      return [
        {
          text: '* Entre os canos superaquecidos, uma fenda monocromática permanece gelada ao toque... e se abre numa porta cinzenta silenciosa.',
          voice: 'narrator',
          glitch: true,
          onCompleteAction: 'open_hotland_gaster_door',
        },
        {
          text: '* De novo essa porta fora do lugar. Se você entrar, sabe muito bem quem vai encontrar lá dentro.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'inspect_hotland_gaster_door':
      return [
        {
          text: '* Uma porta cinzenta flutuando na parede de metal quente. Basta entrar por ela.',
          voice: 'narrator',
        },
      ];

    case 'talk_hotland_vendor':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Ei... todo mundo saiu correndo pro abrigo, mas eu não vou abandonar minha chapa! Pega o que quiser e some daqui logo.'
              : seen > 0
                ? '* Voltou por mais um Hot Dog da chapa vulcânica? Manda ver!'
                : '* Ei garota, quer um Hot Dog ou um Hot Cat direto da chapa vulcânica? Energia garantida pro show do Mettaton!',
          speaker: 'Vendedor de Hotland',
          portrait: 'hotland_npc',
          voice: 'monster',
          choices: [
            {
              label: 'Comprar Hot Dog (30G / +20 HP)',
              triggerAction: 'purchase_hot_dog',
            },
            {
              label: 'Comprar Hot Cat (30G / +21 HP)',
              triggerAction: 'purchase_hot_cat',
            },
            {
              label: 'Só olhando',
            },
          ],
        },
      ];

    // =========================================================================
    // COOKING SHOW, ROYAL GUARDS & NEWS STUDIO
    // =========================================================================
    case 'mettaton_cooking_intro':
      if (flags.cookingShowDone) {
        return [
          {
            text: '* Os refletores do estúdio culinário já esfriaram.',
            voice: 'narrator',
          },
        ];
      }
      if (routeTone === 'genocide') {
        return [
          {
            text: '* TRANSMISSÃO DE EMERGÊNCIA NO AR! Nem pense em cortar caminho pela cozinha, querida — cada segundo que você perder aqui salva mais uma fila de moradores!',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* Sobreviva às faíscas e pegue os ingredientes se quiser liberar as travas do estúdio!',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
            onCompleteAction: 'start_cooking_show',
          },
        ];
      }
      return [
        {
          text: '* AÇÃO! Bem-vindos ao "Cozinhando com um Robô Assassino"! Hoje nossa assistente humana vai preparar o lendário Glamburguer Relâmpago!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* Mova-se para a esquerda e direita no estúdio, apanhe os ingredientes dourados que caem e desvie das faíscas elétricas! Vamos ao ar!!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
          onCompleteAction: 'start_cooking_show',
        },
      ];

    case 'post_cooking_show_dialogue':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Você tem reflexos assustadores, querida... pena que os corredores seguintes não têm piedade.',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* N-não... você nem hesitou! Eu já selei as comportas secundárias, mas... os dois guardas na ponte se recusaram a evacuar...',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ];
      }
      return [
        {
          text: '* ESPLÊNDIDO! Que coordenação motora! O público lá em casa foi à loucura!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* F-Frisk, você foi incrível! P-pode continuar para a passarela leste— ah, cuidado com os dois guardas reais adiante, eles levam o trabalho bem a sério!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
      ];

    case 'inspect_cooking_counter':
      return [
        {
          text: '* Bancada cromada com tigelas de açúcar brilhante, molho de tomate sintético e um extintor bem gasto.',
          voice: 'narrator',
        },
      ];

    case 'pickup_burnt_pan':
      return [
        {
          text: '* Você encontrou uma Frigideira Queimada! (+10 ATK e +4 HP extras ao usar itens de cura).',
          voice: 'narrator',
          onCompleteAction: 'collect_burnt_pan',
        },
      ];

    case 'save_hotland_guards':
      return [
        {
          text: '* Vapor quente sobe ao redor da longa ponte metálica. Dois elmos brilhantes guardam a outra extremidade. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'royal_guards_encounter':
      if (flags.royalGuardsDone) {
        return [
          {
            text: '* A ponte agora está tranquila.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* PARE AÍ! O alerta vermelho foi disparado em toda Hotland — a gente não vai abandonar a ponte igual covarde!'
              : '* PARE AÍ, HUMANA! Ordens diretas do alto comando: ninguém atravessa o setor térmico sem inspeção!',
          speaker: 'RG 01',
          portrait: 'rg01',
          voice: 'guard',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* ...Segura a armadura, mano. Essa aqui não vai parar por aviso nenhum.'
              : '* ...Uh, mano, o termômetro tá marcando 48 graus dentro dessa armadura... mas se a gente segurar a ponte, talvez a gente possa tomar um sorvete juntos depois?',
          speaker: 'RG 02',
          portrait: 'rg02',
          voice: 'guard',
        },
        {
          text:
            flags.undyneOutcome === 'killed'
              ? '* ...A Capitã Undyne não responde mais no rádio. Não importa o que você seja, cara... a gente segura essa linha juntos!'
              : flags.zackOutcome === 'killed'
                ? '* ...O recruta Zack sumiu em Snowdin e a Undyne tá furiosa. Protocolo máximo ativado!'
                : '* ...Ahm! Foco total, RG 02! A Capitã Undyne e o recrutador Zack comentaram sobre você... protocolo é protocolo!',
          speaker: 'RG 01',
          portrait: 'rg01',
          voice: 'guard',
          onCompleteAction: 'start_royal_guards_battle',
        },
      ];

    case 'talk_rg_post_battle':
      return [
        {
          text: '* Cara... obrigado por ajudar a quebrar o gelo entre nós dois nessa ponte abafada.',
          speaker: 'RG 01',
          portrait: 'rg01',
          voice: 'guard',
        },
        {
          text: '* Uhum... e se vir o Zack em Snowdin depois, avisa que estamos tomando sorvete na pausa! ...Com certeza ele vai querer participar.',
          speaker: 'RG 02',
          portrait: 'rg02',
          voice: 'guard',
        },
      ];

    case 'mettaton_news_intro':
      if (flags.newsShowDone) {
        return [
          {
            text: '* A bancada do telejornal está vazia agora.',
            voice: 'narrator',
          },
        ];
      }
      if (routeTone === 'genocide') {
        return [
          {
            text: '* PLANTÃO DE EVACUAÇÃO AO VIVO!! Enquanto eu seguro as portas blindadas com este palco minado, os últimos civis estão descendo para os abrigos!',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* A frequência de emergência captou os quatro detonadores no cenário. Hora de agir depressa.',
            voice: 'narrator',
            onCompleteAction: 'start_news_show',
          },
        ];
      }
      return [
        {
          text: '* NOTÍCIA URGENTE AO VIVO!! Todo o cenário deste estúdio está prestes a explodir em alta definição— a menos que nossa repórter desarme as bombas cenográficas a tempo!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* F-Frisk, eu hackeei os detonadores pelo seu celular! Corre nos quatro artefatos antes que o relógio zere!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
          onCompleteAction: 'start_news_show',
        },
      ];

    case 'post_news_show_dialogue':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* Mais uns minutos comprados para quem ainda respira. Aproveite a vitória vazia, querida — o palco verdadeiro fica no CORE.',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* E-eu ouvi os explosivos falhando... por favor, desista antes de chegar ao CORE! Ninguém mais quer brincar de show com você!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ];
      }
      return [
        {
          text: '* SENSACIONAL! A tensão dramática bateu recordes no canal MTT! Ah, e o melhor está reservado para o grande finale no CORE!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* N-nós conseguimos!! V-você e o celular trabalharam em equipe direitinho... agora tente respirar fundo antes do próximo salão!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
      ];

    case 'inspect_news_prop':
      return [
        {
          text: '* Uma carcaça de bomba cenográfica com fios coloridos... e um cronômetro escrito "MTT SHOW PROP".',
          voice: 'narrator',
        },
      ];

    case 'pickup_stained_apron':
      return [
        {
          text: '* Você pegou o Avental Manchado! (+11 DEF e restaura 1 HP a cada turno em batalha).',
          voice: 'narrator',
          onCompleteAction: 'collect_stained_apron',
        },
      ];

    // =========================================================================
    // MUFFET'S LAIR
    // =========================================================================
    case 'save_muffet_lair':
      return [
        {
          text: '* Teias roxas cintilam sob lanternas antigas. Você sente o cheiro doce de massa assada. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'interact_hotland_spider_sale':
      return [
        {
          text: '* Pequenas aranhas administram uma banca sofisticada. "Contribua para o abrigo das aranhas de Snowdin e Ruínas!"',
          voice: 'narrator',
          choices: [
            {
              label: 'Comprar Rosquinha Aranha (20G)',
              triggerAction: 'buy_spider_donut_hotland',
            },
            {
              label: 'Comprar Cidra de Aranha (35G)',
              triggerAction: 'buy_spider_cider_hotland',
            },
            {
              label: 'Apenas acenar',
            },
          ],
        },
      ];

    case 'muffet_confrontation':
      if (flags.muffetDone) {
        return [
          {
            text: '* O caminho pelo salão está livre.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Ahuhu~ A Alphys implorou para eu evacuar o salão e fechar as passagens... mas ninguém expulsa uma anfitriã do próprio chá~'
              : '* Ahuhu~ Que adorável visita acabou caindo direto na minha sala de chá~',
          speaker: 'Muffet',
          portrait: 'muffet',
          voice: 'muffet',
        },
        {
          text:
            routeTone === 'genocide'
              ? '* Ouvi dizer que você não poupou ninguém lá fora... Que falta de etiqueta! Vamos ver se minhas teias finalmente param você~'
              : '* Disseram-me que uma humana anda passando por aqui... e pagariam um belo preço pela sua alma~ Hora de ver como você dança nas minhas teias!',
          speaker: 'Muffet',
          portrait: 'muffet',
          voice: 'muffet',
          onCompleteAction: 'start_muffet_battle',
        },
      ];

    case 'talk_muffet_post_battle':
      if (flags.muffetOutcome === 'killed' || routeTone === 'genocide') {
        return [
          {
            text: '* O salão está vazio. Restam apenas fios arrebentados e uma xícara fria sobre o balcão.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Ahuhu~ Obrigada novamente por apoiar as aranhas, querida~ Você está convidada para o chá sempre que passar pelo MTT Resort!',
          speaker: 'Muffet',
          portrait: 'muffet',
          voice: 'muffet',
        },
      ];

    // =========================================================================
    // MTT RESORT + GATED BLUE & UNDYNE ROMANTIC DATE
    // =========================================================================
    case 'save_mtt_resort':
      return [
        {
          text: '* A fonte dourada do MTT Resort murmura calmamente no centro do saguão. Um momento de fôlego antes do CORE. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_mtt_fountain':
      return [
        {
          text: '* Uma estátua dourada exagerada no meio da fonte. Apesar de tudo, o som da água aqui é reconfortante.',
          voice: 'narrator',
        },
      ];

    case 'talk_burgerpants_shop': {
      const shopChoices =
        routeTone === 'genocide'
          ? [
              { label: 'Glamburguer (0G · Ilimitado · +27 HP)', triggerAction: 'purchase_glamburger' },
              { label: 'Starfait (0G · Ilimitado · +30 HP)', triggerAction: 'purchase_starfait' },
              { label: 'Hero Lendário (0G · Ilimitado · +40 HP)', triggerAction: 'purchase_legendary_hero' },
              { label: 'Arma Vazia (+12 ATK · 0G · Ilimitado)', triggerAction: 'purchase_empty_gun' },
              { label: 'Chapéu Cowboy (+12 DEF · 0G · Ilimitado)', triggerAction: 'purchase_cowboy_hat' },
              { label: 'Sair' },
            ]
          : [
              { label: 'Glamburguer (60G / +27 HP)', triggerAction: 'purchase_glamburger' },
              { label: 'Starfait (65G / +30 HP)', triggerAction: 'purchase_starfait' },
              { label: 'Hero Lendário (90G / +40 HP)', triggerAction: 'purchase_legendary_hero' },
              { label: 'Arma Vazia (+12 ATK · 85G)', triggerAction: 'purchase_empty_gun' },
              { label: 'Chapéu Cowboy (+12 DEF · 85G)', triggerAction: 'purchase_cowboy_hat' },
              { label: 'Sair' },
            ];
      if (routeTone === 'genocide') {
        const introLines: DialogueLine[] = BURGERPANTS_GENOCIDE_DIALOGUE_LINES.slice(0, -1).map((t) => ({
          text: `* ${t}`,
          speaker: 'Burgerpants',
          portrait: 'burgerpants',
          voice: 'monster',
        }));
        const lastLine = BURGERPANTS_GENOCIDE_DIALOGUE_LINES[BURGERPANTS_GENOCIDE_DIALOGUE_LINES.length - 1];
        return [
          ...introLines,
          {
            text: `* ${lastLine}`,
            speaker: 'Burgerpants',
            portrait: 'burgerpants',
            voice: 'monster',
            choices: shopChoices,
          },
        ];
      }
      return [
        {
          text: seen > 0
            ? '* De volta ao MTT Empório? O turno ainda não acabou, então manda logo o pedido...'
            : '* Bem-vinda ao MTT Empório. Eu só queria estar dormindo, então escolhe logo o que você quer comprar...',
          speaker: 'Burgerpants',
          portrait: 'burgerpants',
          voice: 'monster',
          choices: shopChoices,
        },
      ];
    }

    case 'interact_resort_inn':
      return [
        {
          text: '* Uma suíte acolhedora do MTT Resort. Deseja descansar e recuperar suas forças?',
          voice: 'narrator',
          choices: [
            {
              label: 'Descansar na suíte (HP Máximo)',
              triggerAction: 'rest_resort_inn',
            },
            {
              label: 'Agora não',
            },
          ],
        },
      ];

    case 'talk_resort_guest':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...Eu perdi o último elevador de evacuação. Por favor, finge que eu sou parte da mobília do saguão.'
              : seen > 0
                ? '* Se entrar no CORE, confia mais nos painéis de energia do que no mapa antigo do hotel!'
                : '* Ouvi dizer que o CORE lá na frente mudou toda a disposição das salas hoje de manhã! Até o mapa oficial está confuso.',
          speaker: 'Hóspede do Resort',
          portrait: 'hotland_npc',
          voice: 'monster',
        },
      ];

    case 'inspect_resort_crack':
      return [
        {
          text: '* Até atrás das plantas ornamentais do resort há uma fina fissura prateada no mármore.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'talk_alphys_resort_date': {
      const unlocked = canUnlockBlueUndyneDate(flags);
      if (flags.blueUndyneDateDone) {
        return [
          {
            text: '* A-ai meu Deus, você viu o jeito que os dois olharam um pro outro lá no terraço?! E-eu juro que NÃO anotei tudo em um caderno novo... talvez só alguns rascunhos!',
            speaker: 'Alphys',
            portrait: 'alphys_blush',
            voice: 'alphys',
          },
        ];
      }
      if (!unlocked) {
        const reason = getDateBlockerReason(flags);
        if (reason === 'undyne') {
          return [
            {
              text: '* ...Eu fiquei esperando a ligação da Undyne desde Waterfall. Os sensores perderam o sinal dela lá no pico.',
              speaker: 'Alphys',
              portrait: 'alphys_nervous',
              voice: 'alphys',
            },
            {
              text: '* Eu ia... eu tinha organizado até umas lanternas no terraço caso o Blue aparecesse, sabe? Esquece. Não tem clima para nada disso agora.',
              speaker: 'Alphys',
              portrait: 'alphys_shy',
              voice: 'alphys',
            },
          ];
        }
        if (reason === 'zack') {
          return [
            {
              text: '* ...O Blue não atende nenhuma chamada desde Snowdin, e eu recebi relatos horríveis sobre o Zack.',
              speaker: 'Alphys',
              portrait: 'alphys_nervous',
              voice: 'alphys',
            },
            {
              text: '* Não existe encontro nenhum quando alguém desapareceu daquele jeito. Só... siga para o CORE.',
              speaker: 'Alphys',
              portrait: 'alphys_shy',
              voice: 'alphys',
            },
          ];
        }
        return [
          {
            text: '* A-ah, Frisk... eu cheguei a reservar o Terraço Estrelado lá em cima para tentar aproximar o Blue e a Undyne...',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          {
            text: '* Mas com os relatos de monstros abatidos pelo caminho, os dois estão tensos demais. O encontro foi cancelado — o clima esfriou totalmente.',
            speaker: 'Alphys',
            portrait: 'alphys_shy',
            voice: 'alphys',
          },
        ];
      }
      return [
        {
          text: '* F-Frisk!! Que bom que você chegou no saguão sem ferir ninguém! Eu... eu tomei uma decisão corajosa!!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
        {
          text: '* A Undyne vive treinando até cair, e o Blue finge que não liga pra nada, mas os dois passam o tempo todo preocupados um com o outro! Só falta um empurrãozinho!',
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          voice: 'alphys',
        },
        {
          text: '* Suba pela porta norte logo ali atrás até o Terraço Estrelado MTT! Me ajude a preparar os detalhes para esse encontro acontecer!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
          onCompleteAction: 'recruit_alphys_for_date',
        },
      ];
    }

    case 'date_terrace_arrival': {
      const unlocked = canUnlockBlueUndyneDate(flags);
      if (!unlocked) {
        return [
          {
            text: '* O Terraço Estrelado MTT está silencioso e vazio. Lanternas apagadas balançam devagar sobre uma mesa sem ninguém.',
            voice: 'narrator',
          },
          {
            text: '* Parece que certas pontes quebradas pelo caminho impediram qualquer noite tranquila por aqui. Melhor irmos para o CORE.',
            speaker: 'Chara',
            portrait: 'chara_cold',
            voice: 'chara',
          },
        ];
      }
      return [
        {
          text: '* O vento morno de Hotland sopra por cima do Terraço Estrelado MTT. Alphys ajusta uma toalha de mesa nervosa.',
          voice: 'narrator',
        },
        {
          text: '* F-Frisk! Eles já estão subindo pelo elevador lateral! Interaja comigo ou com a mesa aqui para escolhermos o clima e começar!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
          onCompleteAction: 'recruit_alphys_for_date',
        },
      ];
    }

    case 'interact_date_terrace_main': {
      const unlocked = canUnlockBlueUndyneDate(flags);
      if (!unlocked) {
        return [
          {
            text: '* Uma mesa preparada para dois, coberta por poeira fina e cadeiras vazias. Não há nenhum encontro para acontecer aqui hoje.',
            voice: 'narrator',
          },
        ];
      }
      if (flags.blueUndyneDateDone) {
        return [
          {
            text: '* A mesa do terraço ainda guarda duas xícaras mornas e restos do jantar. Tanto Blue quanto Undyne parecem bem mais leves agora.',
            voice: 'narrator',
          },
        ];
      }
      if (!flags.datePrepDecor) {
        return [
          {
            text: '* Passo 1 da Operação Cupido da Alphys: qual iluminação combina mais com os dois?',
            speaker: 'Alphys',
            portrait: 'alphys_excited',
            voice: 'alphys',
            choices: [
              {
                label: 'Lanternas suaves estilo Waterfall',
                triggerAction: 'set_date_decor_waterfall',
              },
              {
                label: 'Luzes Neon dramáticas estilo MTT',
                triggerAction: 'set_date_decor_neon',
              },
            ],
          },
        ];
      }
      if (!flags.datePrepActivity) {
        return [
          {
            text: '* Ótima escolha! Agora, qual atividade você acha que evita um silêncio constrangedor nos primeiros cinco minutos?',
            speaker: 'Alphys',
            portrait: 'alphys_blush',
            voice: 'alphys',
            choices: [
              {
                label: 'Chá verde & desafio amigável de mira',
                triggerAction: 'set_date_activity_tea',
              },
              {
                label: 'Receita caótica de Espaguete do Zack',
                triggerAction: 'set_date_activity_spaghetti',
              },
              {
                label: 'Chamar o Mettaton como apresentador surpresa!',
                triggerAction: 'set_date_activity_mettaton',
              },
            ],
          },
        ];
      }
      return getHotlandEventDialogue('blue_undyne_date_scene', flags) ?? [];
    }

    case 'blue_undyne_date_scene': {
      const decorLine =
        flags.datePrepDecor === 'neon'
          ? '* As luzes neon rosa e ciano do terraço acendem de repente — fazendo Undyne quase sacar a lança por reflexo.'
          : '* Lanternas azul-turquesa inspiradas em Waterfall iluminam o terraço com um brilho tranquilo.';
      const activityLines: DialogueLine[] =
        flags.datePrepActivity === 'mettaton'
          ? [
              {
                text: '* SENHORAS E SENHORES! AO VIVO PARA TODO O SUBTERRÂNEO: CORAÇÕES SOB PRESSÃO!!',
                speaker: 'Mettaton',
                portrait: 'mettaton_box',
                voice: 'mettaton',
              },
              {
                text: '* O QUÊ?! METTATON, DESLIGA ESSA CÂMERA AGORA OU EU TRANFORMO VOCÊ EM TORRADEIRA!!',
                speaker: 'Undyne',
                portrait: 'undyne_fierce',
                voice: 'undyne',
              },
              {
                text: '* ...calma aí, capitã. deixa ele perder o sinal sozinho. eu cortei o cabo de transmissão atrás da planta há dez segundos.',
                speaker: 'Blue Natsuki',
                portrait: 'blue_calm',
                voice: 'blue',
              },
            ]
          : flags.datePrepActivity === 'spaghetti'
            ? [
                {
                  text: '* O-olha, eu tentei seguir a receita de espaguete que o Zack me passou por mensagem...',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
                {
                  text: '* ei, por que a panela tá soltando fumaça azul? o zack botou glitter comestível nisso de novo, não botou?',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ]
            : [
                {
                  text: '* Sério que a Alphys deixou chá verde numa mesa dessas? Pensei que fosse uma armadilha de treinamento!',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
                {
                  text: '* confesso que tá bom. muito melhor do que o café queimado que eu tomava lá no laboratório antes de largar o avental.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ];

      const afterMinigame = Boolean(flags.hlDateMgDone);
      const tierLine: DialogueLine | null = afterMinigame
        ? flags.hlDateMgTier === 'great'
          ? {
              text: '* Hah! Ok, confesso que você mandou bem demais. Tô devendo uma revanche justa lá em Waterfall!',
              speaker: 'Undyne',
              portrait: 'undyne_confident',
              voice: 'undyne',
            }
          : flags.hlDateMgTier === 'fun'
            ? {
                text: '* Não foi desastre nenhum — até a Alphys parou de tremer por cinco segundos.',
                speaker: 'Blue Natsuki',
                portrait: 'blue_smirk',
                voice: 'blue',
              }
            : {
                text: '* Que caos glorioso! Se o objetivo era quebrar o gelo, a gente derreteu o terraço inteiro!',
                speaker: 'Undyne',
                portrait: 'undyne_confident',
                voice: 'undyne',
              }
        : null;

      return [
        ...(afterMinigame
          ? []
          : [
              {
                text: decorLine,
                voice: 'narrator' as const,
              },
              {
                text: '* N-não saiam ainda!! A Frisk e eu preparamos tudo com muito carinho!! ...B-quer dizer, eu vou só checar aquela samambaia ali atrás!',
                speaker: 'Alphys',
                portrait: 'alphys_nervous' as const,
                voice: 'alphys' as const,
              },
            ]),
        ...(tierLine ? [tierLine] : []),
        {
          text: '* ...Então. A nossa pequena observadora humana realmente armou isso tudo junto com a Alphys, hein?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Tsc! Como se eu precisasse de ajuda pra conversar com você, seu folgado! Você é quem some o mês inteiro e só aparece quando sobra trabalho pro Zack!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        ...(afterMinigame ? [] : activityLines),
        {
          text: '* Ei... você lembra daquele parquinho velho perto de Snowdin? Quando a gente era moleque e você jurava que ia quebrar todas as pedras da caverna no soco?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* HAH! E você ficava sentado na gangorra rindo das minhas quedas... até o dia em que entrou na frente daquele guarda maior pra defender o Zack.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        {
          text: '* É engraçado... o Zack ainda tem aquele mesmo brilho nos olhos da infância. Ele acha que todo mundo no mundo só precisa de um desafio justo e um abraço depois.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* ...É por isso que eu não conto metade das coisas esquisitas desse lugar pra ele. Ele não merece carregar esse peso... nem perder o sono por minha causa.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Blue... eu sei que você se faz de tranquilo o tempo todo. Mas quando você saiu do laboratório, eu fiquei preocupada de verdade com você.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        {
          text: '* Q-quer dizer— NÃO que você não saiba se virar! É só que... você merece alguém te cobrando pra descansar direito também, tá legal?!',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* ...heh. olha só pra gente, capitã. você tentando dar ordem até no meu horário de sono... e eu aqui ouvindo sem retrucar.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_flustered',
          voice: 'blue',
        },
        {
          text: '* Não vou prometer nada de formal hoje. Mas... é bom não ter que fingir força o tempo inteiro quando você tá por perto, Undyne.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
          choices: [
            {
              label: 'Apoiar os dois',
              reply: [
                {
                  text: '* O-olha, se o Zack descobrir que eu fiquei sem graça assim, ele nunca mais vai parar de comemorar!!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
                {
                  text: '* valeu, pivete. acho que pela primeira vez em anos eu não tô com pressa de ir embora.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Brincar sobre o Zack',
              reply: [
                {
                  text: '* HA! Ele ia preparar uma faixa de boas-vindas e servir espaguete azul por três dias seguidos!',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
                {
                  text: '* ...fala baixo antes que ele ouça lá de Snowdin e apareça correndo aqui em cima.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_flustered',
                  voice: 'blue',
                },
              ],
            },
          ],
        },
        {
          text: '* (Meu Deus do céu... isso é literalmente o Capítulo 15 melhorado na vida real... *suspiro feliz*)',
          speaker: 'Alphys',
          portrait: 'alphys_blush',
          voice: 'alphys',
        },
        {
          text: '* Ei, pirralha! Valeu por montar isso aqui. Sério mesmo... toma, pega essa sobremesa do buffet antes que a Alphys coma de nervoso!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
          onCompleteAction: 'complete_blue_undyne_date',
        },
      ];
    }

    case 'talk_blue_after_date':
      return [
        {
          text: '* Ei, valeu mesmo pela ajuda lá em cima, pirralha. Fazia anos que eu não conversava com ela sem armadura no meio.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Ah, e se alguém do CORE tentar te cercar... lembra que o módulo que a Alphys fez pra você foi baseado num circuito antigo meu. Pode usar sem medo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    case 'talk_undyne_after_date':
      return [
        {
          text: '* NGAHHH! Escuta aqui, humana: não é porque a gente teve uma noite tranquila que você pode baixar a guarda no CORE!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* ...Mas... obrigada. De verdade. Esse Subterrâneo ainda tem jeito com gente como você por aqui.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
      ];

    // =========================================================================
    // CORE & METTATON EX FINAL SHOWDOWN
    // =========================================================================
    case 'core_alphys_lost_directions':
      if (routeTone === 'genocide') {
        return [
          {
            text: '* ...Eu sei que você entrou no CORE. E sim... eu selei os atalhos de manutenção e desviei o duto sul da Encruzilhada DE PROPÓSITO para atrasar você!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          {
            text: '* Você vai ter que ativar as duas alas, cruzar os 3 relés da Encruzilhada, encarar o Sábio e o Guerreiro e quebrar o bloqueio laser da ponte na marra!',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
            onCompleteAction: 'mark_core_entered',
          },
        ];
      }
      return [
        {
          text: '* F-Frisk, você entrou no CORE! A rede inteira está em ciclo — liberei alguns atalhos de manutenção entre as alas, a Encruzilhada e a Ponte!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
        {
          text: '* Ative os nós Oeste (Energia) e Leste (Espelhos): além de abrir o portão do Átrio, eles ligam passarelas superiores direto para a Câmara do Sábio e a Passarela do Guerreiro!',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
          onCompleteAction: 'mark_core_entered',
        },
      ];

    case 'save_core_entrance':
      return [
        {
          text: '* Luzes azul-ciano pulsam ao redor das passarelas geométricas do CORE. O coração mecânico de Hotland está desperto. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_core_map':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Mapa de Bloqueio do CORE: "Atalhos SELADOS. Rota forçada: Alas Oeste+Leste → Encruzilhada (3 relés) → Sábio → Guerreiro → Ponte dos Lasers (Override obrigatório) → Núcleo."'
              : '* Mapa do CORE: "Malha em ciclo! Ative Oeste+Leste para abrir o portão leste e as passarelas superiores. Na Encruzilhada: os 3 relés destravam o Cofre Secreto (ligado ao Mirante); o corredor sul leva direto à Ponte dos Lasers."',
          voice: 'narrator',
        },
      ];

    case 'inspect_core_sage_clue':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Placa da Câmara do Sábio: "O atalho para a Ala Oeste foi cortado pelo protocolo de evacuação. Siga ao leste até a Passarela do Guerreiro."'
              : '* Placa da Câmara do Sábio: "Dica: a passarela ao norte volta para a Ala de Energia Oeste — e o corredor leste leva ao Guerreiro. Se precisar de Suprimentos, o Cofre conecta ao Mirante lá na frente!"',
          voice: 'narrator',
        },
      ];

    case 'inspect_core_west_terminal':
      return [
        {
          text: flags.coreWestNode
            ? '* Terminal do Sábio: "Núcleo Oeste EM SINCRONIA. Fluxo de energia redirecionado com sucesso para o Núcleo de Controle."'
            : '* Terminal do Sábio: "Aguardando sincronização do Núcleo Oeste na Ala de Energia (acesso pelo Átrio ou pelo duto norte em rota normal)."',
          voice: 'narrator',
        },
      ];

    case 'activate_core_west_node': {
      const done = Boolean(flags.coreWestNode || flags.coreWestSwitch);
      return [
        {
          text: done
            ? '* O nó oeste do CORE já está em sincronia.'
            : '* Você sincroniza o Núcleo Oeste! Uma corrente azul percorre o piso metálico de volta ao Átrio Central.',
          voice: 'narrator',
          onCompleteAction: done ? undefined : 'activate_core_west_node',
        },
      ];
    }

    case 'activate_core_east_node': {
      const done = Boolean(flags.coreEastNode || flags.coreEastSwitch);
      return [
        {
          text: done
            ? '* O nó leste do CORE já está calibrado.'
            : '* Você alinha os espelhos da Ala Leste! Um zumbido grave confirma que a energia retornou ao Átrio Central.',
          voice: 'narrator',
          onCompleteAction: done ? undefined : 'activate_core_east_node',
        },
      ];
    }

    case 'pickup_core_glamburger':
      return [
        {
          text: '* Você encontrou um Glamburguer esquecido sobre o painel! (+27 HP).',
          voice: 'narrator',
          onCompleteAction: 'collect_core_glamburger',
        },
      ];

    case 'pickup_core_starfait':
      return [
        {
          text: '* Você encontrou um Starfait brilhando perto da grade! (+30 HP).',
          voice: 'narrator',
          onCompleteAction: 'collect_core_starfait',
        },
      ];

    case 'pickup_core_warrior_starfait':
      return [
        {
          text: '* Você encontrou um Starfait brilhando no centro da passarela! (+30 HP).',
          voice: 'narrator',
          onCompleteAction: 'collect_core_warrior_starfait',
        },
      ];

    case 'save_core_nexus':
      return [
        {
          text: '* O elevador principal para o palco final está logo após a trava laser. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_core_nexus_console':
      if (flags.corePuzzleSolved) {
        return [
          {
            text: '* A trava laser do CORE está aberta. O Palco do Espetáculo aguarda adiante.',
            voice: 'narrator',
          },
        ];
      }
      if (flags.coreWestSwitch && flags.coreEastSwitch) {
        return [
          {
            text: '* Ambos os nós (Oeste e Leste) estão ativos! Deseja desbloquear o elevador para o palco?',
            voice: 'narrator',
            choices: [
              {
                label: 'Liberar trava do Núcleo',
                triggerAction: 'unlock_core_nexus',
              },
              {
                label: 'Aguardar',
              },
            ],
          },
        ];
      }
      return [
        {
          text:
            routeTone === 'genocide'
              ? `* Bloqueio de Emergência do CORE — Nós ativos: ${(flags.coreWestSwitch ? 1 : 0) + (flags.coreEastSwitch ? 1 : 0)}/2. Alphys selou este elevador manualmente.`
              : `* Trava de Segurança do CORE — Nós ativos: ${(flags.coreWestSwitch ? 1 : 0) + (flags.coreEastSwitch ? 1 : 0)}/2. Ative as alas Oeste e Leste... ou use o código de emergência da Alphys.`,
          voice: 'narrator',
          choices: flags.phoneUpgraded
            ? [
                {
                  label:
                    routeTone === 'genocide'
                      ? 'Forçar protocolo de emergência'
                      : 'Executar protocolo de emergência da Alphys',
                  triggerAction: 'unlock_core_nexus',
                },
                {
                  label: 'Explorar as alas primeiro',
                },
              ]
            : undefined,
        },
      ];

    case 'save_core_stage':
      return [
        {
          text: '* Refletores gigantes iluminam o centro do palco. O último grande desafio de Hotland está bem à frente. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'mettaton_final_confrontation':
      if (flags.mettatonBossDone) {
        return [
          {
            text: '* O palco agora está silencioso.',
            voice: 'narrator',
          },
        ];
      }
      if (routeTone === 'genocide') {
        return [
          {
            text: '* (Clique...) As portas do CORE se fecham num estalo seco. Os refletores não acendem. Não há plateia.',
            voice: 'narrator',
          },
          {
            text: '* ...Acha mesmo que eu ia correr para o abrigo enquanto você ameaça não só os monstros, mas a humanidade inteira lá em cima?',
            speaker: 'Mettaton',
            portrait: 'mettaton_box',
            voice: 'mettaton',
          },
          {
            text: '* Alphys me construiu primeiro como uma arma, querida. Hoje não tem roteiro, não tem aplauso... só o que restou entre você e o mundo.',
            speaker: 'Mettaton',
            portrait: 'mettaton_ex',
            voice: 'mettaton',
            glitch: true,
          },
          {
            text: '* Asas de metal abrem-se sob a penumbra vermelha. METTATON NEO bloqueia o caminho.',
            voice: 'narrator',
            onCompleteAction: 'start_mettaton_neo_battle',
          },
        ];
      }
      return [
        {
          text: '* (Clique...) As luzes do CORE se fecham atrás de você. O som da plateia preenche o estúdio inteiro.',
          voice: 'narrator',
        },
        {
          text:
            routeTone === 'neutral' && getKilledKeyCharacters(flags).length > 0
              ? '* Oh, minha querida! O público acompanhou cada passo tenso da sua jornada — agora é hora do GRANDE FINALE sem roteiro!'
              : '* Oh, minha querida! Chegamos finalmente ao GRANDE FINALE! Nada de cenários falsos, nada de ajudinhas nos bastidores!',
          speaker: 'Mettaton',
          portrait: 'mettaton_box',
          voice: 'mettaton',
        },
        {
          text: '* E se este é o último show do meu roteiro... então que o Subterrâneo inteiro veja minha verdadeira forma!',
          speaker: 'Mettaton',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
        {
          text: '* F-Frisk, acabei de virar o interruptor traseiro dele! Seu coração agora responde na cor amarela — brilhe diante das câmeras!',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
          onCompleteAction: 'start_mettaton_ex_battle',
        },
      ];

    case 'post_mettaton_ex_dialogue':
      if (flags.mettatonOutcome === 'killed' && routeTone === 'genocide') {
        return [
          {
            text: '* ...Não sobrou nem o brilho da carcaça. Apenas fumaça fria e o silêncio do palco vazio.',
            voice: 'narrator',
          },
          {
            text: '* A porta leste já estava aberta. Os últimos passos ecoam em direção à Capital.',
            voice: 'narrator',
          },
        ];
      }
      if (flags.mettatonOutcome === 'killed') {
        return [
          {
            text: '* ...A carcaça brilhante de Mettaton cai no centro do palco enquanto os refletores estalam e se apagam.',
            voice: 'narrator',
          },
          {
            text: '* F-Frisk... e-ele acabou... Mesmo sabendo dos riscos, eu não achei que o final ia ficar tão... tão silencioso.',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
        ];
      }
      return [
        {
          text: '* Hah... hah... Ouviu isso, querida? A audiência atingiu o pico máximo. As ligações dos fãs de todo o Subterrâneo... não param de chegar.',
          speaker: 'Mettaton EX',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
        {
          text: '* Eu nunca deixaria o público sem a estrela deles, Alphys... mas... obrigado por não ter me esquecido lá atrás.',
          speaker: 'Mettaton EX',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
        {
          text: '* T-todo mundo amou você, Mettaton!! E-e Frisk... você conseguiu salvar o show inteiro sem destruir ninguém!',
          speaker: 'Alphys',
          portrait: 'alphys_excited',
          voice: 'alphys',
        },
      ];

    case 'talk_alphys_post_mettaton':
      return [
        {
          text:
            flags.mettatonOutcome === 'killed'
              ? '* ...O elevador leste leva em direção à Capital. Siga em frente se é isso o que você decidiu... os outros já estão trancados nos abrigos.'
              : '* Já estou carregando as baterias do Mettaton aqui no camarim! A porta leste leva direto à saída do CORE... é lá que começa a última etapa da sua jornada.',
          speaker: 'Alphys',
          portrait: flags.mettatonOutcome === 'killed' ? 'alphys_nervous' : 'alphys_excited',
          voice: 'alphys',
        },
      ];

    // =========================================================================
    // ACT 4 THRESHOLD (STOPS BEFORE JUDGEMENT HALL / ACT 5)
    // =========================================================================
    case 'save_hotland_end':
      return [
        {
          text: '* Diante do grande elevador da Capital, o ar quente do CORE dá lugar a um silêncio solene. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_hotland_end_crack':
      return [
        {
          text: '* Uma rachadura dourada e silenciosa marca o batente do elevador. Além destas portas fica a Sala do Julgamento.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Ainda não é hora de entrar lá. Quando o próximo ato começar, tudo o que você fez até aqui vai pesar na balança.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'finish_hotland_act4': {
      const floweyLine: DialogueLine =
        flags.killsCount === 0 && flags.blueUndyneDateDone
          ? {
              text: '* Urgh... encontros românticos no terraço, aplausos de multidão e você intacta até a porta da Capital. Você realmente me tira do sério...',
              speaker: 'Flowey',
              portrait: 'flowey_smug',
              voice: 'flowey',
            }
          : flags.killsCount > 0
            ? {
                text: '* Quase todo mundo fora do caminho e você diante do elevador final. Será que ainda sobrou alguma hesitação aí dentro?',
                speaker: 'Flowey',
                portrait: 'flowey_wicked',
                voice: 'flowey',
              }
            : {
                text: '* Você sobreviveu ao laboratório, às armadilhas do CORE e ao show inteiro do Mettaton.',
                speaker: 'Flowey',
                portrait: 'flowey_smug',
                voice: 'flowey',
              };
      return [
        floweyLine,
        {
          text: '* ...A Sala do Julgamento fica logo após este elevador. Mas... por que parece que este universo ainda está prendendo a respiração antes do último ato?',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* Chegamos ao limite de Hotland e do CORE. Descanse agora, Frisk — o julgamento e Nova Home pertencem ao Ato 5.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
          onCompleteAction: 'finish_chapter_4',
        },
      ];
    }

    case 'talk_heats_flamesman':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* Ei! Até no fim do mundo... você NÃO vai esquecer meu nome, vai? É HEATS FLAMESMAN!'
              : '* EI! Nunca esqueça o meu nome, tá?! É HEATS FLAMESMAN! Eu vou testar sua memória na próxima esquina!',
          speaker: 'Heats Flamesman',
          portrait: 'heats',
          voice: 'monster',
          choices: [
            {
              label: 'Heats Flamesman!',
              reply: [
                {
                  text: '* ISSO!! VOCÊ LEMBROU! Eu estou tão emocionado que quase soltei uma faísca!',
                  speaker: 'Heats Flamesman',
                  portrait: 'heats',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Hots Fireguy?',
              reply: [
                {
                  text: '* NÃÃÃO!! Fui derrotado pela falta de atenção humana! É HEATS! FLAMESMAN!',
                  speaker: 'Heats Flamesman',
                  portrait: 'heats',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];

    case 'talk_bratty_alley':
    case 'talk_catty_alley':
    case 'inspect_alley_sign': {
      if (routeTone === 'genocide') {
        const takenItems = typeof flags.genoShopAlleyItemsTaken === 'string' && flags.genoShopAlleyItemsTaken
          ? flags.genoShopAlleyItemsTaken.split(',').filter(Boolean)
          : [];
        const goldTaken = Boolean(flags.genoShopAlleyGoldTaken);
        const remainingItems = GENOCIDE_ALLEY_SHOP.items.filter((it) => !takenItems.includes(it.id));
        return [
          {
            text: '* A barraca de Bratty & Catty foi abandonada às pressas. Apenas mercadorias espalhadas e um bilhete dobrado restaram no balcão.',
            voice: 'narrator',
            choices: [
              { label: 'Ler bilhete de evacuação', triggerAction: 'loot_alley_note' },
              ...remainingItems.map((it) => ({
                label: it.label,
                triggerAction: `loot_alley_${it.id}`,
              })),
              ...(!goldTaken
                ? [{ label: `Pegar ${GENOCIDE_ALLEY_SHOP.registerGold}G do caixa`, triggerAction: 'loot_alley_gold' }]
                : []),
              { label: 'Sair' },
            ],
          },
        ];
      }
      if (eventId === 'inspect_alley_sign') {
        return [
          {
            text: '* "LOJINHA DA BRATTY & CATTY — Garantia de 0 segundos, estilo eterno."',
            voice: 'narrator',
          },
        ];
      }
      if (eventId === 'talk_catty_alley') {
        return [
          {
            text: '* AI MEU DEUS, tipo, você precisa ouvir as fofocas! Eu ouvi dizer que a Alphys não para de escrever sobre a Capitã Undyne e aquele ex-cientista misterioso!',
            speaker: 'Catty',
            portrait: 'catty',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* TIPO ASSIM, bem-vinda ao nosso beco VIP! Tudo que a gente vende caiu diretamente de uma caçamba chique do Mettaton!',
          speaker: 'Bratty',
          portrait: 'bratty',
          voice: 'monster',
        },
        {
          text: '* E se você viu aquele garoto-lobo de moletom azul por aí, diz que o visual dele de sono crônico é tendência, tá?!',
          speaker: 'Bratty',
          portrait: 'bratty' as const,
          voice: 'monster' as const,
        },
      ];
    }

    case 'inspect_core_crossroads_console':
      return [
        {
          text: flags.coreConduitsSolved
            ? routeTone === 'genocide'
              ? '* Console da Encruzilhada: "Relés 1/2/3 SINCRONIZADOS. Cofre ao norte DESTRANCADO e portão leste aberto. Duto sul SELADO pela evacuação."'
              : '* Console da Encruzilhada: "Relés 1/2/3 SINCRONIZADOS. Cofre Secreto ao norte DESTRANCADO (atalho ao Mirante ativo!). Duto sul aberto direto para a Ponte dos Lasers."'
            : `* Console da Encruzilhada do CORE: "Relés ativos: ${
                [flags.coreConduit1, flags.coreConduit2, flags.coreConduit3].filter(Boolean).length
              }/3. Ligue os três condutores para abrir o portão leste e o Cofre Secreto (ligado ao Mirante)."`,
          voice: 'narrator',
        },
      ];

    case 'inspect_core_laser_console':
      return [
        {
          text: flags.coreLaserOverride
            ? '* Terminal de Override: "Barreira da Ponte dos Lasers desativada. Passagem totalmente liberada."'
            : routeTone === 'genocide'
              ? '* BLOQUEIO ATIVO: A barreira vermelha fecha a ponte inteira. Você precisa usar o Terminal de Override ao lado para desligar os lasers!'
              : '* Os emissores da Ponte dos Lasers estão em modo seguro. Você pode usar o Terminal de Override para desligá-los por completo — ou voltar pelo duto sul até a Encruzilhada.',
          voice: 'narrator',
        },
      ];

    case 'toggle_core_conduit_1':
      return [
        {
          text: flags.coreConduit1
            ? '* Relé I já está energizado e vibrando em tom ciano.'
            : '* Você gira o Relé I. Um pulso elétrico corre pelos cabos do piso rumo à porta norte!',
          voice: 'narrator',
          onCompleteAction: flags.coreConduit1 ? undefined : 'toggle_core_conduit_1',
        },
      ];

    case 'toggle_core_conduit_2':
      return [
        {
          text: flags.coreConduit2
            ? '* Relé II já está energizado e alinhado com o núcleo.'
            : '* Você fecha o circuito do Relé II. A estrutura metálica do CORE responde com um estalo grave!',
          voice: 'narrator',
          onCompleteAction: flags.coreConduit2 ? undefined : 'toggle_core_conduit_2',
        },
      ];

    case 'toggle_core_conduit_3':
      return [
        {
          text: flags.coreConduit3
            ? '* Relé III já está estabilizado.'
            : '* Você ativa o Relé III. Os indicadores do corredor acendem em sequência!',
          voice: 'narrator',
          onCompleteAction: flags.coreConduit3 ? undefined : 'toggle_core_conduit_3',
        },
      ];

    case 'core_laser_override_action':
      return [
        {
          text: flags.coreLaserOverride
            ? '* Os lasers da ponte já estão desligados em modo de manutenção.'
            : '* Você digita a sequência de manutenção da Alphys. Os lasers da ponte piscam duas vezes... e se apagam!',
          voice: 'narrator',
          onCompleteAction: flags.coreLaserOverride ? undefined : 'core_laser_override_action',
        },
      ];

    case 'inspect_core_vault_archive':
      return [
        {
          text: '* ARQUIVO CONFIDENCIAL #CORE-00: "Projeto de Estabilização de Fenda — Autores: W.D.G. & B.N."',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* "Se o universo continuar se defendendo dos resets, o próprio CORE servirá como âncora. Não conte para o Zack — ele já tem ossos demais na cabeça."',
          voice: 'narrator',
        },
        {
          text: '* Ah, claro. Segredo de família científica. Que fofo.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'pickup_core_vault_loot':
      return [
        {
          text: '* Você encontrou um Baú de Suprimentos do CORE! (Starfait + Herói Lendário adicionados, se houver espaço.)',
          voice: 'narrator',
          onCompleteAction: 'pickup_core_vault_loot',
        },
      ];

    case 'talk_fuku_fire':
      return [
        {
          text:
            routeTone === 'genocide'
              ? '* ...Oi? Tá meio quieto demais em Hotland hoje. Só não chega muito perto da minha chama, tá?'
              : flags.grillbyTalked
                ? '* Oi! Você veio lá de Snowdin? Se ver o Grillby, diz que eu tô bem — só sobrevivendo ao drama da Alphys e ao calor daqui!'
                : '* Oiê! Eu estudo no mesmo lado que a Alphys vive fazendo maratona de anime. É meio quente, mas pelo menos o sorvete de lava nunca acaba!',
          speaker: 'Fuku Fire',
          portrait: 'fuku_fire',
          voice: 'monster',
        },
      ];

    case 'inspect_core_observatory_terminal':
      return [
        {
          text: '* Registro antigo de laboratório #17-B: "Assinatura: B.N. — Enquanto o núcleo vibrar fora de fase, as fissuras não vão parar de abrir. Preciso avisar o Doutor antes que o próximo reset apague as notas."',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* ...Curioso. Até um ex-cientista preguiçoso deixou rastros tão organizados quanto esse.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_core_observatory_crack':
      return [
        {
          text: '* A fissura no mirante do CORE reflete uma silhueta pálida com um tabuleiro de xadrez... antes de voltar a mostrar apenas magma brilhante.',
          voice: 'narrator',
          glitch: true,
        },
      ];

    case 'inspect_lab_manga':
      return [
        {
          text: '* Prateleiras abarrotadas de mangás de mechas e DVDs de "Mew Mew Kissy Cutie". O volume 2 está virado para a parede.',
          voice: 'narrator',
        },
      ];
    case 'inspect_lab_chemistry':
      return [
        {
          text: '* Tubos de ensaio com um líquido dourado brilhante e anotações rápidas com a letra da Alphys sobre "extração estável".',
          voice: 'narrator',
        },
      ];
    case 'inspect_lab_ramen':
      return [
        {
          text: '* Uma torre arquitetônica de potes de lámen instantâneo. Parece perigosamente equilibrada.',
          voice: 'narrator',
        },
      ];
    case 'inspect_lab_tea_mug':
      return [
        {
          text: '* Uma caneca escrita "MELHOR CIENTISTA" ao lado de um bilhete rabiscado: "toma água e descansa — Blue".',
          voice: 'narrator',
        },
      ];

    default:
      return null;
  }
}
