# Importar lições

Não precisas de construir as lições cartão a cartão. Em **Conteúdo > Importar** trazes lições já prontas: escritas por uma IA de chat, recebidas de outra pessoa ou feitas a partir de uma lista de vocabulário. Esta página mostra cada caminho com um exemplo que podes experimentar já.

---

## Que caminho serve?

| Tens | Usa | Precisa de chave de IA? |
|---|---|---|
| Uma lição de uma IA de chat (ChatGPT, Claude, Gemini ...) | [Importar lição](#ai-lesson) | Não |
| Uma lista de vocabulário, também de uma IA de chat | [Importar tabela](#ai-table) | Não |
| Uma lição ou um conjunto que recebeste de alguém | [Importar lição](#received-lesson) | Não |
| Um baralho do Anki (`.apkg`) | [Importar baralho do Anki](overview.md#import-anki) | Não |
| Uma conversa com uma IA de chat | [Análise rápida](#conversation) | Sim |
| Um texto mais longo, como um capítulo de livro | [Lição de conhecimento a partir de texto](overview.md#book-mode) | Sim |
| Um código de convite do teu professor | **Resgatar um código de convite** na mesma página | Não |

"Chave de IA" é uma chave guardada na aplicação. Nos três primeiros caminhos usas a IA de chat no site ou na aplicação dela, e a própria importação funciona sem IA.

**Não sabes qual escolher?** Para vocabulário, escolhe a tabela: é curta, fácil de verificar, e a aplicação constrói os exercícios. Escolhe a lição completa quando quiseres explicações e exercícios à tua medida.

---

## Exemplo 1: uma lição de uma IA de chat {#ai-lesson}

### Passo 1: perguntar à IA

Copia este prompt para o chat e substitui as palavras entre parênteses retos. Depois cola por baixo a lição de exemplo, para que a IA veja o formato:

```text
Escreve uma lição para a aplicação de aprendizagem Adaptive Learner.
Tema: [PEDIR NUM CAFÉ]
Eu falo: [PORTUGUÊS]. Estou a aprender: [ESPANHOL]. Nível: [A1].

Usa exatamente o formato da lição de exemplo abaixo: os mesmos nomes de campos, nenhum outro.
- 8 cartões, um passo de teoria e pelo menos cinco exercícios de tipos diferentes.
- Cada entrada em card_ids nomeia um cartão que existe em cards.
- Um exercício matching tem pelo menos três pares, um exercício free_text pelo menos duas respostas aceites.
- Escreve as explicações na língua que eu falo.
- Responde com o JSON completo num único bloco de código.

Lição de exemplo:
```

A lição de exemplo. Também a podes importar tal como está, para experimentares os passos:

```json
{
  "id": "no-cafe",
  "title": "No café",
  "description": "Pedir uma bebida e a conta em espanhol.",
  "domain": "language",
  "source_language": "pt",
  "target_language": "es",
  "estimated_minutes": 8,
  "cards": [
    { "id": "cafe", "front": "el café", "back": "o café" },
    { "id": "agua", "front": "el agua", "back": "a água" },
    { "id": "cuenta", "front": "la cuenta", "back": "a conta" },
    { "id": "quisiera", "front": "quisiera", "back": "queria" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Pedir com educação",
      "body": "**Quisiera** significa *queria* e é mais educado do que *quiero* (quero).\n\n- Quisiera un café. = Queria um café.\n- La cuenta, por favor. = A conta, por favor."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Associar as palavras",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Associa cada palavra espanhola ao seu significado.",
        "card_ids": ["cafe", "agua", "cuenta"],
        "pairs": [
          { "left": "el café", "right": "o café" },
          { "left": "el agua", "right": "a água" },
          { "left": "la cuenta", "right": "a conta" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Preencher a lacuna",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Pede a conta.",
        "sentence": "La ___, por favor.",
        "blanks": [{ "accept": ["cuenta"] }],
        "card_ids": ["cuenta"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Traduzir",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "Traduz: Queria um café.",
        "accept": ["Quisiera un café.", "Quisiera un café"],
        "card_ids": ["quisiera", "cafe"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Escolher",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "Que palavra significa \"a água\"?",
        "options": [
          { "text": "el agua", "correct": true },
          { "text": "el café" },
          { "text": "la cuenta" }
        ],
        "card_ids": ["agua"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Construir a frase",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Constrói a frase: Queria a conta.",
        "tiles": ["Quisiera", "la", "cuenta"],
        "card_ids": ["quisiera", "cuenta"]
      }
    }
  ]
}
```

Um prompt mais detalhado, com ligações para a descrição completa do formato, está em [Criar lições com uma IA](ai-authoring.md).

### Passo 2: copiar a resposta

Copia a resposta inteira da IA. O texto antes e depois do bloco de código não atrapalha.

### Passo 3: importar

1. Abre **Conteúdo > Importar** e clica em **Importar lição**.
2. Clica em **Colar o texto copiado**; a aplicação verifica o texto de imediato. Se o navegador não permitir ler o texto copiado, toca no campo, cola-o ali e clica em **Verificar**. Também podes escolher um ficheiro `.json` ou `.txt` guardado.
3. A aplicação verifica o texto antes de guardar o que quer que seja. No exemplo mostra: `No café · ES · Lições: 1 · Exercícios: 5`.
4. Clica em **Importar**. **Abrir a lição** inicia a lição. A lição está agora em **Minhas lições**, na mesma página. **Jogar** inicia-a, **Editar** abre-a no Criador de Lições.

Lê a lição uma vez antes de aprenderes com ela. Uma IA pode cometer erros, e a aplicação só verifica o formato, não se o conteúdo está certo.

### Quando a aplicação diz "Não é possível importar"

A mensagem nomeia o primeiro problema, em inglês. Clica em **Copiar a mensagem para a IA**, cola-a no mesmo chat e põe a resposta corrigida outra vez no campo da aplicação.

| A mensagem diz | O que fazer |
|---|---|
| A resposta está incompleta. | A resposta foi interrompida. Pede à IA a lição completa ou uma mais curta. |
| Isto parece uma tabela, não uma lição pronta. | Colaste uma tabela. Clica em **Continuar em Importar tabela**. |
| Isto é texto corrido, não uma lição pronta. | Colaste texto corrido. Com **Continuar em Criar uma lição**, a IA da aplicação faz dele uma lição; para isso precisas de uma chave de IA. Ou pede o JSON à IA do chat. |
| `invalid JSON: ...` | O texto quebra o formato num ponto, por exemplo falta uma vírgula. Dá a mensagem à IA. |
| `exercise references unknown card 'cuentas'` | Um exercício nomeia um cartão que não está em `cards`. Dá a mensagem à IA. |
| Outro nome de campo ou caminho, como `/steps/1/exercise/...` | Nesse sítio falta um campo ou está errado. `/steps/1` é o segundo passo; a contagem começa em 0. Dá a mensagem à IA. |

Se importares uma lição corrigida com o mesmo título, a aplicação pergunta: **Substituir** troca a primeira versão, **Importar como cópia** mantém as duas. A cópia começa sem progresso de aprendizagem.

---

## Exemplo 2: uma lista de vocabulário de uma IA de chat {#ai-table}

É o caminho mais rápido e não precisa de ficheiro: a tabela é colada diretamente.

### Passo 1: perguntar à IA

```text
Dá-me 12 palavras espanholas sobre o café para o nível A1, numa tabela para copiar.
- Primeira linha: Frente;Verso;Frase de exemplo
- Uma palavra por linha, colunas separadas por ponto e vírgula, nenhum outro formato de tabela.
- Frente: a palavra espanhola com o artigo. Verso: o significado em português.
- A frase de exemplo contém exatamente a palavra da primeira coluna.
- Sem ponto e vírgula dentro dos textos, sem numeração, sem linhas vazias.
```

A resposta fica então assim. Podes copiar estas linhas para experimentar:

```text
Frente;Verso;Frase de exemplo
el café;o café;Quisiera un café.
el agua;a água;El agua está fría.
la cuenta;a conta;La cuenta, por favor.
la mesa;a mesa;La mesa está libre.
la leche;o leite;La leche es para el café.
```

### Passo 2: colar

1. Abre **Conteúdo > Importar** e clica em **Importar tabela**.
2. Cola as linhas em **Cole a tabela**, sem os acentos graves do bloco de código.
3. Em **O que está nas colunas?**, a aplicação atribui as colunas sozinha, porque a primeira linha as nomeia. Verifica. Podes alterar cada atribuição.
4. Por baixo diz o que daí resulta, aqui `Cartões: 5 · Lições: 1`.
5. Escreve um **Título da lição**, escolhe **Idioma aprendido**, **Seu idioma** e **Nível**, e clica em **Importar**.

A aplicação constrói os exercícios a partir dos cartões. As frases de exemplo dão origem a exercícios de preencher lacunas e de ordenar palavras.

### Quando não bate certo

- **Todo o texto está numa só coluna.** A IA escreveu a tabela com barras verticais (`| café | café |`). A aplicação não lê isso. Pede: "A mesma tabela outra vez, separada por ponto e vírgula."
- **"Uma lição precisa de pelo menos 4 cartões."** Pede mais palavras ou verifica as colunas.
- **"Linhas omitidas"** - nestas linhas falta a frente ou o verso.

As tabelas do Excel, do LibreOffice e do Google Sheets funcionam da mesma forma: selecionar as células, copiar, colar. Como são tratadas as imagens, as palavras repetidas e as listas longas está descrito em [Importar uma tabela](overview.md#import-table).

---

## Exemplo 3: uma lição que recebeste {#received-lesson}

Outra pessoa passa-te uma lição com **Exportar**, **Exportar como conjunto** ou **Enviar** (ver [Minhas lições](../user-guide/my-lessons.md)). Recebes um ficheiro `.json`, `.zip` ou `.txt`.

1. Guarda o ficheiro. Não descompactes um `.zip`.
2. Abre **Conteúdo > Importar**, clica em **Importar lição** e escolhe o ficheiro. Se recebeste a lição como texto, cola-a.
3. Verifica a pré-visualização e clica em **Importar**.

Se algumas lições de um conjunto não corresponderem ao formato, a aplicação diz quantas ignorou e importa as outras.

---

## Uma conversa com uma IA de chat {#conversation}

Se já aprendeste alguma coisa num chat, a aplicação pode fazer uma lição a partir da conversa. Para isso é precisa uma chave de IA.

1. Abre **Conteúdo > Importar**. Cola a conversa em **Análise rápida** e clica em **Analisar**, ou carrega um chat exportado em **Enviar um arquivo** e analisa-o na página que se abre.
2. A análise envia a conversa ao teu fornecedor de IA. Vê o resultado e clica em **Salvar como lição offline**.

Mais sobre isto em [Minhas lições](../user-guide/my-lessons.md).

---

## Páginas relacionadas

- [Criar lições com uma IA](ai-authoring.md) - o prompt detalhado e como verificar o resultado
- [Criar lições - visão geral](overview.md) - o Criador de Lições e a importação de tabelas em detalhe
- [Minhas lições](../user-guide/my-lessons.md) - jogar, editar, combinar e exportar
