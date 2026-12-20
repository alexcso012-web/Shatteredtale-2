import { getStoryRouteTone } from '../rules';
import {
  countEchoMemoriesRead,
  countInscriptionsRead,
  getRiverCrossingOutcome,
  isBlookAcresEvacuated,
  isUndyneHouseUnlocked,
  isWaterfallGenocide,
  resolveSnailRace,
} from '../waterfallV34';
import type { DialogueLine, StoryFlags } from '../types';

export function getWaterfallV34Dialogue(eventId: string, flags: StoryFlags): DialogueLine[] | null {
  const tone = getStoryRouteTone(flags);
  const genocide = isWaterfallGenocide(flags);
  const evacuated = isBlookAcresEvacuated(flags);

  switch (eventId) {
    // =========================================================================
    // 0. POSTO DE TREINO DE SNOWDIN (NOTA DA RELOCALIZAÇÃO DA CASA DE UNDYNE)
    // =========================================================================
    case 'inspect_snowdin_guard_post_notice':
      return [
        {
          text: '* Um quadro de avisos da Guarda Real: "POSTO AVANÇADO DE SNOWDIN — Apenas equipamento e treino de patrulha."',
          voice: 'narrator',
        },
        {
          text: '* Embaixo, escrito com caneta grossa: "A CASA DA CAPITÃ UNDYNE FICA EM BLOOK ACRES, WATERFALL. NÃO BATA NA PORTA ANTES DO CAFÉ!"',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // 1. ENCONTRO ESPECIAL DE SHYREN (PALCO DO ECO)
    // =========================================================================
    case 'wf_shyren_special_event': {
      if (genocide) {
        return [
          {
            text: '* O palco de pedra está silencioso. Uma sombra tímida recua para perto da água escura quando seus passos ecoam.',
            voice: 'narrator',
          },
          {
            text: '* "...V-você... eu ouvi as cavernas ficarem quietas. Por favor... só vai embora."',
            speaker: 'Shyren',
            voice: 'monster',
            choices: [
              {
                label: 'Ficar em silêncio',
                triggerAction: 'wf_shyren_genocide_flee',
                reply: [
                  {
                    text: '* Você permanece imóvel. Shyren afunda devagar no lago negro e desaparece sem deixar uma única nota.',
                    voice: 'narrator',
                  },
                ],
              },
              {
                label: 'Aproximar-se mesmo assim',
                triggerAction: 'wf_shyren_start_battle',
                reply: [
                  {
                    text: '* Shyren treme, sem ter para onde fugir.',
                    voice: 'narrator',
                  },
                ],
              },
            ],
          },
        ];
      }
      return [
        {
          text: '* Entre os pilares de cristal, Shyren ensaia notas suaves voltadas para a água. Assim que percebe sua presença, ela congela!',
          voice: 'narrator',
        },
        {
          text: '* "...Oh! D-desculpa... eu achei que ninguém passava por trás da Gruta do Eco..."',
          speaker: 'Shyren',
          voice: 'monster',
        },
        {
          text: tone === 'neutral' && flags.killsWaterfall > 0
            ? '* Ela olha nervosa para a sua expressão. "...Eu só queria treinar um pouco... você não veio brigar, veio?"'
            : '* "Eu... gosto de cantar aqui quando Napstablook escuta da outra margem. Mas se você quiser ouvir um pouco..."',
          speaker: 'Shyren',
          voice: 'monster',
          choices: [
            {
              label: 'Cantarolar no compasso dela',
              triggerAction: 'wf_shyren_harmonize',
              reply: [
                {
                  text: '* Você acompanha o gotejar dos cristais em voz baixa. Os olhos de Shyren brilham e a melodia toma todo o anfiteatro!',
                  voice: 'narrator',
                },
                {
                  text: '* Do canto do lago, uma batida suave se encaixa no ritmo. Napstablook flutua timidamente na margem.',
                  voice: 'narrator',
                },
                {
                  text: '* oh... ficou bom demais pra não acompanhar... quase me senti no show do Mettaton, só que sem holofotes...',
                  speaker: 'Napstablook',
                  portrait: 'napstablook',
                  voice: 'napstablook',
                },
                {
                  text: '* "...O-obrigada! Nunca achei que minha voz pudesse ecoar assim!" (Você recebeu o Bilhete do Recital!)',
                  speaker: 'Shyren',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Encorajar sobre o palco e Mettaton',
              triggerAction: 'wf_shyren_spare_calm',
              reply: [
                {
                  text: '* Você diz que até Mettaton ficaria impressionado com a acústica natural daquele lugar.',
                  voice: 'narrator',
                },
                {
                  text: '* "...M-Mettaton...? Ele brilha tanto lá em Hotland... obrigada por acreditar na minha voz."',
                  speaker: 'Shyren',
                  voice: 'monster',
                },
              ],
            },
            {
              label: 'Confrontar no palco (batalha)',
              triggerAction: 'wf_shyren_start_battle',
              reply: [
                {
                  text: '* Shyren recua um passo, erguendo notas trêmulas no ar.',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];
    }
    case 'wf_shyren_post_talk':
      return [
        {
          text:
            flags.wfShyrenOutcome === 'harmonized'
              ? '* "Quando quiser outro dueto, o palco vai estar sempre aqui! Napstablook até prometeu trazer uma caixa de som melhor!"'
              : '* "...Obrigada por não rir quando eu desafinei. Agora consigo cantar um pouquinho mais alto."',
          speaker: 'Shyren',
          voice: 'monster',
        },
      ];
    case 'wf_shyren_napsta_talk':
      return [
        {
          text: '* oh... você voltou pro ensaio... eu só cuido da batida... ela faz a parte bonita...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
      ];
    case 'wf_shyren_inspect_acoustics':
      return [
        {
          text: '* Cristais curvos amplificam até um suspiro. Um verdadeiro anfiteatro moldado pela água ao longo de séculos.',
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // 2. TRAVESSIA PELO RIO SUBTERRÂNEO
    // =========================================================================
    case 'wf_river_sign_guide':
      return [
        {
          text: '* "BALSA DE WATERFALL — Reme com as setas / WASD / D-pad. A corrente central puxa mais forte; pedras e troncos dão rebote!"',
          voice: 'narrator',
        },
        {
          text: '* "Três pontos interessantes marcam o rio: a Ilhota Antiga a oeste, o Arco do Eco ao norte e uma Enseada Cristalina a leste."',
          voice: 'narrator',
        },
      ];
    case 'wf_river_crossing_ride': {
      const seen = Boolean(flags.wfRiverIntroSeen);
      return [
        {
          text: genocide
            ? '* A balsa vazia balança na água escura. A correnteza espera silenciosa.'
            : seen
            ? '* "Tra la la... De volta ao rio? Embarque quando quiser explorar cada curva!"'
            : '* "Tra la la... Esta balsa é sua pra navegar! Reme contra a correnteza, desvie das pedras e procure o que o rio esconde!"',
          speaker: genocide ? undefined : 'Barqueiro',
          portrait: genocide ? undefined : 'river_person',
          voice: genocide ? 'narrator' : 'monster',
          choices: [
            {
              label: 'Embarcar e navegar o rio',
              triggerAction: 'wf_river_board_boat',
              reply: [
                {
                  text: '* Você embarca na balsa! (Setas / WASD / D-pad para remar. Volte ao píer sul ou aperte X/Cancel no cais para desembarcar.)',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Só perguntar sobre os canais',
              reply: [
                {
                  text: '* "Oeste é calmo, o centro tem corredeira, e leste esconde cristais que brilham debaixo da água."',
                  speaker: 'Barqueiro',
                  portrait: 'river_person',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];
    }
    case 'wf_river_poi_islet':
      return [
        {
          text: '* [POI — Ilhota Antiga] Uma lanterna de pedra gasta marca o caminho dos antigos barqueiros. Ainda dá para sentir o calor fraco de uma vela antiga.',
          voice: 'narrator',
        },
      ];
    case 'wf_river_poi_echo':
      return [
        {
          text: genocide
            ? '* [POI — Arco do Eco] Só o som da água batendo no vazio responde.'
            : '* [POI — Arco do Eco] A água amplifica uma frase antiga: "Quem navega com calma ouve o que a caverna quer contar."',
          voice: 'narrator',
        },
      ];
    case 'wf_river_poi_cove':
      return [
        {
          text: genocide
            ? '* [POI — Enseada Cristalina] A enseada está muda. Algo brilha frio perto do cais sul agora.'
            : '* [POI — Enseada Cristalina] Você remou até a enseada secreta sob os cristais! Uma Pérola do Rio apareceu no píer sul para você recolher!',
          voice: 'narrator',
        },
      ];
    case 'wf_river_pickup_pearl':
      return [
        {
          text: '* Você recolhe uma Pérola do Rio que brilha com luz azul-esverdeada suave! (Item adicionado: Pérola do Rio)',
          voice: 'narrator',
          onCompleteAction: 'wf_river_claim_pearl',
        },
      ];

    // =========================================================================
    // 3. LABIRINTO DOS COGUMELOS LUMINOSOS
    // =========================================================================
    case 'wf_maze_hint_sign':
      return [
        {
          text: '* "As raízes se bifurcam em vários becos. Três cogumelos-lanterna guardam o ritmo até o atalho nordeste da Vila Temmie."',
          voice: 'narrator',
        },
        {
          text: '* "Alguns cogumelos pulsam sozinhos; outros ficam acesos ao seu toque. Procure uma alcova escondida além da curva leste."',
          voice: 'narrator',
        },
      ];
    case 'wf_maze_secret_alcove':
      return [
        {
          text: '* Atrás de uma curva escura, você encontrou uma alcova secreta cheia de pó brilhante! Um pequeno medalhão antigo guarda 35G em moedas esquecidas.',
          voice: 'narrator',
          onCompleteAction: 'wf_maze_claim_secret',
        },
      ];
    case 'wf_maze_toggle_0':
    case 'wf_maze_toggle_1':
    case 'wf_maze_toggle_2':
    case 'wf_maze_toggle_3':
    case 'wf_maze_toggle_4':
    case 'wf_maze_toggle_5': {
      const idx = Number(eventId.slice(-1));
      const litNow = Boolean(Number(flags.wfMazeLitMask ?? 0) & (1 << idx));
      return [
        {
          text: litNow
            ? `* O cogumelo-lanterna #${idx + 1} diminui sua luz. A escuridão da caverna volta a se fechar por perto.`
            : `* O cogumelo-lanterna #${idx + 1} acende com um halo turquesa forte, abrindo a visão dos corredores ao redor!`,
          voice: 'narrator',
          onCompleteAction: `wf_maze_flip_${idx}`,
        },
      ];
    }

    // =========================================================================
    // 4. CÂMARA ESCONDIDA ATRÁS DA CACHOEIRA (MECANISMO DE 3 RUNAS)
    // =========================================================================
    case 'wf_secret_toggle_1':
    case 'wf_secret_toggle_2':
    case 'wf_secret_toggle_3': {
      const n = Number(eventId.slice(-1));
      return [
        {
          text: `* Você pressiona a Runa Antiga #${n}. Um eco grave vibra por trás da cortina d'água!`,
          voice: 'narrator',
          onCompleteAction: `wf_secret_flip_${n}`,
        },
      ];
    }
    case 'wf_secret_pickup_tea':
      return [
        {
          text: '* Com o selo das três runas aberto, o altar seco revela uma garrafa ainda morna de Chá do Eco! (Adicionado ao inventário.)',
          voice: 'narrator',
          onCompleteAction: 'wf_secret_claim_tea',
        },
      ];
    case 'wf_secret_inspect_crack':
      return [
        {
          text: '* Uma rachadura minúscula pulsa por trás do musgo. Nenhuma palavra — apenas o som distante de alguém contando passos em outro lugar.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* ...Deixa essa quieta. Algumas portas não gostam de plateia.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
        {
          text: '* (Gerson costumava dizer que água parada esconde histórias que o vento já esqueceu.)',
          voice: 'narrator',
          onCompleteAction: 'wf_secret_mark_bonus',
        },
      ];

    // =========================================================================
    // 5. ARQUIVO DAS INSCRIÇÕES ANTIGAS (6 FRAGMENTOS)
    // =========================================================================
    case 'wf_inscription_war':
      return [
        {
          text: '* [Inscrição 1/6 — A Guerra]: "Há muito tempo, duas raças governavam a Terra: Humanos e Monstros. Um dia, o medo acendeu uma guerra sem retorno."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_0',
        },
        {
          text: '* (Metade das runas finais foi desgastada pela água... mas o peso da frase ainda está lá.)',
          voice: 'narrator',
        },
      ];
    case 'wf_inscription_delta':
      return [
        {
          text: '* [Inscrição 2/6 — O Símbolo Delta]: "Um círculo alado sobre três triângulos. Dizem que representa o anjo que viu a superfície... e uma promessa que ninguém soube cumprir."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_1',
        },
      ];
    case 'wf_inscription_history':
      return [
        {
          text: '* [Inscrição 3/6 — A História dos Monstros]: "Nossos corpos são feitos de magia e emoção. Enquanto os humanos erguiam espadas de aço, nós ainda tentávamos entender por que lutávamos."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_2',
        },
      ];
    case 'wf_inscription_barrier':
      return [
        {
          text: '* [Inscrição 4/6 — A Barreira]: "Sete magos humanos selaram o Monte Ebott com um feitiço de uma só mão. Qualquer um pode cair lá dentro... quase ninguém consegue sair."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_3',
        },
        {
          text: '* ...Conveniente, né? Trancar um povo inteiro e ainda chamar isso de vitória.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'wf_inscription_before':
      return [
        {
          text: '* [Inscrição 5/6 — Antes do Subsolo]: "Os mais velhos lembram da luz que não precisava de cristais. Um teto azul que não tinha paredes. As crianças perguntam se ainda existe."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_4',
        },
      ];
    case 'wf_inscription_aftermath':
      return [
        {
          text: '* [Inscrição 6/6 — O Impacto]: "Mesmo derrotados, não esquecemos como construir lares de pedra, pontes de flor e canções que atravessam o escuro."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_insc_5',
        },
        {
          text: `* (Arquivo das Inscrições: ${Math.min(6, countInscriptionsRead(flags) + 1)}/6 fragmentos lidos. Gerson pode explicar mais sobre eles!)`,
          voice: 'narrator',
        },
      ];

    // =========================================================================
    // 6. DESFILADEIRO DA PERSEGUIÇÃO (UNDYNE)
    // =========================================================================
    case 'wf_chase_crystals_note':
      return [
        {
          text: '* Os cristais refletem o brilho das lanças. Abrigue-se nos juncos laterais enquanto a rajada atravessa o corredor!',
          voice: 'narrator',
        },
      ];
    case 'wf_chase_plat_hint':
      return [
        {
          text: '* Cuidado! As tábuas centrais tremem antes de ceder. Espere estabilizar, use a rota elevada ao norte ou procure o desvio sul!',
          voice: 'narrator',
        },
      ];
    case 'wf_chase_secret_pickup':
      return [
        {
          text: '* Na plataforma isolada ao sul você encontra uma pedrinha brilhante presa no musgo! (+30G)',
          voice: 'narrator',
          onCompleteAction: 'wf_chase_claim_secret',
        },
      ];
    case 'wf_chase_seg2_event':
      return [
        {
          text: genocide
            ? '* Lanças raspam as paredes de cristal! Passos firmes ecoam logo atrás.'
            : '* Uma lança parte o cristal ao lado! "Você escapou do primeiro corredor — mas a queda d\'água tá logo à frente!"',
          speaker: genocide ? undefined : 'Undyne',
          portrait: genocide ? undefined : 'undyne_fierce',
          voice: genocide ? 'narrator' : 'undyne',
          onCompleteAction: 'wf_chase_seg2_complete',
        },
      ];
    case 'wf_chase_seg3_event':
      return [
        {
          text: genocide
            ? '* Você cruza a última tábua instável enquanto a madeira range atrás de você.'
            : '* As tábuas estalam sob suas botas! "NGAH! Como você corre rápido nessas plataformas?!"',
          speaker: genocide ? undefined : 'Undyne',
          portrait: genocide ? undefined : 'undyne_fierce',
          voice: genocide ? 'narrator' : 'undyne',
          onCompleteAction: 'wf_chase_seg3_complete',
        },
      ];
    case 'wf_chase_seg4_event':
      return [
        {
          text: genocide
            ? '* A ponte inteira vibra sob o impacto da barragem. Ninguém vai se esconder agora.'
            : '* Undyne bate a bota no final da ponte! "Quase lá em cima! Não para de correr agora!"',
          speaker: genocide ? undefined : 'Undyne',
          portrait: genocide ? undefined : 'undyne_fierce',
          voice: genocide ? 'narrator' : 'undyne',
          onCompleteAction: 'wf_chase_seg4_complete',
        },
      ];
    case 'wf_chase_hide_reeds':
      return [
        {
          text: genocide
            ? '* Os juncos altos balançam com o vento seco. Não há alívio em se esconder agora.'
            : '* Você mergulha nos juncos luminosos! Passos blindados passam bem acima da passarela — uma lança azul raspa a pedra e desaparece.',
          voice: 'narrator',
          onCompleteAction: 'wf_chase_mark_hide',
        },
      ];
    case 'wf_chase_inspect_rock':
      return [
        {
          text: '* Uma pedra lascada por lanças. Parece que você precisou desviar de uma queda de rocha bem no limite!',
          voice: 'narrator',
          onCompleteAction: 'wf_chase_mark_rock',
        },
      ];
    case 'wf_chase_ravine_event': {
      if (genocide) {
        return [
          {
            text: '* As lanças atravessam a névoa sem aviso! Undyne observa do alto da rocha, com os olhos em chamas.',
            voice: 'narrator',
          },
          {
            text: '* "Você esvaziou essas cavernas! NÃO VAI PASSAR DA PRÓXIMA PONTE!"',
            speaker: 'Undyne',
            portrait: 'undyne_fierce',
            voice: 'undyne',
            onCompleteAction: 'wf_chase_complete',
          },
        ];
      }
      const kidLine: DialogueLine[] = !flags.kidCliffEventDone
        ? [
            {
              text: '* "WHOA! Você viu aquela lança partir a rocha?! A Undyne é INCRÍVEL!! ...Eh, quer dizer, corre!!"',
              speaker: 'Kid Monster',
              portrait: 'kid_excited',
              voice: 'kid',
            },
          ]
        : [];
      return [
        {
          text: '* O desfiladeiro treme sob o impacto de uma rajada de lanças! Você se abaixa atrás de um pilar enquanto pedras rolam para o abismo.',
          voice: 'narrator',
        },
        ...kidLine,
        {
          text:
            tone === 'pacifist' && flags.blueWaterfallTalked
              ? '* "Eu não recuo! Nem quando o Blue me diz pra respirar fundo antes de sair correndo! ...E-espera, por que eu mencionei ele?!"'
              : '* "Não adianta correr entre as pedras, humana! Toda a Waterfall responde à Guarda Real!"',
          speaker: 'Undyne',
          portrait: tone === 'pacifist' && flags.blueWaterfallTalked ? 'undyne_blush' : 'undyne_fierce',
          voice: 'undyne',
          onCompleteAction: 'wf_chase_complete',
        },
      ];
    }

    // =========================================================================
    // 8. BLOOK ACRES & FAZENDA DE CARACÓIS
    // =========================================================================
    case 'wf_blook_inspect_napsta_mail':
      return [
        {
          text: '* Caixa de correio fantasmagórica. Dentro há uma fita cassete com o rótulo "Para Shyren — batidas calmas".',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_sign_undyne_house':
      return [
        {
          text: '* "RESIDÊNCIA DE UNDYNE — Capitã da Guarda Real. Atenção: treinos de culinária acontecem sem aviso prévio."',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_inspect_lantern':
      return [
        {
          text: evacuated
            ? '* O poste de luz de Blook Acres pisca fraco sobre uma rua deserta.'
            : '* Uma lanterna quente que mantém a alameda residencial iluminada mesmo durante as chuvas de caverna.',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_talk_neighbor':
      return [
        {
          text: '* "Bem-vinda a Blook Acres! Entre a música do Napstablook e as panelas da Undyne, esse bairro nunca fica entediante!"',
          voice: 'monster',
        },
      ];
    case 'wf_blook_inspect_bench':
      return [
        {
          text: '* Um banco de madeira úmida voltado para a lagoa. Ótimo lugar para ouvir o eco distante da cidade.',
          voice: 'narrator',
        },
      ];
    case 'wf_snail_farm_sign':
      return [
        {
          text: '* "FAZENDA DE CARACÓIS DE BLOOK ACRES — A corrida mais empolgante em câmera lenta do Subsolo!"',
          voice: 'narrator',
        },
      ];
    case 'wf_snail_inspect_track':
      return [
        {
          text: '* Pistas de musgo fofo marcadas com pedrinhas azuis. Cheiro de chuva fresca e alface recém-lavada.',
          voice: 'narrator',
        },
      ];
    case 'wf_snail_inspect_pens':
      return [
        {
          text: evacuated
            ? '* Os cercados de caracóis estão vazios e cobertos de folhas úmidas.'
            : '* Três caracóis bem alimentados descansam sob folhas de alface antes da próxima bateria: Tropeço, Relâmpago e Musgo!',
          voice: 'narrator',
        },
      ];
    case 'wf_snail_farm_race': {
      if (evacuated) {
        return [{ text: '* Os cercados estão vazios. Um bilhete diz: "Evacuados pela Guarda."', voice: 'narrator' }];
      }
      return [
        {
          text: '* "Vai entrar na pista agora?! Você torce pro Relâmpago (casco azul) — aperte [Z] para incentivar com calma ou [↑] pra arriscar velocidade!"',
          speaker: 'Criador',
          voice: 'monster',
          choices: [
            {
              label: 'Iniciar corrida ao vivo!',
              triggerAction: 'wf_snail_start_live_race',
              reply: [{ text: '* Todos nas marcas... preparaaaar...!', voice: 'narrator' }],
            },
            {
              label: 'Ouvir regras rápidas',
              reply: [
                {
                  text: '* "Incentivo suave ([Z]/Confirmar) dá um empurrão constante. Apertar rápido demais ([↑]/Acelerar) pode fazer o caracol se recolher na concha!"',
                  speaker: 'Criador',
                  voice: 'monster',
                },
              ],
            },
          ],
        },
      ];
    }

    // =========================================================================
    // 9. MEMÓRIAS DAS FLORES ECOANTES
    // =========================================================================
    case 'wf_echo_memory_shyren':
      return [
        {
          text: '* (Eco) "...um dia eu vou cantar sem olhar pro chão... obrigado por escutar do outro lado da água."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_echo_0',
        },
      ];
    case 'wf_echo_memory_river':
      return [
        {
          text: '* (Eco) "A água sempre traz de volta o que você acha que perdeu — até um pouco de coragem."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_echo_1',
        },
      ];
    case 'wf_echo_memory_secret':
      return [
        {
          text: '* (Eco antigo) "Se algum dia a barreira abrir... quero levar essa água fresca pro sol."',
          voice: 'narrator',
          onCompleteAction: 'wf_read_echo_2',
        },
        {
          text: '* ...Aí tá uma esperança bem mais antiga do que parece.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'wf_echo_memory_blue_undyne':
      return [
        {
          text:
            genocide
              ? '* (Eco) "...todo mundo já saiu. Segura essa ponte só mais um pouco..."'
              : '* (Eco público) "...eu trouxe um cachecol seco pro Zack, mas você que fica pulando na água, Undyne!" — "Cala a boca, Blue! É treino!"',
          voice: 'narrator',
          onCompleteAction: 'wf_read_echo_3',
        },
      ];
    case 'wf_echo_memory_blook':
      return [
        {
          text: `* (Eco) "Blook Acres é quieta, mas nunca vazia enquanto a gente cuidar uns dos outros." (Memórias ouvidas: ${Math.min(5, countEchoMemoriesRead(flags) + 1)}/5)`,
          voice: 'narrator',
          onCompleteAction: 'wf_read_echo_4',
        },
      ];

    // =========================================================================
    // 11. CASA DE UNDYNE EM BLOOK ACRES — PRIMEIRA VISITA COM BLUE E ZACK!
    // =========================================================================
    case 'wf_undyne_house_invite':
      return [
        {
          text: '* Ei! Você chegou na hora exata! A Undyne finalmente concordou em receber visita — e eu convenci o Blue a vir junto!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* ...eu só vim porque você disse que tinha chá. e porque alguém precisa garantir que a cozinha não vire uma cratera.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* Bora entrar! Como você já é oficialmente amiga da Capitã, merece o tour completo da casa dela!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          onCompleteAction: 'wf_enter_undyne_house',
        },
      ];

    case 'wf_undyne_house_first_visit': {
      if (!isUndyneHouseUnlocked(flags)) {
        return [{ text: '* A casa está trancada e silenciosa.', voice: 'narrator' }];
      }
      return [
        {
          text: '* NGAAAH! ENTRA LOGO! Se o Blue tropeçar no tapete de novo, eu conto pra todo mundo que ele dormiu na aula de defesa!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* primeiro: foi um cochilo tático. segundo: oi de novo, undyne.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Olha esse sorriso bobo de vocês dois se cumprimentando! Eu falei que ia ser legal trazer a Frisk aqui!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* E-ei! Que sorriso bobo o quê, recruta?! Eu sou a Capitã da Guarda Real! Só... é bom ter os três aqui de verdade.',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* Ei, lembra quando a gente corria atrás dos caracóis lá fora depois do treino? A Undyne sempre caía na vala primeiro!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* E-EI! Era uma queda TÁTICA! ...Mas eu lembro do Blue rindo escondido atrás do cachecol.',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* pra comemorar sem ninguém explodir nada... diz aí, frisk: o que você achou da nossa pequena equipe?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_flustered',
          voice: 'blue',
          choices: [
            {
              label: 'Vocês três formam uma família incrível',
              reply: [
                {
                  text: '* ...ah. ei. não fala assim de repente que até a armadura da capitã brilha de vergonha.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
                {
                  text: '* N-não brilha nada! É só o reflexo da lanterna!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
              ],
            },
            {
              label: 'Notei o jeito de vocês dois se olharem',
              reply: [
                {
                  text: '* O QUÊ?! Que história é essa?! Blue, faz alguma coisa!!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
                {
                  text: '* ...tô olhando pro teto. o teto tá ótimo hoje.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_flustered',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Quero ouvir mais histórias da Guarda!',
              reply: [
                {
                  text: '* Agora você falou a minha língua!! Depois da comida eu mostro o Espaço da Guarda ali no corredor!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
              ],
            },
          ],
        },
        {
          text: '* DESAFIO DE COZINHA DOS QUATRO!! Cada um escolhe um jeito — e a Frisk dá a ordem final!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          choices: [
            {
              label: 'Ajudar Undyne a "temperar no soco"',
              triggerAction: 'wf_uh_choice_chaos',
              reply: [
                {
                  text: '* Undyne e Zack gritam em uníssono enquanto partem tomates com cabos de madeira. Um pouco de molho para no teto — e os três caem na gargalhada!',
                  voice: 'narrator',
                },
                {
                  text: '* ...ok, admito: macarrão voador tem personalidade. dá aqui o pano, capitã.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
                {
                  text: '* Hah! Viu só?! Você fica bem menos chato quando para de fingir que não tá se divertindo!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
                {
                  text: '* Eu sempre soube que esse jantar ia virar história da Guarda Real!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
              ],
            },
            {
              label: 'Seguir a receita improvisada de Zack',
              triggerAction: 'wf_uh_choice_feast',
              reply: [
                {
                  text: '* Zack organiza cada tempero em fila militar enquanto Undyne mexe a panela com cuidado exagerado. O cheiro fica... absurdamente bom!',
                  voice: 'narrator',
                },
                {
                  text: '* ...ESPERA. Isso tá bom DEMAIS! Quem deixou vocês aprenderem a cozinhar sem mim?!',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
                {
                  text: '* viu? meu irmãozinho é um gênio quando sai do posto de vigia.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
                {
                  text: '* Valeu, Blue! E... valeu por confiar na gente hoje, Undyne. De verdade.',
                  speaker: 'Zack',
                  portrait: 'zack_happy',
                  voice: 'zack',
                },
              ],
            },
            {
              label: 'Pedir pro Blue vigiar o fogo enquanto os três competem',
              triggerAction: 'wf_uh_choice_blue',
              reply: [
                {
                  text: '* Enquanto Undyne e Zack discutem quem corta a cenoura mais rápido, Blue abaixa o fogo em silêncio e salva o jantar inteirinho.',
                  voice: 'narrator',
                },
                {
                  text: '* ...pronto. sem incêndio, sem alarme, sem relatório pra alphys. só um prato honesto.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
                {
                  text: '* ...Blue. Você sempre percebe antes de todo mundo quando as coisas vão sair do controle. Obrigada.',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
                {
                  text: '* Opa! Alguém ficou muda por dois segundos! Vou fingir que não vi pra não estragar o clima!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
              ],
            },
          ],
        },
        {
          text: '* (A primeira visita à casa de Undyne em Blook Acres ficou marcada na memória — agora você pode explorar cada cômodo e voltar quando quiser!)',
          voice: 'narrator',
        },
      ];
    }

    case 'wf_undyne_house_talk_blue':
      return [
        {
          text:
            flags.wfUndyneHouseOutcome === 'blue_saved_dinner'
              ? '* eu ainda não vou deixar a undyne esquecer que quem salvou o fogão fui eu. só não fala muito alto que ela ainda tem lança perto da pia.'
              : '* é bom ver esse lugar barulhento do jeito certo. o zack e a undyne combinam bem quando resolvem competir por nada.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    case 'wf_undyne_house_talk_zack':
      return [
        {
          text: '* Viu só como a casa da Undyne é incrível?! E o Blue nem reclamou de ficar em pé mais de cinco minutos — isso é recorde mundial!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];
    case 'wf_undyne_house_stove':
      return [
        {
          text: '* Um fogão reforçado com marcas de calor até na parede. Claramente já enfrentou batalhas culinárias épicas.',
          voice: 'narrator',
        },
      ];
    case 'wf_undyne_house_fridge':
      return [
        {
          text: '* Refrigerantes azuis, molho de tomate apimentado e um post-it do Blue: "não esquece de beber água, capitã."',
          voice: 'narrator',
        },
      ];
    case 'wf_undyne_house_dining':
      return [
        {
          text: '* A mesa de refeições tem quatro lugares certinhos — um copo extra parece reservado há bastante tempo para quando os irmãos aparecem.',
          voice: 'narrator',
        },
      ];
    case 'wf_undyne_house_couch':
      return [
        {
          text: '* Um sofá firme demais para o gosto do Blue, mas perfeito para maratonar relatórios da Guarda Real.',
          voice: 'narrator',
        },
      ];
    case 'wf_undyne_house_bed':
      return [
        {
          text: '* O quarto de Undyne. Cobertor dobrado sem muita cerimônia, capa vermelha pendurada na cadeira e silêncio vindo da lagoa.',
          voice: 'narrator',
          onCompleteAction: 'wf_uh_mark_bedroom',
        },
      ];
    case 'wf_undyne_house_bedroom_note':
      return [
        {
          text: '* Entre medalhas e livros de tática, há um desenho antigo de três amigos rindo na neve — guardado num canto limpo, longe da poeira.',
          voice: 'narrator',
        },
        {
          text: '* ...Aí tá o lado que ela nunca mostra de armadura.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'wf_undyne_house_guard_corner':
      return [
        {
          text: '* [Espaço da Guarda Real] Um suporte de lanças brilhantes, capas dobradas e um manual de patrulha com anotações de Zack e comentários preguiçosos de Blue nas margens.',
          voice: 'narrator',
          onCompleteAction: 'wf_uh_mark_guard_corner',
        },
      ];
    case 'wf_undyne_house_guard_log':
      return [
        {
          text: '* Quadro de escalas: "TERÇA — Treino de Snowdin. QUARTA — Revisão da Ponte. QUINTA — Jantar em Blook Acres (OBRIGATÓRIO)."',
          voice: 'narrator',
        },
      ];

    default:
      return null;
  }
}
