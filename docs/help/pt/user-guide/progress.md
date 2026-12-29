<!-- Translation: AI-generated, pending native review -->

# Progresso

A página de Progresso é a vista detalhada dos seus dados de
aprendizagem, dividida em três separadores:

- **Visão geral** - as suas sessões com a IA: gráficos e o histórico de
  sessões.
- **Estatísticas** - as suas lições e revisões: tempo, precisão, pontos
  fracos.
- **Meus caminhos** - os seus currículos, ver
  [Currículo](curriculum.md).

## Visão geral: as suas sessões

Este separador mostra as sessões de aprendizagem com a IA, não as
lições. Enquanto não terminar nenhuma sessão, as suas secções estão
vazias.

1. **Compreensão e estresse ao longo do tempo** - um gráfico de linhas
   com as duas avaliações que dá no fim de cada sessão.
2. **Distribuição de métodos** - um gráfico de barras com o número de
   sessões por método.
3. **Insights da avaliação de passos pela IA** - ver a secção seguinte.
4. **Histórico de sessões** - uma linha por sessão terminada, a mais
   recente primeiro: data, método, compreensão, stress e duração. A sua
   nota da sessão aparece por baixo da linha, formatada como a
   escreveu.

Por baixo, **Materiais de estudo (prontos para NotebookLM)** cria
perguntas de estudo e um guia de estudo a partir das suas sessões e
empacota-os para o NotebookLM.

### Insights da avaliação de passos pela IA

Durante uma sessão, a IA julga depois das suas respostas se está pronto
para o passo seguinte. Esta secção resume isso:

- **Confiança média da IA** - quão segura a IA estava do seu juízo.
- **Vezes em que a IA disse 'ainda não está pronto'** - quantas vezes
  ficou no mesmo passo. É normal quando a matéria é densa.
- **Avanços de passo** - quantas vezes seguiu em frente.
- **Transições para trás** - quantas vezes a IA o fez recuar um passo.
  Só aparece se tiver acontecido.
- **Mais tempo em** - o passo em que passou mais tempo. Muito tempo no
  passo 3 (Erro) pode significar que a matéria tem muitas armadilhas;
  muito tempo no passo 1 (Input), que está a ler devagar matéria densa.

## Estatísticas: as suas lições e revisões

No topo estão **Tempo de aprendizagem**, **Lições concluídas**,
**Precisão média** e **Sequência atual**. Por baixo:

- **Lembrado nas revisões pendentes** - ver a secção seguinte.
- **Áreas para melhorar** - o que erra mais vezes, com a sua última
  resposta. **Praticar** abre uma revisão desse conjunto.
- **Atividade (últimos 90 dias)** - quantas lições concluiu em cada dia.
- **Progresso por par de idiomas** - quanto dos conjuntos descarregados
  já concluiu, por par de idiomas e nível.

### Lembrado nas revisões pendentes

Este cartão mostra se ainda sabe algo quando chega a altura da revisão:

- **Lembrado nas revisões pendentes** - a percentagem de respostas
  pendentes que estavam certas sem dica, por exemplo "18 de 24
  respostas pendentes corretas, sem dica".
- **Respostas lembradas por hora de estudo** - as mesmas respostas
  divididas pelo tempo que passou em lições e revisões. Mostra o que o
  seu tempo de estudo rende, e não apenas quanto tempo gastou.

Cada resposta a uma revisão pendente conta, também a que vem depois de
um erro. Até responder à primeira revisão pendente, o cartão mostra uma
aproximação a partir das suas respostas anteriores ou diz que ainda não
há nenhuma. A nota por baixo do valor diz-lhe qual das duas está a ver.

## Exportações

Três tipos de exportação via Configurações > Dados > Cópia de
segurança e exportação > Exportar, todos
idênticos em forma nos modos de armazenamento:

- **Relatório de progresso (jornada completa)** - o seu perfil de
  métodos, os seus projetos com médias, a distribuição e as mudanças de
  método, e as sessões recentes, em Markdown ou PDF.
- **Detalhes da sessão** - a transcrição + avaliação + avaliações
  de passo de uma única sessão.
- **Visão geral do currículo** - a árvore de tópicos + resumos
  de lições de um único currículo.

Os relatórios saem no idioma da interface, em qualquer um dos idiomas
que a aplicação oferece.

O PDF abre a janela de impressão do navegador; escolha aí "Guardar como
PDF".

## Lembrete de privacidade

No modo Local a página de Progresso lê do IndexedDB e
mostra-lhe o que persistiu neste navegador. No modo Servidor
lê da base de dados SQLite do backend FastAPI. De qualquer
forma, nada aqui é alguma vez enviado para um serviço de
análise de terceiros.
