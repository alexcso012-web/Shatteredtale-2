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
    case 'wf_shyren_retry_event': {
      return [
        {
          text: '* As ondas ainda balançam baixinho. Shyren espreita de trás do cristal — ela parece mais calma, mas ainda insegura para cantar sozinha.',
          voice: 'narrator',
        },
        {
          text: '* "...V-você voltou? Eu... ainda não consigo terminar a melodia sem alguém pra segurar o compasso..."',
          speaker: 'Shyren',
          voice: 'monster',
          choices: [
            {
              label: 'Tentar o recital novamente',
              triggerAction: 'wf_shyren_retry_battle',
              reply: [
                {
                  text: '* Shyren respira fundo e ergue notas suaves perto da água!',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Deixá-la ensaiar em paz por enquanto',
              reply: [
                {
                  text: '* "...T-tudo bem... o palco vai continuar aqui se você mudar de ideia."',
                  speaker: 'Shyren',
                  voice: 'monster',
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
          text: flags.wfBlookTapeLinked
            ? '* oh... você achou a fita na minha caixa de correio... é a faixa que eu gravei pra ela não ter medo do silêncio...'
            : '* oh... você voltou pro ensaio... eu só cuido da batida... ela faz a parte bonita...',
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
    case 'wf_shore_sign_blook':
      return [
        {
          text: '* "LESTE → BLOOK ACRES: Casa de Napstablook • Fazenda de Caracóis • Residência da Capitã Undyne."',
          voice: 'narrator',
        },
        {
          text: '* (A passarela de madeira continua logo ao leste, entre as lanternas azuis.)',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_inspect_napsta_mail':
      return [
        {
          text: '* Caixa de correio fantasmagórica. Dentro há uma fita cassete com o rótulo "Para Shyren — batidas calmas".',
          voice: 'narrator',
          onCompleteAction: 'wf_blook_link_tape',
        },
        {
          text:
            flags.wfShyrenOutcome === 'killed'
              ? '* ...A fita parece fria e fora do lugar agora. Ninguém vai cantá-la.'
              : flags.wfShyrenOutcome === 'harmonized'
              ? '* (Essa é a mesma batida suave que Napstablook tocou durante o dueto com Shyren!)'
              : '* (Um bilhete minúsculo diz: "se precisar ensaiar de novo no palco do eco, aperta play — sem pressa".)',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_sign_napsta_house':
      return [
        {
          text: '* "↑ CASA DE NAPSTABLOOK — Silêncio bem-vindo. Se quiser ouvir fitas tristes e olhar o teto, pode entrar."',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_sign_snail_farm':
      return [
        {
          text: '* "↓ FAZENDA DE CARACÓIS DE BLOOK ACRES — Pistas abertas para corridas e torcida!"',
          voice: 'narrator',
        },
      ];
    case 'wf_blook_sign_undyne_house':
      return [
        {
          text: '* "↑ RESIDÊNCIA DE UNDYNE — Capitã da Guarda Real. Atenção: treinos de culinária acontecem sem aviso prévio."',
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
    // 11. CASA DE UNDYNE EM BLOOK ACRES — 5 CÔMODOS, VISITA, 3 MINIGAMES E FINAL
    // =========================================================================
    case 'wf_undyne_house_invite':
      return [
        {
          text: '* Ei! Você chegou na hora exata! A Undyne mandou recado — ela topou receber a gente em casa hoje!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* ...espera, "a gente"? eu falei que talvez passasse depois. não que eu fosse ser arrastado pro almoço.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Para com isso, Blue! Ela literalmente deixou o sofá limpo e tudo! O que você diz, Frisk?',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
          choices: [
            {
              label: 'Vamos!',
              triggerAction: 'wf_uh_invite_go',
              reply: [
                {
                  text: '* Isso aí! Esse é o espírito da equipe!',
                  speaker: 'Zack',
                  portrait: 'zack_happy',
                  voice: 'zack',
                },
              ],
            },
            {
              label: 'Vocês parecem bem próximos dela.',
              triggerAction: 'wf_uh_invite_close',
              reply: [
                {
                  text: '* Claro! A Undyne literalmente ensinou metade dos golpes que eu uso na Guarda!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
                {
                  text: '* ...e eu tive que ouvir os dois derrubando placa de treino por três anos seguidos.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Blue está nervoso?',
              triggerAction: 'wf_uh_invite_tease',
              reply: [
                {
                  text: '* ...nervoso? não. só cauteloso com o conceito de "cozinha improvisada".',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_flustered',
                  voice: 'blue',
                },
                {
                  text: '* HAHA! Ele só fica assim quando a Capitã resolve cozinhar!',
                  speaker: 'Zack',
                  portrait: 'zack_happy',
                  voice: 'zack',
                },
              ],
            },
          ],
        },
        {
          text: '* (Vocês seguem pelo caminho de lanternas até a porta da casa de Undyne.)',
          voice: 'narrator',
        },
        {
          text: '* Lembra daquela vez que a gente era menor e você tentou pular o cercado dos caracóis pra fugir da chuva, Blue? Voou uns dez metros!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* foram dois metros, zack. e eu escorreguei na lama porque você gritou "cuidado com o dragão de musgo".',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* E mesmo assim a Undyne te segurou antes de você cair na vala! Ah, ela sempre agiu como a mais velha do grupo...',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
          choices: [
            {
              label: 'Acho legal vocês se apoiarem assim.',
              reply: [
                {
                  text: '* ...é. é raro achar gente que não desiste fácil. vamos entrar logo antes que ela venha abrir a porta no chute.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Pronta pra ver essa casa!',
              reply: [
                {
                  text: '* Prepara os ouvidos, Frisk — a Undyne nunca sabe falar baixo quando recebe visita!',
                  speaker: 'Zack',
                  portrait: 'zack_proud',
                  voice: 'zack',
                },
              ],
            },
          ],
          onCompleteAction: 'wf_enter_undyne_house',
        },
      ];

    case 'wf_undyne_house_arrival': {
      if (!isUndyneHouseUnlocked(flags)) {
        return [{ text: '* A casa está trancada e silenciosa.', voice: 'narrator' }];
      }
      return [
        {
          text: '* (Lanças, capas e caixas de treino estão meio empilhadas perto da parede — Undyne estava arrumando tudo às pressas!)',
          voice: 'narrator',
        },
        {
          text: '* NGAAAH! FINALMENTE! Achei que o Blue ia inventar uma soneca no meio da rua!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* foi só um ritmo de caminhada saudável, capitã.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* A gente trouxe a Frisk pro tour oficial! Olha só essa sala — a cozinha fica à esquerda, jantar ao norte e o treino tá ali à direita!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* Exatamente! E hoje não tem visita de braços cruzados: quero ver o que vocês fazem na Cozinha e na Área de Treinamento — Desafio de Precisão E Treino em Equipe!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* Pode explorar cada cômodo à vontade — deixei até o meu quarto aberto pro caso de você querer ver as coisas da Guarda lá em cima.',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
          onCompleteAction: 'wf_uh_grant_bedroom',
        },
      ];
    }

    case 'wf_uh_host_progress': {
      const m1 = flags.wfUhMg1Done ? 'OK' : 'Pendente';
      const m2 = flags.wfUhMg2Done ? 'OK' : 'Pendente';
      const m3 = flags.wfUhMg3Done ? 'OK' : 'Pendente';
      return [
        {
          text: `* "Ainda temos atividades antes do encerramento! [Cozinha — Desastre Culinário: ${m2}] | [Treino — Precisão: ${m1} | Equipe: ${m3}]"`,
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* "Quando acabar as três, volta aqui pra sala que eu quero conversar um pouco com vocês dois."',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
      ];
    }

    case 'wf_uh_blue_visit_chat':
      return [
        {
          text: '* a cozinha fica à esquerda e o treino à direita. ...se ela sugerir "usar uma lança como colher", por favor, escolhe outra opção.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];

    case 'wf_uh_zack_visit_chat':
      return [
        {
          text: '* Essa casa é o máximo! Não esquece de checar os alvos lá no Treino e ajudar na panela lá na Cozinha!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'wf_undyne_house_decor':
      return [
        {
          text: '* Uma estatueta de guerreiro aquático, um vaso ligeiramente rachado e um troféu de "Capitã do Ano" lustrado com cuidado.',
          voice: 'narrator',
        },
      ];

    case 'wf_undyne_house_living_memories':
      return [
        {
          text: '* Sobre a mesinha: um jogo de cartas gasto, dois copos combinando e um terceiro copo com rachadura colada com fita azul.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_inspect_cabinets':
      return [
        {
          text: '* Armários lotados de potes de macarrão, temperos fortes e tampas que claramente não pertencem a nenhuma panela aqui.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_inspect_utensils':
      return [
        {
          text: '* Colheres de pau, espátulas reforçadas e uma faca de cozinha tão grande que parece parente distante de uma espada.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_inspect_ingredients':
      return [
        {
          text: '* Tomates frescos, ervas da caverna, pimentas azuis brilhantes... e um pacote misterioso escrito "USAR EM EMERGÊNCIA".',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_kitchen_cooking_launch': {
      const doneBefore = Boolean(flags.wfUhMg2Done);
      return [
        {
          text: doneBefore
            ? '* "E aí, quer outra rodada na cozinha?! Prometo que dessa vez o teto sobrevive!"'
            : '* "HORA DO DESASTRE CULINÁRIO! Escolhe os ingredientes, mistura no ritmo e tira do fogo antes que vire fumaça!"',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
          choices: [
            {
              label: 'Começar Desafio de Cozinha!',
              triggerAction: 'wf_uh_start_mg2',
            },
            {
              label: 'Agora não',
              reply: [
                {
                  text: '* "...obrigado por adiar o inevitável."',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
              ],
            },
          ],
        },
      ];
    }

    case 'wf_uh_mg2_result_excellent':
      return [
        {
          text: '* O prato brilha e cheira maravilhosamente bem! Nem um respingo no teto!',
          voice: 'narrator',
        },
        {
          text: '* ...ESPERA. Isso tá INCRÍVEL!! Vocês dois têm talento real pra cozinhar com fogo de verdade!',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* EU DISSE! A nossa equipe é imbatível até na cozinha!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: flags.wfUhMg2BlueSaved
            ? '* ...claro, eu só baixei o fogo no último segundo. de nada.'
            : '* ...admito que não precisei chamar os bombeiros hoje. bom trabalho.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];

    case 'wf_uh_mg2_result_decent':
      return [
        {
          text: flags.wfUhMg2BlueSaved
            ? '* Quase virou fumaça preta — mas Blue girou o botão no último instante e salvou o jantar!'
            : '* Ficou um pouco rústico e bem apimentado, mas perfeitamente comestível!',
          voice: 'narrator',
        },
        {
          text: flags.wfUhMg2BlueSaved
            ? '* ...Blue. Você sempre percebe antes de todo mundo quando vai sair do controle. Valeu.'
            : '* Nada mal! Um pouquinho mais de fogo da próxima vez e fica épico!',
          speaker: 'Undyne',
          portrait: flags.wfUhMg2BlueSaved ? 'undyne_blush' : 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* Eu comeria dois pratos fácil! Com um copo de água junto...',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'wf_uh_mg2_result_disaster':
      return [
        {
          text: '* PUF! Uma nuvem de fumaça roxa sobe até o teto e a panela estala dramática!',
          voice: 'narrator',
        },
        {
          text: '* ...Aham. ISSO foi só aquecimento! A verdadeira culinária envolve risco!',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* pelo menos agora a gente tem desculpa pra pedir lanche.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Eu acho que o cheiro tá... corajoso! Valeu a aventura!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'wf_uh_inspect_chairs':
      return [
        {
          text: '* Cadeiras simples de madeira firme. Uma delas está meio bamboleante — claramente a favorita de Zack quando conta histórias.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_dining_memory':
      return [
        {
          text: '* Um retrato emoldurado de um jantar improvisado anos atrás: pratos meio tortos, risadas verdadeiras e zero armadura na mesa.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_dining_tableware':
      return [
        {
          text: '* Pratos fundos e tigelas grandes — tudo pronto para quem aparece de surpresa depois da patrulha.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_bedroom_personal_notes':
      return [
        {
          text: '* Anotações rápidas: "Não esquecer: revisar escala de Waterfall / comprar mais chá pro Blue / treinar paciência com os recrutas."',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_bedroom_decor':
      return [
        {
          text: '* Conchas polidas, um cachecol de treino dobrado e uma foto de Snowdin ao pôr da lanterna.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_bedroom_outside_guard':
      return [
        {
          text: '* Uma coleção bem cuidada de DVDs antigos e mangás emprestados de Hotland — o lado tranquilo da Capitã fora do turno.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_inspect_gear':
      return [
        {
          text: '* Caixote com escudos de espuma, lanças de treino sem ponta e almofadas marcadas por muitos treinos em dupla.',
          voice: 'narrator',
        },
      ];

    case 'wf_uh_training_hub':
      return [
        {
          text: '* "Área de Treinamento pronta! Os ALVOS ao nordeste testam sua precisão. O BONECO ao sudeste abre o treino em equipe!"',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
      ];

    case 'wf_uh_mg1_launch':
      return [
        {
          text: '* "Quero ver se essa precisão é de verdade! Três tentativas — acerta o centro quando a barra passar!"',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* Vai lá, Frisk! Mostra pra ela!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* só tenta não acertar a minha xícara.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
          choices: [
            {
              label: 'Começar Desafio de Precisão!',
              triggerAction: 'wf_uh_start_mg1',
            },
            {
              label: 'Mais tarde',
            },
          ],
        },
      ];

    case 'wf_uh_mg1_result_great':
      return [
        {
          text: `* [Precisão: ${flags.wfUhMg1Score ?? 0} pts] "NGAAAH! Você acertou em cheio!! Eu sabia que você tinha reflexo de guarda!"`,
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* UAU!! Vou ter que treinar em dobro pra acompanhar você!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: '* ...minha xícara sobreviveu. impressionante.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];

    case 'wf_uh_mg1_result_ok':
      return [
        {
          text: `* [Precisão: ${flags.wfUhMg1Score ?? 0} pts] "Nada mal! Mais algumas repetições e você vira craque!"`,
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* Muito bom! Quase igual meu primeiro dia com a Capitã!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'wf_uh_mg1_result_bad':
      return [
        {
          text: `* [Precisão: ${flags.wfUhMg1Score ?? 0} pts] "HAH! Pelo menos o alvo tá inteiro! Quer tentar de novo quando quiser — faz parte do treino!"`,
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* ei... pelo menos você acertou a sala certa. já é um começo.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];

    case 'wf_uh_mg3_launch':
      return [
        {
          text: '* "TREINO EM EQUIPE! Primeiro desvia das lanças simuladas comigo e com o Zack; depois toca nos alvos da equipe antes do tempo acabar!"',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
          choices: [
            {
              label: 'Chamar o Blue pro time também!',
              triggerAction: 'wf_uh_start_mg3_blue',
              reply: [
                {
                  text: '* "...tá bom, eu entro. mas só porque alguém tem que avisar o ritmo pra vocês dois não se esbarrarem."',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Ir com Frisk, Zack e Undyne',
              triggerAction: 'wf_uh_start_mg3_solo',
            },
            {
              label: 'Voltar depois',
            },
          ],
        },
      ];

    case 'wf_uh_mg3_result_success':
      return [
        {
          text: `* [Treino em Equipe: ${flags.wfUhMg3Score ?? 0} pts] "ISSO SIM é sincronia! A Guarda Real ia tremer com uma dupla — quer dizer, grupo — desses!"`,
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* Isso foi ÉPICO! Olha o Blue até sorrindo de canto!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        ...(flags.wfUhMg3BlueJoined
          ? [
              {
                text: '* ...é. foi divertido. não espalha por aí.',
                speaker: 'Blue Natsuki',
                portrait: 'blue_smirk' as const,
                voice: 'blue' as const,
              },
            ]
          : []),
      ];

    case 'wf_uh_mg3_result_mid':
      return [
        {
          text: `* [Treino em Equipe: ${flags.wfUhMg3Score ?? 0} pts] "Boa coordenação! Um pouco mais de prática e fica impecável!"`,
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
        {
          text: '* A gente cobriu as costas um do outro direitinho!',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
      ];

    case 'wf_uh_mg3_result_fail':
      return [
        {
          text: `* [Treino em Equipe: ${flags.wfUhMg3Score ?? 0} pts] "Tudo bem tropeçar no primeiro round! O que importa é levantar juntos!"`,
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* ...eu até que ri com a gente quase esbarrando no boneco.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];

    case 'wf_uh_blue_undyne_talk':
      return [
        {
          text: '* (Mais tarde, na sala de estar. A casa acalma um pouco. Zack percebe o clima e recua com discrição para perto da janela.)',
          voice: 'narrator',
        },
        {
          text: '* ...Eu vou lá olhar se o caracol do vizinho tá dormindo. Já volto, gente.',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
        },
        {
          text: '* Blue... você faz piada pra tudo desde que era menor, né? Mas eu reparo quando você tá cansado e tentando carregar coisa demais sozinho.',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        {
          text: '* ...não é nada demais, capitã. eu só gosto de deixar as coisas leves pra ninguém se preocupar à toa.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* Pois para de achar que precisa esconder tudo. Você já segurou a barra por mim e pelo Zack mil vezes — agora deixa a gente segurar pra você também.',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
          choices: [
            {
              label: 'Você tem ótimos amigos, Blue.',
              reply: [
                {
                  text: '* ...é. acho que sim. obrigado por perceber, undyne. ...de verdade.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Ficar em silêncio e sorrir',
              reply: [
                {
                  text: '* (Por alguns segundos, só o som distante da cachoeira preenche a sala — um silêncio confortável de confiança verdadeira.)',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Vocês realmente se entendem.',
              reply: [
                {
                  text: '* Hah... são anos cuidando um do outro. Não tem segredo nenhum nisso.',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
              ],
            },
          ],
          onCompleteAction: 'wf_uh_mark_blue_undyne_talk',
        },
      ];

    case 'wf_uh_finalize_visit':
      return [
        {
          text: '* (Zack volta da janela e os quatro se reúnem na sala antes da despedida.)',
          voice: 'narrator',
        },
        {
          text: '* Foi um dia e tanto! Ei, Frisk — o que você achou da visita?',
          speaker: 'Zack',
          portrait: 'zack_happy',
          voice: 'zack',
          choices: [
            {
              label: 'Foi divertido!',
              triggerAction: 'wf_uh_final_fun',
              reply: [
                {
                  text: '* NGAAAH! Aí sim! Essa casa tá sempre aberta pra você!',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
              ],
            },
            {
              label: 'Vocês são muito próximos.',
              triggerAction: 'wf_uh_final_close',
              reply: [
                {
                  text: '* ...é bom ter gente assim quando o mundo fica barulhento lá fora.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
              ],
            },
            {
              label: 'Quero voltar algum dia.',
              triggerAction: 'wf_uh_final_return',
              reply: [
                {
                  text: '* Combinado! Da próxima eu deixo os alvos prontos — e prometo tentar não explodir a cozinha!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                },
              ],
            },
            {
              label: 'A comida foi... interessante.',
              triggerAction: 'wf_uh_final_food',
              reply: [
                {
                  text: '* "INTERESSANTE"?! Vou encarar isso como elogio épico!!',
                  speaker: 'Undyne',
                  portrait: 'undyne_confident',
                  voice: 'undyne',
                },
                {
                  text: '* você tem muita coragem de dizer isso em voz alta, pivete.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                },
              ],
            },
          ],
        },
        {
          text: '* (A primeira visita à casa de Undyne em Blook Acres foi concluída! Você pode revisitar qualquer cômodo e repetir os minigames quando quiser.)',
          voice: 'narrator',
        },
      ];

    case 'talk_undyne_house': {
      const choiceNote =
        flags.wfUhFinalChoice === 'food'
          ? ' E eu ainda lembro que você chamou a minha receita de "interessante"!'
          : flags.wfUhFinalChoice === 'return'
          ? ' Sabia que você ia voltar — as portas continuam abertas!'
          : flags.wfUhFinalChoice === 'close'
          ? ' É bom ter os amigos por perto sem pressão nenhuma.'
          : '';
      return [
        {
          text: flags.wfUndyneHouseVisited
            ? `* "E aí, de volta pra casa?!${choiceNote} Se quiser revanche na Cozinha ou nos Alvos lá no Treino, é só chamar!"`
            : '* "Pode ficar à vontade pra explorar a casa!"',
          speaker: 'Undyne',
          portrait: 'undyne_confident',
          voice: 'undyne',
        },
      ];
    }

    case 'wf_undyne_house_talk_blue':
      return [
        {
          text:
            flags.wfUhMg2BlueSaved
              ? '* eu ainda não vou deixar a undyne esquecer que quem salvou o fogão fui eu. só não fala alto demais.'
              : flags.wfUhMg3BlueJoined
              ? '* ...valeu por me chamar pro treino. fazia tempo que não me mexia sem parecer obrigação.'
              : '* é bom ver esse lugar barulhento do jeito certo. o zack e a undyne combinam bem quando resolvem competir por nada.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];

    case 'wf_undyne_house_talk_zack':
      return [
        {
          text:
            flags.wfUhMg1Tier === 'great'
              ? '* Você ainda tá imbatível naquele alvo! Qualquer hora quero uma revanche justa!'
              : '* Viu só como a casa da Undyne é incrível?! Ainda tô rindo do nosso dia aqui!',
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
          text: '* Um sofá firme demais para o gosto do Blue, mas perfeito para descansar depois dos treinos.',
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
