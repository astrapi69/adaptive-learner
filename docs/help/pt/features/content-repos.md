# Múltiplos repositórios de conteúdo

As lições vêm de **repositórios de conteúdo** - repositórios
GitHub públicos que agrupam conjuntos estruturados de lições. Não
estás limitado ao catálogo oficial: o Adaptive Learner pode
carregar múltiplos repositórios em simultâneo, ligar os teus
próprios e recomendar repositórios curados (EXP-023).

<!-- TODO: Captura de ecrã - Configurações → Dados → secção Repositórios de conteúdo com o repo oficial + um repo próprio -->

---

## O repositório oficial

O repo oficial
[`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
está sempre carregado e não pode ser removido. Fornece o catálogo
padrão mantido (cursos de idiomas, fundamentos de Python,
psicologia e mais). Na Visão em grade de **Meu conteúdo**, os seus
conjuntos trazem o badge de origem **GitHub**.

Além disso, uma seleção de lições está diretamente **incorporada**
(Bundled) na aplicação, para que a página pública do GitHub Pages
mostre conteúdo imediatamente mesmo sem ligação à rede. Se um
conjunto existir tanto incorporado como no repo oficial, ganha a
versão mais alta; em caso de empate, prefere-se a variante do GitHub.

---

## Ligar um repositório próprio

Em **Configurações → Dados → Repositórios de conteúdo** adicionas um
URL de repo GitHub. A aplicação verifica o repo automaticamente
(ver *Níveis de Trust* abaixo), sincroniza o catálogo de lições e
armazena-o localmente na mesma cache que os conteúdos oficiais
(sistema de ficheiros no modo servidor, IndexedDB no modo apenas
browser).

- **Sincronização manual e automática.** Podes premir
  "Sincronizar agora" a qualquer momento; além disso, cada repo
  atualiza-se por si próprio quando abres a aplicação com ligação e a
  sua última sincronização tem mais de 24 horas.
- **Badge de confiança.** Na Visão em grade de **Meu conteúdo**, os
  conjuntos do teu repo trazem um badge que mostra até que ponto ele é
  de confiança (ver *Níveis de Trust* abaixo).

---

## Gerir múltiplos repositórios

Podes ligar quantos repos quiseres. Na lista em
**Configurações → Dados** podes:

- **Adicionar** através do URL do repo,
- **Remover** (o repo oficial permanece protegido),
- **Reordenar** com **Mover para cima** e **Mover para baixo** - a
  ordem determina a **prioridade**. Se dois dos teus repos trouxerem o
  mesmo conjunto, na versão de navegador ganha o que está mais abaixo,
  e o teu próprio repo ganha sempre ao oficial. Na aplicação de
  ambiente de trabalho com o seu próprio backend, ganha a versão mais
  alta do conjunto, e a ordem só conta em caso de empate.

Instalações antigas com apenas um repo ligado são automaticamente
migradas para a nova representação em lista.

---

## Partilhar repositórios

Podes partilhar um repo por **deep link** e **código QR**.
Um link no formato `/add-repo?...` abre na pessoa destinatária
diretamente o diálogo "Adicionar repositório" com o URL
pré-preenchido; o código QR faz o mesmo no smartphone. Assim
partilhas um curso com o teu grupo de estudo sem digitação manual.

Para partilhar um único conjunto, usa o botão **Compartilhar** ao
lado dele. Um conjunto do repositório oficial, ou de um repositório
recomendado, recebe um link curto no formato `/content/set/<id>`.
Ele abre o conjunto diretamente; se o conjunto vier de um
repositório que a pessoa destinatária ainda não adicionou, a app
oferece adicioná-lo. O link continua válido enquanto o conjunto
mantiver o seu identificador. Qualquer outro conjunto recebe um link
`/add-repo` que primeiro adiciona o seu repositório.

<!-- TODO: Captura de ecrã - diálogo de partilha com código QR -->

---

## Níveis de Trust

Cada repo ligado passa por uma **validação técnica automática**,
que corre novamente a cada sincronização. Daí resulta um nível de
Trust:

| Nível | Significado |
|---|---|
| **0** | Ainda não validado ou verificação falhou. |
| **1** | Tecnicamente válido: pelo menos uma lição, sem conteúdo executável. |
| **3** | **Oficialmente recomendado** - da lista curada de recomendações. |

A validação é puramente técnica (estrutura + segurança). Uma
avaliação baseada em conteúdo/comunidade (Trust 2) precisa de um
serviço de backend partilhado e está atualmente adiada.

---

## Repositórios recomendados

O repo oficial mantém uma lista curada
(`recommended-repos.json`). Em **Configurações → Dados** existe a
partir dela uma secção de descoberta, na qual adicionas
repositórios recomendados com **um clique**. Aparecem com o
badge **Oficial** (Trust 3).

---

## Registar o teu próprio repositório

Em **Configurações → Dados → Fontes**, **Registe o seu repositório**
propõe o teu próprio repositório de conteúdo para o diretório oficial
(`recommended-repos.json`) que a pesquisa entre repositórios lê.

1. Escolhe um dos teus repositórios ligados, ou introduz o URL do
   GitHub e o ramo; depois dá-lhe um título e, se quiseres, uma
   descrição de uma linha.
2. **Preparar envio**: a aplicação consulta o commit atual do
   repositório, corre a mesma verificação técnica que ao ligar um
   repositório, lê os pares de idiomas do `search-index.json` do
   repositório e mostra a entrada de diretório pronta. Um estado
   diz-te se a entrada está *Validado localmente* ou *Pendente; a CI
   vai validar*.
3. Envia-a por um de dois caminhos:
    - **Copiar entrada** e **Abrir o diretório para propor**: o GitHub
      abre o ficheiro do diretório para edição; cola a entrada no array
      e escolhe "Propose changes". O GitHub cria o fork por ti. Não é
      preciso token.
    - **Criar pedido de integração**: com um token do GitHub
      (Configurações → Integrações), a aplicação abre ela própria o
      pull request e mostra-te a ligação. Só está disponível na versão
      de navegador da aplicação; na aplicação de computador o botão
      fica visível mas desativado.

O pull request fica visível publicamente no GitHub assim que é criado.
Um mantenedor revê-o e integra-o se a CI do diretório tiver validado com
sucesso o commit fixado e a entrada for adequada.

---

## Avaliações locais

Podes atribuir **estrelas** localmente a cada repo. Esta avaliação
é puramente privada e é guardada apenas no teu dispositivo - ajuda-te
a organizar as tuas próprias fontes. Avaliações à escala da
comunidade também precisam de um serviço de backend partilhado e
estão adiadas.

---

## Repositórios privados e de coach

Um repo pode ser privado (por exemplo, de um docente). Para isso
defines por repo um **token de acesso pessoal**. O token é mantido
localmente (localStorage) e, de propósito, **não** faz parte da
configuração exportável, para que não seja partilhado por engano ao
partilhar as definições.

---

## Páginas relacionadas

- [Navegador de Conteúdo](content-browser.md) - encontrar, filtrar, descarregar conjuntos
- [Criar lições](../content-creation/overview.md) - contribuir com conteúdos próprios
- [Backup e restauro](backup.md) - os repos ligados e os convites utilizados viajam com o backup
