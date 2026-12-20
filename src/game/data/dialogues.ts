import { judgementHistory } from '../judgement';
import { routeScene } from '../routeScenes';
import { routeDialogue } from '../routes';
import { getStoryRouteTone } from '../rules';
import { withMemory } from '../polish';
import { DialogueLine, StoryFlags } from '../types';
import { getSnowdinEventDialogue } from './snowdinDialogues';
import { getWaterfallEventDialogue } from './waterfallDialogues';
import { getHotlandEventDialogue } from './hotlandDialogues';
import { getHotlandV35EventDialogue } from './hotlandV35Dialogues';
import { getNewHomeEventDialogue } from './newHomeDialogues';
import { getPacifistEndingEventDialogue } from './pacifistEndingDialogues';
import { getVilaFdsEventDialogue } from './vilaFdsDialogues';
import {
  countSparedVilaResidents,
  getRuinsCracksExaminedCount,
  getTorielFlavorLabel,
  getTorielFlavorTitle,
} from '../vilaFds';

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
  const pacifistEnding = getPacifistEndingEventDialogue(eventId, flags);
  if (pacifistEnding) return pacifistEnding;

  const newHome = getNewHomeEventDialogue(eventId, flags);
  if (newHome) return newHome;

  const snowdin = getSnowdinEventDialogue(eventId, flags);
  if (snowdin) return snowdin;

  const waterfall = getWaterfallEventDialogue(eventId, flags);
  if (waterfall) return waterfall;

  const hotlandV35 = getHotlandV35EventDialogue(eventId, flags);
  if (hotlandV35) return hotlandV35;

  const hotland = getHotlandEventDialogue(eventId, flags);
  if (hotland) return hotland;

  const vilaFds = getVilaFdsEventDialogue(eventId, flags);
  if (vilaFds) return vilaFds;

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
          text: flags.startFlowersExamined
            ? '* As flores douradas continuam macias sob seus pés, iluminadas por um facho vindo de cima.'
            : '* Um canteiro de flores douradas. As pétalas parecem estranhamente intactas.',
          voice: 'narrator',
          onCompleteAction: flags.startFlowersExamined ? undefined : 'mark_start_flowers_examined',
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
          text: flags.ruinsCrackSecretFound
            ? '* Agora você reconhece o timbre silencioso dela. Parece a mesma fissura que guardava aquela câmara escondida.'
            : '* Há um leve fluxo de ar frio subindo por dentro da pedra, quase como se ela respirasse.',
          voice: 'narrator',
        },
        {
          text: '* Que estranho. Eu não me lembro dessa fissura aqui antes. ...Enfim, não fique encarando o chão.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
          onCompleteAction: 'mark_crack_start_seen',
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
      const cracksSeen = getRuinsCracksExaminedCount(flags);
      if (route === 'genocide' || flags.killsCount >= 3) {
        return [
          {
            text: '* Ribbit... (O-os corredores ficaram silenciosos demais... e eu ainda nem terminei de conferir as placas...)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (Por favor... só siga em frente.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.killsCount > 0) {
        return [
          {
            text: '* Ribbit... (Eu anotei os nomes de todo mundo que mora aqui, mas alguém faltou na chamada da manhã.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (Você... não viu ninguém virando poeira perto dos pilares, né?)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.vilaFdsVisited && flags.myLadyChainUnlocked) {
        return [
          {
            text: '* Ribbit! (Você destrancou o portão da Toriel! Minha lista de pendências das Ruínas finalmente está quase zerada!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.ruinsPillarsSolved) {
        return [
          {
            text: '* Ribbit, ribbit! (Você abriu o Salão dos Pilares? Que organização! Nem precisei refazer o mapa de sinalização!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (Se encontrar um caminho de pedras a oeste do pátio, é a Vila FDS. Todo mundo adora uma visita educada.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (cracksSeen >= 2) {
        return [
          {
            text: '* Ribbit... (Você também andou contando aquelas rachaduras violetas? Eu reportei três vezes para a Toriel, mas nenhuma cola resolve!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.torielPhoneReceived && seen > 0) {
        return [
          {
            text: '* Ribbit! (A Toriel te entregou aquele telefone antigo? Ótimo! Ela sempre esquece de avisar quando o corredor da frente esfria.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (E se você resolver um encontro sem brigar, o nome fica dourado! Eu treino esse aviso toda terça.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.switchesSolved && flags.dummyDone && seen > 0) {
        return [
          {
            text: '* Ribbit, ribbit! (Ah, você voltou! Os interruptores e o boneco estão impecáveis hoje!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (Quando o nome de um monstro ficar dourado, POUPAR resolve tudo sem bagunçar o piso!)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ribbit, ribbit. (Com licença, humana! Sou o responsável extraoficial pela ordem deste corredor.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
        {
          text: '* (Toriel anda muito preocupada ultimamente — ela confere cada corredor duas vezes para ter certeza de que nenhuma armadilha está solta.)',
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

    case 'talk_froggit_2': {
      const route = getStoryRouteTone(flags);
      const sparedResidents = countSparedVilaResidents(flags);
      const cracksSeen = getRuinsCracksExaminedCount(flags);
      if (route === 'genocide' || flags.killsCount >= 3) {
        return [
          {
            text: '* Ribbit. (Silêncio demais na praça. A gente percebe quando alguém para de ouvir as folhas.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.killsCount > 0) {
        return [
          {
            text: '* Ribbit. (Amarelo significa misericórdia. Nem sempre o pessoal lembra dessa cor depois que a primeira luta começa.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.ruinsCrackSecretFound) {
        return [
          {
            text: '* Ribbit. (Senti um arrepio quando aquela pedra lá pro norte suspirou. Alguns segredos ficam melhor quando a gente só acena e segue.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (flags.vilaFdsVisited && sparedResidents >= 2) {
        return [
          {
            text: `* Ribbit. (O pessoal da Vila FDS comentou sobre você. ${sparedResidents} vizinhos sorrindo no mesmo dia... é quase recorde por aqui.)`,
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if ((flags.spiderPurchaseCount ?? 0) > 0) {
        return [
          {
            text: '* Ribbit. (Cheiro de rosquinha de aranha. Dá pra julgar o caráter de alguém pelo tanto que essa pessoa apoia as pequenas padarias subterrâneas.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
          {
            text: '* (E caso tenha esquecido: nome AMARELO em batalha significa POUPAR.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      if (cracksSeen >= 1) {
        return [
          {
            text: '* Ribbit. (Olhando as rachaduras, né? Elas gostam de atenção... talvez até demais. Mas o que importa agora: nome AMARELO significa POUPAR.)',
            speaker: 'Froggit',
            portrait: 'froggit',
            voice: 'monster',
          },
        ];
      }
      return [
        {
          text: '* Ribbit. (Todo mundo dá conselho sobre como lutar. Eu prefiro observar como as folhas caem.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
        {
          text: '* (Se o nome de um monstro ficar AMARELO em batalha, significa que você pode POUPAR ele. Use [AGIR] para ouvir antes de decidir.)',
          speaker: 'Froggit',
          portrait: 'froggit',
          voice: 'monster',
        },
      ];
    }

    case 'inspect_plaza_crack':
      return [
        {
          text: '* Uma fissura violeta atravessa o ladrilho, zumbindo baixinho como uma TV fora do ar.',
          voice: 'narrator',
          glitch: true,
        },
        {
          text: flags.ruinsCrackSecretFound
            ? '* O eco dela responde ao cristal que você tocou na câmara secreta — como se duas metades ainda se lembrassem uma da outra.'
            : '* Perto da borda, um risco fino aponta vagamente para o norte, em direção ao Salão dos Pilares.',
          voice: 'narrator',
        },
        {
          text: '* Não toque nisso. Esse mundo já está costurado com fita adesiva o bastante.',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
          onCompleteAction: 'mark_crack_plaza_seen',
        },
      ];

    case 'interact_spider_bake_sale': {
      const route = getStoryRouteTone(flags);
      const purchases = flags.spiderPurchaseCount ?? 0;
      if (route === 'genocide') {
        return [
          {
            text: '* A teia está imóvel e vazia. Um bilhetinho tremido diz apenas: "Fechado. Desculpe."',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text:
            purchases > 0
              ? '* As aranhas agitam as patinhas empolgadas ao reconhecer você! "Venda de Doces das Aranhas — cliente fiel!"'
              : '* Uma teia acolhedora estendida na parede: "Venda de Doces das Aranhas! Ajude as aranhas das Ruínas."',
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
              label: 'Conversar com as aranhas',
              reply: [
                {
                  text: '* Pequenas aranhas batem patinhas num ritmo animado. Uma delas levanta um cartaz minúsculo feito de folha seca: "OBRIGADA POR VISITAR!"',
                  voice: 'narrator',
                  onCompleteAction: 'mark_spider_talked',
                },
                {
                  text: purchases > 0
                    ? '* "Todo o lucro ajuda a mandar recados para nossas irmãs lá embaixo, em Hotland!"'
                    : '* Parece que cada moeda ajuda a manter o pequeno forno de teia aceso aqui nas Ruínas.',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Examinar a teia',
              reply: flags.spiderWebSecretFound
                ? [
                    {
                      text: '* A teia brilha com um fio dourado bem cuidado — o presente das aranhas agradecidas continua ali como lembrança.',
                      voice: 'narrator',
                    },
                  ]
                : purchases > 0
                ? [
                    {
                      text: '* Atrás do cantinho da teia, as aranhas deixaram um pequeno fio dourado enrolando 5G como troco especial de agradecimento!',
                      voice: 'narrator',
                      onCompleteAction: 'collect_spider_web_secret',
                    },
                  ]
                : [
                    {
                      text: '* Fios surpreendentemente limpos e organizados em prateleiras. No canto, um bilhetinho: "Clientes gentis sempre ganham um sorriso — e talvez um brinde."',
                      voice: 'narrator',
                    },
                  ],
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
    }

    case 'pickup_faded_ribbon':
      return [
        {
          text: '* Você encontrou uma Fita Desbotada! (+3 DEF quando equipada no menu ITENS).',
          voice: 'narrator',
          onCompleteAction: 'collect_faded_ribbon',
        },
      ];

    case 'pickup_toy_knife':
      return [
        {
          text: '* Você encontrou uma Faca de Brinquedo! (+3 ATK quando equipada no menu ITENS).',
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

    case 'sign_ruins_leaf':
      return [
        {
          text: '* Uma placa antiga meio coberta de folhas secas: "O caminho de outono lembra a ordem do vento: Norte, Leste, Sul, e por fim o Centro."',
          voice: 'narrator',
        },
      ];

    case 'leaf_rune_north':
      return [{ text: '* Você pisa sobre a runa oculta do Norte. O vento move as folhas com um som suave.', voice: 'narrator', onCompleteAction: 'step_leaf_north' }];
    case 'leaf_rune_east':
      return [{ text: '* Você toca a runa oculta do Leste. Um estalo quente ecoa sob as pedras.', voice: 'narrator', onCompleteAction: 'step_leaf_east' }];
    case 'leaf_rune_south':
      return [{ text: '* Você acende a runa oculta do Sul. Quase todas as folhas brilham agora.', voice: 'narrator', onCompleteAction: 'step_leaf_south' }];
    case 'leaf_rune_center':
      return [{ text: '* Você toca a runa do Centro.', voice: 'narrator', onCompleteAction: 'step_leaf_center' }];

    case 'ruins_toriel_call_1':
      return [
        {
          text: '* *Ring... ring...* — É a Toriel!',
          voice: 'narrator',
        },
        {
          text: '* Ah, minha criança... desculpe ligar de novo! Eu só estava... bem, conferindo se o vento dessas salas não está frio demais para você.',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* Quando for passar pelas folhas vermelhas, não tenha pressa. E... se gostar de canela ou de caramelo, eu gostaria muito de saber depois.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          choices: [
            {
              label: 'Canela!',
              reply: [
                {
                  text: '* Canela! Ótima escolha... faz tempo que eu não encho a casa inteira com esse cheiro. Obrigada por me contar, querida.',
                  speaker: 'Toriel',
                  portrait: 'toriel_warm',
                  voice: 'toriel',
                  onCompleteAction: 'mark_toriel_call_1_cinnamon',
                },
              ],
            },
            {
              label: 'Caramelo!',
              reply: [
                {
                  text: '* Caramelo! Prometo não deixar queimar no forno dessa vez — eu fico distraída vigiando o corredor. *Click!*',
                  speaker: 'Toriel',
                  portrait: 'toriel_warm',
                  voice: 'toriel',
                  onCompleteAction: 'mark_toriel_call_1_butterscotch',
                },
              ],
            },
          ],
        },
      ];

    case 'sign_ruins_pillars':
      return [
        {
          text: '* "Os três pilares antigos guardam a sombra da saída. Procure os interruptores escondidos atrás da pedra: azul, vermelho e verde."',
          voice: 'narrator',
        },
      ];

    case 'inspect_ruins_pillar_1':
      return [{ text: '* Um pilar de pedra úmida. Há marcas de garras antigas e poeira púrpura na base.', voice: 'narrator' }];
    case 'inspect_ruins_pillar_2':
      return [{ text: '* A luz que atravessa a fenda do teto desenha uma flor dourada neste pilar.', voice: 'narrator' }];
    case 'inspect_ruins_pillar_3':
      return [{ text: '* Alguém rabiscou um coração pequeno na pedra, mas os cantos já estão gastos pelo tempo.', voice: 'narrator' }];
    case 'press_pillar_blue':
      return [{ text: '* Você encontra o interruptor azul atrás do pilar e o pressiona!', voice: 'narrator', onCompleteAction: 'press_pillar_blue' }];
    case 'press_pillar_red':
      return [{ text: '* Você pressiona o interruptor vermelho escondido na sombra!', voice: 'narrator', onCompleteAction: 'press_pillar_red' }];
    case 'press_pillar_green':
      return [{ text: '* Você aperta o interruptor verde coberto de musgo!', voice: 'narrator', onCompleteAction: 'press_pillar_green' }];
    case 'inspect_ruins_pillars_crack': {
      const otherCracks = (flags.crackStartSeen ? 1 : 0) + (flags.crackPlazaSeen ? 1 : 0);
      const canEnter = otherCracks >= 1 || Number(flags['seen_inspect_ruins_pillars_crack'] ?? 0) > 0 || flags.ruinsCrackSecretFound;
      if (canEnter) {
        return [
          {
            text: '* A fenda na parede vibra em sintonia com as outras rachaduras que você encontrou. Por um segundo, ela se abre o bastante para uma criança passar.',
            voice: 'narrator',
            glitch: true,
            onCompleteAction: 'mark_crack_pillars_seen',
            choices: [
              {
                label: 'Atravessar a fenda',
                triggerAction: 'enter_crack_chamber',
              },
              {
                label: 'Recuar por enquanto',
                reply: [
                  {
                    text: '* Você dá um passo para trás. A fenda continua pulsando suavemente na pedra.',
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
          text: '* A fenda na parede respira um ar silencioso demais... mas ainda está selada.',
          voice: 'narrator',
          onCompleteAction: 'mark_crack_pillars_seen',
        },
        {
          text: '* Talvez outras rachaduras nas Ruínas estejam ligadas a esta. Ou vale a pena tentar de novo depois.',
          voice: 'narrator',
        },
      ];
    }

    case 'ruins_toriel_call_2':
      return [
        {
          text: '* *Ring... ring...*',
          voice: 'narrator',
        },
        {
          text: '* ...Não se assuste se eu parecer inquieta hoje. Eu perdi muita coisa antes de você cair aqui, e ouvir sua voz pelo telefone ajuda meu coração a desacelerar.',
          speaker: 'Toriel',
          portrait: 'toriel_worried',
          voice: 'toriel',
        },
        {
          text: '* Já estou chegando perto da árvore grande da casa. Espere só mais um pouquinho por mim, está bem? *Click!*',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          onCompleteAction: 'mark_toriel_call_2',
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

    case 'toriel_courtyard_arrival': {
      const flavor = getTorielFlavorLabel(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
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
          text: hasFlavor
            ? `* Oh, olhe para mim falando sem parar... você deve estar cansada. Entre, preparei um quarto e uma torta quente de ${flavor} especialmente para você.`
            : '* Oh, olhe para mim falando sem parar... você deve estar cansada. Entre, preparei um quarto e uma torta quente para você.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          onCompleteAction: 'mark_courtyard_arrived',
        },
      ];
    }

    case 'inspect_courtyard_vila_sign':
      return [
        {
          text: '* Uma placa de madeira gasta aponta para o oeste: "Vila FDS — lar dos vizinhos das Ruínas e da nossa hospedeira mais insistente."',
          voice: 'narrator',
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

    case 'inspect_bookshelf': {
      const flavor = getTorielFlavorLabel(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
      return [
        {
          text: '* Enciclopédias sobre caracóis, livros de botânica, um álbum antigo com fotos raspadas e... um diário com páginas arrancadas.',
          voice: 'narrator',
        },
        {
          text: hasFlavor
            ? `* Há uma receita de torta de ${flavor} escrita com letra cuidadosa numa folha solta: "Para quando ela voltar a sorrir."`
            : '* Há uma receita de torta de caramelo escrita com letra cuidadosa numa folha solta: "Para quando ela voltar a sorrir."',
          voice: 'narrator',
        },
      ];
    }

    case 'inspect_chair':
      return [
        {
          text: '* Uma poltrona confortável. Um livro de receitas está marcado com uma folha seca.',
          voice: 'narrator',
        },
      ];

    case 'inspect_stove': {
      const flavor = getTorielFlavorLabel(flags);
      return [
        {
          text: `* Um fogão bem cuidado. Ainda exala o aroma doce de ${flavor}.`,
          voice: 'narrator',
        },
      ];
    }

    case 'inspect_fridge': {
      const flavor = getTorielFlavorLabel(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
      return [
        {
          text: hasFlavor
            ? `* Cheia de ingredientes de torta, bastante ${flavor}, potes de geleia rotulados à mão e... alguns caramujos embalados cuidadosamente.`
            : '* Cheia de ingredientes de torta, manteiga, potes de geleia rotulados à mão e... alguns caramujos embalados cuidadosamente.',
          voice: 'narrator',
        },
        {
          text: '* Na porta, um pequeno desenho infantil está preso com um ímã em forma de flor dourada.',
          voice: 'narrator',
        },
      ];
    }

    case 'inspect_sink':
      return [
        {
          text: '* Pelos brancos no ralo da pia. Tudo limpo até demais.',
          voice: 'narrator',
        },
      ];

    case 'inspect_pie_table': {
      const pieTitle = getTorielFlavorTitle(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
      return [
        {
          text: hasFlavor
            ? `* Uma ${pieTitle} inteira recém-assada esfria sobre a mesa. Toriel realmente lembrou do que você disse pelo telefone.`
            : '* Uma torta inteira recém-assada esfria sobre a mesa. O aroma quente faz você sentir que este lugar foi construído para abrigar corações cansados.',
          voice: 'narrator',
        },
      ];
    }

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

    case 'inspect_foyer_frame':
      return [
        {
          text: '* Uma moldura dourada com uma pintura antiga de flores douradas crescendo sob um céu que você não conhece.',
          voice: 'narrator',
        },
        {
          text: '* No cantinho inferior há uma assinatura quase apagada, coberta por anos de cuidado e pó de lareira.',
          voice: 'narrator',
        },
      ];

    case 'inspect_home_window':
      return [
        {
          text: '* Pela janela, a luz roxa das Ruínas entra suave e silenciosa. As folhas secas dançam perto do parapeito.',
          voice: 'narrator',
        },
      ];

    case 'inspect_flower_vase':
      return [
        {
          text: '* Um vaso de cerâmica cheio de flores douradas recém-trocadas. A água está limpa e fresca.',
          voice: 'narrator',
        },
      ];

    case 'inspect_home_lamp':
      return [
        {
          text: '* Um abajur de luz quente e âmbar. Parece que Toriel acende todos para a casa nunca parecer vazia.',
          voice: 'narrator',
        },
      ];

    case 'inspect_kitchen_pantry':
      return [
        {
          text: '* A despensa guarda potes de geleia de amora, farinha, açúcar mascavo, canela e uma lata escrita "COMIDA PARA CARACOIS".',
          voice: 'narrator',
        },
        {
          text: '* Na prateleira de baixo há uma pequena caixa de chocolate escondida atrás dos temperos. Quase vazia.',
          voice: 'narrator',
        },
        {
          text: '* ...Não se atreva a fechar a porta antes de olhar de novo.',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];

    case 'inspect_kitchen_window':
      return [
        {
          text: '* A janela da cozinha dá para uma fenda quente onde flores douradas conseguem crescer o ano inteiro.',
          voice: 'narrator',
        },
      ];

    case 'inspect_home_mirror':
      return [
        {
          text: '* Apesar de tudo, ainda é você.',
          voice: 'narrator',
        },
        ...(flags.killsCount >= 3
          ? [
              {
                text: '* ...É você, né?',
                speaker: 'Chara' as const,
                portrait: 'chara_cold' as const,
                voice: 'chara' as const,
              },
            ]
          : []),
      ];

    case 'inspect_hallway_painting':
      return [
        {
          text: '* Um quadro emoldurado de uma árvore vermelha com folhas caindo no outono. Alguém limpou o vidro recentemente.',
          voice: 'narrator',
        },
      ];

    case 'inspect_hallway_plant':
      return [
        {
          text: '* Um pequeno cacto em um vaso de barro. Ele parece perfeitamente feliz em não precisar de muita conversa.',
          voice: 'narrator',
        },
      ];

    case 'inspect_bedroom_wardrobe':
      return [
        {
          text: '* Há roupas de criança dobradas com cuidado — camisas listradas, suéteres quentes e um cachecol pequeno.',
          voice: 'narrator',
        },
        {
          text: '* Todas cheiram a sabão de lavanda e tempo guardado.',
          voice: 'narrator',
        },
      ];

    case 'inspect_toy_chest':
      return [
        {
          text: '* Um baú cheio de brinquedos antigos: carrinhos sem uma roda, blocos de madeira e um sapato gasto pequeno demais.',
          voice: 'narrator',
        },
        {
          text: '* Você fecha a tampa devagar para não fazer barulho demais no quarto.',
          voice: 'narrator',
        },
      ];

    case 'inspect_bedroom_crayons':
      return [
        {
          text: '* Ao lado do abajur há uma caixinha de giz de cera com quase todas as cores usadas até a metade. O amarelo é o mais curto.',
          voice: 'narrator',
        },
      ];

    case 'inspect_toriel_bed':
      return [
        {
          text: '* Uma cama grande de colcha roxa bem esticada. Claramente maior que a sua.',
          voice: 'narrator',
        },
        {
          text: '* Há um lenço dobrado no criado-mudo com o emblema antigo das Ruínas.',
          voice: 'narrator',
        },
      ];

    case 'inspect_toriel_diary': {
      const flavor = getTorielFlavorLabel(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
      return [
        {
          text: hasFlavor
            ? `* Um diário aberto na escrivaninha: "72 fatos sobre caracóis — Nota: separar mais ${flavor} para a próxima torta. Ela disse que prefere assim."`
            : '* Um diário aberto na escrivaninha: "72 fatos sobre caracóis — Nota: comprar mais canela antes que a criança acorde."',
          voice: 'narrator',
        },
        {
          text: '* Em uma página mais antiga, a tinta está manchada: "Prometi a mim mesma que não deixaria mais ninguém atravessar aquele portão sozinho."',
          voice: 'narrator',
        },
      ];
    }

    case 'inspect_toriel_cactus':
      return [
        {
          text: '* Ah, o cacto. O verdadeiro rei silencioso da casa.',
          voice: 'narrator',
        },
        {
          text: '* Ele ostenta uma florzinha rosa teimosa no topo.',
          voice: 'narrator',
        },
      ];

    case 'inspect_toriel_wardrobe':
      return [
        {
          text: '* Roupas roxas impecavelmente passadas, todas iguais, e um avental de cozinha pendurado na porta interna.',
          voice: 'narrator',
        },
      ];

    case 'inspect_toriel_family_frame':
      return [
        {
          text: '* Um retrato antigo guardado apenas neste quarto. Uma família de monstros e uma criança sorrindo cercadas de flores douradas.',
          voice: 'narrator',
        },
        {
          text: '* ...A moldura está rachada em um canto, mas ninguém teve coragem de jogá-la fora.',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];

    case 'inspect_garden_bench':
      return [
        {
          text: '* Um banco de madeira entre as flores douradas. Dá para sentir o calor tranquilo do jardim interno.',
          voice: 'narrator',
        },
      ];

    case 'inspect_watering_can':
      return [
        {
          text: '* Um regador verde-água ainda úmido por dentro. Toriel cuida dessas flores todos os dias.',
          voice: 'narrator',
        },
      ];

    case 'inspect_garden_plaque':
      return [
        {
          text: '* Uma pequena placa de pedra: "Para que quem cair aqui encontre algo doce antes de lembrar o frio lá de fora."',
          voice: 'narrator',
        },
      ];

    case 'inspect_garden_secret':
      if (flags.torielHomeSecretFound) {
        return [
          {
            text: '* Apenas as flores douradas balançam suavemente sob a luz quente do jardim.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Escondido entre as flores douradas, você encontra um pequeno saquinho bordado com moedas antigas e um bilhete dobrado.',
          voice: 'narrator',
        },
        {
          text: '* "Se algum dia você quiser ver o céu de novo, leve isso para uma refeição quente pelo caminho. — T."',
          voice: 'narrator',
        },
        {
          text: '* Seu HP foi totalmente restaurado e você encontrou 15G!',
          voice: 'narrator',
          onCompleteAction: 'discover_toriel_garden_secret',
        },
      ];

    case 'inspect_basement_plaque_1':
      return [
        {
          text: '* Uma marcação antiga na parede de pedra: "AQUI TERMINA O REFÚGIO. ALÉM DO PORTÃO, A LEI DO REI VIGORA."',
          voice: 'narrator',
        },
      ];

    case 'inspect_basement_plaque_2':
      return [
        {
          text: '* Pequenos riscos feitos na rocha em diferentes alturas. Alguém costumava contar os passos de quem ia embora.',
          voice: 'narrator',
        },
      ];

    case 'talk_toriel_home': {
      const exploredHouse = Boolean(
        flags['seen_inspect_toriel_diary'] ||
          flags['seen_inspect_garden_bench'] ||
          flags['seen_inspect_home_mirror'] ||
          flags.torielHomeSecretFound
      );
      const flavor = getTorielFlavorLabel(flags);
      const hasFlavor = flags.torielFlavorChoice === 'cinnamon' || flags.torielFlavorChoice === 'butterscotch';
      return [
        {
          text: exploredHouse
            ? '* Vejo que você já andou explorando cada cantinho da casa, minha criança. Gostou do jardim interno? É o lugar mais calmo que eu conheço.'
            : '* Você gosta daqui, minha criança? Há tanto para fazermos juntas. Explore a cozinha, o corredor dos quartos e o jardim quando quiser.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          choices: [
            {
              label: 'Conversar sobre a casa',
              reply: [
                {
                  text: hasFlavor
                    ? `* Faz tanto tempo desde que ouvi passos pequenos neste corredor. Até o aroma de ${flavor} na cozinha pareceu mais vivo hoje.`
                    : '* Faz tanto tempo desde que ouvi passos pequenos neste corredor. Às vezes o silêncio daqui pesa demais.',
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
              label: 'Ouvir fato sobre caracóis',
              reply: [
                {
                  text: '* Oh! Você realmente quer ouvir? Sabia que alguns caracóis podem dormir por até três anos seguidos se o clima estiver frio demais?',
                  speaker: 'Toriel',
                  portrait: 'toriel_warm',
                  voice: 'toriel',
                },
                {
                  text: '* Eu sempre quis ensinar isso para alguém que não bocejasse no primeiro minuto!',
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

    case 'inspect_ruins_mosaic_plaque':
      return [
        {
          text: '* "Mosaico dos Primeiros Dias: Primeiro acorda o Sol (Oeste), depois a Lua (Leste), e por fim a Estrela (Sul) para revelar o presente das Ruínas."',
          voice: 'narrator',
        },
      ];
    case 'touch_mosaic_sun':
      return [
        {
          text: flags.ruinsMosaicSun
            ? '* A runa do Sol já irradia um calor dourado suave.'
            : '* Você toca a runa do Sol! Uma luz âmbar percorre o mosaico.',
          voice: 'narrator',
          onCompleteAction: flags.ruinsMosaicSun ? undefined : 'mosaic_step_sun',
        },
      ];
    case 'touch_mosaic_moon':
      return [
        {
          text: flags.ruinsMosaicMoon
            ? '* A runa da Lua brilha em tom prateado calmo.'
            : flags.ruinsMosaicSun
              ? '* Você toca a runa da Lua! Um acorde prateado ecoa pela câmara.'
              : '* A Lua permanece adormecida. A placa diz para acordar o Sol primeiro!',
          voice: 'narrator',
          onCompleteAction: flags.ruinsMosaicSun && !flags.ruinsMosaicMoon ? 'mosaic_step_moon' : undefined,
        },
      ];
    case 'touch_mosaic_star':
      return [
        {
          text: flags.ruinsMosaicSolved
            ? '* A Estrela cintila em paz — o enigma do mosaico está completo!'
            : flags.ruinsMosaicSun && flags.ruinsMosaicMoon
              ? '* Você toca a Estrela! O mosaico inteiro resplandece e revela um doce brilhante!'
              : '* Nada acontece ainda. Acorde o Sol e a Lua antes da Estrela.',
          voice: 'narrator',
          onCompleteAction:
            flags.ruinsMosaicSun && flags.ruinsMosaicMoon && !flags.ruinsMosaicSolved
              ? 'mosaic_step_star'
              : undefined,
        },
      ];
    case 'pickup_ruins_mosaic_reward':
      return [
        {
          text: '* Você encontrou uma Torta-Doce das Ruínas escondida no mosaico! (+1 Doce de Monstro e +35G)',
          voice: 'narrator',
          onCompleteAction: 'collect_ruins_mosaic_reward',
        },
      ];

    default:
      return [{ text: '* ...', voice: 'narrator' }];
  }
}
