# Revisão Final de Gameplay — Shatteredtale

Resumo das melhorias aplicadas nesta etapa de polimento preservando todas as 5 regiões, mapas, eventos, finais e compatibilidade de saves existentes.

## 1. Combates e Padrões de Inimigos
- **Inimigos comuns (todos os 5 atos)**: padrões múltiplos e rotativos por turno com velocidades, ritmos, ondas senoidais, aceleração progressiva e telegraphs justos (`delay` com pré-aviso visual antes de causar dano).
- **Reatividade em batalha**: provocar certos inimigos comuns altera temporariamente o comportamento/ritmo do ataque (`provoked`), e inimigos como Vegetoid, Woshua, Shyren e Tsunderplane oferecem projéteis verdes de cura quando pertinente.
- **Justiça mecânica**: nenhum projétil surge instantaneamente causando dano em cima da alma; ataques de área/feixe exibem aviso pulsante antes de ativar.

## 2. Identidade Individual dos Chefes
- **Blue Natsuki (`blue_boss`)**: combina ossos, Gaster Blasters telegrafados, puxão gravitacional (`gravityPull`) e armas mágicas próprias derivadas de sua alma metade humana/metade monstro (`knife`, `shield_wall`, espadas mágicas). Reflete seu limite físico reduzindo a velocidade dos padrões após fadiga prolongada (`blueDodgeCount >= 6`) e mantém humor sarcástico/preguiçoso que endurece na rota Genocida.
- **Zack (`zack_boss`)**: único combatente especialista em combinações criativas de ossos **Azuis** (parar) e **Laranjas** (mover), refletindo seu estilo justo, dedicado e otimista mesmo em rotas difíceis.
- **Undyne (`undyne_boss`)**: foco exclusivo em lanças telegrafadas multidirecionais, anéis constritivos e mudanças de ritmo (removidos ataques laranjas de osso), com postura ajustada conforme a rota; clima romântico com Blue restrito exclusivamente à rota Pacifista.
- **Asgore (`asgore_boss`)**: preserva o botão POUPAR destruído (`mercyDestroyed`), padrões cerimoniais reais e reação emocional às conversas (`talk`) e à Torta de Caramelo (reduzindo ATK/dano).
- **Asriel (`asriel_boss`)**: preserva as 4 fases narrativas ("MAS ELA RECUSOU", salvar amigos e salvar Asriel) com assinaturas distintas por fase (`star_blazing`, `lightning` + `sword_slash`, luz de cura e lágrimas finais).

## 3. Variações das Três Rotas e NPCs
- Helpers centralizados em `src/game/rules.ts` (`getStoryRouteTone`, `getKilledKeyCharacters`, `getSparedKeyCharacters`) usados nos diálogos de Ruínas, Snowdin, Waterfall, Hotland/CORE e True Lab/New Home.
- Reações específicas por rota (Pacifista, Neutra citando personagens poupados e derrotados, Genocida com clima de evacuação, medo crescente de Flowey e confronto sério na Sala do Julgamento).
- Memória automática de repetição (`seen_<eventId>`) para respostas sutis ao conversar novamente com NPCs sem quebrar lojas ou gatilhos.

## 4. Correções de Navegação em Batalha (Desktop e Mobile)
- Limpeza de `justPressed`, `navHoldDir` e `navHoldTimer` nas transições de entrada/saída de batalha e fim do turno de desvio, impedindo que inputs residuais prendam o cursor em **LUTAR**.
- Navegação limpa entre `LUTAR / AGIR / ITEM / POUPAR` e submenus, suporte a `Backspace` para cancelar, prevenção de scroll/default do navegador em `Enter`/`Backspace` durante gameplay e toque direto nos 4 botões mesmo durante `fight_target`.
- Controles touch (`TouchControls.tsx`) aprimorados com detecção direta por `data-dir`, zona morta reduzida e visibilidade preservada em dispositivos touch em paisagem.
