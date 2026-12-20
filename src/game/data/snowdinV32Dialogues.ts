import { DialogueLine, StoryFlags } from '../types';
import { getStoryRouteTone } from '../rules';
import {
  DIAL_EMBLEMS,
  WIND_LABELS,
  computeScaleWeight,
  countDogsSpared,
  countLibraryBooksRead,
  countZackNewPuzzlesSolved,
  hasAnyDogKilled,
  isSnowdinGenocide,
  parseIcePath,
} from '../snowdinV32';

export function getSnowdinV32EventDialogue(
  eventId: string,
  flags: StoryFlags
): DialogueLine[] | null {
  const route = getStoryRouteTone(flags);
  const geno = isSnowdinGenocide(flags);
  const dogsKilled = hasAnyDogKilled(flags);
  const dogsSpared = countDogsSpared(flags);
  const puzzlesSolved = countZackNewPuzzlesSolved(flags);

  switch (eventId) {
    // =========================================================================
    // BIBLIOTECA DE SNOWDIN (snowdin_library)
    // =========================================================================
    case 'talk_snowdin_librarian': {
      if (geno) {
        return [
          {
            text: '* (O balcão da biblioteca está vazio. Há um pequeno aviso virado para baixo: "Fechada por precaução".)',
            voice: 'narrator',
          },
        ];
      }
      const booksRead = countLibraryBooksRead(flags);
      const intro =
        booksRead >= 6
          ? '* Uau! Você já folheou quase todas as nossas estantes! Snowdin raramente recebe leitores tão dedicados.'
          : flags.zackOutcome === 'spared'
            ? '* Ah, ouvi falar da sua amizade com o Zack! Ele vive pedindo livros de "estratégia avançada" — e traz devoluções cheias de glitter.'
            : dogsKilled
              ? '* ...Bem-vinda. O salão está bem quieto hoje; metade do pessoal foi ver se os cães da patrulha estão bem.'
              : '* Psiu... quer dizer, bem-vinda à Biblioteca de Snowdin! Sim, eu sei que a placa lá fora está escrita errada. Não, ninguém nunca teve coragem de subir na escada pra trocar.';
      return [
        {
          text: intro,
          speaker: 'Arquivista',
          portrait: 'librarian',
          voice: 'monster',
          choices: [
            {
              label: 'Sobre os livros',
              reply: [
                {
                  text: '* Temos história antiga, costumes do Subterrâneo, fábulas infantis e até anotações diárias da cidade. Fique à vontade para explorar cada estante!',
                  speaker: 'Arquivista',
                  portrait: 'librarian',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Sobre Snowdin',
              reply: [
                {
                  text:
                    puzzlesSolved >= 3
                      ? '* A praça inteira comentou que alguém finalmente venceu os desafios novos do Zack lá no norte! O garoto ficou o dia todo brilhando.'
                      : '* É um lugar pequeno e barulhento, mas quando neva forte a gente só precisa de uma caneca quente e uma história boa.',
                  speaker: 'Arquivista',
                  portrait: 'librarian',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];
    }

    case 'lib_book_history':
      return [
        {
          text: '* [HISTÓRIA DOS MONSTROS — VOL. II]: "Quando as famílias chegaram às primeiras cavernas, descobriram que o frio de Snowdin conservava lembranças e pão velho na mesma medida."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_history',
        },
        {
          text: '* "Muitos registros mais antigos se desgastaram com a umidade. Os que sobreviveram foram copiados à mão em tinta de amora subterrânea."',
          voice: 'narrator',
        },
      ];

    case 'lib_book_culture':
      return [
        {
          text: '* [COSTUMES DO SUBTERRÂNEO]: "Diferente da superfície, monstros comemoram o meio do inverno pendurando qualquer objeto brilhante em pinheiros — inclusive colheres, meias e bilhetes de incentivo."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_culture',
        },
        {
          text: '* "Se um vizinho deixar uma tigela de sopa na sua porta sem assinar, não pergunte quem foi: apenas devolva a tigela lavada e com uma piada ruim dentro."',
          voice: 'narrator',
        },
      ];

    case 'lib_book_snowdin':
      return [
        {
          text: '* [CURIOSIDADES DE SNOWDIN]: "1) A neve daqui nunca derrete totalmente, nem perto das lareiras. 2) O primeiro nome sugerido para a praça foi \'Vila do Cachecol Úmido\'. Foi vetado por unanimidade."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_snowdin',
        },
        {
          text: '* "3) O rio ao sul da ponte da floresta costuma devolver coisas perdidas de semanas atrás. Pescadores recomendam paciência e humor."',
          voice: 'narrator',
        },
      ];

    case 'lib_book_guard':
      return [
        {
          text: '* [MANUAL DE RECRUTA — EDIÇÃO ANOTADA]: "Regra 1: Um bom puzzle deve ser justo, divertido e ter sinalização clara. Regra 2: Se o recruta errar o nome da própria capitã, faça 30 flexões."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_guard',
        },
        {
          text: '* Nas margens há desenhos tortos de ossos azuis e laranjas com uma nota em letra apressada: "TREINAR MAIS A POSE HEROICA!"',
          voice: 'narrator',
        },
      ];

    case 'lib_book_humor':
      return [
        {
          text: '* [PIADAS QUE NÃO DEVIAM SER IMPRESSAS]: "Por que o esqueleto não foi ao Grillby\'s no inverno? Porque não tinha estômago pro frio — e o fiado já estava no teto."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_humor',
        },
        {
          text: '* ...A folha seguinte está completamente coberta de desenhos de bigodes em monstros sérios.',
          voice: 'narrator',
        },
      ];

    case 'lib_book_town_notes':
      return [
        {
          text: '* [QUADRO DE NOTAS DO BAIRRO]: "Achado: uma luva vermelha perto da ponte. Perdido: o segundo volume do romance de cavalaria da Estalajadeira. Aviso: o Grillby não aceita desenho como pagamento."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_town_notes',
        },
        {
          text:
            dogsKilled
              ? '* (Um dos bilhetes mais novos pergunta, com tinta borrada, se alguém viu os cães da patrulha na trilha leste.)'
              : '* Um bilhete colorido anuncia: "Sábado: campeonato informal de boneco de neve na praça!"',
          voice: 'narrator',
        },
      ];

    case 'lib_book_fable':
      return [
        {
          text: '* [FÁBULA INFANTIL — "A RAPOSA E A ESTRELA DE GELO"]: "Uma raposinha queria guardar uma estrela inteira num bolso de lã. No fim descobriu que estrelas só brilham quando divididas no céu."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_fable',
        },
        {
          text: '* As páginas do cantinho infantil têm marcas de lápis de cera e almofadas macias ao redor.',
          voice: 'narrator',
        },
      ];

    case 'lib_book_winter_note':
      return [
        {
          text: '* [DIÁRIO DE INVERNO ANTIGO — PÁGINA SOLTA]: "Às vezes o vento para no meio dos pinheiros ao norte da entrada da floresta. Quem escuta bem acha uma trilha onde a neve quase não range."',
          voice: 'narrator',
          onCompleteAction: 'mark_lib_book_winter_note',
        },
        {
          text: '* Uma pista sutil para quem gosta de olhar além do caminho óbvio...',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'lib_inspect_table_west':
      return [
        {
          text: '* Mesas de leitura de madeira escura, uma caneca fria de chá de menta e um marcador de páginas feito com barbante azul.',
          voice: 'narrator',
        },
      ];

    case 'lib_inspect_table_east':
      return [
        {
          text: '* Sobre esta mesa há um mapa rascunhado de Snowdin. Uma setinha circula a margem sul do rio da ponte com a palavra "pescaria?".',
          voice: 'narrator',
        },
      ];

    case 'lib_inspect_display':
      return [
        {
          text: '* Uma vitrine simples guarda pequenos objetos da cultura local: uma colher pintada para festivais, um floco preservado em vidro e um sino de madeira antigo.',
          voice: 'narrator',
        },
      ];

    case 'lib_inspect_scattered':
      return [
        {
          text: '* Uma pilha torta de livros esperando catalogação. Em cima de todos há um guia de "Como Convencer Seu Irmão a Limpar o Quarto".',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // RIO CONGELADO & PESCA (snowdin_frozen_river)
    // =========================================================================
    case 'talk_river_angler': {
      if (geno) {
        return [
          {
            text: '* (O píer está silencioso. Apenas uma linha de pesca balança sozinha no vento.)',
            voice: 'narrator',
          },
        ];
      }
      const count = Number(flags.snowdinFishCount ?? 0);
      if (flags.snowdinFishRareFound) {
        return [
          {
            text: '* Ainda não acredito que você fisgou aquele Cristal de Geada! O rio aqui sempre tem surpresa pra quem sabe esperar.',
            speaker: 'Pescador',
            portrait: 'angler',
            voice: 'monster',
          },
        ];
      }
      if (count >= 2) {
        return [
          {
            text: '* Opa, já pegou o jeito da linha! Dizem que às vezes a correnteza traz algo azul brilhante bem debaixo do píer.',
            speaker: 'Pescador',
            portrait: 'angler',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ei, viajante! O rio congela nas beiras mas o meio continua correndo vivo. Quer tentar a sorte no buraco do píer? Sem pressão — é só relaxar!',
          speaker: 'Pescador',
          portrait: 'angler',
          voice: 'monster',
        },
      ];
    }

    case 'inspect_river_sign':
      return [
        {
          text: '* "RIO CONGELADO — Cuidado com o gelo fino! Pesca livre no píer de madeira (devolva as botas alheias)."',
          voice: 'narrator',
        },
      ];

    case 'inspect_river_lantern':
      return [
        {
          text: '* Um lampião de vidro protege uma chama calma contra o vento que sobe da água.',
          voice: 'narrator',
        },
      ];

    case 'inspect_river_bucket':
      return [
        {
          text: '* Um balde com iscas estranhas: migalhas de pão, pedaços de papel brilhante e uma uva-passa suspeita.',
          voice: 'narrator',
        },
      ];

    case 'river_go_fishing':
      return [
        {
          text: geno
            ? '* A água escura sob o píer permanece quase imóvel.'
            : '* Você segura a vara de madeira sobre a água gelada. Quer lançar a linha?',
          voice: 'narrator',
          choices: geno
            ? undefined
            : [
                { label: 'Lançar a linha', triggerAction: 'snowdin_fish_cast' },
                { label: 'Agora não' },
              ],
        },
      ];

    case 'inspect_frozen_relic':
      return [
        {
          text: '* Dentro de um bloco transparente de gelo está um pequeno botão dourado antigo, liso de tanto tempo no rio.',
          voice: 'narrator',
        },
        {
          text: '* Bonito... mas vou deixar congelado aí. Minhas mãos já estão geladas só de olhar.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'inspect_river_cache':
      if (flags.snowdinRiverCacheFound) {
        return [
          {
            text: '* A caixinha escondida atrás dos pinheiros já está vazia.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Entre a neve acumulada você encontra uma caixinha metálica esquecida com um Chocolate do Rio e 10G!',
          voice: 'narrator',
          onCompleteAction: 'take_river_cache',
        },
      ];

    case 'inspect_river_south_note':
      return [
        {
          text: '* Sob uma pedra plana na margem sul há um bilhete encharcado: "Este lado tem a melhor vista do teto da caverna."',
          voice: 'narrator',
        },
      ];

    case 'inspect_river_bench':
      return [
        {
          text: '* Um banco de madeira gasto, coberto por uma fina camada de geada. Bom lugar para ouvir a água correndo.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // CLAREIRA OCULTA (snowdin_secret_glade)
    // =========================================================================
    case 'inspect_glade_monolith':
      if (flags.snowdinGladeSecretFound) {
        return [
          {
            text: '* O monólito antigo reflete uma luz azul-índigo muito calma. O ar aqui parece intocado pela pressa.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Uma pedra antiga esculpida com espirais de neve. Na base há um pequeno embrulho preservado no frio: você encontrou um Biscoito de Geada (+26 HP) e 15G!',
          voice: 'narrator',
          onCompleteAction: 'take_glade_secret',
        },
      ];

    case 'inspect_glade_crack':
      return [
        {
          text: '* Uma fenda fina atravessa a neve compactada atrás da pedra. Por um instante o som do vento para completamente — como se algo observasse de muito longe.',
          voice: 'narrator',
          glitch: true,
          onCompleteAction: 'mark_glade_crack_seen',
        },
        {
          text: '* ...Sem explicações de novo. Só outra costura frouxa neste lugar. Não fica encarando demais.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'inspect_glade_lantern':
      return [
        {
          text: '* Uma lanterna azul-pálida que parece brilhar mesmo sem óleo nem pavio.',
          voice: 'narrator',
        },
      ];

    case 'inspect_glade_journal':
      return [
        {
          text: '* Folhas soltas congeladas pelo tempo: "Registrei a terceira clareira fora do mapa. O silêncio aqui é bom para respirar quando a cidade está cheia."',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // TOWN / SHOP / INN / GRILLBY / GUARD POST ENRICHMENTS
    // =========================================================================
    case 'inspect_town_bulletin':
      return [
        {
          text:
            geno
              ? '* Um quadro de madeira cheio de avisos arrancados às pressas. Só sobrou um papel rasgado pedindo calma.'
              : '* QUADRO DA PRAÇA: "Feira de Inverno cancelada por excesso de neve!" | "Biblioteca aberta!" | "Aviso da Guarda: desafios novos ao norte da floresta!"',
          voice: 'narrator',
        },
      ];

    case 'inspect_town_mitten_box':
      return [
        {
          text: '* Uma caixa de "Achados e Perdidos" cheia de meias sem par, dois cachecóis azuis e uma receita de sopa com manchas de ketchup.',
          voice: 'narrator',
        },
      ];

    case 'inspect_shop_shelf':
      return [
        {
          text: '* Prateleiras repletas de biscoitos em formato de pinheiro, luvas de lã bem grossas e cachecóis que juram "não pinicar nada".',
          voice: 'narrator',
          onCompleteAction: 'mark_shop_shelf_seen',
        },
      ];

    case 'inspect_shop_rack':
      return [
        {
          text: '* Um cabideiro rangendo sob casacos de inverno. Há uma etiqueta colada: "Deixe a neve na porta, por favor!"',
          voice: 'narrator',
        },
      ];

    case 'inspect_inn_guestbook':
      return [
        {
          text: flags.innSlept
            ? '* O livro de hóspedes agora tem uma página com o seu nome desenhado ao lado de uma estrelinha torta.'
            : '* O livro de hóspedes está cheio de nomes rabiscados: "Quarto ótimo!", "Ronco alto do vizinho!", "Alguém esqueceu um osso debaixo do travesseiro."',
          voice: 'narrator',
          onCompleteAction: 'mark_inn_book_seen',
        },
      ];

    case 'inspect_inn_frame':
      return [
        {
          text: '* Um quadrinho bordado à mão com a frase: "Lar é onde o travesseiro nunca está congelado."',
          voice: 'narrator',
        },
      ];

    case 'inspect_bridge_patrol_note':
      return [
        {
          text: dogsKilled
            ? '* Uma caderneta caída na neve. A última anotação de turno ficou sem resposta.'
            : '* Uma prancheta da patrulha: "Checar ponte: ok. Checar rio ao sul: ótimo pra pescar na folga. Acordar o Blue: tentativa nº 47."',
          voice: 'narrator',
        },
      ];

    case 'inspect_doggo_bowls':
      return [
        {
          text:
            flags.doggoOutcome === 'killed'
              ? '* As tigelas de petiscos estão cobertas por uma camada intocada de neve.'
              : flags.doggoOutcome === 'spared'
                ? '* Três tigelas limpas e bem organizadas. Uma tem um bilhete: "Se ficar parada, ganha biscoito extra!"'
                : '* Tigelas cheias de petiscos crocantes. Melhor não mexer nelas rápido demais.',
          voice: 'narrator',
        },
      ];

    case 'inspect_dogs_trail_crate':
      return [
        {
          text:
            dogsKilled
              ? '* Uma caixa de equipamentos da Guarda Real abandonada entre as marcas da neve.'
              : dogsSpared >= 2
                ? '* Uma caixa com escovas brilhantes, xampu aromático e um agradecimentozinho rabiscado pelos cães.'
                : '* Uma caixa com toalhas, sabonete canino e instruções de "rolar na neve antes de saudar o casal".',
          voice: 'narrator',
        },
      ];

    case 'inspect_greater_polish':
      return [
        {
          text:
            flags.greaterDogOutcome === 'killed'
              ? '* Um pote de graxa de armadura aberto e congelado perto da ponte vazia.'
              : flags.greaterDogOutcome === 'spared'
                ? '* Um pote de polidor com cheiro de baunilha e um adesivo de patinha brilhante!'
                : '* Um kit gigante de polimento de armadura. Alguém claramente leva brilho a sério.',
          voice: 'narrator',
        },
      ];

    case 'inspect_grillbys_candle':
      return [
        {
          text: '* Uma velinha em um pires de porcelana ilumina as mesas. O cheiro de batata frita abraça a sala inteira.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // 5 NOVOS PUZZLES ORIGINAIS DO ZACK (soluções NÃO reveladas no diálogo!)
    // =========================================================================
    // --- Pátio dos Ventos (snowdin_zack_atelier): Puzzles 1 & 2 ---
    case 'talk_zack_atelier': {
      const h1 = Number(flags.zpWindHints ?? 0);
      const h2 = Number(flags.zpDialHints ?? 0);
      if (flags.zpWindSolved && flags.zpDialSolved) {
        return [
          {
            text:
              flags.zpWindAltSolved
                ? '* EU AINDA TÔ TENTANDO ENTENDER como você calibrou a Bússola ao contrário e funcionou! Mas o Pátio inteiro tá oficialmente vencido! Pegue minha honra de recruta!'
                : '* ESPLÊNDIDO, HUMANA! Você venceu tanto a Bússola dos Ventos quanto o Cofre da Patrulha! Vou colocar a medalha dourada bem no meio do pátio!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* BEM-VINDA ao meu Pátio Experimental dos Ventos! Aqui ficam dois desafios novinhos feitos sob medida pela minha genialidade de duas semanas de guarda!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          choices: [
            {
              label: flags.zpWindSolved ? 'Bússola (Vencida!)' : 'Dica: Bússola',
              triggerAction: 'zp_wind_hint',
              reply: [
                {
                  text:
                    flags.zpWindSolved
                      ? '* Você já dominou a Bússola dos Ventos! Até o Blue ficou impressionado quando contei.'
                      : h1 === 0
                        ? '* Hmph! Quer ajuda já? Tudo bem: leia a placa com calma e note que dois cata-ventos sempre apontam em direções opostas!'
                        : '* Certo, dica mais clara: comece definindo o cata-vento C virado para o rio, depois gire o D no sentido horário a partir dele!',
                  speaker: 'Zack',
                  portrait: h1 === 0 ? 'zack_proud' : 'zack_happy',
                  voice: 'zack',
                },
              ],
            },
            {
              label: flags.zpDialSolved ? 'Cofre (Vencido!)' : 'Dica: Cofre',
              triggerAction: 'zp_dial_hint',
              reply: [
                {
                  text:
                    flags.zpDialSolved
                      ? '* Esse cofre já está aberto! Eu deveria inventar um quarto disco...'
                      : h2 === 0
                        ? '* Cada um dos três discos precisa mostrar um símbolo diferente da patrulha. Comece eliminando onde cada símbolo NÃO pode estar!'
                        : '* Dica extra de guarda: descubra primeiro qual símbolo fica sozinho no disco do meio — os outros dois praticamente se encaixam sozinhos!',
                  speaker: 'Zack',
                  portrait: 'zack_determined',
                  voice: 'zack',
                },
              ],
            },
            { label: 'Vou tentar sozinha' },
          ],
        },
      ];
    }

    case 'zp_wind_clue':
      return [
        {
          text:
            geno
              ? '* (A placa está coberta de geada. O mecanismo do vento já foi destravado.)'
              : '* "BÚSSOLA DOS VENTOS (ZACK)":\n1) O cata-vento A aponta para o lado oposto de B.\n2) C aponta para o rio ao Norte.\n3) D está um giro horário à frente de C.\n4) A evita o Norte e o Sul — ele olha para a floresta inicial!',
          voice: 'narrator',
        },
        ...(geno
          ? []
          : [
              {
                text: `* Atual — A: ${WIND_LABELS[Number(flags.zpWindA ?? 0) as 0 | 1 | 2 | 3]} | B: ${WIND_LABELS[Number(flags.zpWindB ?? 0) as 0 | 1 | 2 | 3]} | C: ${WIND_LABELS[Number(flags.zpWindC ?? 2) as 0 | 1 | 2 | 3]} | D: ${WIND_LABELS[Number(flags.zpWindD ?? 3) as 0 | 1 | 2 | 3]}`,
                voice: 'narrator' as const,
              },
            ]),
      ];

    case 'zp_dial_clue':
      return [
        {
          text:
            geno
              ? '* (O cofre permanece aberto em silêncio.)'
              : '* "COFRE DA PATRULHA (ZACK)":\n1) Nenhum símbolo se repete entre os 3 discos.\n2) O Cachecol não fica nas pontas (nem 1, nem 3).\n3) A Bota nunca ocupa o disco da esquerda (1).',
          voice: 'narrator',
        },
        ...(geno
          ? []
          : [
              {
                text: `* Atual — D1: ${DIAL_EMBLEMS[Number(flags.zpDial1 ?? 1) % 3]} | D2: ${DIAL_EMBLEMS[Number(flags.zpDial2 ?? 2) % 3]} | D3: ${DIAL_EMBLEMS[Number(flags.zpDial3 ?? 0) % 3]}`,
                voice: 'narrator' as const,
              },
            ]),
      ];

    case 'inspect_atelier_medal':
      return [
        {
          text: '* Uma medalha de lata polida com um bilhete do Zack: "PARA A ESTRATEGISTA OFICIAL DA NEVE!"',
          voice: 'narrator',
        },
      ];

    // --- Posto Avançado (snowdin_zack_outpost): Puzzles 3, 4 & 5 ---
    case 'talk_zack_outpost': {
      const hIce = Number(flags.zpIceHints ?? 0);
      const hBell = Number(flags.zpBellHints ?? 0);
      const hScale = Number(flags.zpScaleHints ?? 0);
      if (flags.zpIceSolved && flags.zpBellSolved && flags.zpScaleSolved) {
        return [
          {
            text:
              flags.zpIceAltSolved || flags.zpScaleAltSolved
                ? '* EU NÃO SEI COMO VOCÊ INVENTA ESSAS SOLUÇÕES ALTERNATIVAS, mas todas as travas do Posto Avançado estão verdes! A Guarda Real ia te amar!'
                : '* INACREDITÁVEL!! Os três desafios do Posto Avançado vencidos! Eu oficialmente promovo você a Inspetora Honorária de Puzzles!',
            speaker: 'Zack',
            portrait: 'zack_happy',
            voice: 'zack',
          },
        ];
      }
      return [
        {
          text: '* AHÁ! Encontrou meu Posto Avançado! Três provas distintas: caminho no gelo, ritmo de sinos e lógica de pesos! Precisa de uma dica discreta?',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          choices: [
            {
              label: flags.zpIceSolved ? 'Gelo (Vencido!)' : 'Dica: Gelo Fino',
              triggerAction: 'zp_ice_hint',
              reply: [
                {
                  text:
                    flags.zpIceSolved
                      ? '* Você já cruzou toda a grade sem rachar nenhuma pedra!'
                      : hIce === 0
                        ? '* Comece por uma das duas pedras da borda oeste e avance só na horizontal ou vertical — sem repetir!'
                        : '* Dica extra: tente descer primeiro antes de virar para o meio, contornando cada canto até alcançar a saída leste oposta!',
                  speaker: 'Zack',
                  portrait: 'zack_determined',
                  voice: 'zack',
                },
              ],
            },
            {
              label: flags.zpBellSolved ? 'Sinos (Vencido!)' : 'Dica: Sinos',
              triggerAction: 'zp_bell_hint',
              reply: [
                {
                  text:
                    flags.zpBellSolved
                      ? '* Os sinos ainda ecoam direitinho! Que ouvido bom!'
                      : hBell === 0
                        ? '* Releia o verso na placa dos sinos! Cada cor lembra um detalhe do inverno de Snowdin.'
                        : '* Pense na imagem do cachecol quente abrindo e fechando a música... o resto acompanha a calma do gelo e do pinheiro!',
                  speaker: 'Zack',
                  portrait: 'zack_happy',
                  voice: 'zack',
                },
              ],
            },
            {
              label: flags.zpScaleSolved ? 'Balança (Vencida!)' : 'Dica: Balança',
              triggerAction: 'zp_scale_hint',
              reply: [
                {
                  text:
                    flags.zpScaleSolved
                      ? '* A balança ainda tá equilibrada! ...Ainda tô curioso se você usou neve escondida ali.'
                      : hScale === 0
                        ? '* Some só as caixas necessárias para bater o peso-alvo da placa! Você pode tirar e pôr quantas vezes quiser.'
                        : '* Dica prática: a caixa mais leve com a mais pesada formam o par certinho... a menos que você invente um jeitinho extra com neve!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
              ],
            },
            { label: 'Vou decifrar sozinha' },
          ],
        },
      ];
    }

    case 'zp_ice_clue': {
      const path = parseIcePath(flags.zpIcePath);
      return [
        {
          text:
            geno
              ? '* (A grade de gelo está vazia e imóvel.)'
              : `* "ROTA DO GELO FINO":\nPise em TODAS as 6 placas exatamente uma vez (só passos retos, sem diagonais), começando na borda oeste (1 ou 4) e terminando na borda leste oposta!\nSequência atual: ${path.length ? path.join(' → ') : '(vazia)'}`,
          voice: 'narrator',
        },
      ];
    }

    case 'zp_bell_clue':
      return [
        {
          text:
            geno
              ? '* (Os sinos estão silenciosos sob o vento.)'
              : '* "ECO DOS SINOS DA GUARDA (5 TOQUES)":\n"O cachecol aquece a entrada,\nO gelo traz o respiro,\nO pinheiro guarda o meio,\nO sol da lâmpada brilha,\nE o cachecol fecha o giro."',
          voice: 'narrator',
        },
        ...(geno
          ? []
          : [
              {
                text: `* Progresso atual: ${Number(flags.zpBellStep ?? 0)}/5 notas.`,
                voice: 'narrator' as const,
              },
            ]),
      ];

    case 'zp_scale_clue': {
      const curW = computeScaleWeight(Number(flags.zpScaleMask ?? 0), Boolean(flags.zpScaleSnow));
      if (geno) {
        return [{ text: '* (A balança enferrujada permanece travada em silêncio.)', voice: 'narrator' }];
      }
      return [
        {
          text:
            `* "BALANÇA DE SUPRIMENTOS (ALVO = 6)":\n- Azul + Laranja pesam juntas exatamente 5.\n- Laranja pesa 3.\n- Branca é o dobro da Azul.\nPeso atual na balança: ${curW}`,
          voice: 'narrator',
          choices: flags.zpScaleSolved
            ? undefined
            : [
                {
                  label: flags.zpScaleSnow ? 'Tirar bola de neve (+1)' : 'Compactar neve (+1)',
                  triggerAction: 'zp_scale_toggle_snow',
                },
                { label: 'Testar balança agora', triggerAction: 'zp_scale_submit' },
                { label: 'Ajustar caixas' },
              ],
        },
      ];
    }

    case 'inspect_outpost_medal':
      return [
        {
          text: '* Uma plaquinha dourada gravada às pressas: "TRIO DE PUZZLES COMPLETO — APROVADO POR ZACK NATSUKI".',
          voice: 'narrator',
        },
      ];

    // Direct action triggers (dispatched by engine.ts)
    case 'zp_wind_turn_a':
    case 'zp_wind_turn_b':
    case 'zp_wind_turn_c':
    case 'zp_wind_turn_d':
    case 'zp_wind_submit':
    case 'zp_dial_turn_1':
    case 'zp_dial_turn_2':
    case 'zp_dial_turn_3':
    case 'zp_dial_submit':
    case 'zp_ice_step_1':
    case 'zp_ice_step_2':
    case 'zp_ice_step_3':
    case 'zp_ice_step_4':
    case 'zp_ice_step_5':
    case 'zp_ice_step_6':
    case 'zp_ice_reset':
    case 'zp_bell_cyan':
    case 'zp_bell_gold':
    case 'zp_bell_red':
    case 'zp_bell_green':
    case 'zp_crate_blue':
    case 'zp_crate_orange':
    case 'zp_crate_white':
    case 'zp_scale_submit':
      return [
        {
          text: '',
          voice: 'narrator',
          onCompleteAction: eventId,
        },
      ];

    default:
      if (route === 'genocide' && eventId === 'snowdin_library_notice') {
        return [{ text: '* A biblioteca está fechada.', voice: 'narrator' }];
      }
      return null;
  }
}
