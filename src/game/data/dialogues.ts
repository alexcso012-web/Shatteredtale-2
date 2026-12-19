import { judgementHistory } from '../judgement';
import { routeScene } from '../routeScenes';
import { routeDialogue } from '../routes';
import { getStoryRouteTone } from '../rules';
import { withMemory } from '../polish';
import { DialogueLine, StoryFlags } from '../types';
import { getSnowdinEventDialogue } from './snowdinDialogues';
import { getWaterfallEventDialogue } from './waterfallDialogues';
import { getHotlandEventDialogue } from './hotlandDialogues';
import { getNewHomeEventDialogue } from './newHomeDialogues';

export interface IntroSlide {
  caption: string;
  theme: 'war' | 'fall' | 'resets' | 'crack' | 'awakening';
}

export const INTRO_SLIDES: IntroSlide[] = [
  {
    theme: 'war',
    caption: 'Há muito tempo, duas raças governavam a Terra: HUMANOS e MONSTROS.',
  },
  {
    theme: 'war',
    caption: 'Um dia, uma guerra eclodiu entre eles. Após uma longa batalha, os humanos foram vitoriosos e selaram os monstros no Subterrâneo.',
  },
  {
    theme: 'fall',
    caption: 'Monte Ebott. Você já subiu esta montanha antes — mais vezes do que qualquer um deveria lembrar.',
  },
  {
    theme: 'resets',
    caption: 'Você viveu finais pacíficos. Repetiu rotas neutras. E, por um tempo, até se divertiu apagando tudo... até o vazio perder a graça.',
  },
  {
    theme: 'crack',
    caption: 'Com saudade da paz que deixou para trás, você voltou para tentar mais uma vez. Mas algo lá embaixo já não era o mesmo.',
  },
  {
    theme: 'crack',
    caption: 'Alguém tentou tocar as linhas do tempo sem possuir o poder para controlá-las. Ao se defender, o próprio universo se feriu... e rachou.',
  },
  {
    theme: 'awakening',
    caption: 'Memórias se misturaram. Fragmentos mudaram de lugar. Bem-vinda a uma realidade quebrada.',
  },
];

export function getEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] {
  const tone = getStoryRouteTone(flags);
  return judgementHistory(eventId, flags, tone, routeScene(eventId, flags, tone, withMemory(eventId, tone, routeDialogue(eventId, flags, tone, baseEventDialogue(eventId, flags)), flags)));
}

function baseEventDialogue(eventId: string, flags: StoryFlags): DialogueLine[] {
  const newHome = getNewHomeEventDialogue(eventId, flags);
  if (newHome) return newHome;

  const snowdin = getSnowdinEventDialogue(eventId, flags);
  if (snowdin) return snowdin;

  const waterfall = getWaterfallEventDialogue(eventId, flags);
  if (waterfall) return waterfall;

  const hotland = getHotlandEventDialogue(eventId, flags);
  if (hotland) return hotland;

  switch (eventId) {
    case 'start_room_intro':
      return [
        {
          text: '* Flores douradas amorteceram a queda. O ar aqui embaixo cheira a pedra úmida... e a ozônio.',
          voice: 'narrator',
        },
        {
          text: '* Bem-vinda de volta, Frisk. Achei que você tivesse cansado desse roteiro.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
        {
          text: '* Só que desta vez até o cenário parece fora do lugar. Vamos ver se isso fica interessante.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
          onCompleteAction: 'mark_intro_seen',
        },
      ];

    case 'inspect_start_flowers':
      return [
        {
          text: '* Um canteiro de flores douradas. As pétalas parecem estranhamente intactas.',
          voice: 'narrator',
        },
      ];

    case 'inspect_start_crack':
      return [
        {
          text: '* Uma rachadura fina pulsa no piso de pedra, como vidro prestes a ceder.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Que estranho. Eu não me lembro dessa fissura aqui antes. ...Enfim, não fique encarando o chão.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'flowey_first_encounter':
      return [
        {
          text: '* Olá! Você é nova no Subterrâneo, não é?',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text: '* Caramba, você deve estar tão confusa! Alguém precisa te ensinar como as coisas funcionam por aqui.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text: '* ...Espera. Esse olhar no seu rosto.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* ...Heh. Tanto faz! Não importa o que você ache que sabe, o meu pequeno tutorial vai cuidar de você.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
          onCompleteAction: 'start_flowey_tutorial_battle',
        },
      ];

    case 'flowey_after_tutorial_rescue':
      return [
        {
          text: '* Você REALMENTE achou que eu ia--?! ...Não. Espera. Por que eu hesitei?!',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* Morra de uma v--',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
        },
        {
          text: '* Uma chama dourada varre a sala e arremessa a flor para longe!',
          voice: 'narrator',
          onCompleteAction: 'reveal_toriel_rescue',
        },
        {
          text: '* Que criatura horrível, machucando uma criança tão indefesa...',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* Minha criança, você está ferida? Deixe-me olhar seus braços—não, respira fundo, você está bem? Está tudo bem?',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
        {
          text: '* Desculpe... eu sou Toriel, guardiã das Ruínas. Venha comigo. Eu não vou deixar nada acontecer com você.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          onCompleteAction: 'complete_toriel_rescue',
        },
      ];

    case 'save_point_entrance':
      return [
        {
          text: '* O ar antigo das Ruínas traz uma sensação estranha de familiaridade... e de algo ligeiramente deslocado.',
          voice: 'narrator',
        },
        {
          text: '* Apesar das rachaduras no que você conhecia, a sua DETERMINAÇÃO permanece intacta. HP totalmente restaurado!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'sign_ruins_entrance':
      return [
        {
          text: '* "Apenas os destemidos podem prosseguir. Os corajosos, os tolos... nenhum deles deve caminhar sozinho."',
          voice: 'narrator',
        },
      ];

    case 'talk_toriel_entrance':
      return [
        {
          text: '* Fique perto de mim, por favor. As escadas daqui são antigas e escorregadias.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* ...Você parece tão calma para alguém que acabou de cair aqui. Isso é coragem... ou você já enfrentou sustos demais?',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
      ];

    case 'sign_switches':
      return [
        {
          text: '* "Fique no caminho iluminado. Pressione os dois interruptores marcados com cuidado."',
          voice: 'narrator',
        },
      ];

    case 'talk_toriel_switches':
      if (flags.switchesSolved) {
        return [
          {
            text: '* Muito bem! Os espinhos recuaram. Podemos seguir para a próxima sala.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ];
      }
      return [
        {
          text: '* As Ruínas são cheias de quebra-cabeças antigos. Os botões corretos têm marcas amarelas no chão.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* Por favor, tenha cuidado ao pisar perto dos espinhos... mesmo sabendo que deveriam recuar, fico nervosa vendo crianças perto deles.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
      ];

    case 'press_switch_1':
      return [
        {
          text: '* Você pressionou o primeiro interruptor. Um clique metálico ecoou pela pedra.',
          voice: 'narrator',
          onCompleteAction: 'activate_switch_1',
        },
      ];

    case 'press_switch_2':
      return [
        {
          text: '* Você pressionou o segundo interruptor. Os mecanismos das Ruínas rangem suavemente.',
          voice: 'narrator',
          onCompleteAction: 'activate_switch_2',
        },
      ];

    case 'press_switch_decoy':
      return [
        {
          text: '* Este botão está emperrado e não tem marcação alguma.',
          voice: 'narrator',
        },
        {
          text: '* Oh! Não aperte qualquer coisa sem olhar antes! ...Me perdoe, falei alto demais, não foi?',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
      ];

    case 'talk_toriel_dummy':
      if (!flags.dummyDone) {
        return [
          {
            text: '* Como humana nas Ruínas, monstros podem se aproximar de você. Não precisa machucar ninguém.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
          {
            text: '* Tente conversar com aquele boneco de treino. Mostre que você não quer briga.',
            speaker: 'Toriel',
            portrait: 'toriel_warm',
            voice: 'toriel',
          },
        ];
      }
      if (flags.dummyOutcome === 'fought') {
        return [
          {
            text: '* ...Oh. Você destruiu o boneco. Eu... prefiro que você tente conversar antes, minha criança.',
            speaker: 'Toriel',
            portrait: 'toriel_sad',
            voice: 'toriel',
          },
        ];
      }
      return [
        {
          text: '* Isso mesmo! Monstros aqui respondem à gentileza. Você se saiu maravilhosamente bem.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
      ];

    case 'interact_dummy':
      if (flags.dummyDone) {
        return [
          {
            text:
              flags.dummyOutcome === 'fought'
                ? '* Um monte de palha e algodão rasgado.'
                : '* O boneco parece satisfeito com a conversa silenciosa.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você se aproxima do boneco de treinamento.',
          voice: 'narrator',
          onCompleteAction: 'start_dummy_battle',
        },
      ];

    case 'talk_froggit_1': {
      const route = getStoryRouteTone(flags);
      const seen = Number(flags['seen_talk_froggit_1'] ?? 0);
      if (route === 'genocide' || flags.killsCount >= 3) {
        return [
          {
            text: '* Ribbit... (O-os corredores ficaram silenciosos demais... por favor, não chegue mais perto...)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.killsCount > 0) {
        return [
          {
            text: '* Ribbit... (Ouvi alguém chorando perto dos pilares. Você... você não machucou nenhum vizinho, né?)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (seen > 0) {
        return [
          {
            text: '* Ribbit, ribbit! (Ah, você voltou! Quando o nome de um monstro ficar dourado, POUPAR resolve tudo sem brigas!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ribbit, ribbit. (Com licença, humana! Toriel anda muito preocupada ultimamente.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
        {
          text: '* (Às vezes ela confere cada corredor duas vezes só para ter certeza de que nenhuma armadilha está solta.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
      ];
    }

    case 'interact_candy_pedestal':
      if (flags.candyTaken >= 2) {
        return [
          {
            text: '* A tigela agora está completamente vazia. Você se sente um pouco culpada... ou talvez não.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Há uma tigela com "Doces de Monstro". Um bilhete diz: "Pegue um, por favor."',
          voice: 'narrator',
          choices: [
            {
              label: 'Pegar um doce',
              triggerAction: 'take_monster_candy',
            },
            {
              label: 'Deixar na tigela',
              reply: [
                {
                  text: '* Você decide não mexer nos doces agora.',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];

    case 'scripted_froggit_encounter':
      return [
        {
          text: '* Um Froggit saltou do canto das folhas!',
          voice: 'narrator',
          onCompleteAction: 'start_scripted_froggit',
        },
      ];

    case 'toriel_phone_reveal':
      return [
        {
          text: '* Toriel sai de trás do grande pilar de pedra, segurando as mãos junto ao peito.',
          voice: 'narrator',
        },
        {
          text: '* Minha criança! Eu sei que falei para caminhar sozinha só um pouquinho... mas meu coração não aguentou ficar longe.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
        {
          text: '* Preciso ir na frente preparar algumas coisas em casa. Por favor, leve este telefone antigo.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* Se algo acontecer—qualquer coisa mesmo, ou se sentir medo—me ligue pelo menu [C / Menu], está bem?',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
          onCompleteAction: 'give_toriel_phone',
        },
        {
          text: '* ...Ela realmente fica nervosa quando te perde de vista. Interessante ver esse lado dela.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'inspect_pillar_toriel':
      return [
        {
          text: '* Um pilar antigo com marcas de patas... e alguns arranhões ansiosos na pedra.',
          voice: 'narrator',
        },
      ];

    case 'save_point_plaza':
      return [
        {
          text: '* Folhas vermelhas giram em correntes de ar que parecem não ter origem. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'talk_froggit_2':
      return [
        {
          text: '* Ribbit. (Se o nome de um monstro ficar AMARELO em batalha, significa que você pode POUPAR ele.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
        {
          text: '* (Você também pode usar [AGIR] para entender o que cada monstro sente!)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
      ];

    case 'inspect_plaza_crack':
      return [
        {
          text: '* Uma fissura violeta atravessa o ladrilho, zumbindo baixinho como uma TV fora do ar.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: '* Não toque nisso. Esse mundo já está costurado com fita adesiva o bastante.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    case 'interact_spider_bake_sale':
      return [
        {
          text: '* Uma teia acolhedora estendida na parede: "Venda de Doces das Aranhas! Ajude as aranhas das Ruínas."',
          voice: 'narrator',
          choices: [
            {
              label: 'Rosquinha Aranha (7G)',
              triggerAction: 'buy_spider_donut',
            },
            {
              label: 'Cidra de Aranha (18G)',
              triggerAction: 'buy_spider_cider',
            },
            {
              label: 'Sair',
              reply: [
                {
                  text: '* Pequenas aranhas acenam timidamente da sombra.',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];

    case 'pickup_faded_ribbon':
      return [
        {
          text: '* Você encontrou uma Fita Desbotada! (+3 DEF quando equipada no menu ITEM).',
          voice: 'narrator',
          onCompleteAction: 'collect_faded_ribbon',
        },
      ];

    case 'pickup_toy_knife':
      return [
        {
          text: '* Você encontrou uma Faca de Brinquedo! (+3 ATK quando equipada no menu ITEM).',
          voice: 'narrator',
          onCompleteAction: 'collect_toy_knife',
        },
        {
          text: '* De plástico. Sério? Bem... ainda é melhor que um graveto velho.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'interact_push_rock':
      if (flags.rockPushed) {
        return [
          {
            text: '* A pedra agora está firme no lugar, abrindo passagem pela ponte.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Uma pedra pesada bloqueia parte da passagem estreita.',
          voice: 'narrator',
          choices: [
            {
              label: 'Empurrar a pedra',
              triggerAction: 'push_rock_aside',
            },
            {
              label: 'Deixar quieto',
            },
          ],
        },
      ];

    case 'interact_napstablook':
      return [
        {
          text: '* zzzzz... zzzzz... (será que ela já foi embora...)',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
        {
          text: '* ah... desculpa... eu estava só deitado no chão me sentindo um lixo... pode tentar passar por cima se quiser...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
          onCompleteAction: 'start_napstablook_battle',
        },
      ];

    case 'pull_lever_a':
      return [
        {
          text: flags.perspectiveLeverA
            ? '* A alavanca oeste já está puxada.'
            : '* Você puxou a alavanca oeste! Um portão de espinhos estala à distância.',
          voice: 'narrator',
          onCompleteAction: flags.perspectiveLeverA ? undefined : 'activate_lever_a',
        },
      ];

    case 'pull_lever_b':
      return [
        {
          text: flags.perspectiveLeverB
            ? '* A alavanca leste já está puxada.'
            : '* Você puxou a alavanca leste! Os espinhos do portão norte cedem.',
          voice: 'narrator',
          onCompleteAction: flags.perspectiveLeverB ? undefined : 'activate_lever_b',
        },
      ];

    case 'sign_perspective':
      return [
        {
          text: '* "Duas alavancas guardam o caminho para o lar. Uma à esquerda das sombras, outra ao sul das folhas."',
          voice: 'narrator',
        },
      ];

    case 'toriel_courtyard_arrival':
      return [
        {
          text: '* Toriel corre pelo pátio ao ver você se aproximar.',
          voice: 'narrator',
        },
        {
          text: '* Graças aos céus! Você chegou! Eu... eu fiquei olhando pela janela o tempo todo.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
        {
          text: '* Oh, olhe para mim falando sem parar... você deve estar cansada. Entre, preparei um quarto e uma torta quente para você.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          onCompleteAction: 'mark_courtyard_arrived',
        },
      ];

    case 'inspect_dead_tree':
      return [
        {
          text: '* Uma velha árvore sem vida, cujas folhas vermelhas nunca terminam de cair.',
          voice: 'narrator',
        },
      ];

    case 'save_point_courtyard':
      return [
        {
          text: '* Uma casa acolhedora brilha logo adiante. A determinação aquece seu peito. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'inspect_fireplace':
      return [
        {
          text: '* O fogo estala calmamente. Não queima quando você chega perto.',
          voice: 'narrator',
        },
      ];

    case 'inspect_bookshelf':
      return [
        {
          text: '* Enciclopédias sobre caracóis, livros de botânica e... um diário com páginas arrancadas.',
          voice: 'narrator',
        },
      ];

    case 'inspect_chair':
      return [
        {
          text: '* Uma poltrona confortável. Um livro de receitas está marcado com uma folha seca.',
          voice: 'narrator',
        },
      ];

    case 'inspect_stove':
      return [
        {
          text: '* Um fogão bem cuidado. Ainda exala o aroma doce de canela e caramelo.',
          voice: 'narrator',
        },
      ];

    case 'inspect_fridge':
      return [
        {
          text: '* Cheia de ingredientes de torta, manteiga e... alguns caramujos embalados cuidadosamente.',
          voice: 'narrator',
        },
      ];

    case 'inspect_sink':
      return [
        {
          text: '* Pelos brancos no ralo da pia. Tudo limpo até demais.',
          voice: 'narrator',
        },
      ];

    case 'inspect_pie_table':
      return [
        {
          text: '* Uma torta inteira recém-assada esfria sobre a mesa.',
          voice: 'narrator',
        },
      ];

    case 'inspect_bedroom_books':
      return [
        {
          text: '* Livros infantis antigos, alguns com nomes apagados na contracapa.',
          voice: 'narrator',
        },
        {
          text: '* ...Não precisa ficar remexendo em tudo aqui dentro.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'interact_bed':
      return [
        {
          text: '* Um quarto silencioso, com lençóis limpos e um cobertor quente. Deseja descansar um pouco?',
          voice: 'narrator',
          choices: [
            {
              label: 'Dormir',
              triggerAction: 'sleep_in_bed',
            },
            {
              label: 'Ainda não',
            },
          ],
        },
      ];

    case 'talk_toriel_home': {
      return [
        {
          text: '* Você gosta daqui, minha criança? Há tanto para fazermos juntas. Posso te ensinar história, culinária, leitura...',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          choices: [
            {
              label: 'Conversar sobre a casa',
              reply: [
                {
                  text: '* Faz tanto tempo desde que ouvi passos pequenos neste corredor. Às vezes o silêncio daqui pesa demais.',
                  speaker: 'Toriel',
                  portrait: 'toriel_sad',
                  voice: 'toriel',
                },
                {
                  text: '* Mas você está segura aqui comigo. Eu prometo.',
                  speaker: 'Toriel',
                  portrait: 'toriel_warm',
                  voice: 'toriel',
                },
              ],
            },
            {
              label: 'Quando posso ir para casa?',
              reply: [
                {
                  text: '* ...O quê?',
                  speaker: 'Toriel',
                  portrait: 'toriel_shocked',
                  voice: 'toriel',
                },
                {
                  text: '* Aqui É a sua casa agora, criança. Lá fora... lá fora ninguém vai te poupar. Não como eu.',
                  speaker: 'Toriel',
                  portrait: 'toriel_anxious',
                  voice: 'toriel',
                },
                {
                  text: '* ...Espere aqui. Eu tenho que fazer uma coisa. Não me siga.',
                  speaker: 'Toriel',
                  portrait: 'toriel_sad',
                  voice: 'toriel',
                  onCompleteAction: 'toriel_leave_to_basement',
                },
              ],
            },
          ],
        },
      ];
    }

    case 'basement_warning_1':
      return [
        {
          text: '* Você ainda está me seguindo... por favor, volte lá para cima.',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* Você não entende o que há depois dessa porta. Eu já falhei antes. Não posso falhar de novo.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
      ];

    case 'basement_warning_2':
      return [
        {
          text: '* Cada criança humana que desceu até aqui... todas partiram por esse corredor.',
          speaker: 'Toriel',
          portrait: 'toriel_sad',
          voice: 'toriel',
        },
        {
          text: '* O rei... ele tomará sua ALMA. E eu não consigo assistir a isso acontecer outra vez.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
      ];

    case 'basement_warning_3':
      return [
        {
          text: '* ...Você é tão teimosa quanto eles eram. Muito bem.',
          speaker: 'Toriel',
          portrait: 'toriel_determined',
          voice: 'toriel',
        },
        {
          text: '* Se você realmente deseja sair, terá que me provar que consegue sobreviver.',
          speaker: 'Toriel',
          portrait: 'toriel_sad',
          voice: 'toriel',
        },
      ];

    case 'save_point_exit':
      return [
        {
          text: '* A grande porta para o restante do Subterrâneo está diante de você. Progresso salvo!',
          voice: 'narrator',
          onCompleteAction: 'save_game',
        },
      ];

    case 'toriel_final_confrontation':
      if (flags.killsCount >= 3) {
        return [
          {
            text: '* ...Você chegou até o fim das Ruínas, criança. Mas... há poeira nas suas mangas.',
            speaker: 'Toriel',
            portrait: 'toriel_shocked',
            voice: 'toriel',
          },
          {
            text: '* Eu não entendo o que te assustou lá atrás, mas não posso deixar você sair ferindo quem encontrar pelo caminho.',
            speaker: 'Toriel',
            portrait: 'toriel_anxious',
            voice: 'toriel',
          },
          {
            text: '* Se insiste em atravessar esta porta... terá que passar por mim primeiro!',
            speaker: 'Toriel',
            portrait: 'toriel_determined',
            voice: 'toriel',
            onCompleteAction: 'start_toriel_boss_battle',
          },
        ];
      }
      return [
        {
          text: '* Você chegou até o fim das Ruínas, minha criança.',
          speaker: 'Toriel',
          portrait: 'toriel_sad',
          voice: 'toriel',
        },
        {
          text: '* Não posso deixá-la ir para a morte certa. Mesmo que isso me quebre por dentro, eu preciso impedir você.',
          speaker: 'Toriel',
          portrait: 'toriel_anxious',
          voice: 'toriel',
        },
        {
          text: '* Prove para mim que é forte o suficiente para sobreviver lá fora!',
          speaker: 'Toriel',
          portrait: 'toriel_determined',
          voice: 'toriel',
          onCompleteAction: 'start_toriel_boss_battle',
        },
      ];

    case 'flowey_chapter_epilogue': {
      const route = getStoryRouteTone(flags);
      if (flags.torielOutcome === 'killed' && (route === 'genocide' || flags.killsCount >= 3)) {
        return [
          {
            text: '* ...Você não hesitou nem um segundo. Limpou os corredores inteiros e derrubou até a Toriel.',
            speaker: 'Flowey',
            portrait: 'flowey_wicked',
            voice: 'flowey',
          },
          {
            text: '* H-haha... brilhante! Era isso que eu queria ver... né? Então por que minhas pétalas estão tremendo de medo?!',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
          },
          {
            text: '* Escuta... lá fora existem dois irmãos em Snowdin que não estavam no meu roteiro antigo. Se você continuar desse jeito, nem eu vou ficar no seu caminho.',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            onCompleteAction: 'finish_chapter_1',
          },
        ];
      }
      if (flags.torielOutcome === 'killed') {
        return [
          {
            text: '* Hahaha! Uau. Você poupou alguns monstros perdidos e mesmo assim derrubou a própria Toriel?',
            speaker: 'Flowey',
            portrait: 'flowey_wicked',
            voice: 'flowey',
          },
          {
            text: '* ...Espera. Por que minhas folhas estão tremendo? Ela mereceu! Ninguém aqui precisa de misericórdia...',
            speaker: 'Flowey',
            portrait: 'flowey_hesitant',
            voice: 'flowey',
            glitch: true,
          },
          {
            text: '* Só tome cuidado, Frisk. Esse mundo rachado esconde coisas lá fora que nem você lembra mais.',
            speaker: 'Flowey',
            portrait: 'flowey_smug',
            voice: 'flowey',
            onCompleteAction: 'finish_chapter_1',
          },
        ];
      }
      if (flags.killsCount > 0) {
        return [
          {
            text: '* Que interessante... você poupou a Toriel com um sorriso doce, mas deixou poeira escondida lá atrás nos corredores.',
            speaker: 'Flowey',
            portrait: 'flowey_smug',
            voice: 'flowey',
          },
          {
            text: '* Nem santa, nem monstro completo. Vamos ver quanto tempo essa contradição dura quando você cruzar a neve lá fora.',
            speaker: 'Flowey',
            portrait: 'flowey_wicked',
            voice: 'flowey',
            onCompleteAction: 'finish_chapter_1',
          },
        ];
      }
      return [
        {
          text: '* Que fofo. Você realmente poupou todo mundo e até a velha cabra, igualzinho aos velhos tempos.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text: '* Acha mesmo que vai conseguir o seu final feliz de novo? Aqui? Depois do que fizemos?',
          speaker: 'Flowey',
          portrait: 'flowey_wicked',
          voice: 'flowey',
        },
        {
          text: '* ...Eu podia te matar agora mesmo e pegar sua alma... ...Então por que... por que eu ainda estou só olhando?',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
          glitch: true,
        },
        {
          text: '* Nos vemos lá fora, Frisk. Vamos ver quanto tempo sua paciência aguenta desta vez.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
          onCompleteAction: 'finish_chapter_1',
        },
      ];
    }

    default:
      return [{ text: '* ...', voice: 'narrator' }];
  }
}
