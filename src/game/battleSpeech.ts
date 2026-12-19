import { EnemyId } from './types';

export type BattleSpeechMood =
  | 'idle'
  | 'talking'
  | 'happy'
  | 'sad'
  | 'shocked'
  | 'angry'
  | 'flustered'
  | 'proud'
  | 'spareable'
  | 'hurt'
  | 'attacking';

export interface BattleSpeechContext {
  enemyId: EnemyId;
  turnNumber: number;
  route: 'pacifist' | 'neutral' | 'genocide';
  spareable: boolean;
  enemyHpRatio: number; // 0..1
  lastTurnHitPlayer?: boolean;
  actCount?: number;
  lastSpeech?: string;
  torielSpareCount?: number;
  asgoreTalkCount?: number;
  asrielPhase?: number;
  exMode?: boolean;
  exRatings?: number;
  exLimbs?: number;
  exHit?: boolean;
  muffetPetShown?: boolean;
  dogPetCount?: number;
}

export interface BattleSpeechResult {
  speech: string | null;
  mood?: BattleSpeechMood;
}

interface EnemyScript {
  turns: string[];
  spareable: string[];
  hitPlayer: string[];
  dodged: string[];
  hurt: string[];
  moodDefault: BattleSpeechMood;
  moodSpareable: BattleSpeechMood;
  moodHurt: BattleSpeechMood;
  moodHit: BattleSpeechMood;
}

const PACIFIST_SCRIPTS: Partial<Record<EnemyId, EnemyScript>> = {
  froggit: {
    turns: [
      'Ribbit, ribbit. (Ele te observa inclinando a cabeça com curiosidade.)',
      'Ribbit. (Parece impressionado com os seus pulos entre as moscas.)',
      'Ribbit... (Ele está tentando lembrar um conselho importante que ouviu hoje.)',
      'Ribbit! (Acho que ele aprovou o seu jeitinho calmo de agir.)',
    ],
    spareable: [
      'Ribbit! (Satisfeito e corado — pronto para sair saltando em paz.)',
      'Ribbit, ribbit! (Parece agradecer por você não ter levantado a voz.)',
    ],
    hitPlayer: ['Ribbit...? (Ficou meio sem graça por ter acertado você.)'],
    dodged: ['Ribbit! (Que reflexo rápido! Ele dá um pulinho admirado.)'],
    hurt: ['Ribbit... (Recua meio passo, tremendo as patinhas.)'],
    moodDefault: 'talking',
    moodSpareable: 'spareable',
    moodHurt: 'sad',
    moodHit: 'flustered',
  },
  whimsun: {
    turns: [
      '...Desculpa atrapalhar seu caminho... sério...',
      '...Eu só queria atravessar a sala sem assustar ninguém...',
      '...Você não vai gritar comigo, vai...?',
      '...As minhas asas ainda tremem, mas você parece gentil.',
    ],
    spareable: [
      '...Obrigada por não ser má comigo... *sniff*...',
      '...Eu consigo voar em paz agora. Toma cuidado lá fora!',
    ],
    hitPlayer: ['A-ah! Desculpa! Eu não queria encostar em você!'],
    dodged: ['...Ufa! Ainda bem que você desviou a tempo...'],
    hurt: ['...Por quê...? Eu já estava tentando ir embora...'],
    moodDefault: 'sad',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'shocked',
  },
  moldsmal: {
    turns: [
      '*Blorp.* (Ele balança no ritmo de uma música que só ele ouve.)',
      '*Squish.* (Mantém uma expressão perfeitamente vazia e serena.)',
      '*Bloop.* (Está esperando você entrar na dança.)',
      '*Wobble.* (Parece pensar profundamente sobre nada.)',
    ],
    spareable: [
      '*Blorp!* (Gelatina oficialmente feliz com a coreografia.)',
      '*Squish~* (Pronta para escorregar de volta ao canto em paz.)',
    ],
    hitPlayer: ['*Bloop?* (Parece que não percebeu que bateu em você.)'],
    dodged: ['*Wobble.* (Ele aprova silenciosamente a sua ginga.)'],
    hurt: ['*Splort...* (A gelatina perde um pouco o brilho.)'],
    moodDefault: 'idle',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'idle',
  },
  loox: {
    turns: [
      'Ei! Para de encarar... ou pelo menos seja educada!',
      'Todo mundo só olha pro meu olho e inventa apelido bobo.',
      'Espera... você tá realmente me ouvindo em vez de implicar?',
      'Hmph. Não é todo dia que alguém demonstra respeito por aqui.',
    ],
    spareable: [
      'Ok, ok! Você é gente boa mesmo. Pode passar!',
      'Finalmente alguém que sabe conversar sem provocações.',
    ],
    hitPlayer: ['HA! Viu só? Olho vivo! ...Quer dizer, foi sem querer exagerar.'],
    dodged: ['Hmph! Bons reflexos. Não vou subestimar você.'],
    hurt: ['Ei! Isso machuca! Não era esse o combinado!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  vegetoid: {
    turns: [
      'Coma suas verduras! Crescer forte é obrigação!',
      'Cenouras e folhas frescas direto do solo das Ruínas!',
      'Hmph! Você não devia pular o jantar no meio de uma aventura.',
      'Se não quiser morder agora, pelo menos aceita um sorriso saudável.',
    ],
    spareable: [
      'Prontinho! Dieta aprovada — pode seguir saudável!',
      'Fico feliz em saber que você valoriza uma boa nutrição!',
    ],
    hitPlayer: ['Vitaminas em excesso! Desculpa, exagerei na dose!'],
    dodged: ['Opa! Bem ágil para quem talvez não tenha jantado!'],
    hurt: ['Ai! Não precisa cortar o legume na faca!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'talking',
  },
  napstablook: {
    turns: [
      '...oh... desculpa se eu tô atrapalhando o corredor...',
      '...eu tava só deitado no chão ouvindo uma faixa triste que fiz ontem...',
      '...vc quer ver o meu chapéu de lágrimas? é... meio sem graça...',
      '...não precisa ter pena de mim... eu só fico aqui flutuando mesmo...',
    ],
    spareable: [
      '...heh... obrigada por rir comigo... eu tô me sentindo um pouquinho mais leve.',
      '...eu vou ali ouvir um som calmo... obrigado pela companhia.',
    ],
    hitPlayer: ['...ai não... eu te acertei...? desculpa mesmo... vou me afastar...'],
    dodged: ['...ainda bem que vc desviou... eu não queria causar mais incômodo...'],
    hurt: ['...oh... pode continuar batendo se quiser... eu nem sou tão sólido assim...'],
    moodDefault: 'sad',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'shocked',
  },
  toriel_boss: {
    turns: [
      'Você quer mesmo provar que aguenta o que existe lá fora...?',
      'Tudo o que eu fiz foi tentar manter você aquecida e em segurança.',
      'Minhas mãos tremem... eu não quero ferir uma criança inocente.',
      'Por favor, volte para cima. Ainda há torta esperando na cozinha.',
      'Você lembra... cada humano que saiu por aquela porta nunca voltou.',
      '...Você realmente tem a determinação de seguir em frente, não é?',
    ],
    spareable: [
      '...Você não desiste mesmo, minha criança. Vá... e cuide bem de si.',
      'Prometa que vai ser corajosa — e que nunca vai deixar o ódio vencer.',
    ],
    hitPlayer: ['Oh, não! Você se machucou! Desculpe, minha criança, não olhe assim...'],
    dodged: ['Você é tão forte... e tão teimosa quanto eles foram.'],
    hurt: ['...Entendo. Se é assim que você quer provar seu ponto...'],
    moodDefault: 'sad',
    moodSpareable: 'happy',
    moodHurt: 'shocked',
    moodHit: 'sad',
  },
  snowdrake: {
    turns: [
      'O que um boneco de neve fala pro outro? "Que fria!" Heh!',
      'Ei! Não me ignora! Eu passei o inverno inteiro escrevendo isso!',
      'O meu pai diz que eu sou ruim... mas você não parece achar, né?',
      'Quer ouvir a versão de bis? "Tô congelando de ansiedade!"',
    ],
    spareable: [
      'AHAHA! Finalmente uma plateia com bom gosto!',
      'Eu sabia que ia dar certo! Obrigado pelas risadas!',
    ],
    hitPlayer: ['Oooh! Acertei o ritmo E você! Foi gelado demais?'],
    dodged: ['Eita! Quase que essa piada gelou você por completo!'],
    hurt: ['Ei! Sem vaiar com golpe! Eu só tô tentando fazer rir!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'proud',
  },
  icecap: {
    turns: [
      'Você já viu um chapéu tão impecável quanto o meu? Não né!',
      'Atenção total ao formato! Cada ponta foi polida na nevasca!',
      'Ei! Para de olhar pros meus pés! O destaque é AQUI EM CIMA!',
      'Se você continuar fingindo que não vê meu chapéu, eu vou derreter!',
    ],
    spareable: [
      'Bem... pelo menos você entende de estilo sutil. Vou deixar passar!',
      'Hmph! Talvez eu não precise me exibir tanto por hoje.',
    ],
    hitPlayer: ['Aha! Isso acontece com quem tira os olhos do meu chapéu!'],
    dodged: ['Uau! Até você desviando respeita a simetria da minha aba!'],
    hurt: ['Cuidado com o chapéu!! NÃO ENCOSTA NO CHAPÉU!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'shocked',
    moodHit: 'proud',
  },
  chilldrake: {
    turns: [
      'Óculos escuros no inverno? Isso se chama estilo, relaxa.',
      'Eu nem queria brigar, só tô cobrindo o turno do Snowdrake.',
      'Tenta não piscar... o próximo número é puro gelo descolado.',
      'Ok, confesso: você tem presença. Quer ouvir uma piada seca?',
    ],
    spareable: [
      'Mandei bem, né? Valeu por entrar na vibe! Tamo junto!',
      'Paz e neve fresca, parceira. Agora vou dar um rolê na cidade.',
    ],
    hitPlayer: ['Opa! Frio demais pro seu gosto? Foi mal, exagerei no swag.'],
    dodged: ['Whoa! Reflexos gelados! Respeito máximo.'],
    hurt: ['Qual é?! Sem estragar o clima da floresta, cara!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  doggo: {
    turns: [
      'Algo se mexeu?! Não! Ou sim? FICA PARADO!',
      'Eu juro que ouvi uma folha... ou foi um humano invisível?!',
      'Se não se mexer, não existe. Regra número um da sentinela!',
      'Espera... você tá aqui na minha frente o tempo todo?!',
    ],
    spareable: [
      'FUI ACARICIADO!! ...Alguém se mexeu?! N-não, só felicidade!',
      'Aprovado pelo posto de Snowdin! Pode seguir em frente!',
    ],
    hitPlayer: ['AHA! EU SABIA! Algo se mexeu bem na minha espada!'],
    dodged: ['Cadê?! Você sumiu?! Como é que você tá tão parada assim?!'],
    hurt: ['AU! Isso definitivamente se mexeu!'],
    moodDefault: 'shocked',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  lesser_dog: {
    turns: [
      '(Ele balança o rabo com força suficiente pra levantar pó de neve.)',
      '(O pescoço dele já dobrou de tamanho de tanta alegria!)',
      '(Ele tenta enfiar o focinho inteiro debaixo do seu braço por cafuné.)',
      '(Um cachorro minúsculo sonhando em alcançar as estrelas de Waterfall.)',
    ],
    spareable: [
      '(Ele atingiu o equilíbrio perfeito entre pescoço infinito e felicidade!)',
      '(Um latidinho doce ecoa pela neve. Ele confia em você.)',
    ],
    hitPlayer: ['(Ele encostou com a patinha forte demais e lambeu sua mão em desculpa.)'],
    dodged: ['(Ele abana o rabo, achando que vocês estão brincando de pega-pega!)'],
    hurt: ['(As orelhinhas caem devagar... ele não entende por que doeu.)'],
    moodDefault: 'happy',
    moodSpareable: 'spareable',
    moodHurt: 'sad',
    moodHit: 'flustered',
  },
  dogamy_dogaressa: {
    turns: [
      'Farejando algo estranho... *sniff sniff* É um cachorrinho novo?',
      'Machados alinhados! Sempre em dupla, sempre no ritmo!',
      'Dogaressa: Fique longe do meu marido! / Dogamy: Quer dizer, seja educada!',
      'Esse vento frio tá trazendo um cheiro diferente hoje...',
    ],
    spareable: [
      'Ei... esse cheiro é igual ao nosso! Que fofo!',
      'Dogamy: Agora somos uma matilha só! / Dogaressa: Pode passar, querida!',
    ],
    hitPlayer: ['Dogaressa: Um corte limpo! / Dogamy: Ei, vai devagar com ela!'],
    dodged: ['Dogamy: Ela dança entre os machados! / Dogaressa: Nada mal, intrusa!'],
    hurt: ['Dogamy: Cuidado, amor! / Dogaressa: Você vai pagar por isso!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  greater_dog: {
    turns: [
      '(Um latido abafado ecoa de dentro da armadura enorme!)',
      '(A armadura range com entusiasmo toda vez que você dá um passo.)',
      '(Duas orelhinhas atentas espiam por cima do elmo brilhante.)',
      '(Parece que o peso todo da armadura não segura a vontade de brincar.)',
    ],
    spareable: [
      '(Ele se joga de barriga pra cima na neve e oferece a patona!)',
      '(Você conquistou o coração gigante dentro da armadura.)',
    ],
    hitPlayer: ['(Ele pulou animado demais e acabou esbarrando com o escudo!)'],
    dodged: ['(Ele late feliz — achou incrível o jeito que você correu!)'],
    hurt: ['(Um chorinho baixo ecoa pelo elmo de ferro...)'],
    moodDefault: 'happy',
    moodSpareable: 'spareable',
    moodHurt: 'sad',
    moodHit: 'happy',
  },
  zack_boss: {
    turns: [
      'Prepara o ritmo! Primeiro os ossos brancos pra aquecer!',
      'Ei! Truque novo que eu treinei: ALMA AZUL! [↑/Z] pra pular!',
      'Azul pra parar, laranja pra se mexer! Pegou o jeito?',
      'Gravidade de novo! Pula o osso branco e atravessa o laranja!',
      'Uau! Duas semanas na Guarda e já encontrei uma rival justa!',
      'Agora meu ataque especial: SUPER TREINO DA GUARDA REAL!',
    ],
    spareable: [
      'NYEH— quer dizer, INCRÍVEL!! Você realmente entendeu o espírito da Guarda!',
      'Eu tô sem fôlego... mas com o maior sorriso de Snowdin! Amigos?!',
    ],
    hitPlayer: ['OPA! Cuidado! Eu juro que diminuí a força pra não te derrubar!'],
    dodged: ['UOOOU! Você pulou que nem a Undyne! O Blue ia rir se visse isso!'],
    hurt: ['Ai... ei, se quiser parar o treino, é só falar, tá bom?'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'shocked',
    moodHit: 'flustered',
  },
  aaron: {
    turns: [
      'Viu só esses músculos? ;) Isso aqui é treino diário em Waterfall!',
      'Cada bolha que eu solto carrega pura determinação atlética!',
      'Aponta pra cá! Não, pra cá! Meu bíceps merece boa iluminação!',
      'Heh... você tem um ritmo bom pra quem não carrega halteres!',
    ],
    spareable: [
      'Certo, certo! Você venceu o campeonato de flexão! Paz, campeã ;)',
      'Vou ali contar pro Woshua que achei uma rival à altura!',
    ],
    hitPlayer: ['Opa! Exagerei na potência do bíceps! Tá inteira? ;)'],
    dodged: ['WHOA! Esses reflexos valem duas séries de agachamento!'],
    hurt: ['Ei! Sem sabotar o treino no meio da pose!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  woshua: {
    turns: [
      'Limpando o ar, limpando as pedras... você também parece precisar de sabão!',
      'Nada de poeira neste corredor! Bolhas higiênicas em formação!',
      'Por favor, não pise na poça — eu acabei de lustrar este ladrilho!',
      'Hm... talvez você não seja tão bagunçada quanto o Aaron.',
    ],
    spareable: [
      'Impecável! Cheiro de limpeza e boas maneiras! Aprovada!',
      'Até a minha concha brilha mais depois dessa conversa!',
    ],
    hitPlayer: ['Oh! Uma bolha estourou em você! ...Pelo menos agora está limpa!'],
    dodged: ['Admirável! Desviou sem espalhar uma única gota!'],
    hurt: ['E-EI! Agora tem marcas no chão!!'],
    moodDefault: 'talking',
    moodSpareable: 'happy',
    moodHurt: 'shocked',
    moodHit: 'proud',
  },
  moldbygg: {
    turns: [
      '*Shlump.* (Ela olha pro teto da caverna como se lembrasse de outra vida.)',
      '*Gloop.* (Um som molhado e preguiçoso ecoa pelas paredes azuis.)',
      '*Squish.* (Aprecie a calma das profundezas de Waterfall.)',
      '*Blurb.* (Ela não tem pressa nenhuma em terminar este turno.)',
    ],
    spareable: [
      '*Glub!* (Você acertou o ritmo tranquilo dela!)',
      '*Shlump~* (Pronta para escorregar de volta para a água.)',
    ],
    hitPlayer: ['*Plop.* (Parece surpresa por ter chegado tão perto.)'],
    dodged: ['*Gloop.* (Apenas um aceno lento de respeito.)'],
    hurt: ['*Splurt...* (Ela se encolhe sob a casca úmida.)'],
    moodDefault: 'idle',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'idle',
  },
  shyren: {
    turns: [
      '...la... la... (murmura baixinho com medo de desafinar)',
      '...♪ você gosta mesmo de ouvir a minha voz...?',
      '...as pedras de Waterfall sempre repetem quando eu erro a nota...',
      '...♪ talvez a gente possa cantar mais um refrão juntas...',
    ],
    spareable: [
      '...♪ obrigada pela plateia... esse foi o melhor show da minha vida!',
      '...♫ eu nunca vou esquecer essa melodia com você!',
    ],
    hitPlayer: ['...a-ah! Minha nota saiu forte demais! Desculpa!'],
    dodged: ['...♪ você se mexe igualzinho ao compasso da música!'],
    hurt: ['...♪ ...a minha garganta travou...'],
    moodDefault: 'sad',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'flustered',
  },
  mad_dummy: {
    turns: [
      'INÚTIL! INÚTIL! INÚTIL! Você acha que pode me deixar bravo?!',
      'EU NÃO PRECISO DE UM CORPO DE VERDADE PRA TE DAR UMA LIÇÃO!',
      'Meu primo ficou em casa ouvindo música triste enquanto EU trabalho aqui!',
      'ARGH! Para de ficar desviando tão calmamente assim!',
    ],
    spareable: [
      'N-Napstablook?! ...Ok, vai, eu vou embora antes que estrague o tecido!',
      'Não acha que ganhou, humana! Eu só tô indo jantar com meu primo!',
    ],
    hitPlayer: ['HAHA! TOMA ESSA! Sente a fúria do algodão reforçado!'],
    dodged: ['GRRR!! EU VOU FICAR SEM FIO DE TANTO ATIRAR!'],
    hurt: ['NÃO ADIANTA! EU SOU UM FANTASMA... quer dizer, QUASE!'],
    moodDefault: 'angry',
    moodSpareable: 'flustered',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  undyne_boss: {
    turns: [
      'Mostra do que você é feita, humana! Sem baixar a guarda!',
      'O Blue tentou me dizer que você era diferente... PROVE ISSO!',
      'Nada mal! Vamos acelerar o ritmo da Guarda Real!',
      'Não importa o quanto você corra — eu não vou recuar por Waterfall!',
      'Heh... você tem coragem mesmo, pirralha!',
      'Por todos os sonhos deste Subterrâneo — ENCARA ESSAS LANÇAS!',
    ],
    spareable: [
      'Tsc... você nem sequer levantou a mão contra mim direito. Vai pro calor de Hotland!',
      'Ei... talvez o Blue tivesse razão sobre você. Conversa comigo depois, ouviu?!',
    ],
    hitPlayer: ['ISSO AÍ! Acorda, humana! A Guarda Real não pega leve!'],
    dodged: ['QUE?! Você desviou da sequência inteira?! Hah, nada mal!'],
    hurt: ['Grr... agora você acordou o meu lado sério!'],
    moodDefault: 'angry',
    moodSpareable: 'flustered',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  vulkin: {
    turns: [
      'Deixa eu te esquentar um pouquinho! Aqui faz frio... não faz?',
      'Cuidado! Minhas faíscas só querem dar um abraço bem quentinho!',
      'Ah! Você gostou do vapor? Eu treinei bastante hoje!',
      'Todo mundo em Hotland diz que eu tô atrapalhando... mas eu só ajudo!',
    ],
    spareable: [
      'Yay!! Obrigado pelo elogio! Eu vou brilhar ainda mais bonito!',
      'Vou guardar esse abraço aqui dentro da minha cratera! ♪',
    ],
    hitPlayer: ['Ai não! Foi quente demais?! Sinto muito mesmo!'],
    dodged: ['Ooh! Você corre igual vento fresco no meio da lava!'],
    hurt: ['Ow... eu só tava tentando ser gentil...'],
    moodDefault: 'happy',
    moodSpareable: 'spareable',
    moodHurt: 'sad',
    moodHit: 'shocked',
  },
  tsunderplane: {
    turns: [
      'N-não é como se eu estivesse te esperando nesse corredor!',
      'Eu só voei perto de você por causa das correntes térmicas, tá bom?!',
      'S-se você me elogiar de novo, não acha que vai ficar fácil assim!',
      'B-baka! Mantém distância de segurança da minha asa!',
    ],
    spareable: [
      'H-hmph! T-tá bom, eu aceito sua amizade... só hoje!',
      'N-não olha pra mim assim! Pode passar, já que você insiste!',
    ],
    hitPlayer: ['E-eu não mirei em você! Foi só turbulência, tá?!'],
    dodged: ['U-uau... você passou bem pertinho das minhas hélices!'],
    hurt: ['Ai! Isso arranhou a pintura! Que falta de educação!'],
    moodDefault: 'flustered',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'flustered',
  },
  pyrope: {
    turns: [
      'QUENTE! MAIS QUENTE! Esse corredor precisa de muito mais emoção!',
      'Você chama isso de temperatura ambiente? Eu chamo de geladeira!',
      'Solta a faísca! Pula a corda de fogo! Woo-hoo!',
      'Agora sim! O ar de Hotland finalmente tá no ponto!',
    ],
    spareable: [
      'ESSE é o espírito!! Você aguentou o calor com estilo!',
      'Aprovada no festival de verão eterno de Hotland!',
    ],
    hitPlayer: ['BOOM! Sente esse abraço térmico em alta voltagem!'],
    dodged: ['AHA! Mais rápida que uma labareda! Adorei!'],
    hurt: ['EI! Jogar água fria na festa é injusto!'],
    moodDefault: 'happy',
    moodSpareable: 'spareable',
    moodHurt: 'shocked',
    moodHit: 'proud',
  },
  royal_guards: {
    turns: [
      'RG 01: Escudo firme! / RG 02: ...e o coração também!',
      'RG 02: Eu queria dizer uma coisa pro 01, mas não é a hora... né?',
      'RG 01: Formação de combate! ...Por que o 02 tá tão vermelho?',
      'RG 02: Agora ou nunca! Só mais um pouco de coragem!',
    ],
    spareable: [
      'RG 01: Pera... você quer tomar um sorvete comigo?! / RG 02: SIM!!',
      'Obrigado, humana! Pode passar — temos um encontro pra combinar!',
    ],
    hitPlayer: ['RG 01: Posição mantida! / RG 02: C-cuidado aí!'],
    dodged: ['RG 01: Boa esquiva! / RG 02: Ei, para de reparar na armadura dele!'],
    hurt: ['RG 01: Fique atrás de mim, 02! / RG 02: Não vou deixar te ferirem!'],
    moodDefault: 'proud',
    moodSpareable: 'flustered',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  muffet_boss: {
    turns: [
      'Fuhuhu~ Não é educado recusar um chazinho de aranha, docinho!',
      'Meus docinhos custam caro, mas o atendimento é inesquecível~',
      'Minhas queridinhas disseram que você talvez não tenha comprado nada na padaria...',
      'Acompanhe a música das linhas roxas! Três fileiras, um sorriso!',
      'Fuhuhu~ Não se preocupe, logo o meu bichinho acorda pra brincar!',
      'Você dança bem nas teias... quase dá pena cobrar o frete!',
    ],
    spareable: [
      'Ah~ Um telegrama das Ruínas?! Oh, desculpe querida — pode seguir em paz!',
      'Fuhuhu~ Todas as aranhas adoraram você. Volte sempre à confeitaria!',
    ],
    hitPlayer: ['Fuhuhu~ Cuidado com a xícara quente, docinho!'],
    dodged: ['Oh, que delicadeza nos passos! Meu bichinho ia adorar você!'],
    hurt: ['Hm... eu não gosto quando alguém rasga a toalha de chá.'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  final_froggit: {
    turns: [
      'Ribbit. (Ele te observa como quem já entendeu o próprio destino.)',
      'Cada salto aqui no CORE exige paciência e reflexão.',
      'Você ouve? O zumbido das máquinas lembra uma canção antiga.',
      'Poucos humanos chegam tão longe sem perder a calma.',
    ],
    spareable: [
      'Ribbit... (Você conquistou o respeito silencioso de um mestre.)',
      'O equilíbrio desta sala sorri para você. Siga em frente.',
    ],
    hitPlayer: ['A pressa é inimiga da esquiva, viajante.'],
    dodged: ['Elegante. Cada movimento teu tem propósito.'],
    hurt: ['...A força bruta raramente revela a resposta certa.'],
    moodDefault: 'talking',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'proud',
  },
  knight_knight: {
    turns: [
      'Atenção. Este corredor é protegido por honra e aço.',
      'Não há vergonha em demonstrar coragem diante da maça.',
      '...Por um instante, ela parece exausta de carregar tanto metal.',
      'Uma canção suave atravessaria qualquer armadura...',
    ],
    spareable: [
      '...Zzz... (A guerreira adormeceu tranquila ouvindo a sua melodia.)',
      'Ela inclina o elmo em paz. O caminho está aberto.',
    ],
    hitPlayer: ['Firmeza, pequena! Não baixe a guarda no CORE!'],
    dodged: ['Brilhante! O seu equilíbrio supera a minha força!'],
    hurt: ['Hmph! Uma lâmina não vence a disciplina da Guarda!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  madjick: {
    turns: [
      'Observe as esferas... ou será que elas observam você?',
      'Palavras antigas ecoam por entre os espelhos do CORE!',
      'Dizer o que pensa de forma simples desmonta qualquer encanto.',
      'Cada truque existe apenas para esconder uma dúvida silenciosa.',
    ],
    spareable: [
      'Ah... você finalmente falou sem enigmas! Obrigado pela clareza!',
      'As esferas descansam agora. Siga sua jornada em paz.',
    ],
    hitPlayer: ['O truque atingiu o alvo — mas não perca o foco!'],
    dodged: ['Fascinante! Você atravessou o labirinto sem pestanejar!'],
    hurt: ['Por que quebrar a ilusão quando podia entendê-la?'],
    moodDefault: 'talking',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'proud',
  },
  mettaton_boss: {
    turns: [
      'LUZES, CÂMERA... AÇÃO! Esse episódio vai quebrar todos os recordes!',
      'Cada voto do público conta de um em um, querida! Não perca o fôlego!',
      'Mostre mais DRAMA! A plateia adora quando as bombas brilham!',
      'Pernas de aço e carisma puro! Quem precisa de calma em horário nobre?!',
      'Um aceno, uma pose e o Subterrâneo inteiro segura a respiração!',
      'OH YES!! Esse final vai virar clássico nas reprises de Hotland!',
    ],
    spareable: [
      'OH... QUERIDA! O IBOPE alcançou a perfeição! Eles amam você!',
      'Talvez eu não precise sair do Subterrâneo agora... já tenho quem assista!',
    ],
    hitPlayer: ['Uuuui! Essa doeu até na câmera principal! Quer drama? Vai ter drama!'],
    dodged: ['FABULOSA! Que elegância sob os holofotes! Mais uma pose!'],
    hurt: ['Cuidado com o acabamento cromado, querida! Isso é edição única!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'shocked',
    moodHit: 'happy',
  },
  mettaton_neo: {
    turns: [
      'Acha mesmo que eu ia correr... enquanto você ameaça o mundo inteiro?',
      'Alphys salvou a todos lá no fundo. Eu só preciso ganhar um segundo.',
      'Não há plateia aqui. Apenas o fim deste roteiro.',
    ],
    spareable: ['...'],
    hitPlayer: ['...'],
    dodged: ['Vá em frente. Não vou sair daqui.'],
    hurt: ['Ghh... mesmo assim... o show não pode deixar você passar...'],
    moodDefault: 'angry',
    moodSpareable: 'sad',
    moodHurt: 'shocked',
    moodHit: 'angry',
  },
  amalgamate_endogeny: {
    turns: [
      '*...au... quem... tá aí...?* (Os contornos tremem buscando carinho.)',
      '*...cheiro de... casa...* (Várias vozes se misturam num latido suave.)',
      '*...frio... fica perto...?* (Ela não quer assustar você.)',
      '*...brinca... de novo...?* (As patas batem devagar no piso metálico.)',
    ],
    spareable: [
      '*...obrigada... quentinho...* (A forma se acalma e abana a cauda!)',
      '(*Ela reconheceu o seu carinho e agora descansa em paz.*)',
    ],
    hitPlayer: ['*...desculpa... mão pesada...* (Ela recua confusa.)'],
    dodged: ['(*Ela inclina a cabeça múltipla, achando que é uma brincadeira.*)'],
    hurt: ['*...não... doe...* (O som ecoa partido pelos corredores.)'],
    moodDefault: 'sad',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'flustered',
  },
  asgore_boss: {
    turns: [
      'Perdoe-me, criança... não há mais botão de misericórdia aqui.',
      'Eu só queria oferecer um futuro ao meu povo...',
      'O aroma das flores douradas quase me faz esquecer meu dever.',
      'Se precisar de um momento para respirar, pode falar comigo.',
      'Cada vez que olho para você, lembro de uma tarde antiga de paz.',
    ],
    spareable: [
      '...Você realmente não quer lutar comigo, não é, pequena?',
      'Talvez... seja hora de acreditar em um amanhã sem dor.',
    ],
    hitPlayer: ['Perdoe-me... eu não desejava que isto chegasse a este ponto.'],
    dodged: ['Você carrega a mesma luz firme nos olhos daquela criança...'],
    hurt: ['...Se é o meu fim que você busca, cumprirei meu papel até o último sopro.'],
    moodDefault: 'sad',
    moodSpareable: 'sad',
    moodHurt: 'sad',
    moodHit: 'sad',
  },
  // Duplas
  froggit_whimsun: {
    turns: [
      'Ribbit! / ...S-só não grita com a gente...',
      'Froggit tenta acalmar Whimsun enquanto lança seu melhor conselho!',
      '...Será que você vai poupar os dois juntos...?',
    ],
    spareable: [
      'Ribbit! / ...Obrigada por cuidar de nós dois!',
    ],
    hitPlayer: ['Froggit: Opa! / Whimsun: A-ah, desculpa mesmo!'],
    dodged: ['Ribbit! Ela desviou até da gente em dupla!'],
    hurt: ['Whimsun chora baixinho enquanto Froggit entra na frente.'],
    moodDefault: 'talking',
    moodSpareable: 'happy',
    moodHurt: 'sad',
    moodHit: 'flustered',
  },
  snowdrake_icecap: {
    turns: [
      'Atenção: piada fria E chapéu estiloso na área!',
      'Snowdrake: Ri da minha! / Icecap: NÃO! Olha pro meu chapéu!',
      'Eles parecem discutir quem merece mais aplausos.',
    ],
    spareable: [
      'Trato feito! A melhor dupla de comédia e moda de Snowdin agradece!',
    ],
    hitPlayer: ['BOOM! Comédia e estilo acertam em dobro!'],
    dodged: ['Uau! Até em dupla você não perde o rebolado!'],
    hurt: ['Ei! Sem sabotar nosso show de talentos!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  aaron_woshua: {
    turns: [
      'LIMPEZA! / FLEXÃO! ...decidam-se!',
      'Woshua: Para de suar no piso! / Aaron: Esse brilho é natural! ;)',
      'Eles competem entre quem te deixa mais brilhante.',
    ],
    spareable: [
      'Woshua: Limpinha! / Aaron: E musculosa! Dupla satisfeita!',
    ],
    hitPlayer: ['Aaron: Foi força! / Woshua: Não, foi sabão demais!'],
    dodged: ['Os dois aplaudem o seu cardio impecável!'],
    hurt: ['Woshua: Poeira! / Aaron: Ei, calma aí!'],
    moodDefault: 'proud',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'proud',
  },
  vulkin_tsunderplane: {
    turns: [
      'Atenção, turma quente! / H-hmph! Não fala assim comigo!',
      'Vulkin: Toma um abraço! / Tsunderplane: N-não é pra me envolver!',
      'Um aquece demais enquanto o outro tenta disfarçar o sorriso.',
    ],
    spareable: [
      'Vulkin: Yay, novos amigos! / Tsunderplane: T-tá bom, só porque você pediu!',
    ],
    hitPlayer: ['Vulkin: Desculpa! / Tsunderplane: F-foi turbulência térmica!'],
    dodged: ['Você atravessou o ar quente e saiu sorrindo!'],
    hurt: ['Tsunderplane: Ei, não encosta no Vulkin!'],
    moodDefault: 'flustered',
    moodSpareable: 'happy',
    moodHurt: 'angry',
    moodHit: 'flustered',
  },
};

function pickNonRepeating(list: string[], indexSeed: number, lastSpeech?: string): string | null {
  if (list.length === 0) return null;
  const primary = list[Math.abs(indexSeed) % list.length];
  if (primary !== lastSpeech || list.length === 1) return primary;
  return list[(Math.abs(indexSeed) + 1) % list.length];
}

export function getBattleTurnReaction(ctx: BattleSpeechContext): BattleSpeechResult {
  const { enemyId, turnNumber, route, spareable, enemyHpRatio, lastTurnHitPlayer, lastSpeech } = ctx;

  // Zack retains his exact route-aware progression + reacts when hit/dodged
  if (enemyId === 'zack_boss') {
    if (route === 'genocide') {
      const genoLines = [
        'Eu vi Snowdin vazia... mas ainda dá tempo de parar!',
        'Agora sente a gravidade! Pule pelos ossos da Guarda!',
        'Se você não quer ouvir, eu seguro essa linha pelo pessoal!',
        'Sem truques agora — vai precisar de reflexo puro!',
        'Mesmo com tudo errado, eu ainda acredito que dá pra mudar!',
        'Você ainda tem chance de voltar atrás... por favor!',
      ];
      return {
        speech: genoLines[Math.min(turnNumber, genoLines.length - 1)],
        mood: turnNumber >= 4 ? 'sad' : 'angry',
      };
    }
    if (spareable) {
      return {
        speech: pickNonRepeating(PACIFIST_SCRIPTS.zack_boss!.spareable, turnNumber, lastSpeech),
        mood: 'happy',
      };
    }
    if (turnNumber <= 5) {
      return {
        speech: PACIFIST_SCRIPTS.zack_boss!.turns[turnNumber],
        mood: 'proud',
      };
    }
    if (lastTurnHitPlayer) {
      return { speech: PACIFIST_SCRIPTS.zack_boss!.hitPlayer[0], mood: 'flustered' };
    }
    return {
      speech: pickNonRepeating(PACIFIST_SCRIPTS.zack_boss!.dodged, turnNumber, lastSpeech),
      mood: 'proud',
    };
  }

  // Undyne retains genocide tension vs pacifist growth
  if (enemyId === 'undyne_boss') {
    if (route === 'genocide') {
      const genoLines = [
        'Ninguém passa por mim pra ferir mais gente! NGAHHH!',
        'As minhas lanças não vão tremer! Pelo Subterrâneo inteiro!',
        'Cada golpe aqui é por quem não pôde fugir de você!',
        'Enquanto eu respirar, esta ponte não será sua!',
      ];
      return {
        speech: genoLines[Math.min(turnNumber, genoLines.length - 1)],
        mood: 'angry',
      };
    }
  }

  // Mettaton EX dynamic ratings/limb lines
  if (enemyId === 'mettaton_boss') {
    if ((ctx.exLimbs ?? 0) >= 2 && turnNumber === 6) {
      return {
        speech: 'SEM BRAÇOS?! Melhor ainda! Um verdadeiro astro brilha só com o coração!',
        mood: 'proud',
      };
    }
    if (ctx.exMode && (ctx.exRatings ?? 0) >= 8000 && turnNumber % 2 === 0) {
      return {
        speech: 'OH YES!! O IBOPE está explodindo! Mais uma pose para o gran finale!',
        mood: 'happy',
      };
    }
    if (ctx.exHit && turnNumber % 2 === 1) {
      return {
        speech: 'Uuuui! Essa doeu até na câmera principal! Quer drama? Vai ter drama!',
        mood: 'flustered',
      };
    }
  }

  // Asriel multi-phase narrative beats
  if (enemyId === 'asriel_boss') {
    const phase = ctx.asrielPhase ?? 1;
    if (turnNumber === 0) {
      return { speech: 'Com todas essas almas... eu finalmente não vou ficar sozinho!', mood: 'proud' };
    }
    if (phase === 1 && turnNumber === 2) {
      return { speech: 'Toda vez que você cai, eu sinto que estamos recomeçando juntos!', mood: 'happy' };
    }
    if (phase === 1 && turnNumber === 4) {
      return { speech: 'Chega de brincar! Veja a minha forma de verdade!', mood: 'angry' };
    }
    if (phase === 2 && turnNumber === 5) {
      return { speech: 'EU SOU O ANJO DA MORTE! Nada resta fora das minhas asas!', mood: 'angry' };
    }
    if (phase === 2 && turnNumber === 7) {
      return { speech: 'Por que você não desiste e me deixa resetar tudo?!', mood: 'shocked' };
    }
    if (phase === 3 && turnNumber >= 8) {
      return { speech: 'Por que... por que você ainda continua chamando por eles?!', mood: 'sad' };
    }
    if (phase === 4) {
      return {
        speech: '...Pára, por favor... você não sabe o quanto eu senti falta de sentir alguma coisa...',
        mood: 'sad',
      };
    }
    return { speech: null };
  }

  // Asgore softens as Frisk talks
  if (enemyId === 'asgore_boss') {
    if (turnNumber === 0) {
      return { speech: 'Perdoe-me, criança... não há mais botão de misericórdia aqui.', mood: 'sad' };
    }
    if ((ctx.asgoreTalkCount ?? 0) >= 2) {
      return { speech: '...O aroma da paz quase me faz esquecer meu dever...', mood: 'sad' };
    }
  }

  // Toriel spare progression
  if (enemyId === 'toriel_boss' && (ctx.torielSpareCount ?? 0) >= 4) {
    return { speech: '...Você não desiste mesmo, minha criança.', mood: 'sad' };
  }

  const script = PACIFIST_SCRIPTS[enemyId];
  if (!script) return { speech: null };

  // Priority 1: Spareable state (unless turn 0 intro hasn't played yet on bosses)
  if (spareable && (turnNumber >= 1 || enemyId !== 'muffet_boss')) {
    return {
      speech: pickNonRepeating(script.spareable, turnNumber + (ctx.actCount ?? 0), lastSpeech),
      mood: script.moodSpareable,
    };
  }

  // Priority 2: Enemy was actively hurt (not Pacifist behavior)
  if (enemyHpRatio < 0.72 && turnNumber % 2 === 1) {
    return {
      speech: pickNonRepeating(script.hurt, turnNumber, lastSpeech),
      mood: script.moodHurt,
    };
  }

  // Priority 3: Turn 0 opening line
  if (turnNumber === 0) {
    return {
      speech: script.turns[0] ?? null,
      mood: script.moodDefault,
    };
  }

  // Priority 4: Reactive hit/dodge banter on alternating late turns
  if (turnNumber >= 2 && turnNumber % 2 === 1) {
    if (lastTurnHitPlayer && script.hitPlayer.length > 0) {
      return {
        speech: pickNonRepeating(script.hitPlayer, turnNumber, lastSpeech),
        mood: script.moodHit,
      };
    }
    if (lastTurnHitPlayer === false && script.dodged.length > 0 && turnNumber >= 3) {
      return {
        speech: pickNonRepeating(script.dodged, turnNumber, lastSpeech),
        mood: script.moodDefault,
      };
    }
  }

  // Priority 5: Multi-turn progressive personality lines
  if (turnNumber < script.turns.length) {
    return {
      speech: pickNonRepeating(script.turns, turnNumber, lastSpeech),
      mood: script.moodDefault,
    };
  }

  // Cycle cleanly across turns + dodge/hit feedback so no enemy ever goes mute
  if (lastTurnHitPlayer && script.hitPlayer.length > 0) {
    return {
      speech: pickNonRepeating(script.hitPlayer, turnNumber, lastSpeech),
      mood: script.moodHit,
    };
  }
  return {
    speech: pickNonRepeating(script.turns, turnNumber, lastSpeech),
    mood: script.moodDefault,
  };
}

export const ALL_PACIFIST_SPEECH_ENEMY_IDS: EnemyId[] = Object.keys(PACIFIST_SCRIPTS) as EnemyId[];
