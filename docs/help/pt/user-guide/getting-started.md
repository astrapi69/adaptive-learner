# Primeiros passos

O Adaptive Learner é um companheiro de aprendizagem que assenta
num modelo de seis métodos apoiado em investigação. Fazes um breve
teste que descobre que métodos combinam contigo e depois realizas
sessões de aprendizagem com IA através de um ciclo de sete passos.
A aplicação aprende contigo e ajusta a forma como ensina.

## Experimenta agora

A forma mais rápida de conhecer o Adaptive Learner é a versão
pública online:

[**Abrir aplicação**](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }

Esta corre no **modo local**: no teu browser ficam armazenados,
entre outras coisas, o teu progresso, as tuas estatísticas, as tuas
definições e as tuas chaves de API. Outros recebem partes deles só
quando uma funcionalidade precisa delas, por exemplo o GitHub,
quando a aplicação pergunta por si própria, no arranque, se há
conteúdos novos. As chamadas de IA também são um exemplo: vão
diretamente do teu browser para o teu fornecedor de IA, como a
Anthropic, a OpenAI ou o Google Gemini, com a tua própria chave de
API e sem passar por um servidor do administrador. A
[política de privacidade](../legal/privacy.md) descreve que dados
vão para quem nestes casos, incluindo o teu endereço IP.

## Instalar como Progressive Web App

O Adaptive Learner é instalável, e a forma de o instalar depende da
tua plataforma:

- **Android e desktop (Chrome / Edge):** o browser dispara um convite
  de instalação, que a aplicação transforma num banner discreto e
  dispensável, **"Adicionar à tela inicial"**, com o botão **Instalar**
  (volta a aparecer ao fim de 7 dias se o dispensares). Também podes
  instalar a qualquer momento em **Configurações > Geral > Instalar
  aplicativo**.
- **iPhone / iPad (Safari):** o iOS não tem convite de instalação
  automático, por isso o Adaptive Learner mostra em vez disso uma
  pequena dica, **"Instalar como app"**: toca no ícone **Compartilhar**
  e depois em **"Adicionar à Tela de Início"**. A dica só aparece no
  Safari do iOS e só enquanto a aplicação não estiver instalada - depois
  de instalada, não volta a aparecer.

Em ambos os casos, o Adaptive Learner torna-se numa **aplicação
autónoma** no teu smartphone ou desktop, iniciável sem separador do
browser. (Quando já corre como aplicação instalada, nenhuma das dicas de
instalação aparece.)

A aplicação funciona offline para o Painel e as sessões
passadas. Novas sessões de IA precisam de Internet, porque o
fornecedor de IA fica fora do browser.

## O que precisas

- **Um browser moderno** (Chrome 100+, Firefox 100+, Safari 17+,
  Edge 100+). A aplicação usa IndexedDB, service workers e
  JavaScript moderno.
- **Opcional: uma chave de API de IA.** As lições funcionam sem ela. Só
  precisas de uma chave para as funcionalidades com IA, como a sessão
  com tutor: Anthropic, OpenAI ou Google Gemini na versão de navegador;
  a aplicação de ambiente de trabalho oferece também Perplexity. Vê
  [Configurações](settings.md) para a configuração da chave.

## Os primeiros cinco minutos

1. **Abrir a aplicação** e escolher o idioma. Todos os 11 idiomas
   da interface estão totalmente traduzidos (DE, EL, EN, ES, FR, HI,
   ID, JA, KO, PT, TR).
2. **Onboarding: apenas Nome + Tema.** O início rápido exige
   apenas estes dois campos, tudo o resto assume predefinições.
   Depois podes escolher "Começar agora" ou, opcionalmente,
   configurar o teu perfil com mais detalhe no assistente.
   Vê [Onboarding](onboarding.md).
3. **Iniciar a primeira lição** - o caminho mais rápido sem chave
   de IA: Abre o
   [Navegador de Conteúdo](../features/content-browser.md) em
   `/content`, escolhe um conjunto de lições e inicia uma lição.
   Lês teoria breve e fazes exercícios; no final vês o teu
   resultado com estrelas. Vê
   [Lições e revisões](lessons.md). **Dica:** o melhor sítio para
   começar é o conjunto incluído
   **"Adaptive Learner - App-Tutorial"**, que te ensina a aplicação
   diretamente em forma de lições. Vê
   [Tutorial da aplicação](app-tutorial.md).
4. **Opcional: sessões de IA.** Se preferires a conversa de
   aprendizagem guiada de seis métodos, define uma **chave de API**
   (Configurações ou `~/.config/adaptive_learner/secrets.yaml`), faz o
   [teste de tipo de aprendizagem](assessment.md) opcional e inicia
   uma [sessão de aprendizagem](learning-session.md).
5. **Salvaguardar o teu resultado.** No resumo da lição, abre a
   **Avaliação detalhada** para copiar o resultado como Markdown ou
   guardá-lo como ficheiro, e em **Configurações > Dados** cria um
   [backup](../features/backup.md).

## Usar a tua própria chave de IA

O Adaptive Learner funciona segundo o princípio **bring your own key
(BYOK)**. Enquanto não houver nenhuma chave definida, o Painel mostra o
cartão **"Ativar ajuda de IA (opcional)"**; o seu botão **"Conectar
agora"** leva às configurações de IA. Adiciona uma chave para Claude, OpenAI ou Gemini
para desbloqueares as funcionalidades com IA (sessão com tutor, análise
de chats, geração de exercícios). As tuas chaves ficam guardadas
**localmente** no teu dispositivo.

## Como continuar

- [Tutorial da aplicação](app-tutorial.md) - praticar a aplicação dentro da aplicação (sem chave de IA)
- [Lições e revisões](lessons.md) - o fluxo da lição em detalhe
- [Navegador de Conteúdo](../features/content-browser.md) - encontrar e filtrar lições
- [Múltiplos repositórios de conteúdo](../features/content-repos.md) - ligar fontes de conteúdo próprias
- [Backup e restauro](../features/backup.md)
- [Compreender o teu Painel](dashboard.md) - progresso, sequência, XP, emblemas
- [FAQ - perguntas frequentes](faq.md)
- [A ideia pedagógica por trás da aplicação](../concept/philosophy.md)
