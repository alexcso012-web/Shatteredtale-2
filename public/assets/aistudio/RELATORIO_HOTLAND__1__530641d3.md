# Hotland até Mettaton EX — pesquisa e adaptação
## Fontes
- Walkthrough Pacifista: https://www.arrpeegeez.com/2015/10/undertale-walkthrough-part-six-pacifist.html (Vulkin Hug, Tsunderplane Approach+Flirt, Pyrope Heat Up x2, Royal Guards)
- Royal Guards: https://kiwix.lema.org/wikihow_en_maxi_2023-03/Spare-the-Royal-Guards-in-Undertale (Clean Armor em 02, Whisper em 01)
- Muffet: Steam Community (vários tópicos) e CyberPost https://cyberpost.co/?p=221109 — sem ACT que a poupe; Pay reduz o dano do turno; Struggle x3 dá desconto; telegrama após ~17–18 turnos
- Genocida/Hotland: https://undertale.wiki/w/Watercooler (RGs substituídos por campo de força na Genocida)
## Confirmado (≥2 fontes)
Vulkin Hug; Tsunderplane Approach→Flirt; Pyrope Heat Up 2x; RG: Clean Armor→Whisper; Muffet sem ACT de poupar (telegrama).
## Em Shatteredtale (adaptação)
hotlandRules.ts. Pay custa 30G+30G por uso (metade após 3 Struggle) e corta o dano do próximo ataque pela metade; telegrama no 17º turno (Pacifista/Neutra); Genocida: Muffet luta. Mention Zack: só narrativo. Ataques novos sem ossos para Vulkin, Tsunderplane, Pyrope e Royal Guards; ossos de Mettaton EX viram bombas.
## Não feito / incerto
Cota de Hotland (valor original não confirmado em fonte; mantive a contagem existente); pesquisa profunda de Mettaton EX e da transformação; heal_pellet da Tsunderplane (removido por não achar base); campo de força na Genocida; eventos de Alphys/Mettaton não revisados; nada jogado.

# Adendo V2.4 — Mettaton EX, cota e Muffet
## Fontes adicionais
- Mettaton EX: https://undertale.wiki/w/Mettaton_EX · Steam (https://steamcommunity.com/app/391540/discussions/0/360670708787174690, .../458605613390452110, .../523897653318535818) · https://techstory.in/how-to-beat-mettaton-ex-pacifist-in-undertale/
- Cotas: https://undertale.wiki/w/Genocide · https://jcoxeye.github.io/genoguide/genoguide.html · https://strategywiki.org/wiki/UNDERTALE/Endings (saves contam "N restantes")
- Campo de força: https://undertale.wiki/w/Watercooler
## Confirmado
Audiência chega a ~10.000 (alguns relatos 12.000); Pose rende mais com HP baixo; Boast rende se não levar dano; Heel Turn rende se levar dano; audiência cai devagar; limbos caem ao longo da luta. Cota de Hotland+CORE: 40 compartilhada; RG 01/02 e Muffet exigem morte e não contam.
## Implementado
exRules.ts (audiência 0–12.000, meta 10.000, decaimento, Pose/Boast/Heel Turn conforme acima; na Genocida a audiência nunca poupa); cutscene de transformação EX (~5,5 s: luzes, câmera, ação, clarão rosa, título) antes da luta; cota de 40 em Hotland/CORE (killsHotland), "N restantes" nos saves e fim dos encontros; classificação final (Act 5) agora também exige as quatro cotas; lâminas da Muffet viram aranhas.
## Não feito
Campo de força da Genocida (sem mapa/elevadores equivalentes no projeto); membros de Mettaton caindo na tela (só contador); troca de roupa +1500 (sem sistema de armadura); ataques de Muffet além de aranhas; revisão profunda dos eventos de Alphys, culinária e notícias (só confirmei que todos os NPCs existem em chão livre); nada jogado.
