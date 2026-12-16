/* =====================================================================
   DADOS DO MIDIA KIT DO BENJA  -  e AQUI que voce atualiza todo mes.
   Edite so o que esta entre aspas ou os numeros. Nao apague virgulas,
   chaves { } nem colchetes [ ].  O site recalcula os totais sozinho.

   O que mudar todo mes:
     1. atualizadoEm            -> data da atualizacao
     2. plataformas.tiktok      -> periodo e numeros do TikTok
     3. plataformas.instagram   -> periodo e numeros do Instagram
     4. publico                 -> faixa etaria, genero e locais (se mudarem)
   Quando quiser:
     5. conteudos               -> os 4 videos (veja COMO-ATUALIZAR.md)
     6. contato                 -> e-mail, telefone e links das redes
   ===================================================================== */
window.KIT = {
  atualizadoEm: "16/12/2026",   // data que aparece no rodape dos dados

  contato: {
    email: "contatobenjalls@gmail.com",
    telefone: "+55 11 94541-5726",
    telefoneLink: "+5511945415726",     // só dígitos, com DDI, para o link tel:
    whatsapp: "https://wa.me/5511945415726",   // trocar se o link de WhatsApp for outro
    instagramUrl: "https://www.instagram.com/benja.lls/",   // confirmar
    tiktokUrl: "https://www.tiktok.com/@benja.lls",   // confirmar
    instagram: "benja.lls",
    tiktok: "benja.lls",
    assunto: "Parceria com o Benja"
  },

  /* Vídeos dos conteúdos. "video": link direto de um .mp4 (ou arquivo em assets/videos/) toca dentro do site;
     "perfil": link da publicação ou do perfil. Preencher quando os vídeos chegarem. */
  conteudos: [
    { nome: "Pessoas negras não podem ser alternativas", video: "assets/videos/conteudo-1.mp4", poster: "assets/videos/conteudo-1-capa.jpg", perfil: "https://www.instagram.com/reel/DgbVfHBgmq0/" },
    { nome: "A história do choro: agora e depois", video: "assets/videos/conteudo-2.mp4", poster: "assets/videos/conteudo-2-capa.jpg", perfil: "https://www.instagram.com/reel/Df0pwexylFY/" },
    { nome: "Cortando o cabelo sozinho", video: "assets/videos/conteudo-3.mp4", poster: "assets/videos/conteudo-3-capa.jpg", perfil: "https://www.instagram.com/reel/DggPT0GxUm2/" },
    { nome: "Upcycling com roupa de brechó", video: "assets/videos/conteudo-4.mp4", poster: "assets/videos/conteudo-4-capa.jpg", perfil: "https://www.instagram.com/reel/Dc4npnNS7iP/" }
  ],

  plataformas: {
    tiktok: {
      nome: "TikTok",
      periodo: "18 nov a 15 dez (28 dias)",
      visualizacoes: 361001,
      seguidores: 33700, confirmar: true,
      curtidas: 88000,
      comentarios: 578,
      compartilhamentos: 5006,
    },
    instagram: {
      nome: "Instagram",
      periodo: "últimos 30 dias",
      visualizacoes: 475136,
      seguidores: 6874
    }
  },

  publico: {
    faixaEtaria: [
      { rotulo: "13 a 17", valor: 13.5 },
      { rotulo: "18 a 24", valor: 46.3 },
      { rotulo: "25 a 34", valor: 28.6 },
      { rotulo: "35 a 44", valor: 7.0 }
    ],
    genero: {
      instagram: { homens: 60.4, mulheres: 39.6 },
      tiktok: { homens: 23, mulheres: 76, outros: 1 }
    },
    locais: [
      { rotulo: "Brasil", valor: 92.8 },
      { rotulo: "Portugal", valor: 3.1 }
    ]
  }
};
