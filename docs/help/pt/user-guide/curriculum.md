<!-- Translation: AI-generated, pending native review -->

# Currículo

A página do Currículo é o seu material de aprendizagem
estruturado - o "livro" contra o qual as suas sessões
acontecem. É uma camada opcional mas poderosa sobre as sessões
de IA de fluxo livre.

## O que é um currículo

Um currículo é uma árvore de **tópicos** mais uma lista plana
de **lições**, tudo pertencente a um aprendente. Pode ter
múltiplos currículos lado a lado ("Gramática espanhola",
"Spring Boot para devs Java", "Fundamentos de guitarra
principal").

- **Os tópicos** formam uma árvore - capítulos e subcapítulos.
  Cada tópico tem um título, descrição opcional e uma referência
  pai. O botão "Adicionar subtópico" cria um filho.
- **As lições** são planas sob o currículo. Cada uma tem um
  título e um corpo de conteúdo em rich-text. Use-as para
  material escrito: notas, resumos, folhas de exercícios.

## Criar um currículo

Escreva um título e prima **Criar currículo**. Depois pode
juntar uma descrição com **Adicionar descrição**. Se tiver
vários currículos, escolha um em **Currículo ativo**.

## A árvore de tópicos

O primeiro cartão mostra a árvore de tópicos. Clique no
triângulo ao lado de um tópico para abrir ou fechar os seus
subtópicos.

- **Adicionar tópico raiz** acrescenta um tópico no nível
  superior.
- **+** num tópico acrescenta-lhe um subtópico.
- O lápis muda o nome de um tópico.
- **Eliminar** (o ✕ num tópico) remove apenas esse tópico. Os
  seus subtópicos ficam e passam a tópicos de nível superior.

A árvore é apenas metadados; os tópicos não têm conteúdo
próprio. O conteúdo vive nas lições.

## Lições

Por baixo da árvore está a lista de lições. Cada lição mostra o
seu título e o seu conteúdo; o lápis abre o editor.

O editor de lições é **TipTap rich text**:
negrito / itálico / sublinhado / tachado, cabeçalhos (H1-H3),
listas com marcadores + ordenadas + de tarefas, citação em
bloco, código em linha, blocos de código delimitados com
realce de sintaxe `lowlight` em 11 linguagens (bash / css /
html / java / javascript / json / markdown / python / sql /
typescript / yaml), ligações, alinhamento de texto, realce,
desfazer / refazer, contagem de caracteres. A barra de
ferramentas é compatível com dispositivos móveis com
deslocamento horizontal + alvos de toque de 40px.

As descrições de currículo, notas de sessão e conteúdo de
lições usam todos o mesmo editor. As exportações Markdown /
PDF passam por `renderStoredContent` que percorre a árvore de
documentos TipTap e emite Markdown GFM; o conteúdo em texto
simples legado passa verbatim.

## Como os currículos se ligam às sessões

Depois da análise de um chat importado, **Criar currículo** faz um
currículo com um tópico para cada sugestão. As lições são
acrescentadas por si.

A IA de sessão não puxa ainda automaticamente o conteúdo de
lições individuais para o prompt do sistema - é uma retenção
deliberada até a forma de integração currículo-IA se
estabilizar.

## Comportamento por modo de armazenamento

Tanto o ApiStorage como o DexieStorage implementam o CRUD do
currículo. No modo Local os dados vivem no IndexedDB e
sobrevivem a recarregamentos do navegador enquanto não limpar
os dados do site. No modo Servidor os dados vivem na base de
dados SQLite do backend FastAPI.

[Como funcionam os modos de armazenamento](settings.md#modo-de-armazenamento)
