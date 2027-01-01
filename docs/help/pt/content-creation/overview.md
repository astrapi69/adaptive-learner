# Criar lições - Visão geral

O Adaptive Learner vive de conteúdos. Podes construir as tuas
próprias lições - diretamente na aplicação ou como ficheiro no
formato de repositório de conteúdo - e partilhá-las com a
comunidade. Esta página dá a visão geral; os detalhes pormenorizados
do formato estão nas fontes ligadas.

---

## Dois caminhos para criar lições

### 1. Na aplicação: o Criador de Lições

O **Criador de Lições** em `/create-lesson` é um assistente de
4 passos (Metadados → Editor de cartões → Editor de exercícios
→ Guardar/Partilhar) e **não precisa de chave de IA**:

- Ordena os cartões por arrastar e largar ou **importa de CSV**;
  os cartões podem ter uma **imagem carregada**.
- No passo de metadados escolhes o **domínio de conhecimento**
  (p. ex. idioma, programação, psicologia, treino de cães,
  código da estrada).
- **Gera automaticamente** exercícios a partir dos cartões ou
  **edita-os totalmente tu mesmo** no passo 3: todos os tipos de
  exercício do núcleo podem ser criados, alterados e adicionados
  manualmente - incluindo **escolha múltipla** nativa com um
  controlo destacado de **resposta única/múltipla**.
- Enquanto editas um exercício, ao lado aparece uma
  **Pré-visualização**: o exercício como os alunos o veem, e podes
  experimentá-lo. Em ecrãs estreitos, como o telemóvel, alternas entre
  os dois com **Editor** e **Pré-visualização**. A pré-visualização
  não guarda nada e não dá XP.
- O **Ditado** (ditado de áudio) está disponível diretamente no
  seletor de tipos de exercício; carregas o clip de áudio como
  ficheiro (incorporado na lição) ou indicas um caminho de asset.
  A lição é automaticamente marcada como dependente de extensões.
- O **assistente de autoria de extensões** cria dez dos doze tipos de
  exercício de extensão (categorização, correção de erros,
  compreensão de leitura, questionário avaliado, ditado, descrição de
  imagem, falar e gravar, ordenação, Parsons, zonas). Para a
  compreensão de leitura, a IA pode sugerir um texto: **Sugerir um
  texto com IA**.
- **Modelos** (Vazio / Vocabulário / Gramática / Conversação) e
  **autoguardar de rascunhos**.
- **Pré-visualização** no visualizador de lições real antes de
  guardar.
- **Salvar localmente** ou **Salvar e compartilhar**. Guardar
  localmente só precisa de uma lição válida (título, par de idiomas
  válido, pelo menos 4 cartões numa nova lição de cartões, estrutura
  válida); basta um exercício, e a lição pode ser jogada de imediato.
  Salvar e compartilhar guarda e abre o assistente de partilha. Para
  isso, a lição tem ainda de cumprir os mínimos do motor de conteúdo,
  por exemplo exercícios e tipos de exercício suficientes e respostas
  ou pares suficientes em cada exercício. O passo **"Revisar e
  salvar"** lista-os com os valores atuais em **"Necessário para
  compartilhar"**.

Existem pontos de entrada no Navegador de Conteúdo e no Painel.

#### Criar um texto com lacunas com banco de palavras {#word-bank-exercise}

Num texto com lacunas com **banco de palavras**, os alunos colocam
palavras já escritas nas lacunas de uma frase em vez de as escreverem
([é assim que o exercício aparece na lição](../user-guide/lessons.md#word-bank)).
É indicado para padrões de frase, por exemplo a forma do verbo e a
preposição. Os passos criam este exemplo:

| Parte | Exemplo |
|---|---|
| Frase | `Nós ___ no sábado ___ cinema.` |
| Respostas certas | Lacuna 1 `vamos`, lacuna 2 `ao` |
| Respostas erradas | `vai`, `à` |

1. **Começar uma lição:** abre **Conteúdo > Criar**. Escreve um título no
   passo 1, adiciona pelo menos 4 cartões de vocabulário no passo 2 e
   segue de cada vez com **Avançar**.
2. **Adicionar o exercício:** no passo 3, toca em **Adicionar exercício**
   e depois em **Cloze** (texto com lacunas).
3. **Tarefa e frase:** em **Pergunta / enunciado** escreve o que é para
   fazer, por exemplo `Coloca as palavras certas.` No campo **Frase** fica
   a frase inteira. Onde deve faltar uma palavra, escreve três traços
   inferiores: `Nós ___ no sábado ___ cinema.`
4. **Respostas certas:** aparece um campo para cada lacuna. Escreve
   `vamos` em **Lacuna 1** e toca em **Adicionar**; depois, `ao` em
   **Lacuna 2** e de novo **Adicionar**.
5. **Escolher o banco de palavras:** em **Como se responde?**, toca em
   **Banco de palavras**.
6. **Respostas erradas:** por baixo, adiciona as palavras que não servem:
   `vai` e `à`.
7. **Experimentar e guardar:** na **Pré-visualização** já podes resolver o
   exercício. Depois toca em **Salvar** e em **Avançar**. No último passo
   guardas a lição inteira; **Reproduzir lição** inicia-a de imediato.

É bom saber:

- **O que está no banco de palavras:** a primeira resposta certa de cada
  lacuna e todas as respostas erradas, misturadas. Se duas lacunas tiverem
  a mesma primeira resposta, a palavra aparece duas vezes.
- **As respostas erradas são opcionais.** Sem elas só falta encontrar a
  ordem das palavras, e o exercício fica fácil.
- **Nenhuma palavra pode ser as duas coisas.** Se uma resposta errada
  também estiver indicada como certa numa lacuna, o editor avisa e
  **Salvar** fica desativado.
- **Duas palavras que podem trocar de lugar:** em
  `Gosto de ___ e de ___.` escreve as duas palavras em ambas as lacunas,
  mas de cada vez uma diferente em primeiro lugar: na lacuna 1, `maçãs` e
  depois `peras`; na lacuna 2, `peras` e depois `maçãs`. Assim estão as
  duas no banco de palavras, e as duas ordens contam como certas.
- **Alterar um texto com lacunas existente:** abre-o no passo 3 com o
  lápis (**Editar exercício**) e escolhe **Banco de palavras**. Os que são
  gerados automaticamente começam com **Escrever**.

Se escreves lições como ficheiro, o banco de palavras é aí
`cloze_mode: "tiles"`, vê
[Criar conteúdos de lições (programador)](../developer/authoring-content.md).

#### Importar uma tabela {#import-table}

Se já tens o teu vocabulário no Excel, no LibreOffice ou no Google
Sheets, não precisas do assistente: **Conteúdo > Importar > Importar
tabela** transforma uma tabela colada ou um ficheiro CSV/TSV diretamente
em lições prontas em **Minhas lições**, sem chave de IA.

- Um cartão por linha. As colunas podem estar em qualquer ordem:
  **Frente, Verso, Frase de exemplo, Imagem, Notas**. Se a primeira
  linha tiver estes nomes, a aplicação atribui-as sozinha; podes alterar
  cada atribuição.
- As **frases de exemplo** dão origem a exercícios de preencher lacunas
  e de ordenar palavras quando a palavra aprendida aparece na frase; as
  **imagens**, a exercícios de escolha de imagem.
- A coluna da imagem contém **nomes de ficheiros** (`casa.png`).
  Escolhes os ficheiros de imagem na mesma janela; os endereços web não
  são carregados.
- As linhas com a mesma frente tornam-se **um único cartão** que aceita
  todas as suas traduções.
- Uma tabela precisa de pelo menos 4 cartões. As tabelas longas são
  distribuídas por várias lições com 10 cartões no máximo.

#### Importar um baralho do Anki {#import-anki}

Se já estudas com o Anki, podes trazer um baralho: **Conteúdo >
Importar > Importar baralho do Anki** transforma um pacote de baralho
(`.apkg`) diretamente em lições prontas em **Minhas lições**, sem chave
de IA.

- No Anki, exporta o baralho como ficheiro `.apkg` com a opção
  **“Suporta versões antigas do Anki”** ativada, e com a multimédia se
  os cartões tiverem imagens. O formato de pacote atual do Anki ainda
  não pode ser lido; a janela indica-o e nomeia esta opção.
- **Frente e verso** são os campos que o primeiro cartão de cada tipo
  de nota mostra. Os restantes campos passam a ser a frase de exemplo
  ou as notas.
- As **notas de lacunas** (`{{c1::Madrid}}`) dão um cartão por lacuna,
  em lições próprias com exercícios de preencher lacunas.
- As **imagens** (JPEG, PNG, WebP) tornam-se imagens de cartão. O
  **áudio** não é importado.
- As notas com a mesma frente tornam-se **um único cartão** que aceita
  todas as suas traduções. As notas com um lado vazio ou um texto
  demasiado longo, e as notas de lacunas cuja lacuna não pode ser
  perguntada (a oclusão de imagem, por exemplo), são omitidas; a janela
  indica quantas.
- Um baralho precisa de pelo menos 4 cartões, e o ficheiro pode ter até
  50 MB. Os baralhos longos são distribuídos por várias lições com 10
  cartões no máximo.
- O conjunto tem a marca **do Anki** em Minhas lições e não pode ser
  partilhado com a comunidade: um baralho é muitas vezes obra de outra
  pessoa.

#### Lição de conhecimento a partir de texto (modo livro) {#book-mode}

O quinto cartão de modelo, **«Lição de conhecimento a partir de
texto»**, inicia um fluxo próprio de 3 passos (Metadados → Texto do
livro → Rever): cola uma secção (p. ex. um capítulo) do teu manual -
a IA reformula-a **por palavras próprias** como passos de teoria
(nunca uma cópia) e gera exercícios adequados que remetem para o seu
passo de teoria. Opcionalmente podes registar os dados do livro
(título, autor, URL, ISBN/ASIN); eles mantêm-se quando editares a
lição mais tarde.

Em vez de colar texto podes também **carregar um ficheiro de livro**
(EPUB, DOCX, TXT ou Markdown, até 20 MiB). O ficheiro é analisado
inteiramente **no navegador** - nada é enviado para um servidor - e
os capítulos detetados aparecem como **lista de caixas de seleção**.
Secções que parecem material inicial ou final (prefácio, glossário,
índice, …) ficam **desmarcadas por predefinição** por uma
heurística, mas continuam visíveis e selecionáveis:

- **Uma secção selecionada** - é inserida no campo de texto (com
  pré-visualização; um campo já preenchido pede confirmação).
- **Várias secções selecionadas** - a **geração em lote** cria
  **uma lição por secção** e guarda-as em conjunto como um conjunto
  de várias lições.

Ao **editar** um conjunto de várias lições, um **seletor de lições**
pergunta primeiro qual queres abrir; lições de texto de livro abrem
diretamente o editor de exercícios.

Ao contrário do caminho por cartões, este modo precisa de uma
**chave de IA configurada**. Cola apenas textos sobre os quais tens
direitos ou que se destinam a uso pessoal.

### 2. Como ficheiro: o formato de repositório de conteúdo

Uma lição é um ficheiro JSON num **conjunto de conteúdo**. Os
conjuntos ficam em repos GitHub públicos e seguem uma árvore de
diretórios fixa (`sets/{idioma-de-origem}/{idioma-de-destino-nível}/`).
As instruções de referência ficam no repositório de conteúdo:

- **Primeiros passos:**
  [`docs/GETTING-STARTED.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/GETTING-STARTED.md)
- **Formato de lição:**
  [`docs/LESSON-FORMAT.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/LESSON-FORMAT.md)

Um **kit inicial** pronto para observar e copiar é
[`astrapi69/adaptive-learner-content-test`](https://github.com/astrapi69/adaptive-learner-content-test).

---

## Funções das palavras: melhores textos com lacunas

Ao editares um cartão, podes marcar palavras concretas da frente com a
sua função gramatical: artigo, substantivo, verbo, adjetivo, preposição,
marca de género ou marca de tempo.

A vantagem nota-se nos exercícios. Sem anotações, um exercício de lacunas
escolhe a lacuna pela posição; com elas, escolhe uma palavra cuja função
corresponde ao erro e vai buscar as respostas erradas a essa mesma
função. Uma lacuna qualquer passa a ser uma que treina o que realmente
correu mal.

Aplicam-se duas regras:

- A palavra tem de aparecer **exatamente** assim na frente, com as mesmas
  maiúsculas e minúsculas. Caso contrário, o exercício não a encontraria
  mais tarde e a anotação não teria efeito; por isso, o editor recusa uma
  entrada dessas.
- Um cartão tem no máximo dez funções.

**Sugerir funções** preenche a lista por ti, mas só com artigos e
preposições. Estas classes de palavras são contáveis, por isso uma
correspondência é uma consulta e não um palpite. Substantivos, verbos e
adjetivos não são sugeridos de propósito: uma função mal atribuída seria
pior do que nenhuma, porque o exercício iria então buscar as respostas
erradas à classe de palavras errada. Essas acrescentas tu, e podes
alterar ou remover cada sugestão.

---

## Partilhar por Pull Request

Partilhar uma lição cria um verdadeiro **Pull Request** (Fork →
Commit → PR). A aplicação sugere automaticamente o caminho correto
e um nome de ficheiro numerado, e deteta duplicados/variações.
A **pipeline de validação** do repo de conteúdo verifica cada lição
submetida em cada PR (esquema, par de idiomas, mínimos de
qualidade), para que só entrem conteúdos limpos no catálogo.
Opcionalmente existe uma verificação de conteúdo assistida por IA;
ela nunca bloqueia a partilha.

---

## Páginas relacionadas

- [Importar lições](importing.md) - cada forma de importar com exemplos: lição de IA,
  tabela de vocabulário, uma lição recebida
- [Criar lições com uma IA](ai-authoring.md) - ligações públicas e um prompt para instruir uma IA de chat
- [Criar conteúdos de lições (programador)](../developer/authoring-content.md) - detalhes do esquema, assets, cartões de código/fórmula
- [Recomendações de livros](books.md) - manter `books.yaml`
- [Múltiplos repositórios de conteúdo](../features/content-repos.md) - ligar repo próprio
