import { isTruePacifistEnding } from '../pacifistEnding';
import { DialogueLine, StoryFlags } from '../types';

/**
 * V3.7 True Pacifist ending dialogues (The End corridor & expanded post-game cast).
 * Kept in its own module so src/game/data/newHomeDialogues.ts remains byte-for-byte
 * identical to the protected Blue Genocida baseline.
 */
export function getPacifistEndingEventDialogue(
  eventId: string,
  flags: StoryFlags
): DialogueLine[] | null {
  if (eventId === 'the_end_arrival' && isTruePacifistEnding(flags)) {
    return [
      {
        text: '* O corredor se abre em um silêncio dourado quase absoluto. Não há flores douradas aqui — apenas a luz macia descendo sobre o mármore quieto.',
        voice: 'narrator',
      },
      {
        text: '* Tudo o que trouxe você até este instante respira devagar. Diante de você, logo adiante, está a Barreira.',
        voice: 'narrator',
      },
    ];
  }

  if (eventId === 'save_the_end' && isTruePacifistEnding(flags)) {
    return [
      {
        text: '* A luz dourada de "The End" envolve você em paz. Todos os seus amigos acreditam no que vem a seguir. Progresso salvo!',
        voice: 'narrator',
        onCompleteAction: 'save_game',
      },
    ];
  }

  if (!flags.postGameUnlocked) {
    return null;
  }

  switch (eventId) {
    case 'talk_postgame_toriel':
      return [
        {
          text: flags.blueTorielMet
            ? '* Conhecer o jovem Blue pessoalmente depois de tantas piadas atrás da porta aqueceu tanto o meu coração... Obrigada por unir todos nós, minha pequena.'
            : '* Meu coração ainda parece leve demais para acreditar... Obrigada por nunca desistir de nenhum de nós, minha pequena.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
        {
          text: '* Quando estiver pronta para sair para a superfície, estaremos esperando lá fora junto ao horizonte.',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
        },
      ];

    case 'talk_postgame_blue':
      return [
        {
          text: flags.blueTorielMet
            ? '* ...é. conhecer a toriel ao vivo foi bem diferente de falar com uma porta. ela já me ameaçou de torta e hora de dormir em menos de cinco minutos.'
            : '* ...olha só, pirralha. a gente conseguiu mesmo quebrar esse ciclo maldito de resets sem perder ninguém.',
          speaker: 'Blue Natsuki',
          portrait: flags.blueTorielMet ? 'blue_flustered' : 'blue_calm',
          voice: 'blue',
        },
        {
          text: flags.blueUndyneDateDone
            ? '* e, antes que você pergunte... eu e a undyne vamos mesmo ver o pôr do sol lá fora. não fala nada.'
            : '* aproveita para conversar com todo mundo antes de ir para a superfície. eles merecem esse momento.',
          speaker: 'Blue Natsuki',
          portrait: flags.blueUndyneDateDone ? 'blue_flustered' : 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* ah, se quiser dar um pulo lá naquele corredor cinzento de Waterfall antes de sair... eu ainda passo por lá de vez em quando.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];

    case 'talk_postgame_undyne':
      return [
        {
          text: flags.blueUndyneDateDone
            ? '* A primeira coisa que vou fazer lá fora é levar o Blue e a Alphys pra ver o oceano de verdade! ...E dessa vez ninguém vai embora antes do pôr do sol!'
            : '* A primeira coisa que vou fazer lá fora é levar a Alphys e o Blue pra ver o mar de verdade — sem teto de caverna nenhum acima da cabeça!',
          speaker: 'Undyne',
          portrait: flags.blueUndyneDateDone ? 'undyne_blush' : 'undyne_confident',
          voice: 'undyne',
        },
      ];

    case 'talk_postgame_gerson':
      return [
        {
          text: '* Uahaha! Já sobrevivi à guerra antiga e a muito drama de castelo — mas ver esse pessoal inteiro saindo pra luz do sol vale cada ano esperado!',
          speaker: 'Gerson',
          portrait: 'gerson',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_monster_kid':
      return [
        {
          text: '* CARA!! Você quebrou a Barreira?! A Undyne disse que lá em cima tem um céu azul gigante que nunca termina! Vamos correr pra ver!!',
          speaker: 'Monster Kid',
          portrait: 'kid_excited',
          voice: 'kid',
        },
      ];

    case 'talk_postgame_rg_duo':
      return [
        {
          text: '* RG 01: A armadura finalmente pode descansar... agora a gente só quer tomar um sorvete de mão dada sob o sol!',
          speaker: 'RG 01 & RG 02',
          portrait: 'rg01',
          voice: 'guard',
        },
        {
          text: '* RG 02: ...Tipo, bem relaxado. Boa jornada na superfície, humana!',
          speaker: 'RG 02',
          portrait: 'rg02',
          voice: 'guard',
        },
      ];

    case 'talk_postgame_nicecream':
      return [
        {
          text: '* Picolés da Liberdade! Hoje ninguém precisa pagar com lágrimas — só com um sorriso e muita esperança lá fora!',
          speaker: 'Nice Cream Guy',
          portrait: 'nicecream',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_temmie':
      return [
        {
          text: '* hOI!! temmie vai leva Flocos Tem pra CIDADE GIGANTE!! muito fofo os humano!!',
          speaker: 'Temmie',
          portrait: 'temmie',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_grillby':
      return [
        {
          text: '* ...A chaleira já está guardada. Obrigado por cuidar de todos os nossos clientes frequentes.',
          speaker: 'Grillby',
          portrait: 'grillby',
          voice: 'grillby',
        },
      ];

    case 'talk_postgame_muffet':
      return [
        {
          text: '* Ahuhu~ Já reservei uma esquina bem ensolarada na superfície para a nova Confeitaria das Aranhas! Você vai ter desconto vitalício, querida~',
          speaker: 'Muffet',
          portrait: 'muffet',
          voice: 'muffet',
        },
      ];

    case 'talk_postgame_napstablook':
      return [
        {
          text: '* ah... oi... eu ia ficar em casa mas a Shyren pediu pra gente montar um palco ao ar livre lá fora... talvez eu leve meus fones...',
          speaker: 'Napstablook',
          portrait: 'napstablook',
          voice: 'napstablook',
        },
      ];

    case 'talk_postgame_mad_dummy':
      return [
        {
          text: '* HMPH! Nem ache que eu fiquei emocionado com a Barreira caindo! EU... só queria sentir um pouco de vento de verdade!!',
          speaker: 'Mad Dummy',
          portrait: 'town_npc',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_burgerpants':
      return [
        {
          text: '* Espera aí... na superfície existe férias? Porque se existir, eu vou fingir que sou uma árvore por três semanas seguidas.',
          speaker: 'Burgerpants',
          portrait: 'burgerpants',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_mettaton':
      return [
        {
          text: '* OH, YES!! Querida, imagine só as manchetes! "A ESTRELA DO SUBSOLO DESLUMBRA O MUNDO INTEIRO"! Meu próximo show vai ter plateia até no horizonte!',
          speaker: 'Mettaton EX',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
      ];

    case 'talk_postgame_bratty_catty':
      return [
        {
          text: '* Bratty: TIPO ASSIM, nós vamos abrir uma loja GIGANTE lá em cima! Catty: E comprar roupas de verdade com brilho de sol!!',
          speaker: 'Bratty & Catty',
          portrait: 'bratty',
          voice: 'monster',
        },
      ];

    case 'talk_postgame_dogs':
      return [
        {
          text: '* Doggo: "Eu... posso ver as borboletas se mexendo no céu lá fora!" / Dogamy & Dogaressa: "A Família Canina inteira vai passear no parque!" / Greater Dog: "*Au-au feliz!*"',
          speaker: 'Família Canina',
          portrait: 'greater_dog',
          voice: 'dog',
        },
      ];

    // --- V3.8: Humanos na superfície jogável (somente pós-Barreira na Verdadeira Pacifista) ---
    case 'talk_surface_human_traveler':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Moradora Humana: "Eu subi a trilha só para ver o pôr do sol e dei de cara com uma cidade inteira saindo da montanha! Confesso que tomei um susto... mas vocês parecem gente muito boa."',
              speaker: 'Clara (Caminhante)',
              voice: 'monster',
            },
          ]
        : null;

    case 'talk_surface_human_cautious':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Morador Cauteloso: "...Olha, ainda é meio estranho ver monstros de verdade tão perto da cidade. Mas ninguém aqui machucou ninguém... acho que vai dar pra aprender a conviver aos poucos."',
              speaker: 'Mateus (Morador)',
              voice: 'monster',
            },
          ]
        : null;

    case 'talk_surface_human_kid':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Criança Humana: "EI!! Esse garoto sem braços me mostrou uma corrida maluca até a árvore! Ele cai o tempo inteiro mas é MUITO rápido! Quer brincar com a gente?!"',
              speaker: 'Léo (Criança)',
              voice: 'kid',
            },
          ]
        : null;

    case 'talk_surface_mk_friends':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Monster Kid: "CARA!! Esse humano aqui é MUITO legal!! Ele não liga nem um pouco pra eu não ter braços e disse que amanhã a gente vai jogar futebol com a turma toda!"',
              speaker: 'Monster Kid',
              portrait: 'kid_excited',
              voice: 'kid',
            },
          ]
        : null;

    case 'talk_surface_human_worker':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Guia Florestal: "Eu estava trazendo placas novas para o mirante quando aquele sujeito de armadura se ofereceu para carregar os postes sozinho! É... acho que temos ajuda de sobra."',
              speaker: 'Rafael (Guia)',
              voice: 'monster',
            },
          ]
        : null;

    case 'talk_surface_rg_human':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* RG 01: "A gente combinou de ajudar o pessoal da montanha a arrumar as trilhas lá embaixo! Humanos são surpreendentemente legais quando não têm medo de armadura."',
              speaker: 'Guarda Real',
              portrait: 'rg01',
              voice: 'guard',
            },
          ]
        : null;

    case 'talk_surface_human_family':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Mãe Humana: "Minha filha ficou encantada com as roupas daquela rainha alta ali em cima. Obrigada por deixar o dia de hoje tão calmo para todo mundo."',
              speaker: 'Helena (Visitante)',
              voice: 'monster',
            },
          ]
        : null;

    case 'talk_surface_human_curious':
      return isTruePacifistEnding(flags) && flags.barrierBroken
        ? [
            {
              text: '* Fotógrafa: "Não acredito que vim fotografar o horizonte e acabei registrando o momento mais histórico da humanidade... Você e seus amigos podem olhar para o Sol na próxima foto?"',
              speaker: 'Sofia (Fotógrafa)',
              voice: 'monster',
            },
          ]
        : null;

    default:
      return null;
  }
}
