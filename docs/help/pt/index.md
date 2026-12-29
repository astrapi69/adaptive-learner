<!-- Translation: AI-generated, pending native review -->

# Adaptive Learner

**Aprenda da forma como realmente aprende.**

O Adaptive Learner é um companheiro de aprendizagem de código aberto,
baseado num modelo de seis métodos apoiado pela investigação. Faz uma
avaliação de 12 perguntas, a aplicação descobre que métodos se adequam
a si e depois as sessões apoiadas por IA guiam-no por um ciclo de
aprendizagem de sete passos. A aplicação adapta a forma como ensina à
forma como realmente aprende. Em desenvolvimento contínuo - encontra a
versão atual na [página de Releases](https://github.com/astrapi69/adaptive-learner/releases).

[Experimentar agora](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }
[GitHub](https://github.com/astrapi69/adaptive-learner){ .md-button }
[Visão geral das funcionalidades](features/overview.md){ .md-button }

---

## O que o torna diferente

### Seis métodos, não um

A maioria das aplicações de aprendizagem escolhe uma única abordagem -
cartões, vídeo, sequências gamificadas - e parte do princípio de que
todos aprendem da mesma maneira. O Adaptive Learner traz seis métodos
(dedutivo, indutivo, baseado em erros, dialógico, contextual, adaptativo
com IA) e ajuda-o a alternar entre eles à medida que evolui.

[Os seis métodos →](concept/six-methods.md)

### Um ciclo de aprendizagem de sete passos

Cada sessão percorre Input → Tentativa → Erro → Feedback → Adaptação →
Repetição → Integração. Uma IA de duplo prompt avalia em cada turno se
está pronto para avançar, ficar ou recuar. Nada de linha de montagem -
um ritmo cognitivo real.

[O ciclo de sete passos →](concept/seven-steps.md)

### Primeiro local, com o apoio da IA

A PWA pública corre no **modo Local**: no seu browser são armazenados,
entre outras coisas, o seu progresso, as suas estatísticas, as suas
definições e as suas chaves de API. A aplicação de ambiente de trabalho
tem também um seletor para o
[modo de armazenamento](user-guide/settings.md#modo-de-armazenamento).
Traga a sua própria chave de IA. Instale como PWA - funciona offline
para as sessões anteriores e o Painel.

[Primeiros passos →](user-guide/getting-started.md)

### Git para a aprendizagem

As sessões são commits. As tendências surgem ao longo das semanas. As
sequências contam, mas não são o objetivo. O objetivo são os padrões:
que método funciona para que tema, onde gasta o seu tempo cognitivo, que
mudança de método desbloqueou o progresso.

[Acompanhamento →](concept/tracking.md)

---

## Início rápido

1. **Abra a aplicação** em
   [astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/).
2. **Escolha o seu idioma** e indique o seu **nome e tema**.
3. **Inicie a sua primeira lição** a partir da página Conteúdo - sem
   chave de IA.
4. **Opcional: faça a avaliação de 12 perguntas** (~2 minutos).
5. **Opcional: adicione a sua chave de API de IA** (Anthropic, OpenAI ou
   Gemini; a aplicação de ambiente de trabalho oferece também a
   Perplexity) e inicie uma sessão de IA a partir do Painel.

[Guia completo dos primeiros passos →](user-guide/getting-started.md)

---

## Documentação

- [**Guia do utilizador**](user-guide/getting-started.md) - para quem
  aprende com a aplicação.
- [**Conceitos**](concept/philosophy.md) - o pensamento pedagógico.
- [**Documentação para programadores**](developer/architecture.md) -
  para contribuidores e autores de plugins.
- [**Referência da API**](api/overview.md) - para integradores.

---

## Estado

Em desenvolvimento ativo. A versão atual e os seus destaques estão na
[página de Releases do GitHub](https://github.com/astrapi69/adaptive-learner/releases);
o histórico completo está em
[changelog/releases](https://github.com/astrapi69/adaptive-learner/tree/main/changelog/releases).

- **Milhares de testes automatizados** no backend, nos plugins e no
  frontend (Vitest), além de uma suite Playwright de smoke e de
  verificação de lançamento em modo Dexie
- **11 idiomas de interface, todos totalmente traduzidos** (DE / EL /
  EN / ES / FR / HI / ID / JA / KO / PT / TR)
- **Plugins** para assessment, session, tracking, tools, gamification,
  anki, notebooklm, learning-repo, content-loader e missions, além de um
  por fornecedor de IA (Anthropic, OpenAI, Gemini, Perplexity)
- **Conjuntos de conteúdo incluídos** em vários idiomas de conteúdo e
  domínios - o navegador de conjuntos na aplicação mostra o inventário
  atual
- **Um único modelo de domínio SQLAlchemy**
  (`backend/app/models/__init__.py`), sincronizado tabela a tabela
  (`sync_service.ALL_SYNC_TABLES`)
- **2 modos de armazenamento** (IndexedDB local / backend FastAPI), além
  da camada `secrets.yaml` do launcher de desktop
- **Licença MIT**

Código-fonte, issues e contribuições:
[github.com/astrapi69/adaptive-learner](https://github.com/astrapi69/adaptive-learner).
