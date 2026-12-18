# Status (14/12/2026)
Feito: osso azul da Undyne trocado por lança; MERCY em etapas para inimigos comuns.
Arquivos: data/enemies.ts, engine.ts, spareProgress.ts (novo), combat.test.ts (novo).
Testes: ver combat.test.ts + suítes existentes (21/21 passam). tsc em src/game sem erros.
Não verificado: npm run build, lint completo, jogo em execução (sem dependências).
Falta: sprites, puzzles do Zack, diálogos, ataques exclusivos e rotas, chefes, revisão geral de bugs.
Observação: o progresso de MERCY vale por batalha; as etapas intermediárias não mudam os ataques.

## Rodada 2
Feito: dois puzzles do Zack (zackPuzzles.ts, com diálogos) e versão jogável (build-standalone.mjs). 22/22 testes; tsc de src/game sem erros; tela inicial abre sem erros.
Não verificado: puzzles jogados dentro do jogo, toque nas salas, npm run build, lint.
Falta: sprites dos personagens, diálogos gerais, ataques exclusivos, diferenças entre rotas, chefes, revisão de bugs.

## Rodada 3
Feito (passada compacta): volume automático nos sprites (px), tiros extras por inimigo e rota (polish.ts), comentários por região e rota nos pontos de salvamento. 23/23 testes; tsc de src/game limpo.
Parcial: sprites não foram redesenhados; chefes só ganharam os tiros extras; diálogos gerais limitados aos saves; sem revisão completa de bugs.

## Rodada 4
Feito: sprites de exploração redesenhados (pixelArt.ts): Frisk, Toriel, Flowey, Blue, Zack, Undyne, Alphys, Mettaton, Asgore.
Falta: sprites de batalha/retratos, Asriel, inimigos, padrões de ataque, chefes, diálogos, rotas, bugs.

## Rodada 5
Feito: arsenal.ts (turnos ímpares): Zack, Undyne, Blue, inimigos comuns, Toriel, Mettaton, Asgore, Asriel. Moldbygg e Napstablook com mais uma etapa. 24/24 testes.
Falta: sprites de batalha/retratos, fases/diálogos de chefes, teste manual das batalhas.

## Rodada 6
Feito: falas por fase dos chefes (bossLines.ts), direção nos avisos de ataque. 25/25 testes.
Já existiam no código: Grillby’s, casa dos irmãos, cozinha, Monster Kid, porta do Gaster, xadrez, encontro Blue/Undyne.
Falta: sprites de batalha, retratos/expressões, efeitos, teste manual de batalhas e eventos.

## Rodada 7
Feito: sprites de batalha e retratos de Blue, Zack e Undyne (fighters.ts), poses de ataque, expressões, rastro das lanças.
Falta: retratos/sprites dos demais, efeitos de invocação/impacto, teste das lutas em jogo.

## Rodada 8 (Etapa 5 visual)
Feito: sprites de Toriel, Flowey, Mettaton, Asgore, Asriel; retratos destes e de Alphys; entrada, moldura de fase, anéis, faíscas, gravidade; botões de toque visíveis em tela deitada. 25/25.
npm run build falha aqui: vite não instalado. Lutas e conversas não abertas em jogo. Roteiro em ROADMAP.md.

## Rodada 9 (Etapa 5, primeira parte)
Feito: routes.ts — registro de mortos/poupados, reações de Blue/Zack/Undyne/Alphys por rota, evacuação de 4 conversas na Genocida, desconfiança na Neutra (etapa extra de MERCY). 26/26.
Falta na Etapa 5: cenas e eventos próprios por rota, ruas vazias visuais, relações como estado, confrontos diferentes; nada testado jogando.

## Rodada 10 (Etapa 5)
Feito: cenas únicas por região e rota (routeScenes.ts), laço forte/abalado, aberturas de confronto, moradores somem na Genocida. 27/27. Nada testado jogando.
Próxima: Etapa 6.

## Rodada 11 (Etapa 6)
Já existiam: julgamento por rota, CHEGA! da Toriel, epílogos, créditos Pacifista.
Feito: contas do Blue no julgamento, interrupção só com Asgore fraco ou 6 turnos, moldura no grito, cartão final na Neutra e resumo na Genocida. 28/28. Não jogado.
Próxima: Etapa 7.

## Rodada 12 (Etapa 7, revisão rápida)
Corrigido: puzzle 2 do Zack tinha botões sobre o casal de cães; movido para área livre. Testes: 30/30; mashing de teclas e toque sem erros de página.
Não verificado: puzzles e finais jogados, salvamento em jogo, menus de batalha por toque.

## Rodada 13 (Ruínas)
Feito: ruinsRules.ts — Froggit/Loox 1 ACT, Whimsun console foge, Moldsmal poupável desde o início, Vegetoid dinner+pastilha, Napstablook 3 Cheer+chapéu+final, Boneco sai em 8 turnos. 31/31.
Falta: Migosp, Froggit tutorial, intro do Flowey, ataques por inimigo, Toriel (24 MERCY e Genocida protetora), cota de 20 da Genocida.

## Rodada 14 (Ruínas, parte 2)
Feito: Toriel Pacifista/Neutra em 12 MERCY (erra a partir da 4a, para na 6a); Genocida (20 mortes): sem MERCY, mais rápida, falas protetoras; encontros somem após 20; Napstablook some; deprimido = mais lágrimas. 32/32.
Falta: Migosp (inexistente), Froggit tutorial, intro do Flowey, ataques por monstro, fantasma sem EXP, nada jogado.

## Rodada 15 (Ruínas, parte 3)
Feito: ruinsPatterns.ts (2 padrões por monstro), Napstablook fantasma sem EXP/kills e lágrimas decaindo, primeiro Froggit 20 HP com Toriel afastando no 3o turno. 33/33.
Falta: Migosp (luta multi-monstro), cena própria do Froggit tutorial, revisão da intro do Flowey (já tem floweyStep), nada jogado.

## Rodada 16 (Snowdin)
Feito: snowdinRules.ts (MERCY individual: Snowdrake, Ice Cap, Chilldrake, Doggo, Dogamy/Dogaressa, Lesser/Greater Dog, Zack por rota), snowdinPatterns.ts, novos ACTs joke/re_sniff/pet/ignore, BARK. 35/35.
Falta: Migosp, Jerry, Gyftrot, Glyde (exigem luta multi-monstro/novas salas); cota de 16 não revisada; nada jogado.

## Rodada 17 (correção Doggo)
Bug: a alma reposicionada no início do turno contava como movimento; Doggo nunca era poupável. Corrigido (trackSoul + reset), Doggo desiste após 2 falhas, Napstablook contava 2 por Cheer (corrigido), rede de segurança: lutas comuns ficam poupáveis no 14o turno. 38/38.

## Rodada 18 (dificuldade)
Feito: difficulty.ts — Zack em 4 fases (brancos→azuis→laranjas→mistura), Genocida mais rápida; toughen(): +15% velocidade e punição a quem fica parado (Ruínas/Snowdin). 40/40. Não jogado.

## Rodada 19 (Waterfall)
Feito: waterfallRules.ts (MERCY de Aaron, Woshua, Moldbygg, Shyren, Mad Dummy), Undyne the Undying (cutscene, paleta dourada, 520 HP, padrões). 42/42.
Falta: alma verde, ataques próprios dos 5, cota Waterfall, nada jogado.

## V2.3
Feito: waterfallPatterns, alma verde/escudo (greenArrows), retrato Undying, cota 18 de Waterfall (killsWaterfall), teste de NPCs. 44/44.
Falta: setas de inversão do Undying, testar tudo jogando.

## V2.3b
Feito: rota decidida por cotas (20/16/18) e nenhum poupado; "restantes" nos saves; cota de Snowdin. 46/46.
Saves antigos: sem contadores por região => Neutra. Falta: exigência dos chefes roteirizados na Genocida; teste jogando.

## Hotland
Feito: hotlandRules.ts (MERCY Vulkin/Tsunderplane/Pyrope/RG, Pay/telegrama de Muffet, patterns sem ossos, bombas no lugar de ossos no Mettaton EX). 49/49.
Falta: pesquisa/transformação de Mettaton EX, eventos Alphys/Mettaton, cota de Hotland, teste jogando.

## V2.4
Feito: Mettaton EX (cutscene + audiência real), cota 40 Hotland, Muffet aranhas, classificação Act5 com cotas. 51/51.
Falta: campo de força, membros na tela, revisão de eventos Alphys/culinária/notícias, teste jogando.
