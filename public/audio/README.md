# Pasta de Áudio Externo — Shatteredtale V3.0

Esta pasta recebe as faixas instrumentais externas (`.ogg` ou `.mp3`) carregadas automaticamente pelo motor de áudio híbrido da V3.0 (`src/game/audio.ts`).

## Estado atual
Nenhum arquivo musical externo foi gerado neste ambiente porque a configuração de chave paga para o modelo **Google Lyria (`lyria-4`)** não foi ativada. Enquanto os arquivos abaixo não forem adicionados, o jogo utiliza automaticamente o **sintetizador legado V2.3 como fallback** (sem travamentos, sem erros de console e sem fingir que os loops simples são composições finais).

## Como importar músicas reais
1. Gere as composições originais usando os prompts completos em **`../../AUDIO_PROMPTS_LYRIA4.md`** (ex.: via ferramenta de geração musical com Lyria 4 ou composição própria).
2. Exporte cada faixa em **`.ogg`** (preferencial para loop perfeito e menor tamanho) ou **`.mp3`** (compatibilidade máxima).
3. Salve cada arquivo **exatamente** com o ID definido no manifesto (`src/game/musicManifest.ts`), por exemplo:
   - `blue_boss.ogg` ou `blue_boss.mp3` (**Prioridade máxima — Blue Genocida, 5 seções**)
   - `blue_theme.ogg` ou `blue_theme.mp3` (**Blue fora do Genocídio — tema separado**)
   - `blue_appearance.ogg` ou `blue_appearance.mp3`
   - `undyne_undying.ogg` ou `undyne_undying.mp3`
   - `mettaton_ex_boss.ogg` ou `mettaton_ex_boss.mp3`
   - `mettaton_neo.ogg` ou `mettaton_neo.mp3`
   - (Veja a tabela completa das 57 faixas em `AUDIO_PROMPTS_LYRIA4.md`.)
4. **No modo Vite / dev**: basta deixar os arquivos em `public/audio/`.
5. **No arquivo standalone `Shatteredtale V3.0.html`**: coloque a pasta `audio/` **ao lado** do arquivo `Shatteredtale V3.0.html` (ex.: `audio/blue_boss.mp3`).

O motor tenta primeiro `./audio/<id>.ogg` e depois `./audio/<id>.mp3`. Se o arquivo não existir, ele memoriza a ausência e usa o fallback legado imediatamente sem gerar spam de erro.

## Preparação recomendada com `ffmpeg` (opcional)
Para normalizar o volume entre faixas e gerar `.ogg` leve:
```bash
ffmpeg -i entrada.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a libvorbis -q:a 5 public/audio/blue_boss.ogg
```
Para gerar `.mp3` compatível com qualquer navegador:
```bash
ffmpeg -i entrada.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a libmp3lame -b:a 160k public/audio/blue_boss.mp3
```
