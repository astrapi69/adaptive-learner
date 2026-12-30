# Criar lições com uma IA

Uma IA de chat pode escrever uma lição por ti, mas só se conhecer o formato de lição. A maioria das IA de chat só consegue ler endereços web públicos, por isso um caminho de ficheiro dentro deste repositório não lhes serve. Esta página indica os endereços públicos a entregar, um prompt que podes copiar e como verificar o resultado antes de o usares.

---

## Que ligações públicas dar à IA

Cola estes endereços no chat:

- **Guia do formato** (resumo campo a campo do ficheiro de lição): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (a definição legível por máquina, autoridade final sobre nomes de campos e tipos): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Lição de exemplo** (uma lição pequena e válida para copiar a forma): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Se a IA não conseguir abrir ligações, cola antes o conteúdo dos três ficheiros no chat.

## Prompt de geração

Copia o prompt, substitui as palavras entre parênteses retos e envia-o:

```text
Escreves uma lição para a aplicação de aprendizagem Adaptive Learner.
Primeiro lê estes três ficheiros públicos e segue-os exatamente:
1. Guia do formato: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Lição de exemplo: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Tarefa: escreve uma lição sobre [TEMA] para aprendentes que falam [IDIOMA DAS EXPLICAÇÕES]. Nível: [NÍVEL]. Domínio: [language, ou a área temática]. Numa lição de línguas, a língua aprendida é [LÍNGUA ALVO].

Regras:
- Responde só com um ficheiro JSON, num único bloco de código, sem texto à volta.
- O ficheiro tem de ser válido segundo o JSON Schema. Não uses nenhuma chave que o esquema não defina.
- Os campos obrigatórios de nível superior são `id`, `title` e `steps`. Acrescenta `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` e `cards` como o guia do formato descreve.
- Todos os ids são slugs curtos em kebab-case, únicos dentro do seu tipo. O `id` da lição coincide com o nome do ficheiro sem `.json`.
- Pelo menos um passo de teoria com um `body` em Markdown e pelo menos cinco exercícios de pelo menos dois tipos diferentes.
- Cada entrada de `card_ids` nomeia um cartão que existe em `cards`.
- `free_text` tem pelo menos duas respostas aceites, `matching` pelo menos três pares, `multiple_choice` pelo menos duas opções com exatamente uma correta.
- Não acrescentes campos `stable_id` nem uma chave `$schema`.
- Escreve carateres reais (ä, é, ñ, ß), nunca substitutos ASCII.
- Numa lição de línguas, a língua aprendida e a língua das explicações têm de ser diferentes.
- Indica só factos de que tenhas a certeza. Em caso de dúvida, omite o elemento.
```

## Verificar o resultado antes de o usar

- Lê a lição tu mesmo. Uma IA pode inventar factos ou aceitar só uma de várias respostas corretas; o conteúdo é da tua responsabilidade.
- A aplicação verifica o formato quando importas a lição (ver abaixo). Antes de publicares lições como set, copia também o [modelo de conteúdo](https://github.com/astrapi69/adaptive-learner-content-template), coloca o ficheiro num set e executa `make validate` (estrutura e esquema) e `make lint` (as regras do motor e os mínimos de qualidade). Ambos estão descritos no seu [guia de início](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md). <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Opcionalmente, pede a uma segunda IA que reveja a lição com o [prompt de revisão](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) do modelo; verifica conteúdo e redação, não só a estrutura.

## Usar a lição na aplicação

1. Copia a resposta completa da IA. O texto antes e depois do bloco de código não incomoda.
2. Na aplicação, abre **Importar** (`/import`), clica em **Importar lição** e depois em **Colar o texto copiado**. Se o navegador não o permitir, toca no campo, cola aí o texto e clica em **Verificar**. Também podes escolher um ficheiro `.json` ou `.txt` guardado.
3. A aplicação verifica o texto face ao formato de lição antes de guardar o que quer que seja. Se estiver certo, uma pré-visualização mostra o título, a língua e o número de exercícios; clica em **Importar**. Depois, **Abrir a lição** inicia-a. Ela está também na mesma página em **Minhas lições**, pronta a jogar e a editar no Criador de Lições.

Se o texto não corresponder ao formato, a aplicação mostra **Não é possível importar** com uma descrição técnica do primeiro problema encontrado, por exemplo um campo em falta ou um exercício que nomeia um cartão que a lição não tem. Se faltar o fim da resposta, diz que a resposta está incompleta. Clica em **Copiar a mensagem para a IA**, cola a mensagem no chat e põe a resposta corrigida no mesmo campo. Se já importaste uma lição com esse título, a aplicação pergunta se queres **Substituir** ou **Importar como cópia**.

Se a resposta contiver várias lições, a aplicação importa-as juntas como um set. Em **Minhas lições** podes juntar várias das tuas lições num set, ver [Minhas lições](../user-guide/my-lessons.md). Para ofereceres lições a outros como set para descarregar, coloca-as no teu próprio repositório de conteúdo, ver [Múltiplos repositórios de conteúdo](../features/content-repos.md).

## Páginas relacionadas

- [Importar lições](importing.md) - o caminho da IA até à aplicação passo a passo, com um exemplo completo
- [Minhas lições](../user-guide/my-lessons.md) - importar, jogar, editar e juntar as tuas próprias lições
- [Criar lições - visão geral](overview.md)
- [Criar conteúdos de lições (programador)](../developer/authoring-content.md) - detalhes do esquema, assets, cartões de código/fórmula
- [Múltiplos repositórios de conteúdo](../features/content-repos.md) - ligar repo próprio
