# Mídia kit do Benja

Site de uma página (HTML, CSS e JavaScript puros, sem instalar nada) com o mídia kit do criador **Benja** (@benja.lls).

Para ver o site: abra o arquivo `index.html` no navegador.

## O que tem em cada pasta

```
benja-midia-kit/
|-- index.html              A página (textos fixos, como "Quem eu sou" e os pilares)
|-- dados.js                OS DADOS QUE MUDAM TODO MÊS (números, vídeos, contato)
|-- COMO-ATUALIZAR.md       Passo a passo da atualização mensal
|-- css/
|   `-- estilos.css         Cores, fontes e visual de tudo
|-- js/
|   |-- principal.js        Comportamento da página (menu, contadores, player, etc.)
|   `-- componentes/
|       |-- cartas-conteudos.js     Animação das cartas da seção Conteúdos
|       |-- cartas-marcas.js        Animação dos cartões da seção Marcas
|       `-- revelacao-degrade.js    Degradê animado antes do Contato
`-- assets/
    |-- imagens/            Fotos e figuras (capa, colagem, charm, logo cromado)
    |-- videos/             Vídeos dos conteúdos e o vídeo do PS2 (Nichos)
    |-- marcas/             Logos das marcas parceiras
    `-- fontes/             Fontes usadas no site
```

## Regra de ouro

Para a atualização mensal você só mexe em **`dados.js`** (e, quando trocar os vídeos, na pasta `assets/videos/`). Não precisa mexer nos arquivos de `css/` e `js/`.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie todo o conteúdo desta pasta (o `index.html` precisa ficar na raiz do repositório).
2. No repositório, vá em **Settings > Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`. Salve.
4. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Quando tiver um domínio próprio, ele é ligado na mesma tela (Settings > Pages > Custom domain).

## Direitos de uso das fontes

As fontes **Owners** e **Old London** vieram de versões de teste/uso pessoal. Antes de usar o site comercialmente, confirme a licença ou troque por fontes licenciadas. A fonte Archivo é livre (licença OFL).
