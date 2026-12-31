<!-- Translation: AI-generated, pending native review -->

# O Painel

O Painel é a sua base. Está dividido em três separadores:

- **Visão geral** - onde parou e o que fazer a seguir.
- **Atividade** - o seu histórico de aprendizagem e as análises.
- **Missões** - as missões de hoje e os seus emblemas.

A Visão geral é o separador predefinido. O separador ativo faz
parte do endereço (`?tab=activity`, `?tab=missions`), por isso um
marcador ou um recarregamento abre de novo o mesmo separador. Por
baixo dos separadores fica a área **Ações rápidas**, que se mantém
visível em todos eles.

## Visão geral

O separador Visão geral responde a "onde é que eu estava, e agora?".
Os cartões que não têm nada para mostrar ficam ocultos, por isso quem
está a começar vê uma página curta.

- **Continuar a aprender** - até três conjuntos em que trabalhou
  recentemente, o mais recente primeiro. Cada linha oferece uma ação:
  retomar uma lição no passo em que parou, abrir a lição seguinte
  depois de uma concluída ou abrir cartões de revisão pendentes. Um
  conjunto totalmente concluído é assinalado como tal e fica abaixo
  das linhas que ainda têm algo para fazer. Sem atividade recente, o
  cartão mostra uma breve indicação de que está vazio.
- **Ativar ajuda de IA (opcional)** - um convite para ligar o seu
  próprio fornecedor de IA. Só aparece enquanto não houver nenhuma
  chave de API configurada, e **Mais tarde** oculta-o de vez.
- **Para rever** - o número de elementos com revisão pendente e
  quantos deles estão em atraso, com **Abrir sessão de revisão** e
  **Revisão rápida**. Fica oculto quando não há nada pendente.
- **XP & Nível** - o seu nível, o total de XP e uma barra de progresso
  até ao nível seguinte. Antes do seu primeiro XP, pede-lhe que
  conclua uma sessão.
- **Sequência** - a sua sequência atual, a sua sequência mais longa e
  os congelamentos que tem disponíveis.
- **Arcade** - a entrada para o arcade, com o seu saldo de bilhetes. O
  cartão pertence ao modo jogo: com o modo jogo desligado, não
  aparece; com o modo jogo ligado e o interruptor do arcade desligado,
  explica que interruptor está desligado e liga para as configurações.
- **Continuar aprendendo** (lições em pausa) - as lições que pôs em
  pausa, a pausa mais recente primeiro. Ao abrir uma, a aplicação
  pergunta se quer retomar ou recomeçar; um exame iniciado recomeça do
  início, e a aplicação diz-lhe porquê. Fica oculto quando não há
  nenhuma lição em pausa.
- **Áreas de foco** - uma análise dos erros que cometeu nas lições: as
  suas áreas difíceis, o número de erros, o progresso do domínio e
  **Iniciar lição adaptativa**. Fica oculto quando não há erros para
  analisar.
- **Os seus favoritos** - as lições que marcou mais recentemente.
  Clique numa para a abrir ou remova a marcação com o X. Se ainda não
  tiver favoritos, o cartão diz-lhe que toque na estrela de uma lição.

## Atividade

O separador Atividade reúne o seu histórico e os gráficos de análise.

- **Para rever** - o mesmo cartão de revisão que no separador Visão
  geral.
- **Sequência** - uma faixa de atividade de sete dias com a tendência
  em relação à semana anterior, seguida do mapa de calor da atividade:
  um ano de dias em colunas semanais de segunda a domingo, coloridos
  consoante o número de sessões que teve nesse dia. O mapa de calor
  abre na semana atual.
- **Perfil de aprendizado** - o gráfico de radar do seu perfil de seis
  métodos, vindo da avaliação, com uma linha que nomeia o seu método
  mais forte. Sem uma avaliação concluída, o cartão oferece
  **Continuar perfil de aprendizagem** (quando interrompeu uma) ou
  **Criar perfil de aprendizagem**.
- **Sessões** - mosaicos com sessões, minutos, sequência atual,
  compreensão média e stress médio.
- **Progresso** - um gráfico de duas linhas com as suas avaliações de
  **compreensão** e **stress** nas sessões mais recentes, a mais antiga
  à esquerda.
- **Distribuição de métodos** - uma barra por método com o número e a
  percentagem de sessões que o usaram, o método mais usado primeiro.
- **Recomendações de ferramentas** - ferramentas externas que se
  adequam ao seu perfil, cada uma com um breve "porquê" no idioma da
  sua interface.
- **Prática espaçada** - cartões "faça isto a seguir" por método, com
  base no tempo que passou desde que o praticou pela última vez
  (primeira prática, refrescar, rever, praticar, manter). Dispensar um
  cartão oculta-o durante o resto do dia.
- **Sessões recentes** - as suas últimas sessões com método,
  compreensão, stress e duração. Um clique numa linha abre a página
  Progresso.
- **Repositório de aprendizagem** - uma ligação para o instantâneo
  versionado do progresso, das notas e do roteiro deste projeto.

O que procurar no gráfico de progresso: uma linha de compreensão a
subir é o que se quer. Uma linha de compreensão plana com o stress a
subir é o sinal que a heurística de mudança de método vigia; ela
sugere-lhe então que mude de método.

## Missões

- **Missões de hoje** - as missões diárias com o seu progresso e a sua
  recompensa em XP. Todos os dias chegam missões novas. Pode desativar
  as missões e definir o seu número e a mistura de dificuldade em
  Configurações > Aprendizagem; com as missões desativadas, o cartão
  não aparece.
- **Emblemas** - quantos emblemas ganhou, os mais recentes e uma
  indicação do próximo emblema. **Ver todas as medalhas** abre a
  galeria completa. Os emblemas estão agrupados nas categorias
  Primeiros Passos, Consistência, Explorador de Métodos, Profundidade
  e Poliglota; os ganhos aparecem a cores, os bloqueados ficam a
  cinzento.

## XP, nível e sequência

- Os **níveis** seguem uma curva crescente:
  `threshold(n) = 50 * n * (n - 1)`, por isso os níveis 1 a 5 começam
  em 0 / 100 / 300 / 600 / 1000 XP.
- **XP de sessão** - 50 XP de base por sessão concluída, mais um bónus
  por cada ciclo concluído e um bónus na primeira vez que termina uma
  sessão com um método. Um multiplicador de sequência diária
  acrescenta 25% por dia de sequência, com limite aos 7 dias (2,75x).
- **Congelamentos de sequência** - ganha um congelamento por cada 7
  dias de sequência e pode guardar até 3. Um congelamento põe a sua
  sequência em pausa num dia falhado em vez de a repor a zero.
- **Modo fim de semana** - com o modo fim de semana ativado
  (Configurações > Aprendizagem), os sábados e os domingos não
  interrompem a sua sequência.

## Ações rápidas

Por baixo dos separadores, em todos eles:

- **Iniciar uma nova sessão** - abre a página Sessão. O botão mostra o
  método do seu perfil de aprendizagem com que a sessão começa. Sem
  chave de IA no modo navegador, o botão está desativado.
- **Prática de pronúncia** - só para projetos com um assunto da área
  Idiomas.
- **Criar uma lição** - abre a criação de lições na área de conteúdo.
- **Percurso de aprendizagem** - abre o seu percurso de aprendizagem.
