<!-- Translation: AI-generated, pending native review -->

# Filosofia

> O melhor método de aprendizagem é não ter um método fixo.

Esta é a tese no coração do AdaptiveLearner. A maioria das
"aplicações de aprendizagem" escolhe uma única abordagem - cartões,
aulas em vídeo, sequências gamificadas - e parte do princípio de que
todos aprendem da mesma maneira. Não aprendem.

## Porque um só método não chega

Temas diferentes pedem métodos diferentes. Até o *mesmo* tema, em
*fases diferentes de domínio*, pede métodos diferentes:

- Não aborda a aprendizagem de uma nova regra gramatical da mesma
  forma que o aperfeiçoamento do seu sotaque.
- Não revê para um exame importante da mesma forma que explora um
  tema por curiosidade.
- Não recupera de um contratempo da mesma forma que mantém uma
  sequência.

Quem consegue alternar com fluidez entre métodos aprende mais
depressa, retém durante mais tempo e esgota-se menos. O objetivo do
AdaptiveLearner não é encontrar o seu Único Método Verdadeiro - é
tornar a mudança de método barata, natural e pedagogicamente
justificada.

## Os seis métodos

Escolhemos seis métodos que cobrem os eixos principais de como as
pessoas realmente aprendem:

| Método | Postura central |
|---|---|
| Dedutivo | Teoria primeiro - regras, depois exemplos |
| Indutivo | Exemplos primeiro - derivar regras a partir de padrões |
| Baseado em erros | Provocar erros e aprender com eles |
| Dialógico | Troca em forma de conversa, pouca pressão |
| Contextual | Cenários do mundo real, prática situada |
| Adaptativo por IA | Deixar a IA escolher em cada turno |

Os primeiros cinco são pedagogicamente clássicos. O sexto é o
reconhecimento honesto de que a IA consegue fazer algo que os humanos
não conseguiam: escolher um método *por cada troca individual*, com
base no que o aprendente acabou de fazer.

[Os métodos em profundidade](six-methods.md)

## O ciclo de sete passos

Cada sessão percorre um ciclo de aprendizagem de 7 passos: Input,
Tentativa, Erro, Feedback, Adaptação, Repetição, Integração. A maior
parte da aprendizagem acontece entre Erro e Feedback (passos 3-4) - é
aí que está o verdadeiro trabalho cognitivo. Os outros passos existem
para dar aos erros algo contra que embater e um sítio onde assentar.

O ciclo não é uma linha de montagem. Os passos repetem-se, saltam-se
ou recuam consoante tenha realmente compreendido a matéria ou não. A
arquitetura de IA de duplo prompt (ver
[O ciclo de sete passos](seven-steps.md)) decide em cada troca.

## Git para aprendizagem

Tomamos de empréstimo o modelo mental do Git para acompanhar o
progresso:

- **Commit** = o instantâneo de uma sessão (método, avaliações,
  duração).
- **Diff** = a diferença em relação à última sessão no mesmo tema.
- **Branch** = uma mudança de método (passou de dedutivo para
  dialógico na sessão 7).
- **Histórico** = todo o seu rasto de aprendizagem, consultável e
  visualizável.

Não usamos o Git literalmente; usamos a sua disciplina de estado
versionado, recuperável e comparável. O ChatGPT esquece a sua conversa
no momento em que fecha o separador. O AdaptiveLearner guarda um
instantâneo estruturado de cada sessão, para que as tendências surjam
ao longo de semanas e meses.

[Rastreamento](tracking.md)

## Os três pilares

Três categorias de ferramentas externas acompanham as sessões do
AdaptiveLearner - não tentamos reinventá-las:

1. **Repetição espaçada** (Anki) - para reter a longo prazo regras e
   correções de erros.
2. **Recordação ativa** (NotebookLM) - para construir conhecimento a
   partir das suas próprias fontes.
3. **Prompts de IA adaptativos** (Claude / ChatGPT / Gemini) - para
   explicações pontuais e perguntas flexíveis.

O cartão Recomendações de ferramentas do Painel ordena estas cinco
ferramentas (mais Excalidraw + Obsidian) em função do seu perfil, para
que veja em qual se deve apoiar no seu momento de aprendizagem atual.

[Ferramentas](tools.md)

## Porque isto importa

A série de artigos *Von Theorie zur Praxis* no Medium é a base
intelectual. O AdaptiveLearner é a tradução em engenharia: uma
ferramenta que transforma os argumentos dos artigos numa prática
diária. Os artigos explicam PORQUÊ seis métodos, PORQUÊ sete passos,
PORQUÊ a mudança adaptativa. Esta aplicação dá-lhe um lugar para o
fazer de facto.

Os artigos não são leitura obrigatória para usar a aplicação. Mas se
quiser perceber porque a construímos assim, a fonte é essa. As ligações
estão no README.
