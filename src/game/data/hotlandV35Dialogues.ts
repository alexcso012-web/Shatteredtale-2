import type { DialogueChoice, DialogueLine, StoryFlags } from '../types';
import { getStoryRouteTone } from '../rules';
import {
  BLUE_COOKIE_FLAVORS,
  countCookieTopics,
  getBlueTorielStoryVariant,
  isAlphysHelpfulInHotland,
} from '../hotlandV35';

function line(
  speaker: string,
  text: string,
  portrait: DialogueLine['portrait'] = 'none',
  voice: DialogueLine['voice'] = 'narrator',
  choices?: DialogueChoice[]
): DialogueLine {
  return { speaker, text, portrait, voice, choices };
}

export function getHotlandV35EventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const tone = getStoryRouteTone(flags);
  const isGeno = tone === 'genocide';

  switch (eventId) {
    // ── FUNDIÇÕES ──────────────────────────────────────────────────────────
    case 'hl_foundry_valves_sign':
      return [
        line('Placa', '* SETOR DAS FUNDIÇÕES — Ordem de alívio das válvulas: Gama → Alfa → Delta → Beta.'),
        line('Placa', '* (Superior-esq: Alfa | Superior-dir: Beta | Inferior-esq: Gama | Inferior-dir: Delta).'),
      ];

    case 'hl_foundry_valves_console': {
      const step = Number(flags.hlFoundryValveStep ?? 0);
      return [
        line('Terminal', `* Pressão térmica: ${flags.hlFoundryValvesSolved ? 'ESTÁVEL' : `PASSO ${step}/4`}.`),
        line(
          'Terminal',
          flags.hlFoundryValvesSolved
            ? '* Comporta leste destravada. Atenção às plataformas cíclicas sobre o magma.'
            : '* Sequência de segurança gravada na chapa: Gama (inf-esq), Alfa (sup-esq), Delta (inf-dir), Beta (sup-dir).'
        ),
      ];
    }

    case 'hl_foundry_plat_sign':
      return [
        line('Placa', '* PLATAFORMAS TÉRMICAS: as grades mudam de ciclo!'),
        line('Placa', '* Verde = seguro. Âmbar = recue. Vermelho = descarga de calor!'),
      ];

    case 'hl_foundry_worker':
      return isGeno
        ? [line('', '* A cabine do operador está vazia. Só um capacete chamuscado restou no chão.')]
        : [
            line('Operário', '* Essas duas turbinas não param de superaquecer!', 'hotland_npc', 'monster'),
            line('Operário', '* Primeiro desvie o fluxo na alavanca ao norte. Depois desligue as duas máquinas.', 'hotland_npc', 'monster'),
          ];

    case 'hl_foundry_worker_post':
      return [
        line('Operário', '* Ufa! Finalmente o silêncio! Metade da equipe ia desmaiar desse calor.', 'hotland_npc', 'monster'),
        line('Operário', '* O caminho até o desafio das caixas está livre.', 'hotland_npc', 'monster'),
      ];

    // ── COMPLEXO DE TRANSPORTE ─────────────────────────────────────────────
    case 'hl_transport_art_sign':
      return [
        line('Placa', '* ↑ CLUBE DE ARTE DE HOTLAND (aberto a visitantes curiosos!)'),
        line('Placa', '* → Carga, Caixas & Elevadores do Setor Comercial.'),
      ];

    case 'hl_transport_operator':
      return isGeno
        ? [line('', '* O monitor da logística pisca um aviso automático: "PESSOAL EVACUADO".')]
        : [
            line('Despachante', '* A alavanca ali inverte o sentido das esteiras. Bom pra testar antes de atravessar!', 'heats', 'monster'),
            line('Despachante', '* Se quiser respirar longe das máquinas, o Clube de Arte fica logo acima.', 'heats', 'monster'),
          ];

    case 'hl_transport_hub_terminal':
      return [
        line(
          'Terminal',
          `* Direção atual das esteiras: ${Number(flags.hlTransportConveyorDir ?? 0) === 1 ? 'OESTE ←' : 'LESTE →'}.`
        ),
        line('Terminal', '* Cargas pesadas aguardam no pátio leste.'),
      ];

    case 'hl_transport_crates_sign':
      return [
        line('Placa', '* PÁTIO DE CARGA: empurre as duas caixas até as placas laranjas à direita.'),
        line('Placa', '* Prendeu alguma? O terminal azul aqui perto reposiciona tudo.'),
      ];

    case 'hl_transport_elev_sign':
      return [
        line('Placa', '* ELEVADORES SINCRONIZADOS: acione os painéis na ordem Centro → Norte → Sul.'),
      ];

    // ── CLUBE DE ARTE (SEM SO SORRY!) ──────────────────────────────────────
    case 'hl_art_board':
      return [
        line('Mural', '* CLUBE DE ARTE DE HOTLAND — Fundado por Mina, Téo e Luma.'),
        line('Mural', '* "Regras: 1) Respeite as pinceladas alheias. 2) Nada de derreter tinta perto da lava."'),
      ];

    case 'hl_art_mina': {
      const done = Boolean(flags.hlArtPrizeTaken);
      const choice = flags.hlArtArcChoice;
      if (isGeno) {
        return [line('', '* Um pincel caiu dentro de um copo de água turva. O estúdio está silencioso demais.')];
      }
      if (done) {
        return [
          line('Mina', '* Ei! O painel que você pintou deu outro ar pra nossa parede!', 'mina', 'monster'),
          line(
            'Mina',
            choice === 'harmony'
              ? '* Equilíbrio entre quente e frio... até o Téo parou de resmungar.'
              : choice === 'bold'
                ? '* Cores quentes com atitude! Parece a própria Hotland num dia bom.'
                : '* Abstrato total. Cada um enxerga uma coisa diferente — ótimo.',
            'mina',
            'monster'
          ),
        ];
      }
      return [
        line('Mina', '* Oi! Eu sou a Mina. Cuido das telas de paisagem e da paciência dessa dupla.', 'mina', 'monster'),
        line('Mina', '* O Téo só quer escultura gigante, a Luma vive na paleta fria... a gente tá travado pra exposição.', 'mina', 'monster'),
        line('Mina', '* Quer deixar uma marca no cavalete do meio? Prometo que ninguém vai julgar!', 'mina', 'monster'),
      ];
    }

    case 'hl_art_teo':
      if (isGeno) {
        return [line('', '* A espátula de Téo está encostada no pedestal vazio.')];
      }
      return [
        line('Téo', '* Haha! Mina diz que eu exagero, mas olha essa peça de sucata e basalto!', 'teo', 'monster'),
        line('Téo', '* A Luma falou que "parece um aquecedor com crise existencial". Que ofensa refinada!', 'teo', 'monster'),
        line('Téo', '* Mostra pra ela que arte não precisa pedir licença — usa o cavalete ali!', 'teo', 'monster'),
      ];

    case 'hl_art_luma':
      if (isGeno) {
        return [line('', '* Folhas de rascunho em azul e violeta cobrem o canto do chão.')];
      }
      return [
        line('Luma', '* Oi... eu sou a Luma. Prefiro tons calmos, tipo fumaça quando esfria perto do teto.', 'luma', 'monster'),
        line('Luma', '* O Téo faz barulho demais e a Mina acha que todo conflito se resolve com biscoito.', 'luma', 'monster'),
        line('Luma', '* ...O que, sinceramente, costuma funcionar metade das vezes.', 'luma', 'monster'),
        line('Luma', '* Quando terminar sua pintura no cavalete, me diz o que você acha que a gente devia expor.', 'luma', 'monster', [
          { label: 'Harmonia quente e fria', triggerAction: 'hl_art_pick_harmony' },
          { label: 'Ousadia vulcânica', triggerAction: 'hl_art_pick_bold' },
          { label: 'Livre e abstrato', triggerAction: 'hl_art_pick_abstract' },
        ]),
      ];

    case 'hl_art_painting_1':
      return [
        line('Quadro', '* "Amanhecer no Vapor" — por Mina. Pinceladas largas de âmbar e cinza suave.'),
        line('Quadro', '* Dá quase para sentir o cheiro de metal quente e chuva distante.'),
      ];

    case 'hl_art_painting_2':
      return [
        line('Quadro', '* "Eco de Waterfall em Hotland" — por Luma. Tons de ciano cortando o fundo escuro.'),
        line('Quadro', '* No verso está escrito: "para não esquecer que existe água fria lá embaixo".'),
      ];

    case 'hl_art_sculpture':
      return [
        line('Escultura', '* "Caldeira Dançante" — por Téo. Tubos torcidos soldados em espiral.'),
        line('Escultura', '* Quando você se aproxima, parece até que está sorrindo. Meio torto, mas sorrindo.'),
      ];

    case 'hl_art_snack':
      return flags.hlArtPrizeTaken
        ? [line('Mesa', '* Restam migalhas coloridas e canecas com manchas de tinta.')]
        : [
            line('Mesa', '* Há uma caixinha de "Macaron de Neon" reservada para visitantes que participarem.'),
            line('Mesa', '* (Termine uma pintura no cavalete para ajudar o trio!)'),
          ];

    // ── DISTRITO COMERCIAL ─────────────────────────────────────────────────
    case 'hl_market_food_stall':
      return [
        line('Barraca', '* "Caldo de Magma & Espetinhos" — o vendedor deixou um bilhete de pausa.'),
        line('Barraca', '* O cheiro de pimenta doce enche toda a avenida.'),
      ];

    case 'hl_market_tea_stall':
      return [
        line('Barraca', '* "Chá de Flor-Brilho" — servido em copinhos térmicos para não ferver demais.'),
      ];

    case 'hl_market_board':
      return [
        line('Mural', '* AVISOS DO DISTRITO:'),
        line('Mural', '* • Feira de arte hoje no Clube acima do Transporte.'),
        line('Mural', '* • "Alguém por favor compre biscoito antes que meu irmão encha a cozinha inteira."'),
      ];

    case 'hl_market_npc_1':
      return isGeno
        ? [line('', '* A loja tem a porta entreaberta, mas ninguém responde.')]
        : [
            line('Morador', '* Sempre bom dar uma volta aqui antes do caos do estúdio do Mettaton.', 'hotland_npc', 'monster'),
            line('Morador', '* Ali pro sul fica o antigo setor de pesquisa. Ninguém mexe lá há um tempão.', 'hotland_npc', 'monster'),
          ];

    case 'hl_market_npc_2':
      return isGeno
        ? [line('', '* Apenas o zumbido das luminárias ecoa pelo distrito deserto.')]
        : [
            line('Cliente', '* Aquele garoto de orelhas de lobo trouxe três fornadas só hoje!', 'hotland_npc', 'monster'),
            line('Cliente', '* Ele disse que o irmão reclamou que não cabe mais pote em casa.', 'hotland_npc', 'monster'),
          ];

    // ── EVENTO EXCLUSIVO PACIFISTA 1: BLUE VENDENDO BISCOITOS ──────────────
    case 'hl_blue_cookie_crate':
      return [
        line('', '* Uma caixa térmica cheia de saquinhos amarrados com fita azul.'),
        line('', '* Etiquetas feitas à mão: "Gotas de Chocolate", "Canela Quentinha", "Estrela de Baunilha" — 15G cada.'),
      ];

    case 'hl_blue_cookie_stand':
    case 'hl_blue_cookie_talk': {
      const visits = Number(flags.hlCookieVisits ?? 0);
      const bought = Number(flags.hlCookieBoughtCount ?? 0);
      const topics = countCookieTopics(Number(flags.hlCookieTopicsMask ?? 0));
      const introLine =
        visits <= 1
          ? '* Ô, pivete! Pegou o horário de pico... quer dizer, o único horário que eu tive preguiça de acordar.'
          : bought > 0 && visits >= 4
            ? `* Ei, cliente VIP! Já é a ${visits}ª vez por aqui. Gostou dos biscoitos?`
            : bought > 0
              ? '* Olha só, meu cliente favorito voltou! Ainda tem fornada fresca aqui.'
              : flags.hlCookieDeclined && visits >= 3
                ? '* De volta sem comprar nada de novo? Tudo bem, minha lábia de vendedor é péssima mesmo.'
                : flags.hlCookieDeclined
                  ? '* Sem problema, voltou só pra bater papo? A banca tá aberta pra conversa também.'
                  : '* E aí, de volta na barraca mais duvidosa de Hotland?';

      const secondLine =
        topics >= 7
          ? '* Caramba, você já esgotou praticamente todos os meus assuntos. Acho que devia me pagar um café agora.'
          : visits <= 1
            ? '* O Zack quase surtou hoje de manhã porque não cabia mais pote de biscoito no armário. Aí eu resolvi... "empreender".'
            : '* (Blue mordisca um biscoito de estrela enquanto apoia o cotovelo no balcão.)';

      const menuChoices: DialogueChoice[] = [
        { label: 'Comprar Biscoito (15G)', triggerAction: 'hl_cookie_buy_menu' },
        { label: `Conversar (${topics}/7 assuntos)`, triggerAction: 'hl_cookie_topics_menu' },
        { label: 'Agora não, obrigado', triggerAction: 'hl_cookie_decline' },
      ];

      return [
        line('Blue', introLine, 'blue_smirk', 'blue'),
        line('Blue', secondLine, 'blue_calm', 'blue', menuChoices),
      ];
    }

    case 'hl_cookie_buy_menu':
      return [
        line('Blue', '* Todos saem 15G. Escolhe o sabor que tiver mais a sua cara.', 'blue_smirk', 'blue', [
          ...BLUE_COOKIE_FLAVORS.map((f) => ({
            label: `${f.name} — 15G`,
            triggerAction: `hl_cookie_buy_${f.id}`,
          })),
          { label: 'Voltar', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];

    case 'hl_cookie_topics_menu': {
      const m = Number(flags.hlCookieTopicsMask ?? 0);
      const mark = (bit: number, label: string) => ((m & (1 << bit)) !== 0 ? `✓ ${label}` : label);
      return [
        line('Blue', '* Manda. Enquanto não chega fiscalização, tenho tempo.', 'blue_calm', 'blue', [
          { label: mark(0, 'Sobre os biscoitos'), triggerAction: 'hl_cookie_topic_0' },
          { label: mark(1, 'Por que vender?'), triggerAction: 'hl_cookie_topic_1' },
          { label: mark(2, 'Cozinhar'), triggerAction: 'hl_cookie_topic_2' },
          { label: mark(3, 'Trabalho no lab'), triggerAction: 'hl_cookie_topic_3' },
          { label: 'Mais assuntos →', triggerAction: 'hl_cookie_topics_menu_2' },
        ]),
      ];
    }

    case 'hl_cookie_topics_menu_2': {
      const m = Number(flags.hlCookieTopicsMask ?? 0);
      const mark = (bit: number, label: string) => ((m & (1 << bit)) !== 0 ? `✓ ${label}` : label);
      return [
        line('Blue', '* Quer saber mais alguma coisa?', 'blue_smirk', 'blue', [
          { label: mark(4, 'Sobre o Zack'), triggerAction: 'hl_cookie_topic_4' },
          { label: mark(5, 'Sobre Hotland'), triggerAction: 'hl_cookie_topic_5' },
          { label: mark(6, 'Seus gostos'), triggerAction: 'hl_cookie_topic_6' },
          { label: 'Voltar', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    }

    case 'hl_cookie_topic_0':
      return [
        line('Blue', '* A massa leva um toque de canela e baunilha. Se eu errar o forno aqui em Hotland, vira carvão em dois minutos.', 'blue_calm', 'blue'),
        line('Blue', '* Esse último aqui ficou parecendo uma estrela meio amassada, mas o gosto tá honesto.', 'blue_smirk', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_1':
      return [
        line('Blue', '* Técnica de sobrevivência. Se eu comer tudo sozinho, o Zack me bota de castigo da pia.', 'blue_smirk', 'blue'),
        line('Blue', '* E se alguém pagar 15G, oficialmente vira "negócio" e ele não pode reclamar.', 'blue_calm', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_2':
      return [
        line('Blue', '* Cozinhar é legal porque você vê o resultado rápido. Diferente de teoria física que só te dá dor de cabeça.', 'blue_calm', 'blue'),
        line('Blue', '* ...Ok, eu também gosto da parte de experimentar antes de servir.', 'blue_smirk', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_3':
      return [
        line('Blue', '* A Alphys manda bem demais, sabe? A gente já passou noites em claro quebrando a cabeça com leitura de energia.', 'blue_calm', 'blue'),
        line('Blue', '* Mas às vezes sair do laboratório faz bem. Nem todo problema cabe numa planilha.', 'blue_anxious', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_4':
      return [
        line('Blue', '* O Zack reclama de bagunça, reclama de biscoito no sofá, reclama da minha soneca...', 'blue_calm', 'blue'),
        line('Blue', '* Mas se eu sair sem deixar um bilhete, ele já fica olhando a janela a cada cinco minutos. Ele é um bom irmão.', 'blue_smirk', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu_2' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_5':
      return [
        line('Blue', '* Quente demais pra meu casaco? Sim. Mas a vista do magma é curiosa.', 'blue_calm', 'blue'),
        line('Blue', '* E as pessoas daqui têm mais energia do que parece. Só precisa fugir das câmeras do Mettaton.', 'blue_smirk', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu_2' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];
    case 'hl_cookie_topic_6':
      return [
        line('Blue', '* Gosto de silêncio depois de uma conversa boa. Café morno. Piada ruim de vez em quando.', 'blue_calm', 'blue'),
        line('Blue', '* Aliás... lá perto do mirante ao norte tem um ventinho bom pra descansar. Se passar por lá, me chama.', 'blue_smirk', 'blue', [
          { label: 'Outro assunto', triggerAction: 'hl_cookie_topics_menu_2' },
          { label: 'Voltar ao balcão', triggerAction: 'hl_blue_cookie_talk' },
        ]),
      ];

    // ── EVENTO EXCLUSIVO PACIFISTA 2: CAMINHADA COM BLUE → GRILLBY'S ────────
    case 'hl_blue_walk_bench':
      return [line('', '* Um banco voltado para o rio de lava lá embaixo. O calor sobe devagar.')];

    case 'hl_blue_walk_view':
      return [line('', '* Pelo telescópio dá para enxergar as passarelas e luzes distantes do CORE.')];

    case 'hl_blue_walk_talk':
      return [
        line(
          'Blue',
          flags.hlBlueWalkDeclined
            ? '* Ô, voltou pro mirante. Mudou de ideia sobre dar uma volta comigo?'
            : '* Ô, pivete. Bela vista, né?',
          'blue_calm',
          'blue'
        ),
        line('Blue', '* Tá um dia corrido... eu tava pensando em dar um pulo no Grillby’s pra esticar as pernas.', 'blue_smirk', 'blue'),
        line('Blue', '* Quer ir caminhando comigo até lá?', 'blue_calm', 'blue', [
          { label: 'Sim, vamos juntos!', triggerAction: 'hl_blue_walk_accept' },
          { label: 'Não, fica pra depois', triggerAction: 'hl_blue_walk_decline' },
        ]),
      ];

    case 'hl_blue_toriel_story': {
      const variant = getBlueTorielStoryVariant(flags);
      const greetedAny = Number(flags.hlBlueGrillbysGreetMask ?? 0) > 0;
      const base: DialogueLine[] = [
        line('Blue', '* Valeu por vir comigo até aqui, pivete.', 'blue_calm', 'blue'),
        ...(greetedAny
          ? [line('Blue', '* E gostei de ver você falando com o pessoal do bar. Eles são gente boa.', 'blue_smirk', 'blue')]
          : []),
        line('Blue', '* Toda vez que o Grillby acende a chapa, eu lembro de uma época engraçada.', 'blue_smirk', 'blue'),
        line('Blue', '* Um dia eu tava bem frustrado e parei perto daquela porta grande no fim de Snowdin.', 'blue_calm', 'blue'),
        line('Blue', '* Do nada, uma voz começou a contar umas piadas de "toc-toc" tão ruins... que eu não consegui segurar o riso.', 'blue_smirk', 'blue'),
        line('Blue', '* A gente passou a se visitar sempre. Aprendemos piadas juntos, rimos do nada... e nunca dissemos os nomes de verdade — só apelidos bobos.', 'blue_calm', 'blue'),
        line('Blue', '* Um dia ela ficou quieta por um instante e me pediu uma promessa: se um humano caísse ali... eu deveria proteger essa pessoa.', 'blue_serious', 'blue'),
      ];
      if (variant === 'dead') {
        base.push(
          line('Blue', '* ...Você já deve saber que faz tempo que ninguém responde daquele lado da porta.', 'blue_anxious', 'blue'),
          line('Blue', '* Às vezes eu fico pensando no que aconteceu lá dentro. É estranho contar piada pro silêncio.', 'blue_serious', 'blue'),
          line('Blue', '* Enfim... melhor eu pedir um hambúrguer antes que o clima pese demais.', 'blue_calm', 'blue')
        );
      } else {
        base.push(
          line('Blue', '* Eu ainda passo lá às vezes. A "Velha Moça" continua firme, rindo das mesmas piadas terríveis — e ela importa muito pra mim.', 'blue_calm', 'blue'),
          line('Blue', '* Porque, falando sério por um segundo...', 'blue_serious', 'blue'),
          line('Blue', '* ...se algum dia eu descobrisse que ela não tava mais viva, você nem teria conseguido entrar em Snowdin.', 'blue_serious', 'blue'),
          line('Blue', '* Você teria morrido no primeiro segundo.', 'blue_serious', 'blue'),
          line('Blue', '* ...Hah. Olha a sua cara! Relaxa, pivete, eu tô só brincando — mais ou menos.', 'blue_smirk', 'blue'),
          line('Blue', '* Anda, vamos comer antes que o Grillby cobre aluguel da mesa!', 'blue_calm', 'blue')
        );
      }
      return base;
    }

    // ── SETOR DE PESQUISA ABANDONADO ───────────────────────────────────────
    case 'hl_research_log_1':
      return [
        line('Monitor', '* [REGISTRO 04-B] "Os testes de ressonância térmica falharam de novo."'),
        line('Monitor', '* "Nota de rodapé a lápis: \'para de beber café frio em cima do teclado\' — assinatura rabiscada com uma patinha."'),
      ];

    case 'hl_research_log_2':
      return [
        line('Caderno', '* Anotações antigas em duas caligrafias diferentes.'),
        line('Caderno', '* Uma é apertada e nervosa (Alphys). A outra é inclinada e objetiva: "Não force o núcleo. A gente precisa de margem de segurança, não de milagre."'),
      ];

    case 'hl_research_log_3':
      return [
        line('Tanque', '* Um cilindro de vidro desligado, ainda limpo por dentro.'),
        line('Tanque', '* No rótulo há uma data riscada várias vezes, como se alguém quisesse esquecer aquela semana.'),
      ];

    case 'hl_research_unlock':
      return flags.hlResearchDoorOpen
        ? [line('Terminal', '* O compartimento de arquivo já está destravado.')]
        : [line('Terminal', '* Você insere o código cruzado dos logs... o laser do anexo lateral desliga!')];

    // ── REDE DE ENERGIA ────────────────────────────────────────────────────
    case 'hl_energy_sign':
      return [
        line('Placa', '* REDE DE DISTRIBUIÇÃO: os 4 nós são acoplados!'),
        line('Placa', '* Alterar um nó inverte os vizinhos. Objetivo: deixar TODOS os 4 acesos.'),
      ];

    // ── PALCO MUSICAL MTT ──────────────────────────────────────────────────
    case 'hl_musical_fan':
      return isGeno
        ? [line('', '* A plateia está vazia. Os refletores tremem sobre o pó.')]
        : [
            line('Fã', '* Ouvi dizer que o Mettaton preparou um número musical só pra hoje!', 'hotland_npc', 'monster'),
            line('Fã', '* Pisa no holofote no centro do palco quando estiver pronto!', 'hotland_npc', 'monster'),
          ];

    // ── SEGURANÇA COMBINADA ────────────────────────────────────────────────
    case 'hl_security_sign':
      return [
        line('Placa', '* SETOR DE SEGURANÇA COMBINADA:'),
        line('Placa', '* 1) Empurre a caixa até a placa laranja.'),
        line('Placa', '* 2) Desative o sensor no terminal norte. 3) Atravesse os feixes no ritmo!'),
      ];

    // ── CORE EXPANDIDO ─────────────────────────────────────────────────────
    case 'hl_core_cooling_log':
      return [
        line('Terminal', '* DUTO DE RESFRIAMENTO — Ordem de purga: Leste → Oeste → Centro.'),
        line('Terminal', '* (A pressão cai se a válvula certa girar antes das demais.)'),
      ];

    case 'hl_core_archive_1':
      return [
        line('Arquivo', '* [ESQUEMA TÉCNICO #12] Sistema de contenção magnética do CORE.'),
        line('Arquivo', '* Comentário no código: "O protótipo foi revisado às pressas. O consultor anterior deixou o crachá aqui e nunca mais voltou ao turno da noite."'),
      ];

    case 'hl_core_archive_2':
      return [
        line('Diário', '* Um cartão de acesso riscado: "...se algum dia isso tudo quebrar de vez, não deixem ninguém pagar sozinho."'),
        line('Diário', '* Não há nome completo, apenas um rabisco pequeno de orelhas pontudas no canto.'),
      ];

    case 'hl_core_archive_3':
      return [
        line('Estante', '* Pastas de manutenção, mapas térmicos e um guia de calibração cheio de marcações em caneta azul.'),
      ];

    case 'hl_core_archive_crack':
      return [
        line('', '* A parede fria atrás da estante vibra em silêncio.'),
        line('', '* Você ouve por meio segundo o som de passos distantes que não existem neste corredor.'),
      ];

    // ── EXTRAS: GUARDAS REAIS, MUFFET E RESORT ─────────────────────────────
    case 'hl_guard_helper':
      return isGeno
        ? [line('', '* Uma armadura de treino está caída junto ao parapeito.')]
        : [
            line('Recruta', '* O RG 01 e o RG 02 vivem discutindo quem cozinha melhor depois do turno.', 'hotland_npc', 'monster'),
            line('Recruta', '* Sinceramente? Acho que eles só querem uma desculpa pra ir tomar sorvete juntos.', 'hotland_npc', 'monster'),
          ];

    case 'hl_spider_baker':
      return isGeno
        ? [line('', '* Restam teias vazias ao lado da bancada.')]
        : [
            line('Aranha Confeiteira', '* Fiu-fiu! Os lucros ajudam a manter as aranhas de Snowdin aquecidas!', 'hotland_npc', 'monster'),
            line('Aranha Confeiteira', '* A Muffet é brava na hora da cobrança, mas ninguém fica sem abrigo aqui.', 'hotland_npc', 'monster'),
          ];

    case 'hl_resort_bellhop':
      return isGeno
        ? [line('', '* O carrinho de malas está abandonado no saguão vazio.')]
        : [
            line('Mensageiro', '* Bem-vindo ao MTT Resort! Hoje temos fila pro restaurante, fofoca na fonte e drama no terraço.', 'hotland_npc', 'monster'),
            line('Mensageiro', '* Se for pro terraço do encontro... boa sorte. Ouvi a Undyne gritando com uma chaleira agora há pouco.', 'hotland_npc', 'monster'),
          ];

    // ── EXPANSÃO GRILLBY'S (REUTILIZANDO snowdin_grillbys!) ────────────────
    case 'grillbys_musician_patron':
      return flags.hlBlueWalkActive
        ? [
            line('Músico', '* Ô, Blue! Que milagre te ver fora do posto!', 'snowdin_npc', 'monster'),
            line('Blue', '* Vim mostrar pro pivete onde fica o único café decente do subsolo.', 'blue_smirk', 'blue'),
          ]
        : [
            line('Músico', '* Essa jukebox só toca duas músicas, mas o clima aqui compensa.', 'snowdin_npc', 'monster'),
          ];

    case 'grillbys_pair_a':
      return flags.hlBlueWalkActive
        ? [
            line('Cliente', '* Blue! Trouxe notícia do Zack?', 'snowdin_npc', 'monster'),
            line('Blue', '* Trouxe. Ele tá vivo, barulhento e bravo com meus biscoitos.', 'blue_calm', 'blue'),
          ]
        : [
            line('Cliente', '* Nada melhor que voltar do frio de Snowdin pra esse calor de lareira.', 'snowdin_npc', 'monster'),
          ];

    case 'grillbys_pair_b':
      return flags.hlBlueWalkActive
        ? [
            line('Cliente', '* E esse humano aí, é seu ajudante oficial agora?', 'snowdin_npc', 'monster'),
            line('Blue', '* Pior que ele aguenta meu humor melhor do que eu esperava.', 'blue_smirk', 'blue'),
          ]
        : [
            line('Cliente', '* Ouvi dizer que o Grillby nunca apaga a chapa, nem nas festas.', 'snowdin_npc', 'monster'),
          ];

    case 'grillbys_jukebox':
      return [
        line('Jukebox', '* Uma jukebox antiga tocando um blues suave e quente.'),
        line('Jukebox', '* Você bate os dedos no vidro e a luz âmbar pisca no compasso.'),
      ];

    case 'grillbys_table_chat':
      return [
        line('Mesa', '* Copos pela metade, batatas quentinhas e conversas tranquilas preenchem o bar.'),
      ];

    // ── ENCONTRO REFORMULADO: BLUE & UNDYNE (TERRACE) ──────────────────────
    case 'hl_date_arrival_seq': {
      const decorLine =
        flags.datePrepDecor === 'neon'
          ? '* As luzes neon rosa e ciano acendem de repente — Undyne quase saca a lança por reflexo!'
          : '* Lanternas suaves inspiradas em Waterfall iluminam o terraço com um brilho tranquilo.';
      return [
        line('', decorLine),
        line('Alphys', '* Okay, okay, respira! As luzes estão no ponto... cadê minha fanfic? AH, embaixo do vaso!', 'alphys_nervous', 'alphys'),
        line('Undyne', '* ALPHYS!! CHEGUEI!!', 'undyne_confident', 'undyne'),
        line('Blue', '* Cheguei dois segundos depois. A gente quase derrubou a porta juntos.', 'blue_smirk', 'blue'),
        line('Undyne', '* Hah! E o humano veio como juiz oficial!', 'undyne_fierce', 'undyne'),
        line('Alphys', '* E-espera, vocês já estão aqui?! N-não olhem pro caderno de baixo da mesa!!', 'alphys_blush', 'alphys'),
        {
          ...line('Blue', '* Relaxa, Al. A gente só veio comer alguma coisa e não explodir o terraço. Bora começar!', 'blue_calm', 'blue'),
          onCompleteAction: 'hl_date_launch_selected_mg',
        },
      ];
    }

    case 'hl_date_choose_minigame':
      return [
        line('Undyne', '* Chega de conversa! Hora do desafio do terraço! Escolhe o que a gente vai encarar primeiro!', 'undyne_confident', 'undyne', [
          { label: '1. Chá e Mira', triggerAction: 'hl_date_start_tea' },
          { label: '2. Espaguete do Zack', triggerAction: 'hl_date_start_pasta' },
          { label: '3. Invasão do Mettaton!', triggerAction: 'hl_date_start_mettaton' },
        ]),
      ];

    case 'hl_date_after_talk':
      return [
        line('Undyne', '* ...Sabe, eu achava que vocês dois só ficavam enrolando no laboratório.', 'undyne_empathetic', 'undyne'),
        line('Blue', '* Na verdade a gente só tenta manter tudo em pé sem ninguém surtar.', 'blue_calm', 'blue'),
        line('Alphys', '* E... obrigada por virem. De verdade. Eu morria de medo de estragar tudo.', 'alphys_shy', 'alphys'),
        line('Blue', '* Ninguém estragou nada. Só o molho, talvez. Mas a companhia compensou.', 'blue_smirk', 'blue'),
      ];

    case 'hl_date_obj_notebook':
      return flags.blueUndyneDateDone
        ? [
            line('Caderno', '* "CAPÍTULO 15 — REVISADO: o silêncio depois da risada funcionou melhor do que qualquer explosão."'),
            line('Alphys', '* E-ei! Eu já disse pra não ler as anotações de campo!!', 'alphys_blush', 'alphys'),
          ]
        : [
            line('Caderno', '* Um caderno cor-de-rosa escondido pela metade embaixo do vaso.'),
            line('Caderno', '* Rascunho visível: "Plano A: chá elegante. Plano B: se tudo der errado, culpar o Mettaton."'),
          ];

    case 'hl_date_obj_zack_note':
      return [
        line('Bilhete', '* Cartão escrito em letra enorme e energética: "RECEITA OFICIAL DO ZACK!!"'),
        line('Bilhete', '* "1) Molho. 2) Fogo ALTO. 3) Uma pitada opcional de glitter que o Blue escondeu na gaveta!"'),
        line('Bilhete', '* No rodapé, em letra miúda: "não use o glitter — B."'),
      ];

    case 'hl_date_obj_lights':
      return [
        line(
          'Mirante',
          flags.datePrepDecor === 'neon'
            ? '* As luzes neon rosa e ciano refletem nas janelas do Resort. Parece até palco de programa de TV.'
            : flags.datePrepDecor === 'waterfall'
              ? '* As lanternas azul-turquesa balançam devagar sobre a brisa quente, lembrando o silêncio de Waterfall.'
              : '* Do alto do terraço dá para ver as luzes distantes do CORE pulsando entre as nuvens de vapor.'
        ),
        line('Mirante', '* Mesmo em Hotland, a noite aqui em cima tem uma calma rara.'),
      ];

    default:
      return null;
  }
}

/**
 * Contextual Alphys phone commentary for Hotland V3.5 / CORE rooms.
 * STRICT GENOCIDE RULE: NEVER friendly, NEVER helps solve puzzles on Genocide!
 */
export function getAlphysPhoneV35Call(roomId: string, flags: StoryFlags): DialogueLine[] | null {
  if (!isAlphysHelpfulInHotland(flags)) {
    return [
      line('', '* ...'),
      line('Alphys', '* ...Para de ligar pra esse número.', 'alphys_nervous', 'alphys'),
      line('Alphys', '* Eu não vou te ajudar. Não vou te dizer nada. Só... some.', 'alphys_nervous', 'alphys'),
      line('', '* A ligação foi encerrada.'),
    ];
  }

  switch (roomId) {
    case 'hotland_foundry_valves':
      return [
        line('Alphys', '* A-ah, as Fundições! Olha, as válvulas têm uma ordem gravada na chapa!', 'alphys_excited', 'alphys'),
        line('Alphys', '* É Gama, depois Alfa, depois Delta, depois Beta! Não me pergunta por que não é alfabética!', 'alphys_nervous', 'alphys'),
      ];
    case 'hotland_foundry_platforms':
      return [
        line('Alphys', '* C-cuidado com o ciclo térmico! Quando ficar âmbar, espera esfriar um segundo!', 'alphys_nervous', 'alphys'),
      ];
    case 'hotland_foundry_machines':
      return [
        line('Alphys', '* Desvia o fluxo na alavanca ao norte primeiro! Sem isso as turbinas não desligam!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_transport_hub':
      return [
        line('Alphys', '* Se você subir pro norte vai cair no Clube de Arte! A Mina e o pessoal são super gente boa!', 'alphys_shy', 'alphys'),
      ];
    case 'hotland_art_club':
      return [
        line('Alphys', '* Eu já mandei uns desenhos pro mural deles uma vez... f-foi de anime, ok?!', 'alphys_blush', 'alphys'),
      ];
    case 'hotland_transport_crates':
      return [
        line('Alphys', '* Empurra as duas caixas até as placas laranjas! E se travar, o terminal azul reinicia!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_transport_elevators':
      return [
        line('Alphys', '* Os elevadores sincronizam na ordem Centro → Norte → Sul!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_market_district':
      return [
        line('Alphys', '* Eu vi o Blue arrumando uma barraca de biscoito por aí! Ele disse que foi "culpa do Zack"!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_research_wing':
      return [
        line('Alphys', '* ...Ah, você achou o setor antigo. Faz tempo que eu não desço lá.', 'alphys_nervous', 'alphys'),
        line('Alphys', '* Eu e o Blue passamos umas noites difíceis tentando equilibrar aquelas leituras...', 'alphys_shy', 'alphys'),
      ];
    case 'hotland_blue_walk':
      return [
        line('Alphys', '* Que vista linda aí no mirante! Só não deixa o Blue te convencer a andar meia hora com sono!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_energy_grid':
      return [
        line('Alphys', '* Os 4 nós são acoplados! Tenta ir ligando pelos cantos e observa os vizinhos!', 'alphys_nervous', 'alphys'),
      ];
    case 'hotland_musical_stage':
      return [
        line('Alphys', '* M-Mettaton abriu um show musical do nada! P-pisa no holofote e segue a ordem das luzes!', 'alphys_excited', 'alphys'),
      ];
    case 'hotland_security_gauntlet':
      return [
        line('Alphys', '* Caixa na placa + sensor norte! D-depois só atravessar os lasers no tempo certo!', 'alphys_nervous', 'alphys'),
      ];
    case 'core_cooling_duct':
      return [
        line('Alphys', '* A purga do duto é Leste → Oeste → Centro! Segura firme!', 'alphys_excited', 'alphys'),
      ];
    case 'core_archive_room':
      return [
        line('Alphys', '* Esse arquivo é bem antigo... se achar alguma nota rabiscada com uma patinha, é do Blue.', 'alphys_shy', 'alphys'),
      ];
    default:
      return null;
  }
}
