# Shatteredtale V3.0 — Guia de Leitmotifs e Prompts para Google Lyria (`lyria-4`)

> **Transparência sobre geração de áudio:** Neste ambiente, a variável `GEMINI_API_KEY` não estava configurada e a ativação de chave paga para `lyria-4` foi recusada. Portanto, **nenhum arquivo `.mp3`/`.ogg` foi gerado automaticamente**. Todo o motor de áudio híbrido V3.0 (`src/game/audio.ts`) e o manifesto (`src/game/musicManifest.ts`) já estão prontos para carregar automaticamente os arquivos reais colocados em `public/audio/` (ou `./audio/` ao lado de `Shatteredtale V3.0.html`). Enquanto estiverem ausentes, o jogo usa o sintetizador legado V2.3 apenas como fallback seguro.

## 1. Regras de Originalidade
- Todas as composições e prompts são **originais** para Shatteredtale.
- **Proibido** citar ou copiar melodias protegidas de Undertale (incluindo *Megalovania* ou arranjos diretos de *Hopes and Dreams*, *Heartache*, *Battle Against a True Hero* etc.).
- **Blue Genocida (`blue_boss`)** e **Blue fora do Genocídio (`blue_theme`, `blue_appearance`, `blue_calm`, `blue_emotional`)** possuem identidades musicais **totalmente separadas**.

## 2. Prioridade Máxima — `blue_boss` (Blue Genocida em 5 Seções)
- **Arquivo esperado:** `public/audio/blue_boss.ogg` (preferencial) ou `public/audio/blue_boss.mp3`
- **Duração alvo:** ~4m30s (270s) · **156 BPM** · **Dó# menor / Frígio dominante**
- **Loop:** `loopStart: 14.0s` (após a introdução solene, permitindo repetir o corpo da batalha sem quebrar a tensão)
- **Estrutura obrigatória em 5 seções:**
  1. **Introdução (0:00–0:28):** Órgão de catedral grave, piano percussivo esparso, silêncio e tic-tac distante.
  2. **Desenvolvimento (0:28–1:15):** Breakbeat preciso, cordas em pizzicato e entrada do motivo principal em synth lead angular.
  3. **Aumento de intensidade (1:15–2:10):** Corridas velozes de cordas, bateria híbrida pesada, baixo distorcido e metais crescentes.
  4. **Clímax (2:10–3:30):** Erupção sinfônico-eletrônica com órgão, lead cortante, cordas agudas emotivas e bumbo duplo.
  5. **Seção final / fechamento (3:30–4:30):** Desconstrução trágica e exausta voltando ao piano solitário e eco de órgão antes do ponto de loop.
- **Preservação:** Apenas o áudio/reprodução de `blue_boss` é substituível. Nenhuma regra, ataque, fase, física, KR, HP, diálogo ou visual da batalha Genocida do Blue foi alterado.

## 3. Família de Leitmotifs Originais

| Leitmotif | Personagens / Locais | Tonalidade e Modo | Contorno Melódico | Instrumentação | Observações |
| --- | --- | --- | --- | --- | --- |
| **Motivo da Fissura / Frisk** | Frisk, Ruínas, New Home, Desfecho | Ré menor / Ré dórico (recorrente em sextas abertas) | Frase ascendente de 4 notas (tônica → terça menor → quinta → quarta suspensa que resolve por grau conjunto) | Piano felpado, celesta, cordas em pizzicato e pad etéreo | Sinal sonoro das rachaduras dimensionais de Shatteredtale. Aparece sutilmente na exploração e retorna inteiro nos momentos de Determinação. |
| **Identidade de Blue (Fora do Genocídio)** | Blue Natsuki — encontros, Grillby’s, caverna dos desejos, casa dos irmãos | Fá lídio / Lá menor suave | Motivo calmo em 3 notas descendentes seguidas de pausa longa e resposta aguda delicada | Piano elétrico quente (Rhodes), vibrafone, contrabaixo acústico suave e clarinete discreto | Completamente distinto do tema de batalha Genocida de Blue. Transmite ironia cansada, inteligência e carinho contido. |
| **Tema de Blue Genocida (Julgamento)** | Batalha Genocida de Blue (blue_boss) exclusivamente | Dó# menor / Frígio dominante (escala tensa e trágica) | Tema próprio em 5 seções — zero parentesco melódico com o motivo casual de Blue nem com músicas de Undertale | Piano percussivo sombrio, cordas marcato, synth lead cortante, bateria híbrida cinematográfica e órgão de catedral | Composição épica e trágica exclusiva do confronto no Salão do Julgamento. Não reutiliza melodias existentes. |
| **Motivo de Zack** | Zack — aparições, puzzles, cozinha em Waterfall, batalha | Sol maior / Mi menor heroico | Fanfarra energética em tercinas curtas saltando em quinta justa | Metais brilhantes (trompete/trombone leve), baixo saltitante, caixa marcial e piano vertical | Na batalha vira marcha heróica vibrante; nas cenas emocionais reduz para piano e trompa solitária. |
| **Motivo de Undyne** | Undyne — emboscada, Pico, casa, encontro com Blue, Undying | Mi menor / Lá menor épico | Motivo em ostinato de semicolcheias ascendentes com salto dramático de oitava | Cordas em spiccato, trompas francesas, tímpanos, piano dramático e guitarra overdrive em Undying | Em blue_undyne_date, cruza o ostinato de Undyne em compasso calmo com o vibrafone suave de Blue. |
| **Motivo de Toriel** | Toriel — casa, cuidados maternais, batalha protetora | Fá maior / Ré menor melancólico | Linha cantante de 6 notas em balanço ternário suave (estilo canção de ninar) | Piano de cauda acolhedor, violoncelo, flauta doce/transversal e caixa de música | Suave e acolhedor em toriel_theme; dramático, veloz e doloroso em toriel_battle. |
| **Motivo de Gaster (Limbo)** | Gaster — aparição, partida de xadrez, Limbo | Atonal cromático sobre pedal de Si bemol | Arpejo simétrico de 4 notas quebrado por trítonos e silêncios abruptos | Órgão espectral, glass harmonica, sub-bass reverso e relógio mecânico distante | Desconforto intelectual e precisão matemática. Nunca usa percussão convencional. |
| **Motivo de Flowey** | Flowey — tutorial, aparições sombrias, Omega Flowey | Dó maior infantil distorcendo para Ré bemol menor dissonante | Riff saltitante curto em staccato que desafina em glissando quando a máscara cai | Xilofone/brinquedo detuned, clarinete travesso, passando para synth industrial caótico em Omega Flowey | Separação clara entre flowey (máscara inocente), flowey_menace (ameaça) e omega_flowey (caos). |
| **Motivo de Mettaton** | Mettaton — shows de TV, EX, NEO | Lá menor disco / Mi menor industrial | Hook sincopado de showbiz com graves oitavados e stabs de synth brass | Synth funk, metais eletrônicos, bateria dance-rock; em NEO vira synthwave trágico e minimalista | Três faixas distintas para diferenciar entretenimento, espetáculo final e colapso na rota Genocida. |
| **Motivo de Muffet** | Muffet — confronto nas teias de Hotland | Mi menor harmônico | Valsa travessa e rápida em pizzicato com trinados agudos | Cravo barroco, cordas em pizzicato, fagote, glockenspiel e pandeiro leve | Elegante, teatral e travessa sem perder o ritmo de esquiva. |
| **Motivo de Alphys** | Alphys — laboratório, encontros nervosos, apoio no CORE | Dó maior / Lá menor tímido | Notas curtas sincopadas com pequenas hesitações rítmicas seguidas de refrão otimista | Chiptune suave filtrado, piano elétrico fofo, baixo synth macio e shaker leve | Expressa ansiedade adorável e inteligência científica. |
| **Motivo de Asgore** | Asgore — trono, batalha final na Barreira | Si menor nobre | Acordes largos em marcha lenta com melodia descendente pesada de dever e arrependimento | Orquestra completa, metais graves, coro discreto sem letra, tímpanos e órgão | Majestoso e triste, nunca vilanesco. |
| **Motivo de Asriel** | Asriel — batalha final, forma final, reencontro e memória | Sol maior / Dó maior luminoso | Versão aberta e luminosa do Motivo da Fissura evoluindo em progressão ascendente triunfante | Piano emocional, cordas cinematográficas, guitarras melódicas e synth arpejado etéreo | Conecta asriel_hopes, asriel_phase2 e his_theme num arco emocional coeso. |

## 4. Tabela Completa de Auditoria e Status (63 faixas)

| ID | Título | Categoria | Camada | Prioridade | Loop | Duração Alvo | BPM | Tom | Substitui (Legado) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ruins` | Ecos das Ruínas | region | ambient | 1 | Sim (4s) | 160s | 92 | D minor | `ruins` | Pendente externo |
| `home` | Lareira de Toriel | locale | ambient | 1 | Sim (2s) | 150s | 78 | F major | `home` | Pendente externo |
| `tense` | Silêncio Antes da Porta | atmosphere | ambient | 1 | Sim (2s) | 120s | 70 | A minor | `tense` | Pendente externo |
| `snowdin` | Trilha de Snowdin | region | ambient | 1 | Sim (3s) | 155s | 112 | G major | `snowdin` | Pendente externo |
| `town` | Vila sob a Neve | locale | ambient | 1 | Sim (2s) | 165s | 108 | C major | `town` | Pendente externo |
| `snowdin_inn` | Pousada de Snowdin | locale | ambient | 1 | Sim (2s) | 120s | 84 | Eb major | `home` | Pendente externo |
| `grillbys` | Brasas do Grillby’s | locale | ambient | 1 | Sim (2s) | 150s | 88 | D minor | `grillbys` | Pendente externo |
| `brothers_house` | Casa dos Irmãos Natsuki | locale | ambient | 1 | Sim (2s) | 145s | 98 | F major | `home` | Pendente externo |
| `undyne_house` | Casa da Capitã | locale | ambient | 1 | Sim (2s) | 140s | 104 | E minor | `town` | Pendente externo |
| `waterfall` | Cavernas de Waterfall | region | ambient | 1 | Sim (4s) | 185s | 82 | A minor | `waterfall` | Pendente externo |
| `temmie_village` | Vila Temmie | locale | ambient | 1 | Sim (1.5s) | 110s | 128 | Bb major | `town` | Pendente externo |
| `hotland` | Forjas de Hotland | region | ambient | 1 | Sim (3s) | 170s | 118 | C minor | `hotland` | Pendente externo |
| `lab` | Laboratório da Dra. Alphys | locale | ambient | 1 | Sim (2s) | 140s | 114 | A minor | `lab` | Pendente externo |
| `mtt_resort` | Lobby do MTT Resort | locale | ambient | 1 | Sim (2s) | 155s | 102 | G minor | `town` | Pendente externo |
| `core` | Coração do CORE | region | ambient | 1 | Sim (4s) | 190s | 132 | D minor | `core` | Pendente externo |
| `true_lab` | Subsolo de Determinação | region | ambient | 1 | Sim (3s) | 175s | 64 | C minor | `true_lab` | Pendente externo |
| `new_home` | Caminhos de New Home | region | ambient | 1 | Sim (4s) | 200s | 86 | F major | `new_home` | Pendente externo |
| `judgement` | Salão do Julgamento | region | ambient | 1 | Sim (3s) | 170s | 72 | D minor | `judgement` | Pendente externo |
| `genocide_ambient` | Ecos Vazios (Rota Genocida) | atmosphere | ambient | 1 | Sim (4s) | 180s | 56 | C# minor | `tense` | Pendente externo |
| `blue_appearance` | Entrada de Blue Natsuki | appearance | character | 2 | Não | 26s | 94 | A minor | `tense` | Pendente externo |
| `blue_theme` | Blue Natsuki — Entre Fissuras | character | character | 2 | Sim (3s) | 150s | 96 | F lydian | `grillbys` | Pendente externo |
| `blue_calm` | Blue — Pausa no Silêncio | character | character | 2 | Sim (2s) | 135s | 76 | A minor | `home` | Pendente externo |
| `blue_emotional` | Blue — Peso da Memória | character | character | 2 | Sim (3s) | 160s | 68 | D minor | `tense` | Pendente externo |
| `zack_appearance` | Chegada de Zack! | appearance | character | 2 | Não | 22s | 132 | G major | `snowdin` | Pendente externo |
| `zack_chill` | Zack — Aulas e Puzzles | character | character | 2 | Sim (2s) | 130s | 120 | G major | `town` | Pendente externo |
| `zack_emotional` | Zack — Cachecol na Neve | character | character | 2 | Sim (3s) | 135s | 74 | E minor | `tense` | Pendente externo |
| `undyne_appearance` | Sombra da Capitã | appearance | character | 2 | Não | 25s | 124 | E minor | `tense` | Pendente externo |
| `undyne_chase` | Pico da Perseguição | appearance | character | 2 | Sim (2s) | 115s | 146 | E minor | `undyne` | Pendente externo |
| `toriel_theme` | Cuidado Materno | character | character | 2 | Sim (2.5s) | 145s | 80 | F major | `home` | Pendente externo |
| `gaster_appearance` | Fenda do Limbo | appearance | character | 2 | Não | 28s | 60 | Bb chromatic | `gaster` | Pendente externo |
| `gaster` | Partida no Limbo | character | character | 2 | Sim (3s) | 165s | 78 | Bb chromatic | `gaster` | Pendente externo |
| `alphys_theme` | Dra. Alphys em Ação | character | character | 2 | Sim (2s) | 130s | 122 | C major | `lab` | Pendente externo |
| `flowey` | Seu Melhor Amigo? | character | character | 2 | Sim (1.5s) | 105s | 126 | C major | `flowey` | Pendente externo |
| `flowey_menace` | Pétalas Sem Alma | character | character | 2 | Sim (2s) | 115s | 84 | Db minor | `tense` | Pendente externo |
| `frisk_theme` | Determinação | character | cutscene | 3 | Sim (3s) | 140s | 88 | D dorian | `new_home` | Pendente externo |
| `date` | Terraço ao Entardecer | locale | ambient | 1 | Sim (2s) | 140s | 92 | E major | `date` | Pendente externo |
| `blue_undyne_date` | Entre Lanças e Estrelas | cutscene | cutscene | 3 | Sim (3s) | 165s | 100 | G major | `date` | Pendente externo |
| `battle` | Confronto no Subterrâneo | battle | battle | 4 | Sim (2s) | 120s | 138 | E minor | `battle` | Pendente externo |
| `napstablook_theme` | Melodia Fantasmagórica | battle | battle | 4 | Sim (2s) | 125s | 112 | F# minor | `battle` | Pendente externo |
| `toriel_battle` | Coração em Chamas | boss | boss | 5 | Sim (3s) | 165s | 142 | D minor | `boss` | Pendente externo |
| `boss` | Duelo Decisivo (Legado) | boss | boss | 5 | Sim (2s) | 140s | 140 | D minor | `boss` | Pendente externo |
| `zack` | Marcha do Futuro Guarda! | boss | boss | 5 | Sim (2.5s) | 165s | 148 | G major | `zack` | Pendente externo |
| `undyne` | Lança da Justiça | boss | boss | 5 | Sim (3s) | 175s | 158 | E minor | `undyne` | Pendente externo |
| `undyne_undying` | Determinação Inquebrável | boss | boss | 5 | Sim (4s) | 210s | 166 | F minor | `undyne` | Pendente externo |
| `royal_guards_battle` | Guarda Real em Formação | elite | battle | 4 | Sim (2s) | 140s | 144 | C minor | `mettaton` | Pendente externo |
| `muffet` | Valsa de Seda Carmim | boss | boss | 5 | Sim (3s) | 165s | 146 | E harmonic minor | `muffet` | Pendente externo |
| `mettaton_show` | No Ar com Mettaton! | boss | boss | 5 | Sim (2s) | 150s | 130 | A minor | `mettaton` | Pendente externo |
| `mettaton_ex_boss` | Estrela do CORE (Mettaton EX) | boss | boss | 5 | Sim (4s) | 205s | 136 | B minor | `mettaton` | Pendente externo |
| `mettaton_neo` | Refletor Apagado (Mettaton NEO) | boss | boss | 5 | Sim (2s) | 135s | 128 | E minor | `tense` | Pendente externo |
| `mettaton` | Espetáculo Mettaton (Legado) | boss | boss | 5 | Sim (2s) | 150s | 132 | A minor | `mettaton` | Pendente externo |
| `final_froggit_battle` | Sábio do Núcleo | elite | battle | 4 | Sim (2s) | 135s | 134 | D minor | `battle` | Pendente externo |
| `knight_knight_battle` | Alabarda de Estrelas | elite | battle | 4 | Sim (2s) | 140s | 138 | B minor | `battle` | Pendente externo |
| `madjick_battle` | Orbes do Arcano | elite | battle | 4 | Sim (2s) | 140s | 140 | G minor | `battle` | Pendente externo |
| `endogeny_battle` | Amálgama no Escuro | elite | battle | 4 | Sim (2s) | 150s | 108 | F minor | `true_lab` | Pendente externo |
| `blue_boss` | Veredito da Fissura (Blue Genocida) | boss | boss | 5 | Sim (14s) | 270s | 156 | C# minor | `blue_boss` | Pendente externo |
| `asgore` | Peso da Coroa | boss | boss | 5 | Sim (4s) | 215s | 132 | B minor | `asgore` | Pendente externo |
| `omega_flowey` | Jardim do Pesadelo | boss | boss | 5 | Sim (3s) | 210s | 162 | D chromatic | `omega_flowey` | Pendente externo |
| `asriel_hopes` | Céu Estilhaçado | boss | boss | 5 | Sim (4s) | 225s | 152 | G major | `asriel_hopes` | Pendente externo |
| `asriel_phase2` | Salve Cada Alma | boss | boss | 5 | Sim (4s) | 220s | 158 | A major | `asriel_hopes` | Pendente externo |
| `his_theme` | Memória que Restou | ending | ending | 6 | Sim (3s) | 175s | 74 | G major | `his_theme` | Pendente externo |
| `surface_sunset` | Horizonte Sem Barreira | ending | ending | 6 | Sim (4s) | 185s | 84 | E major | `surface_sunset` | Pendente externo |
| `credits` | Última Fissura (Créditos) | ending | ending | 6 | Não | 210s | 118 | C major | `credits` | Pendente externo |
| `chara_void` | Depois do Fim | ending | ending | 6 | Sim (2s) | 150s | 52 | C minor | `chara_void` | Pendente externo |

## 5. Prompts Prontos para Lyria 4 (por Faixa)

### `ruins` — Ecos das Ruínas
- **Arquivo de destino:** `public/audio/ruins.ogg` ou `public/audio/ruins.mp3`
- **Contexto / Rota:** Pacifista / Neutro
- **Parâmetros:** 160s · 92 BPM · D minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Original instrumental JRPG ruins exploration theme, melancholic yet gentle, felted piano arpeggios, soft celesta, distant pizzicato strings, warm hall reverb, subtle haunting woodwind melody introducing a mysterious 4-note rising motif, 92 BPM, D minor, loopable game soundtrack, no vocals, no Undertale melody quotes.

### `home` — Lareira de Toriel
- **Arquivo de destino:** `public/audio/home.ogg` ou `public/audio/home.mp3`
- **Contexto / Rota:** Casa de Toriel (Ruínas)
- **Parâmetros:** 150s · 78 BPM · F major · Leitmotif: `toriel` · Loop: Sim
- **Prompt Lyria 4:**
> Warm cozy fantasy home theme, intimate acoustic guitar fingerpicking, mellow upright piano, gentle hearth atmosphere, soft flute lullaby countermelody, nostalgic safe haven feeling, 78 BPM, F major, seamless loop, instrumental only, no vocals, original composition.

### `tense` — Silêncio Antes da Porta
- **Arquivo de destino:** `public/audio/tense.ogg` ou `public/audio/tense.mp3`
- **Contexto / Rota:** Passagens de tensão, subsolo, limiares de chefe
- **Parâmetros:** 120s · 70 BPM · A minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Subtle tense underground corridor ambient score, low bowed double bass drone, fragile distant piano notes with sparse intervals, muffled echoing drip textures, quiet suspense building without drums, 70 BPM, A minor, seamless loop, instrumental game music, no vocals.

### `snowdin` — Trilha de Snowdin
- **Arquivo de destino:** `public/audio/snowdin.ogg` ou `public/audio/snowdin.mp3`
- **Contexto / Rota:** Floresta e trilhas de Snowdin
- **Parâmetros:** 155s · 112 BPM · G major · Leitmotif: `zack` · Loop: Sim
- **Prompt Lyria 4:**
> Original snowy forest RPG exploration music, crisp glockenspiel, warm wooden marimba, plucked acoustic strings, gentle sleigh-bell shimmer, friendly adventurous atmosphere with a hint of winter mystery, 112 BPM, G major, seamless loop, instrumental only.

### `town` — Vila sob a Neve
- **Arquivo de destino:** `public/audio/town.ogg` ou `public/audio/town.mp3`
- **Contexto / Rota:** Snowdin Town e lojas comunitárias
- **Parâmetros:** 165s · 108 BPM · C major · Leitmotif: `zack` · Loop: Sim
- **Prompt Lyria 4:**
> Lively cozy snowy village RPG town theme, bright upright piano, buoyant clarinet melody, brushed snare, warm acoustic bass, charming winter market feel, slightly nostalgic harmony, 108 BPM, C major, seamless loop, no vocals, original melody.

### `snowdin_inn` — Pousada de Snowdin
- **Arquivo de destino:** `public/audio/snowdin_inn.ogg` ou `public/audio/snowdin_inn.mp3`
- **Contexto / Rota:** Pousada de Snowdin (antes compartilhava home)
- **Parâmetros:** 120s · 84 BPM · Eb major · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Sleepy cozy winter inn lobby theme, gentle Rhodes electric piano, soft vibraphone lullaby, warm muffled fireplace texture, faint music box sparkles, calm rest stop atmosphere, 84 BPM, Eb major, seamless loop, instrumental only.

### `grillbys` — Brasas do Grillby’s
- **Arquivo de destino:** `public/audio/grillbys.ogg` ou `public/audio/grillbys.mp3`
- **Contexto / Rota:** Taverna Grillby’s em Snowdin
- **Parâmetros:** 150s · 88 BPM · D minor · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Warm subterranean jazz diner soundtrack, soft tenor saxophone phrasing, mellow Rhodes chords, walking upright bass, gentle brushed ride cymbal, crackling cozy late-night ambiance, relaxed melancholic mood, 88 BPM, D minor, seamless loop, instrumental only.

### `brothers_house` — Casa dos Irmãos Natsuki
- **Arquivo de destino:** `public/audio/brothers_house.ogg` ou `public/audio/brothers_house.mp3`
- **Contexto / Rota:** Casa de Blue e Zack (antes compartilhava home)
- **Parâmetros:** 145s · 98 BPM · F major · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Charming quirky brothers house RPG theme blending relaxed jazz piano with playful light acoustic rhythm, warm vibraphone motif echoing tired affection and brotherly humor, cozy living room feel, 98 BPM, F major, seamless loop, instrumental only.

### `undyne_house` — Casa da Capitã
- **Arquivo de destino:** `public/audio/undyne_house.ogg` ou `public/audio/undyne_house.mp3`
- **Contexto / Rota:** Casa de Undyne (antes compartilhava town)
- **Parâmetros:** 140s · 104 BPM · E minor · Leitmotif: `undyne` · Loop: Sim
- **Prompt Lyria 4:**
> Energetic rustic warrior home RPG theme, lively acoustic guitar strums, warm cello ostinato, playful wooden percussion, confident heroic warmth slightly softened into friendly domestic charm, 104 BPM, E minor, seamless loop, instrumental only.

### `waterfall` — Cavernas de Waterfall
- **Arquivo de destino:** `public/audio/waterfall.ogg` ou `public/audio/waterfall.mp3`
- **Contexto / Rota:** Região de Waterfall
- **Parâmetros:** 185s · 82 BPM · A minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Atmospheric bioluminescent underground cavern RPG soundtrack, shimmering glass harp, flowing harp arpeggios, expressive solo cello carrying a poignant 4-note motif, soft echoing chimes, serene wonder and ancient memory, 82 BPM, A minor, seamless loop, instrumental only.

### `temmie_village` — Vila Temmie
- **Arquivo de destino:** `public/audio/temmie_village.ogg` ou `public/audio/temmie_village.mp3`
- **Contexto / Rota:** Vila Temmie em Waterfall (antes compartilhava town)
- **Parâmetros:** 110s · 128 BPM · Bb major · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Quirky joyful hidden village RPG theme, bouncy xylophone, playful staccato woodwinds, tiny toy snare and pizzicato bass, cute eccentric energy without sounding grating, 128 BPM, Bb major, seamless loop, instrumental only.

### `hotland` — Forjas de Hotland
- **Arquivo de destino:** `public/audio/hotland.ogg` ou `public/audio/hotland.mp3`
- **Contexto / Rota:** Região industrial e vulcânica de Hotland
- **Parâmetros:** 170s · 118 BPM · C minor · Leitmotif: `alphys` · Loop: Sim
- **Prompt Lyria 4:**
> Driving industrial fantasy RPG region theme, warm analog synth bassline, crisp syncopated metallic percussion, expressive electric piano hooks, layered shimmering pads conveying glowing magma and sleek machinery, 118 BPM, C minor, seamless loop, instrumental only.

### `lab` — Laboratório da Dra. Alphys
- **Arquivo de destino:** `public/audio/lab.ogg` ou `public/audio/lab.mp3`
- **Contexto / Rota:** Laboratório principal e anexo em Hotland
- **Parâmetros:** 140s · 114 BPM · A minor · Leitmotif: `alphys` · Loop: Sim
- **Prompt Lyria 4:**
> Quirky retro-modern science lab RPG theme, soft filtered chiptune bells, bubbly analog synth arpeggios, light electronic tick rhythm, curious slightly anxious mood blending sci-fi nostalgia and warmth, 114 BPM, A minor, seamless loop, instrumental only.

### `mtt_resort` — Lobby do MTT Resort
- **Arquivo de destino:** `public/audio/mtt_resort.ogg` ou `public/audio/mtt_resort.mp3`
- **Contexto / Rota:** MTT Resort e beco (antes compartilhava town)
- **Parâmetros:** 155s · 102 BPM · G minor · Leitmotif: `mettaton` · Loop: Sim
- **Prompt Lyria 4:**
> Glamorous retro-futuristic hotel lounge music, silky Fender Rhodes, smooth muted trumpet, velvet bass groove, understated electronic pulse, upscale neon hospitality feel with subtle dramatic flair, 102 BPM, G minor, seamless loop, instrumental only.

### `core` — Coração do CORE
- **Arquivo de destino:** `public/audio/core.ogg` ou `public/audio/core.mp3`
- **Contexto / Rota:** Estrutura completa linear e ramificada do CORE
- **Parâmetros:** 190s · 132 BPM · D minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> High-stakes sleek sci-fi dungeon RPG theme, soaring analog synth lead weaving over driving arpeggiated sequences, tight electronic drums, orchestral string stabs, urgent forward momentum toward the climax, 132 BPM, D minor, seamless loop, instrumental only.

### `true_lab` — Subsolo de Determinação
- **Arquivo de destino:** `public/audio/true_lab.ogg` ou `public/audio/true_lab.mp3`
- **Contexto / Rota:** Laboratório Verdadeiro (Pacifista)
- **Parâmetros:** 175s · 64 BPM · C minor · Leitmotif: `gaster` · Loop: Sim
- **Prompt Lyria 4:**
> Unsettling scientific horror ambient RPG score, detuned flickering synth pads, warped distant music box fragments, low pulsing ventilator hum, sparse dissonant piano chords, clinical eerie emptiness, 64 BPM, C minor, seamless loop, instrumental only.

### `new_home` — Caminhos de New Home
- **Arquivo de destino:** `public/audio/new_home.ogg` ou `public/audio/new_home.mp3`
- **Contexto / Rota:** New Home e Sala do Trono antes da luta
- **Parâmetros:** 200s · 86 BPM · F major · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Bittersweet emotional RPG finale town theme, intimate solo piano opening blossoming into warm nylon guitar, tender solo violin, and gentle swelling string section, memory-filled sunset mood, 86 BPM, F major, seamless loop, instrumental only.

### `judgement` — Salão do Julgamento
- **Arquivo de destino:** `public/audio/judgement.ogg` ou `public/audio/judgement.mp3`
- **Contexto / Rota:** Corredor dourado antes do veredito
- **Parâmetros:** 170s · 72 BPM · D minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Solemn sacred golden cathedral hall ambient theme, warm pipe organ sustain, soft distant bell tolls, delicate lone piano notes echoing softly through tall stained-glass arches, reflective weight of past choices, 72 BPM, D minor, seamless loop, instrumental only.

### `genocide_ambient` — Ecos Vazios (Rota Genocida)
- **Arquivo de destino:** `public/audio/genocide_ambient.ogg` ou `public/audio/genocide_ambient.mp3`
- **Contexto / Rota:** Regiões evacuadas na rota Genocida
- **Parâmetros:** 180s · 56 BPM · C# minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Bleak eerie empty world ambient drone for a hollow genocide route, slow wind rushing through abandoned halls, distant sub-bass pulse, rare frozen bowed harmonic tones, total absence of melody and warmth, 56 BPM, C# minor, seamless loop, instrumental only.

### `blue_appearance` — Entrada de Blue Natsuki
- **Arquivo de destino:** `public/audio/blue_appearance.ogg` ou `public/audio/blue_appearance.mp3`
- **Contexto / Rota:** Primeira aparição de Blue fora do Genocídio
- **Parâmetros:** 26s · 94 BPM · A minor · Leitmotif: `blue_non_genocide` · Loop: Não
- **Prompt Lyria 4:**
> Short cinematic character entrance cue, mysterious soft footsteps vibe, lone warm Rhodes chord resolving into a dry cool vibraphone 3-note sigh and subtle low upright bass slide, calm guarded intelligence, 94 BPM, A minor, 26 seconds non-looping, instrumental only, completely different from boss music.

### `blue_theme` — Blue Natsuki — Entre Fissuras
- **Arquivo de destino:** `public/audio/blue_theme.ogg` ou `public/audio/blue_theme.mp3`
- **Contexto / Rota:** Tema de Blue fora da rota Genocida
- **Parâmetros:** 150s · 96 BPM · F lydian · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Original character theme for a sharp tired protective older brother outside battle, mellow jazz-infused Rhodes electric piano, tender vibraphone motif, warm acoustic bass, subtle brushed percussion, slight wry humor hiding deep sorrow, 96 BPM, F lydian, seamless loop, completely separate from any boss theme, instrumental only.

### `blue_calm` — Blue — Pausa no Silêncio
- **Arquivo de destino:** `public/audio/blue_calm.ogg` ou `public/audio/blue_calm.mp3`
- **Contexto / Rota:** Conversas calmas com Blue fora do Genocídio
- **Parâmetros:** 135s · 76 BPM · A minor · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Gentle contemplative character conversation theme, sparse warm electric piano, soft clarinet sustaining lonely notes, delicate rain-like celesta harmonics, quiet tired warmth, 76 BPM, A minor, seamless loop, instrumental only.

### `blue_emotional` — Blue — Peso da Memória
- **Arquivo de destino:** `public/audio/blue_emotional.ogg` ou `public/audio/blue_emotional.mp3`
- **Contexto / Rota:** Cenas emocionais ou de luto de Blue (fora do Genocídio / pós-Zack)
- **Parâmetros:** 160s · 68 BPM · D minor · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Heartbreaking restrained emotional character theme, slow solo piano playing a fragile version of a gentle 3-note descending sigh, joined gradually by weeping cello and faint distant vibraphone, grief and quiet resolve, 68 BPM, D minor, seamless loop, instrumental only.

### `zack_appearance` — Chegada de Zack!
- **Arquivo de destino:** `public/audio/zack_appearance.ogg` ou `public/audio/zack_appearance.mp3`
- **Contexto / Rota:** Entrada cômica/heroica de Zack na ponte
- **Parâmetros:** 22s · 132 BPM · G major · Leitmotif: `zack` · Loop: Não
- **Prompt Lyria 4:**
> Short energetic brassy hero entrance cue for an enthusiastic young sentry, jaunty muted trumpet fanfare, snappy marching snare roll, playful ascending piano run ending on a proud dramatic sting, 132 BPM, G major, 22 seconds non-looping, instrumental only.

### `zack_chill` — Zack — Aulas e Puzzles
- **Arquivo de destino:** `public/audio/zack_chill.ogg` ou `public/audio/zack_chill.mp3`
- **Contexto / Rota:** Interações leves com Zack (puzzles, cozinha em Waterfall)
- **Parâmetros:** 130s · 120 BPM · G major · Leitmotif: `zack` · Loop: Sim
- **Prompt Lyria 4:**
> Upbeat charming eccentric RPG character theme, jaunty ragtime-meets-march piano, bright tuba bass bounce, cheerful glockenspiel, crisp claps and snare, enthusiastic determined personality, 120 BPM, G major, seamless loop, instrumental only.

### `zack_emotional` — Zack — Cachecol na Neve
- **Arquivo de destino:** `public/audio/zack_emotional.ogg` ou `public/audio/zack_emotional.mp3`
- **Contexto / Rota:** Momentos sérios ou despedida de Zack
- **Parâmetros:** 135s · 74 BPM · E minor · Leitmotif: `zack` · Loop: Sim
- **Prompt Lyria 4:**
> Poignant vulnerable version of a brave brass motif, solo French horn and soft felted piano in minor key, gentle string pad swell, bittersweet courage and innocence, 74 BPM, E minor, seamless loop, instrumental only.

### `undyne_appearance` — Sombra da Capitã
- **Arquivo de destino:** `public/audio/undyne_appearance.ogg` ou `public/audio/undyne_appearance.mp3`
- **Contexto / Rota:** Emboscada de Undyne na grama alta
- **Parâmetros:** 25s · 124 BPM · E minor · Leitmotif: `undyne` · Loop: Não
- **Prompt Lyria 4:**
> Tense cinematic warrior ambush cue, sharp metallic spear resonance, rising low brass growl, fast anxious string tremolos building to a dramatic sudden silent drop, 124 BPM, E minor, 25 seconds non-looping, instrumental only.

### `undyne_chase` — Pico da Perseguição
- **Arquivo de destino:** `public/audio/undyne_chase.ogg` ou `public/audio/undyne_chase.mp3`
- **Contexto / Rota:** Confronto no Pico antes da batalha
- **Parâmetros:** 115s · 146 BPM · E minor · Leitmotif: `undyne` · Loop: Sim
- **Prompt Lyria 4:**
> Urgent pre-battle standoff theme, relentless pounding timpani pulse, jagged spiccato cello ostinato, heroic menacing brass chords rising in tension over rushing cavern wind, 146 BPM, E minor, seamless loop, instrumental only.

### `toriel_theme` — Cuidado Materno
- **Arquivo de destino:** `public/audio/toriel_theme.ogg` ou `public/audio/toriel_theme.mp3`
- **Contexto / Rota:** Conversas afetivas com Toriel nas Ruínas e casa
- **Parâmetros:** 145s · 80 BPM · F major · Leitmotif: `toriel` · Loop: Sim
- **Prompt Lyria 4:**
> Tender protective motherly RPG character theme, flowing 3/4 waltz on grand piano, warm expressive cello countermelody, gentle wooden flute harmony, comfort tinted with ancient worry, 80 BPM, F major, seamless loop, instrumental only.

### `gaster_appearance` — Fenda do Limbo
- **Arquivo de destino:** `public/audio/gaster_appearance.ogg` ou `public/audio/gaster_appearance.mp3`
- **Contexto / Rota:** Aparição da porta e cena de xadrez com Gaster
- **Parâmetros:** 28s · 60 BPM · Bb chromatic · Leitmotif: `gaster` · Loop: Não
- **Prompt Lyria 4:**
> Eerie cerebral entity appearance cue, inverted shimmering glass harmonica arpeggio, distant slow grandfather clock tick, warped reversed breath texture, stark low organ interval resolving into hollow silence, 60 BPM, Bb chromatic, 28 seconds non-looping, instrumental only.

### `gaster` — Partida no Limbo
- **Arquivo de destino:** `public/audio/gaster.ogg` ou `public/audio/gaster.mp3`
- **Contexto / Rota:** Sala do Limbo e diálogos com Gaster
- **Parâmetros:** 165s · 78 BPM · Bb chromatic · Leitmotif: `gaster` · Loop: Sim
- **Prompt Lyria 4:**
> Hypnotic enigmatic void chess-match theme, symmetrical repeating 4-note glass marimba and muted harpsichord figure shifting across strange tritones, hollow cathedral pipe organ bass, timeless detached dread, 78 BPM, Bb chromatic, seamless loop, instrumental only.

### `alphys_theme` — Dra. Alphys em Ação
- **Arquivo de destino:** `public/audio/alphys_theme.ogg` ou `public/audio/alphys_theme.mp3`
- **Contexto / Rota:** Encontros e cenas com Alphys no Lab/Resort
- **Parâmetros:** 130s · 122 BPM · C major · Leitmotif: `alphys` · Loop: Sim
- **Prompt Lyria 4:**
> Endearing slightly nervous genius scientist RPG character theme, bright plucky synth bells, playful hesitant syncopation, warm bass groove, upbeat optimistic chorus blending retro anime charm and cozy electronics, 122 BPM, C major, seamless loop, instrumental only.

### `flowey` — Seu Melhor Amigo?
- **Arquivo de destino:** `public/audio/flowey.ogg` ou `public/audio/flowey.mp3`
- **Contexto / Rota:** Introdução enganosamente simpática de Flowey
- **Parâmetros:** 105s · 126 BPM · C major · Leitmotif: `flowey` · Loop: Sim
- **Prompt Lyria 4:**
> Deceptively cheerful toy-box RPG villain theme, crisp bouncing xylophone and quirky clarinet playing a bright naive tune with barely perceptible uncanny pitch bends and subtle minor bass shadows underneath, 126 BPM, C major, seamless loop, instrumental only.

### `flowey_menace` — Pétalas Sem Alma
- **Arquivo de destino:** `public/audio/flowey_menace.ogg` ou `public/audio/flowey_menace.mp3`
- **Contexto / Rota:** Aparições sombrias de Flowey (Waterfall, Hotland, Genocida)
- **Parâmetros:** 115s · 84 BPM · Db minor · Leitmotif: `flowey` · Loop: Sim
- **Prompt Lyria 4:**
> Sinister stripped-down menacing theme for a soulless flower stalker, slowly detuned music box notes dripping over jagged sub-bass pulses and dry unsettling scrapes, cold psychological threat, 84 BPM, Db minor, seamless loop, instrumental only.

### `frisk_theme` — Determinação
- **Arquivo de destino:** `public/audio/frisk_theme.ogg` ou `public/audio/frisk_theme.mp3`
- **Contexto / Rota:** Momentos decisivos de Frisk e reflexões de rota
- **Parâmetros:** 140s · 88 BPM · D dorian · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Quiet heroic resolve theme for a silent young traveler, solo piano stating a clear noble 4-note rising motif, accompanied by warm soft cello and delicate shimmering synth pad, quiet strength and hope, 88 BPM, D dorian, seamless loop, instrumental only.

### `date` — Terraço ao Entardecer
- **Arquivo de destino:** `public/audio/date.ogg` ou `public/audio/date.mp3`
- **Contexto / Rota:** Ambiente do terraço romântico do MTT Resort
- **Parâmetros:** 140s · 92 BPM · E major · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Warm golden-hour rooftop terrace ambient theme, romantic acoustic nylon guitar, gentle Rhodes swells, mellow vibraphone accents, distant breezy atmosphere, lighthearted sincere warmth, 92 BPM, E major, seamless loop, instrumental only.

### `blue_undyne_date` — Entre Lanças e Estrelas
- **Arquivo de destino:** `public/audio/blue_undyne_date.ogg` ou `public/audio/blue_undyne_date.mp3`
- **Contexto / Rota:** Cena especial do encontro de Blue e Undyne no terraço
- **Parâmetros:** 165s · 100 BPM · G major · Leitmotif: `blue_non_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Charming heartfelt duet-like RPG cutscene theme weaving a relaxed cool vibraphone motif together with a bold playful acoustic guitar and warm French horn melody, awkward sweetness turning genuine, 100 BPM, G major, seamless loop, instrumental only.

### `battle` — Confronto no Subterrâneo
- **Arquivo de destino:** `public/audio/battle.ogg` ou `public/audio/battle.mp3`
- **Contexto / Rota:** Encontros comuns em todas as regiões
- **Parâmetros:** 120s · 138 BPM · E minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Punchy energetic classic RPG regular battle theme, tight live-feel drums, funky driving bassline, crisp lead synth and brassy hits trading phrases over rhythmic piano chords, exciting without overshadowing bosses, 138 BPM, E minor, seamless loop, instrumental only.

### `napstablook_theme` — Melodia Fantasmagórica
- **Arquivo de destino:** `public/audio/napstablook_theme.ogg` ou `public/audio/napstablook_theme.mp3`
- **Contexto / Rota:** Batalha/interação com Napstablook
- **Parâmetros:** 125s · 112 BPM · F# minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Charming shy lo-fi ghost RPG battle theme, gentle bouncy synth swing, warm wobbly Rhodes chords, soft brushed snare, whimsical melancholic whistle melody, polite eerie charm, 112 BPM, F# minor, seamless loop, instrumental only.

### `toriel_battle` — Coração em Chamas
- **Arquivo de destino:** `public/audio/toriel_battle.ogg` ou `public/audio/toriel_battle.mp3`
- **Contexto / Rota:** Batalha contra Toriel (Ruínas)
- **Parâmetros:** 165s · 142 BPM · D minor · Leitmotif: `toriel` · Loop: Sim
- **Prompt Lyria 4:**
> Emotional dramatic RPG boss battle theme, urgent grand piano driving relentless arpeggios, passionate soaring strings and weeping cello stating a maternal lullaby turned tragic fight, tight orchestral percussion, sorrow and fierce protection, 142 BPM, D minor, seamless loop, instrumental only.

### `boss` — Duelo Decisivo (Legado)
- **Arquivo de destino:** `public/audio/boss.ogg` ou `public/audio/boss.mp3`
- **Contexto / Rota:** Reserva compatível com ID legado
- **Parâmetros:** 140s · 140 BPM · D minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Dramatic orchestral RPG mini-boss theme, driving low strings, resolute brass stabs, energetic piano melody, tense rhythmic drums, 140 BPM, D minor, seamless loop, instrumental only.

### `zack` — Marcha do Futuro Guarda!
- **Arquivo de destino:** `public/audio/zack.ogg` ou `public/audio/zack.mp3`
- **Contexto / Rota:** Batalha contra Zack em Snowdin
- **Parâmetros:** 165s · 148 BPM · G major · Leitmotif: `zack` · Loop: Sim
- **Prompt Lyria 4:**
> Exhilarating playful heroic RPG boss battle theme, blistering upbeat brass section, crisp marching snare and rock drum kit, dashing electric guitar and piano runs, joyful theatrical confidence, 148 BPM, G major, seamless loop, instrumental only.

### `undyne` — Lança da Justiça
- **Arquivo de destino:** `public/audio/undyne.ogg` ou `public/audio/undyne.mp3`
- **Contexto / Rota:** Batalha contra Undyne (Pacifista / Neutro)
- **Parâmetros:** 175s · 158 BPM · E minor · Leitmotif: `undyne` · Loop: Sim
- **Prompt Lyria 4:**
> Fierce heroic RPG boss battle theme, relentless driving piano and fast string spiccato, bold soaring French horn and brass melody, crashing cymbals and intense live drums, unstoppable warrior spirit, 158 BPM, E minor, seamless loop, instrumental only.

### `undyne_undying` — Determinação Inquebrável
- **Arquivo de destino:** `public/audio/undyne_undying.ogg` ou `public/audio/undyne_undying.mp3`
- **Contexto / Rota:** Undyne the Undying (Rota Genocida)
- **Parâmetros:** 210s · 166 BPM · F minor · Leitmotif: `undyne` · Loop: Sim
- **Prompt Lyria 4:**
> Epic tragic high-intensity RPG boss soundtrack for a last-stand heroine, furious symphonic rock drums, blazing orchestral brass, soaring violin lead crying above distorted rhythm guitar and grand piano ostinatos, desperate defiant heroism, 166 BPM, F minor, seamless loop, instrumental only.

### `royal_guards_battle` — Guarda Real em Formação
- **Arquivo de destino:** `public/audio/royal_guards_battle.ogg` ou `public/audio/royal_guards_battle.mp3`
- **Contexto / Rota:** Batalha dos Guardas Reais (antes compartilhava mettaton)
- **Parâmetros:** 140s · 144 BPM · C minor · Leitmotif: `undyne` · Loop: Sim
- **Prompt Lyria 4:**
> Synchronized armored duo RPG mini-boss theme, crisp double-time snare march, bold low brass riffs, driving organ chords, energetic percussive rock bassline, disciplined fiery teamwork, 144 BPM, C minor, seamless loop, instrumental only.

### `muffet` — Valsa de Seda Carmim
- **Arquivo de destino:** `public/audio/muffet.ogg` ou `public/audio/muffet.mp3`
- **Contexto / Rota:** Batalha contra Muffet em Hotland
- **Parâmetros:** 165s · 146 BPM · E harmonic minor · Leitmotif: `muffet` · Loop: Sim
- **Prompt Lyria 4:**
> Mischievous fast baroque-electro RPG boss battle theme, virtuosic harpsichord arpeggios, snappy pizzicato strings, playful bassoon, nimble glitchy light drums, theatrical spider ballroom elegance, 146 BPM, E harmonic minor, seamless loop, instrumental only.

### `mettaton_show` — No Ar com Mettaton!
- **Arquivo de destino:** `public/audio/mettaton_show.ogg` ou `public/audio/mettaton_show.mp3`
- **Contexto / Rota:** Shows de Culinária e Notícias de Mettaton
- **Parâmetros:** 150s · 130 BPM · A minor · Leitmotif: `mettaton` · Loop: Sim
- **Prompt Lyria 4:**
> Glitzy high-energy TV game-show RPG soundtrack, punchy funk synth bass, flashy brass stabs, sparkling disco strings, crisp four-on-the-floor pop drums, theatrical quiz-show glamour, 130 BPM, A minor, seamless loop, instrumental only.

### `mettaton_ex_boss` — Estrela do CORE (Mettaton EX)
- **Arquivo de destino:** `public/audio/mettaton_ex_boss.ogg` ou `public/audio/mettaton_ex_boss.mp3`
- **Contexto / Rota:** Batalha final contra Mettaton EX
- **Parâmetros:** 205s · 136 BPM · B minor · Leitmotif: `mettaton` · Loop: Sim
- **Prompt Lyria 4:**
> Show-stopping synthwave electro-rock boss battle theme, massive gated drums, dazzling funky slap bass, triumphant brass-synth hook, soaring electric guitar solo trading with glamorous disco strings, dazzling stadium spectacle, 136 BPM, B minor, seamless loop, instrumental only.

### `mettaton_neo` — Refletor Apagado (Mettaton NEO)
- **Arquivo de destino:** `public/audio/mettaton_neo.ogg` ou `public/audio/mettaton_neo.mp3`
- **Contexto / Rota:** Confronto contra Mettaton NEO na rota Genocida (antes usava tense)
- **Parâmetros:** 135s · 128 BPM · E minor · Leitmotif: `mettaton` · Loop: Sim
- **Prompt Lyria 4:**
> Tragic heroic dark synthwave boss theme cut with stark silence, heavy echoing industrial kick, mournful blazing analog lead echoing a fractured glamour motif, poignant tension, 128 BPM, E minor, seamless loop, instrumental only.

### `mettaton` — Espetáculo Mettaton (Legado)
- **Arquivo de destino:** `public/audio/mettaton.ogg` ou `public/audio/mettaton.mp3`
- **Contexto / Rota:** Compatibilidade legada
- **Parâmetros:** 150s · 132 BPM · A minor · Leitmotif: `mettaton` · Loop: Sim
- **Prompt Lyria 4:**
> Upbeat glamorous electro-funk game show battle music, tight synth brass and disco beat, 132 BPM, A minor, seamless loop, instrumental only.

### `final_froggit_battle` — Sábio do Núcleo
- **Arquivo de destino:** `public/audio/final_froggit_battle.ogg` ou `public/audio/final_froggit_battle.mp3`
- **Contexto / Rota:** Elite Final Froggit no CORE (antes usava battle)
- **Parâmetros:** 135s · 134 BPM · D minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Focused mystical elite RPG battle theme, crisp taiko-meets-electronic percussion, contemplative shamisen-like plucked synth, soaring woodwind motif over pulsing core bass, disciplined intensity, 134 BPM, D minor, seamless loop, instrumental only.

### `knight_knight_battle` — Alabarda de Estrelas
- **Arquivo de destino:** `public/audio/knight_knight_battle.ogg` ou `public/audio/knight_knight_battle.mp3`
- **Contexto / Rota:** Elite Knight Knight no CORE (antes usava battle)
- **Parâmetros:** 140s · 138 BPM · B minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Noble chivalric cyber-dungeon elite battle theme, heavy metallic drum cadence, heroic low brass, sparkling nocturnal celesta chords, resolute guitar rhythm, 138 BPM, B minor, seamless loop, instrumental only.

### `madjick_battle` — Orbes do Arcano
- **Arquivo de destino:** `public/audio/madjick_battle.ogg` ou `public/audio/madjick_battle.mp3`
- **Contexto / Rota:** Elite Madjick no CORE (antes usava battle)
- **Parâmetros:** 140s · 140 BPM · G minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Hypnotic arcane conjurer elite battle theme, swirling synth harp arpeggios, brisk syncopated tabla and electronic beats, mysterious oboe lead, sparkling astral energy, 140 BPM, G minor, seamless loop, instrumental only.

### `endogeny_battle` — Amálgama no Escuro
- **Arquivo de destino:** `public/audio/endogeny_battle.ogg` ou `public/audio/endogeny_battle.mp3`
- **Contexto / Rota:** Batalha contra Endogeny no Laboratório Verdadeiro (antes usava true_lab)
- **Parâmetros:** 150s · 108 BPM · F minor · Leitmotif: `gaster` · Loop: Sim
- **Prompt Lyria 4:**
> Eerie unsettling yet weirdly bittersweet RPG horror battle theme, warped wobbling synth bass, scattered clattering percussion, melting piano chords occasionally flickering into warm lost canine warmth, 108 BPM, F minor, seamless loop, instrumental only.

### `blue_boss` — Veredito da Fissura (Blue Genocida)
- **Arquivo de destino:** `public/audio/blue_boss.ogg` ou `public/audio/blue_boss.mp3`
- **Contexto / Rota:** PRIORIDADE MÁXIMA — Batalha Genocida de Blue (blue_boss). Música substituível sem alterar nenhum código de combate.
- **Parâmetros:** 270s · 156 BPM · C# minor · Leitmotif: `blue_genocide` · Loop: Sim
- **Prompt Lyria 4:**
> Original 4-minute 30-second tragic epic final boss symphony for a judgment hall battle, 156 BPM, C# minor and Phrygian dominant, zero similarity to Megalovania or Undertale melodies. Clear 5-section arc: (1) Intro 0:00-0:28 solemn cathedral organ pedal, sparse dark hammered piano and ticking clock silence; (2) Development 0:28-1:15 crisp driving breakbeat enters with sharp pizzicato and intense angular synth-lead main motif; (3) Intensity buildup 1:15-2:10 rapid string runs, thunderous hybrid war drums, bass distortion and rising brass tension; (4) Climax 2:10-3:30 full cathartic symphonic-electronic eruption blending pipe organ, razor lead synth, emotional high strings and double-kick percussion; (5) Concluding section 3:30-4:30 exhausted tragic breakdown returning to trembling lone piano, echoing organ tail and resolute loopable transition. Instrumental only, studio quality.

### `asgore` — Peso da Coroa
- **Arquivo de destino:** `public/audio/asgore.ogg` ou `public/audio/asgore.mp3`
- **Contexto / Rota:** Batalha final contra Asgore na Barreira
- **Parâmetros:** 215s · 132 BPM · B minor · Leitmotif: `asgore` · Loop: Sim
- **Prompt Lyria 4:**
> Majestic heartbreaking royal RPG final boss soundtrack, thunderous pipe organ and deep brass opening, sweeping tragic orchestral strings, determined heavy timpani and rock drums, noble duty weighed down by profound grief, 132 BPM, B minor, seamless loop, instrumental only.

### `omega_flowey` — Jardim do Pesadelo
- **Arquivo de destino:** `public/audio/omega_flowey.ogg` ou `public/audio/omega_flowey.mp3`
- **Contexto / Rota:** Batalha contra Omega Flowey (Final Neutro)
- **Parâmetros:** 210s · 162 BPM · D chromatic · Leitmotif: `flowey` · Loop: Sim
- **Prompt Lyria 4:**
> Chaotic terrifying industrial electronic boss battle track, screaming glitched synth stabs, crushing distorted breakbeats, warped carnival organ bursts clashing with menacing alarm textures and jagged bass drops, relentless madness, 162 BPM, D chromatic, seamless loop, instrumental only.

### `asriel_hopes` — Céu Estilhaçado
- **Arquivo de destino:** `public/audio/asriel_hopes.ogg` ou `public/audio/asriel_hopes.mp3`
- **Contexto / Rota:** Batalha contra Asriel Dreemurr — Fase 1 (Pacifista Verdadeiro)
- **Parâmetros:** 225s · 152 BPM · G major · Leitmotif: `asriel` · Loop: Sim
- **Prompt Lyria 4:**
> Triumphant radiant cosmic RPG final boss soundtrack, soaring electric guitar melody harmonized with lush orchestral strings, sparkling synth arpeggios, euphoric driving rock drums, hopeful emotional climax built around an original 4-note rising motif, 152 BPM, G major, seamless loop, instrumental only.

### `asriel_phase2` — Salve Cada Alma
- **Arquivo de destino:** `public/audio/asriel_phase2.ogg` ou `public/audio/asriel_phase2.mp3`
- **Contexto / Rota:** Asriel Dreemurr — Fases 2 a 4 (Anjo / Salvar almas)
- **Parâmetros:** 220s · 158 BPM · A major · Leitmotif: `asriel` · Loop: Sim
- **Prompt Lyria 4:**
> Transcendent uplifting RPG final phase theme, explosive symphonic rock crescendo, bright cathedral choir pads without words, weeping solo violin soaring over shimmering rainbow synth waves and thunderous heroic drums, pure catharsis and forgiveness, 158 BPM, A major, seamless loop, instrumental only.

### `his_theme` — Memória que Restou
- **Arquivo de destino:** `public/audio/his_theme.ogg` ou `public/audio/his_theme.mp3`
- **Contexto / Rota:** Abraço e despedida de Asriel no Pacifista Verdadeiro
- **Parâmetros:** 175s · 74 BPM · G major · Leitmotif: `asriel` · Loop: Sim
- **Prompt Lyria 4:**
> Deeply moving bittersweet farewell piano and strings theme, fragile music box introduction blooming into tender solo violin and soft warm cello swelling with peaceful acceptance, tearful yet comforting, 74 BPM, G major, seamless loop, instrumental only.

### `surface_sunset` — Horizonte Sem Barreira
- **Arquivo de destino:** `public/audio/surface_sunset.ogg` ou `public/audio/surface_sunset.mp3`
- **Contexto / Rota:** Pôr do sol na superfície (Final Pacifista Verdadeiro)
- **Parâmetros:** 185s · 84 BPM · E major · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Breathtaking warm sunrise-and-sunset ending theme, gentle sweeping acoustic guitar, soaring French horn, glowing string orchestra, delicate sparkling piano evoking fresh open sky after a long underground journey, 84 BPM, E major, seamless loop, instrumental only.

### `credits` — Última Fissura (Créditos)
- **Arquivo de destino:** `public/audio/credits.ogg` ou `public/audio/credits.mp3`
- **Contexto / Rota:** Créditos finais
- **Parâmetros:** 210s · 118 BPM · C major · Leitmotif: `fissura` · Loop: Não
- **Prompt Lyria 4:**
> Joyful nostalgic full-ensemble RPG credits medley uniting gentle acoustic, warm brass, bright piano, and triumphant orchestral strings, celebrating friendships and adventure with a peaceful lingering piano outro, 118 BPM, C major, 3m30s non-looping, instrumental only.

### `chara_void` — Depois do Fim
- **Arquivo de destino:** `public/audio/chara_void.ogg` ou `public/audio/chara_void.mp3`
- **Contexto / Rota:** Vazio final de Chara (Rota Genocida)
- **Parâmetros:** 150s · 52 BPM · C minor · Leitmotif: `fissura` · Loop: Sim
- **Prompt Lyria 4:**
> Pitch-black eerie ending void soundscape, cavernous sub-bass rumble, faint slow metallic heartbeat resonance, ghost-like high glass harmonic fading in and out, stark finality with zero warmth or drums, 52 BPM, C minor, seamless loop, instrumental only.

