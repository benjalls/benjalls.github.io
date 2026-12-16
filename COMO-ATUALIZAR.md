# Como atualizar o mídia kit todo mês

Tudo que muda fica no arquivo **`dados.js`**. Ele é um texto simples: você troca os números e salva.

## Passo a passo (jeito mais fácil, direto no GitHub)

1. Abra o repositório no GitHub e clique no arquivo `dados.js`.
2. Clique no ícone de lápis (**Edit this file**).
3. Troque os números (veja a lista abaixo).
4. Clique em **Commit changes**. O site atualiza sozinho em alguns minutos.

## O que trocar no `dados.js`

| Onde | O que é | Exemplo |
|---|---|---|
| `atualizadoEm` | Data da atualização, mostrada no rodapé das métricas | `"16/01/2027"` |
| `plataformas.tiktok.periodo` | Período dos números do TikTok | `"16 dez a 12 jan (28 dias)"` |
| `plataformas.tiktok.visualizacoes` | Visualizações (só dígitos, sem ponto) | `361001` |
| `plataformas.tiktok.seguidores` | Seguidores | `33700` |
| `plataformas.tiktok.curtidas` | Curtidas | `88000` |
| `plataformas.tiktok.comentarios` | Comentários | `578` |
| `plataformas.tiktok.compartilhamentos` | Compartilhamentos | `5006` |
| `plataformas.instagram.periodo` | Período do Instagram | `"últimos 30 dias"` |
| `plataformas.instagram.visualizacoes` | Visualizações | `475136` |
| `plataformas.instagram.seguidores` | Seguidores | `6874` |
| `publico` | Faixa etária, gênero e locais, em porcentagem | `{ rotulo: "18 a 24", valor: 46.3 }` |

Os totais do topo das métricas (visualizações e seguidores somados) são calculados sozinhos.

Regras para não quebrar:
- Números sem ponto e sem vírgula de milhar: `361001`, não `361.001`.
- Porcentagem com ponto decimal: `46.3`, não `46,3`.
- Textos ficam entre aspas `" "`. Não apague as vírgulas no fim das linhas nem as chaves `{ }` e colchetes `[ ]`.

## Trocar os vídeos dos conteúdos

Na lista `conteudos` do `dados.js`, cada vídeo tem 4 campos:

```js
{ nome: "Título que aparece na carta",
  video: "assets/videos/conteudo-1.mp4",
  poster: "assets/videos/conteudo-1-capa.jpg",
  perfil: "https://www.instagram.com/reel/XXXXXXXXXXX/" }
```

Para trocar um vídeo:
1. Coloque o novo `.mp4` na pasta `assets/videos/` com o nome `conteudo-1.mp4` (ou o número que quiser trocar). Mesmo nome = só substituir o arquivo.
2. Coloque a nova capa (imagem vertical, 9:16) como `conteudo-1-capa.jpg`.
3. Mude `nome` e `perfil` no `dados.js`.
4. A etiqueta de nicho de cada carta (por exemplo "Narrativas") fica no `index.html`, dentro de `<template id="dealTpl">`.

Dica de peso: mantenha cada vídeo abaixo de 25 MB (limite de upload do GitHub pelo navegador). Para reduzir um vídeo no computador:

```powershell
ffmpeg -i entrada.mp4 -vf scale=540:-2 -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 64k -movflags +faststart conteudo-1.mp4
```

## Trocar contato e links

Na parte `contato` do `dados.js`: `email`, `telefone`, `telefoneLink` (só dígitos com DDI), `whatsapp`, `instagramUrl` e `tiktokUrl`.

## Atualizar usando o Claude gratuito

Se preferir que o Claude faça a troca:

1. Abra uma conversa nova no Claude.
2. Cole o prompt abaixo, depois o conteúdo inteiro do seu `dados.js` atual, e depois os números novos.
3. Copie o arquivo que o Claude devolver, volte ao GitHub (lápis em `dados.js`), apague o conteúdo antigo, cole o novo e faça o commit.

Prompt para colar:

```
Vou te mandar o arquivo dados.js do meu mídia kit (site de uma página, em HTML/JS puro).
Atualize SOMENTE os valores que eu informar abaixo e devolva o arquivo dados.js COMPLETO,
em um único bloco de código, sem cortar nada, sem mudar nomes de campos, sem tirar
vírgulas, chaves ou comentários. Números sem ponto de milhar, porcentagens com ponto decimal.
Se algum número que eu mandar estiver ambíguo, me pergunte antes de atualizar.

Novos dados:
- Data da atualização: ...
- TikTok (período ...): visualizações ..., seguidores ..., curtidas ..., comentários ..., compartilhamentos ...
- Instagram (período ...): visualizações ..., seguidores ...

Arquivo atual:
(cole o dados.js aqui)
```

## Conferir antes de publicar

Abra o `index.html` no navegador e olhe a seção Métricas. Se a página ficar em branco, quase sempre é uma vírgula ou aspas faltando no `dados.js`: volte à versão anterior no GitHub (aba **History** do arquivo) e refaça a troca.
