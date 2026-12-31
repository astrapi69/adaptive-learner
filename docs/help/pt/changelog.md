# Novidades (v1.61 – v2.20)

Uma visão geral orientada ao utilizador dos lançamentos desde a
v1.61.0. As notas técnicas completas por versão estão em
[GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases).

---

## v2.20.2 - As tuas próprias lições voltam a poder ser guardadas

- **Aplicação de computador e servidor próprio (atualização recomendada)**:
  desde a v2.19.0, as lições criadas por ti não podiam ser guardadas aí.
  "Criar uma lição" e "Importar tabela" terminavam com uma mensagem de erro. A versão
  online no navegador não foi afetada.
- **Ligações diretas**: uma lição que abres pela sua ligação num navegador novo
  conta agora como habitualmente. Até agora faltavam depois o progresso e as
  revisões.

## v2.20.1 - A limpeza no launcher já não apaga dados de aprendizagem

- **Launcher no Linux (atualização recomendada)**: "Limpar agora" apagava a
  base de dados e as chaves de IA quando a aplicação também é executada a
  partir do código-fonte no mesmo computador. Não carregues no botão em
  launchers mais antigos. Os dados de uma instalação feita com o launcher não
  foram afetados.

## v2.20.0 - Tabelas tornam-se lições, saber que fica

- **Importar uma tabela**: em Conteúdo > Importar, cola células do Excel,
  do LibreOffice ou do Google Sheets, ou escolhe um ficheiro CSV. Indica o
  que está em cada coluna, e a aplicação cria as lições.
- **Enviar um set**: «Enviar» num set teu abre o menu de partilha do teu
  dispositivo com o set como ficheiro.
- **Pré-visualização ao escrever**: o criador de lições mostra o exercício
  como quem aprende o verá, ao lado do editor ou, no telemóvel, atrás de um
  comutador.
- **Banco de palavras**: um exercício de lacunas pode ser respondido com
  palavras de um banco, sem escrever. No criador de lições escolhes como se
  responde.
- **O que fica**: a página de estatísticas mostra quantas revisões pendentes
  respondeste bem sem dica e quantas são por hora de estudo.
- **Cópias de segurança mais pequenas**: os sets descarregados entram na
  cópia como referência e são descarregados de novo ao restaurá-la. Com
  «Incluir o conteúdo baixado» entram completos. O formato da cópia é agora
  1.12.0; as cópias mais antigas continuam a poder ser restauradas.
- **Corrigido**: uma lição terminada já não reaparece como pausada. Ao
  escolher uma opção, a página já não salta. A leitura em voz alta já não usa
  uma voz de outra língua. Uma lição danificada já não esconde as outras
  lições do seu set.

## v2.19.0 - Um plano diário, revisão com contexto

- **Plano diário**: o painel pode planear o teu dia. Ativa-o em
  Configurações > Aprendizagem > Motivação e rotina. Distribui as revisões
  pendentes e a lição seguinte de cada set começado pelo teu tempo diário,
  mostra o que já não cabe, e «Começar a unidade de hoje» abre o item
  seguinte. Uma segunda definição decide que parte do plano vai para
  matéria nova. Com o plano ativo, as missões do dia seguem-no.
- **Objetivo diário em minutos**: o objetivo diário conta minutos e aparece
  como um anel de progresso.
- **Revisão com contexto**: cada passo de revisão oferece a teoria da lição
  de onde vem. Na sessão de revisão, na sessão aleatória, na prática sem
  fim, na lição adaptativa e em «Repetir erros», um exercício de associação
  mantém os rótulos das colunas e a saída de voz do seu set em vez de
  «Termo / Tradução», e os exemplos aparecem como na lição. As áreas de
  foco e o relatório de revisão nomeiam cada elemento pelo seu texto em vez
  de um identificador interno.
- **Cabeçalho compacto**: no telemóvel, ou com o teclado aberto, as lições
  mostram um cabeçalho compacto; o botão Opções abre o título e os detalhes
  da sessão. Num telemóvel estreito as opções da lição ficam dentro do
  ecrã. No Safari do iPhone a página já não fica meio deslocada depois de
  escreveres uma resposta e avançares.
- **Cópias de segurança**: uma cópia guarda só o estudante atual. Ao
  restaurá-la, o registo de diagnóstico e o interruptor de diagnóstico do
  dispositivo que restaura ficam como estão, e a cópia completa em
  Configurações > Dados > Exportação de dados contém o mesmo que «Criar
  backup». O formato da cópia continua em 1.10.0.
- **Lições e sets**: lições com títulos numa escrita não latina já não vão
  parar ao mesmo set, e criar uma lição já não substitui um set teu com o
  mesmo nome. As tuas próprias lições mostram «Sua lição». Remover um
  repositório de conteúdo apaga as suas lições descarregadas, como diz a
  confirmação. Uma ligação curta para um set acabado de publicar abre-o
  logo na primeira visita.
- **Escrever lições com uma IA**: uma nova página de ajuda indica as
  ligações públicas a dar a uma IA de chat, oferece um prompt para copiar
  e mostra como verificar o resultado.

## v2.18.0 - Repor a partir de uma cópia de segurança, uma revisão mais calma

- **Repor a partir da cópia de segurança**: ao restaurar uma cópia há agora
  duas opções. «Combinar» continua a ser a predefinida e continua a não
  apagar nada. «Repor a partir da cópia» deixa o teu progresso, as tuas
  próprias lições e os teus sets descarregados como estavam na cópia e
  remove o que neles é mais recente, depois de uma confirmação. As
  definições vêm da cópia quando ela as contém; o resto, como o estado de um
  set dado depois da cópia, fica como está. A confirmação oferece antes uma
  cópia do estado atual. Acontece por completo ou não acontece, mantém as
  tuas chaves de IA e os outros perfis, e não é oferecida para uma cópia que
  pertence a outro perfil. O número no botão de restaurar indica o que a
  restauração vai acrescentar e atualizar, segundo a mesma regra que a
  restauração aplica, e uma restauração traz de volta uma lição que
  removeste de um dos teus próprios sets depois de fazer a cópia.
- **A revisão conta só o que consegue apresentar**: os elementos cujo
  exercício ou lição foi removido por uma atualização de um set deixam de
  ficar pendentes para sempre, e o painel, o distintivo do cabeçalho e o
  lembrete deixam de os contar. Os cartões de revisão criados antes de o seu
  conteúdo ter um id permanente mantêm o seu progresso. O resumo da revisão
  já não oferece outra ronda quando não se consegue formar nenhuma pergunta.
- **Sets partilhados**: um set partilhado recebe uma ligação curta com a qual
  o destinatário o pode abrir. Ao partilhar uma única lição sem token do
  GitHub, a lição já não vai no endereço que o GitHub abre; descarregas o
  ficheiro e colas.
  Se um link curto não encontrar nenhum set e houver uma versão mais recente
  do app, a página oferece primeiro a atualização; depois o mesmo link abre
  de novo.
- **Lições e sets**: ao abrir uma lição o primeiro passo já não se desloca,
  por isso um toque cai na opção que vês. Um dispositivo com duas versões de
  um set lê agora a mais recente.
- **Configurações honestas**: o interruptor «Reproduzir automaticamente as
  respostas da IA» desapareceu de Configurações > Voz porque nunca fazia nada.
  A área de sincronização diz que o emparelhamento e a sincronização ainda
  estão em preparação.
- **Cópias de segurança**: as cópias feitas com esta versão usam o formato
  1.10.0. Lê qualquer cópia anterior. Restaura uma cópia feita com esta
  versão nesta versão ou numa posterior; uma versão anterior perde o motivo
  pelo qual um elemento foi retirado.

## v2.17.1 - Endereço de contacto no aviso legal

- **Aviso legal e política de privacidade**: indicam o endereço de
  contacto correto, asteri.raptis@gmail.com, nos oito idiomas da ajuda. A
  v2.17.0 mostrava o endereço usado para os e-mails do GitHub, que não se
  destina a pedidos de contacto.

## v2.17.0 - O que sai do teu dispositivo, correções e exames

- **Privacidade**: a política de privacidade foi reescrita e está disponível
  nos oito idiomas da ajuda. Descreve quando e para onde saem dados do teu
  dispositivo e, como texto jurídico, usa o tratamento formal. As páginas de
  documentação já não carregam nada de outros servidores além do GitHub
  Pages, onde estão alojadas, e a sua pesquisa já não acrescenta os teus
  termos de pesquisa aos endereços dos resultados. As imagens e os vídeos
  que um conteúdo de aprendizagem ou uma resposta da IA incorpora através de
  um endereço na web aparecem como ligação e só são carregados depois do teu
  clique, mesmo quando estão no GitHub; as imagens em exercícios que um
  conjunto traz como ficheiros próprios vêm com o conjunto, como até agora.
  As ligações da aplicação não enviam referrer.
- **Leitura em voz alta**: a aplicação dá preferência a uma voz no teu
  dispositivo. Uma voz online só lê quando não há nenhuma voz no dispositivo
  para o idioma, quando tu próprio escolheste uma ou quando o navegador,
  pouco depois de carregar uma página, ainda não comunicou as suas vozes;
  nesse caso, o navegador usa a sua própria voz predefinida, que pode ser uma
  voz online. O X do reprodutor de leitura em voz alta encerra a leitura em
  voz alta para esta lição.
- **Relatório de erro e IA**: as informações do ambiente e o histórico de
  ações já não vêm assinalados previamente e só entram no relatório se os
  assinalares. Os avisos das verificações por IA dizem agora o que é
  enviado. Uma sessão iniciada a partir de uma conversa importada envia a
  sua abertura à IA só uma vez, não em cada recarregamento.
- **Corrigir erros**: se uma ronda teve erros, o resumo compacto oferece
  «Corrigir erros». Depois, «As tuas correções» mostra o que está corrigido
  e o que ainda está por corrigir, e a avaliação detalhada marca cada erro
  da mesma forma. Quando chegas ao resumo, a lição fica concluída, e o
  resumo mostra o tempo desta ronda.
- **Exames**: se um conjunto traz as suas próprias regras de avaliação, o
  exame é avaliado segundo elas. Um exame começado só conta se for feito de
  uma só vez e recomeça em vez de ser retomado, e uma ronda começada noutro
  modo não continua como exame. Podes mudar o modo até à primeira resposta.
- **Continuar a aprender e tocar**: uma lição em pausa abre no passo que
  visitaste por último. Um toque acerta no que vês, também no iPhone, e um
  toque num campo já emparelhado de uma correspondência seleciona-o em vez
  de desfazer o par. As indicações para instalar a aplicação são cartões no
  painel e já não tapam nenhum botão.
- **Cópias de segurança**: se importares a cópia de segurança de outro
  perfil, o progresso desse perfil vai para o perfil ativo, e a caixa de
  diálogo di-lo antes. Os emblemas e a sequência mantêm-se, e os
  repositórios ligados, os convites utilizados e os relatórios das
  verificações por IA vêm com ela.
- **Cópias de segurança da v2.17**: restaura uma cópia de segurança desta
  versão só na v2.17 ou mais recente; as versões anteriores deixam de fora
  as partes novas sem aviso. Atualiza a aplicação de desktop antes de
  restaurar nela uma cópia de segurança da versão do navegador.
- **Criar e partilhar lições**: guardar localmente só precisa de uma lição
  válida, mesmo com um único exercício; os requisitos mínimos só se aplicam
  ao partilhar. «Salvar e compartilhar» abre a partilha da lição guardada, e
  um conjunto que não ensina nenhum idioma partilha-lo sem nível.
- **No teu idioma**: os erros da validação de repositórios, os relatórios em
  Markdown e PDF e o título no separador do navegador aparecem no teu idioma
  da interface, e os leitores de ecrã leem nele a comparação de respostas e
  as estrelas. Cada página de ajuda existe agora nos oito idiomas da ajuda,
  e a aplicação e a ajuda dizem de forma uniforme «sessão» e «sequência».

## v2.16.0 - Erros que dizem o que aconteceu, um só conjunto de regras para as lições

- **Erros visíveis**: uma resposta do tutor que falha mostra uma mensagem
  com «Tentar novamente» em vez de um balão vazio, e uma sessão cujo
  histórico não pôde ser carregado indica-o em vez de parecer apagada. Uma
  página que falha oferece um caminho de volta e um botão para reportar;
  sem ligação, a aplicação diz «Sem ligação ao servidor».
- **Um só conjunto de regras**: o editor de exercícios, a verificação de
  partilha e a validação de repositórios seguem o motor de conteúdo. Uma
  correspondência precisa de um par completo, e as respostas de texto livre
  distinguem maiúsculas apenas quando o exercício o pede.
- **Aplicação de desktop**: as correspondências criadas a partir de
  cartões mostram os seus pares, as lições herdam o par de idiomas do seu
  conjunto, e são aceites ids de conjunto com letras não ASCII.
- **Cópias de segurança**: contêm todos os campos guardados e restauram-se
  entre a aplicação de desktop e a versão do navegador; as cópias do
  navegador nunca contêm a tua chave de API; «Apagar todos os dados»
  esvazia tudo.
- **Lições**: o ecrã mantém-se ligado durante uma lição, mudar de
  aplicação guarda a tua posição, e «Recomeçar» pede confirmação.
- **Telemóveis**: abaixo de 1280 px é usado o menu compacto, e o painel,
  os gráficos de progresso e as listas cabem no ecrã.

## v2.15.0 - Exercícios mais profundos, resumo compacto da lição

- **Exercícios paramétricos**: uma lição pode declarar variáveis cujos valores
  são sorteados de novo em cada tentativa; as respostas numéricas são
  avaliadas dentro de uma tolerância.
- **Três novos tipos de exercício**: Zonas, Parsons e Ordenação, todos
  criáveis no criador de lições.
- **Explicações depois de uma resposta**; quando crias uma lição a partir de
  texto, a IA pode escrevê-las por ti.
- **Resumo compacto da lição** (resultado e XP), a não ser que tenhas
  personalizado as secções do resumo; **Avaliação detalhada** abre a revisão
  completa.
- **Configurações reorganizadas**: secções com título e uma barra de secções
  nos separadores Aprendizagem e Dados; a aplicação de desktop lista os seus
  plugins instalados.
- **Atualizar** em Meu conteúdo aplica de uma só vez todas as atualizações de
  conjuntos disponíveis, exceto as que afetariam o teu progresso; o hub de
  conteúdo tem o seu próprio separador Criar.
- Ficha técnica e política de privacidade em alemão e inglês; correções para
  telemóvel no teclado do iOS, em cabeçalhos sobrecarregados e nas barras de
  separadores dos hubs.

## v2.14.0 - Modo jogo e arcade

- **Modo jogo opcional**: sequências de combo, pontos a voar, checkpoints,
  física das respostas, corações e contagem decrescente, e um conjunto de
  sons próprio.
- **Minijogos do Arcade** desbloqueados com XP (Memory de aprendizagem,
  Snake, Jogo do galo, Simon), mais rondas relâmpago ao concluir um conjunto.
- Variantes de cor do mascote; predefinições e molduras de avatar associadas
  ao desbloqueio de níveis e emblemas.
- As **páginas de conjunto** listam as suas lições com o progresso, sair de
  uma lição leva de volta ao seu conjunto, e uma revisão de conclusão do
  conjunto reúne todos os erros do conjunto.
- As Configurações ganham um separador **Diagnóstico e suporte**.
- Três novos tipos de extensão no assistente de criação: falar e gravar,
  escolha de áudio, blocos de áudio.

## v2.13.0 - Converter tipos de exercício

- **Mudar o tipo de um exercício diretamente** no editor de lições; o
  histórico de revisão é mantido onde o conteúdo se conserva, e a IA preenche
  os campos que uma conversão deixa vazios.
- **Editar como cópia** diretamente num conjunto descarregado; a tua cópia
  fica marcada como edição tua, e reimportar um conjunto mantém o histórico
  de revisão dos exercícios inalterados.
- A ronda de correção no fim da lição volta a registar as tuas respostas, e a
  leitura em voz alta mantém o ecrã ligado.

## v2.12.0 - Recomeçar um conjunto

- Recomeçar um conjunto concluído como **nova rodada**, enquanto o teu
  histórico de repetição espaçada continua.
- Importar chaves de fornecedor a partir de uma exportação Topos `.alk`; o
  **Perplexity** junta-se aos fornecedores de IA.

## v2.11.0 - Progresso estável

- O progresso de aprendizagem fica ancorado a **identidades estáveis dos
  exercícios**. Uma migração local única no primeiro arranque volta a
  associar o progresso existente, pelo que as correções de conteúdo já não
  deixam os teus cartões de revisão órfãos.
- Exercícios de correspondência redesenhados: a ajuda fica na fila de
  botões, o contador de progresso no topo.

## v2.10.0 - Segurança: apenas local por predefinição

- **Atualização recomendada.** O launcher de desktop e o ficheiro compose
  vinculam agora a aplicação a `127.0.0.1`. Antes, qualquer pessoa na mesma
  rede podia abri-la sem autenticação, incluindo as chaves de IA guardadas.
- Para aceder à aplicação de propósito a partir de outro dispositivo, define
  `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` no `.env`, e apenas numa rede em que
  confies.

## v2.9.0 - O launcher volta a fechar

- O launcher descarregado termina quando fechas a sua janela, também em
  ambientes de trabalho sem área de notificação (por exemplo Ubuntu GNOME). A
  aplicação continua a correr no Docker.
- A ordem das lições que definires passa a conduzir a sequência de
  aprendizagem, e a edição pertence à lição individual.

## v2.7.0–v2.8.2 - O launcher usa uma imagem publicada

- O launcher de desktop **descarrega uma imagem publicada e verificada** em
  vez de a construir no teu computador (a v2.7.0 recebeu a tag, mas as suas
  alterações só chegaram aos utilizadores com a v2.8.0).
- Um aviso de recuperação ajuda os utilizadores cujo progresso de revisão das
  lições A1 corrigidas de japonês, coreano e chinês ficou órfão; oferece
  primeiro um backup e nunca é executado automaticamente.
- **Patch de segurança v2.8.1/v2.8.2 (atualização recomendada)**: a imagem
  v2.8.0 mostrava uma página em branco no modo de imagem, e o contentor
  executado diretamente já não arranca em modo de depuração.

## v2.6.0–v2.6.1 - Novo chat da sessão, lições a partir de livros

- O **chat da sessão** foi reconstruído sobre o assistant-ui.
- **Criar lições a partir de um livro**: carrega um EPUB, TXT, MD ou DOCX,
  escolhe os capítulos e gera uma lição por cada secção selecionada.
- O editor de ditado aceita o carregamento de ficheiros de áudio; os
  conjuntos de conteúdo podem ser ocultados através do seu manifesto.
- Launcher: deteção do Docker sensível ao contexto e uma interface do
  launcher traduzida.

## v2.5.0 - Criação completa de exercícios

- Todos os tipos de exercício principais são **editáveis no criador de
  lições**, os exercícios podem ser adicionados à mão, e a escolha múltipla
  pode ser criada com modo de resposta única ou múltipla.
- Um **assistente de criação de extensões** abrange categorização, correção
  de erros, compreensão de leitura e questionário avaliado; o **ditado de
  áudio** junta-se como tipo de extensão.

## v2.4.0 - Criação de lições melhorada

- Criar uma lição de conhecimento a partir de **texto de manual colado**,
  editar uma lição própria existente, juntar lições próprias num conjunto e
  carregar imagens para cartões.
- Os exercícios de texto livre aceitam **várias respostas** e oferecem uma
  **segunda opinião da IA** perante uma resposta errada.
- O separador de configurações de IA leva diretamente à importação de chaves.

## v2.3.0 - Leitor de lições reformulado

- Painel de opções recolhível, controlo de pausa no rodapé e uma área de
  título mais estreita.
- **Exercícios de áudio com "Ouça primeiro"**.
- Importação e exportação de ficheiros de lições e de conjuntos mais
  robustas.

## v2.2.0 - Exercícios de extensão

- Quatro **tipos de exercício de extensão criados por IA**, mais escolha
  múltipla nativa.
- Um **registo federado de repositórios de conteúdo** com um fluxo para
  registar um repositório.
- Navegação móvel mais simples, sem a barra de separadores inferior.

## v2.1.0 - Polimento após o lançamento

- Remover um repositório de conteúdo **já não deixa progresso fantasma** no
  Painel, na fila de revisão ou nas lições em pausa.
- Configurações reorganizadas, correções no Percurso de aprendizagem, um
  botão **Perguntar à IA** fácil de encontrar e uma sincronização de conteúdo
  mais robusta.

## v2.0.0 - Lançamento público

- A primeira versão para o público em geral: gratuita e de código aberto
  (MIT), offline-first, sem conta, repetição espaçada, usa a tua própria
  chave de IA, cria e partilha as tuas próprias lições, instala-se como PWA.
- Um marco de lançamento, não uma rutura técnica: nenhuma alteração
  incompatível em relação à v1.99.0.

## v1.99.0 - Reforço para dispositivos móveis

- **Escolha múltipla como botões de resposta tocáveis**, o que corrige toques
  falhados no iPhone.
- Correções de dispositivo: zoom de foco no iOS, o menu de eliminação do
  iPhone e um idioma da interface memorizado.
- Filtro de idioma do conteúdo em Descobrir, seleção múltipla em Meu
  conteúdo, avanço automático opcional e exemplos resolvidos integrados.

## v1.97.0–v1.98.0 - Hub de conteúdo redesenhado

- **Meu conteúdo** mostra apenas conteúdo descarregado; a importação e a
  criação passaram para o separador Importar; visão em lista ou em grade e
  uma barra compacta de pesquisa e filtro.
- Barra lateral recolhível no desktop e estado por conjunto (ativo, adiado,
  concluído) com eliminação.
- Navegação vertical no desktop e ligações diretas para um único conjunto;
  Preencher lacunas com "selecionar todas as que se aplicam"; as respostas de
  exame alongam os intervalos de revisão; exportação `.alk` das chaves de IA
  cifrada com frase-passe.
- Traduções para espanhol e francês revistas.

## v1.95.0–v1.96.0 - Modos de lição

- Jogar uma lição ou um conjunto como **Prática, Exame, Cronometrado ou
  Aleatório**, mais "Treinar erros"; modo de exame com feedback diferido, uma
  vista de resultados, aprovado ou reprovado e um bónus de XP.
- Modos **Inverso e Infinito**, códigos de convite para partilhar conteúdo e
  mudança dos dados da instalação online para uma instalação local.
- Exportar um conjunto para um repositório GitHub.

## v1.92.0–v1.94.1 - Reforço offline e do launcher

- A PWA instalada corre em **modo de armazenamento do navegador**, como
  previsto, com correções para o guia de estudo, a pronúncia e a identidade.
- **Launcher de desktop**: fluxo Docker-first com progresso visível, portas
  configuráveis e uma única janela persistente; o launcher para Windows volta
  a ser compilado.
- Os diálogos de verificação de conteúdo com IA deslocam-se no desktop e
  mostram que fornecedor e modelo executaram a verificação.

## v1.91.0 - Reestruturação da navegação

- **Navegação principal reduzida de mais de 12 entradas para 7 entradas
  agrupadas** (Painel, Percurso de aprendizagem, Meu conteúdo, Descobrir,
  Progresso, Configurações, Ajuda) sem perda de funcionalidade - todas as
  páginas continuam acessíveis ([Navegação](user-guide/navigation.md)).
- **Barra de separadores inferior no telemóvel** (Aprender / Conteúdo /
  Descobrir / Progresso / Mais) com uma folha inferior "Mais".
- **ProgressHub** (`/progress`) agrupa Visão geral / Estatísticas / Meus
  caminhos em separadores; **DiscoverHub** (`/discover`) ganha um separador
  Importar. Os links antigos continuam a funcionar através de
  redirecionamentos.
- O banner de atualização da PWA já não volta a aparecer depois de aceitares
  uma atualização.

## v1.90.0 - Geração de exercícios com IA + atualização automática

- **Pipeline de geração de exercícios com IA**: gerar exercícios para uma
  lição só de teoria, com um controlo de qualidade, equilíbrio de tipos,
  regeneração com feedback e geração em lote para um conjunto inteiro
  ([Geração de exercícios por IA](features/ai-exercise-generation.md)).
- **Resolução animada de pares** no exercício de Correspondência.
- **Botão Testar por fornecedor** na visão geral dos fornecedores
  configurados ([Configurações](user-guide/settings.md)).
- **Verificação automática de atualizações no desktop** através da API do
  GitHub Releases.
- As respostas das sessões de IA chegam agora no teu idioma da interface.

## v1.87.0–v1.88.0 - Descoberta de conteúdo + partilha por QR

- **Descoberta de conteúdo (`/discover`)**: um índice de pesquisa sobre a
  biblioteca; o descarregamento por conjunto passou para aqui, separado do
  teu "Meu conteúdo" local ([Descobrir](features/discover.md)).
- **Partilha da aplicação por código QR**: partilhar a aplicação através de
  um código QR digitalizável (copiar / descarregar PNG / partilha nativa).
- **Construtor de currículo** + lembretes diários de aprendizagem.
- **Interface em coreano + indonésio** junta-se aos idiomas disponíveis
  (agora 11).

## v1.86.0–v1.87.0 - Validação de conteúdo com IA + backup `.alb`

- **Validação de conteúdo com IA**: verificações de qualidade para todo o
  conjunto com uma interface de relatório, relatório em cache + exportação
  em Markdown e um badge "Verificado por IA"
  ([Verificação de conteúdo por IA](user-guide/ai-validation.md)).
- **Integração de media**: uma secção de lição "Aprofundar o tema".
- **Formato de backup ZIP `.alb`** substitui o dump JSON único e inclui agora
  também um snapshot do localStorage
  ([Backup e restauro](features/backup.md)).

## v1.70.0–v1.84.0 - UX, temas e TipTap 3

- **Restauro na primeira execução**: uma instalação vazia oferece
  "Restaurar a partir de um backup existente" durante o onboarding.
- **Revisão da documentação** + ajuda contextual dentro da aplicação.
- **Editor TipTap migrado de v2 → v3** (toda a stack `@tiptap/*`).
- **Gating por feature-strategy**: as funcionalidades de IA alternam entre
  ativa / desativada / oculta sem recarregar.
- Reforço extenso do contraste no tema escuro + do layout móvel.

## v1.69.0 - Links de exemplo + recomendações de livros

- **Links de exemplo na teoria:** Um passo de teoria pode trazer um
  link opcional "Ver exemplo".
- **Recomendações de livros por domínio** no Navegador de Conteúdo
  ([Recomendações de livros](content-creation/books.md)).
- **Atalho Enter também no Replay de Erros** ("Repetir erros").
- **Correção de backup:** o título do conjunto é lido corretamente
  do manifesto ao restaurar.

## v1.68.0 - Exportação de resultados + retro-links de teoria

- **Exportar resultado da lição:** "Copiar resultado" / "Guardar
  como ficheiro" (relatório Markdown para assistentes de IA).
- **Retro-links de teoria:** saltar de um exercício para a teoria
  correspondente e voltar.
- **Exercício de correspondência reformulado:** pares coloridos +
  badges numéricos (seguro para daltónicos).
- **Contraste do modo escuro** corrigido em vários pontos.

## v1.67.1 - Restauro de backup + estabilidade do deploy

- Correção **sistemática de restauro de backup**.
- Recarregamento automático em chunk de deploy desatualizado.
- Polimento do filtro de Subject (oculto com ≤ 1 Subject,
  mais usado primeiro).

## v1.65.0 - Avaliação retomável + atalho Enter

- **Avaliação retomável:** interromper o teste e continuar mais
  tarde de onde paraste.
- **Atalho Enter:** Enter verifica um exercício respondido e avança
  (comutável em Configurações → Aprendizagem).
- Exercícios de correspondência mais claros + revisão dos design
  tokens.

## v1.64.0 - Reformulação do onboarding

- **Início rápido apenas com Nome + Tema**; o resto assume
  predefinições.
- **Assistente de onboarding** opcional (uma pergunta por ecrã).
- A **avaliação é agora opcional** ([Onboarding](user-guide/onboarding.md)).

## v1.63.0 - Presets de tema WCAG AA

- **6 temas recomendados** (Catppuccin Latte/Mocha, Supabase,
  Graphite, Soft Pop, Amethyst Haze), conformes com AA por cálculo
  ([Sistema de temas](developer/themes.md)).
- Auditoria sistemática de i18n; filtro do Painel orientado ao
  utilizador.

## v1.62.0 - Integridade do backup + proveniência da build

- Reforço do **restauro de backup** (coerção de tipos de dados,
  ordem de FK).
- O About mostra informações reais da build em vez de "unknown".

## v1.61.0 - Conformidade dos botões + retoma de lição

- Conformidade de botões shadcn em toda a aplicação.
- **Lição pausada** continua no passo exato.
- Validação de conteúdo entre repositórios.

---

## Linhas maiores no período

- **Múltiplos repositórios de conteúdo (EXP-023):** ligar repos
  próprios, gerir vários, partilhar por link/QR, níveis de Trust,
  repos recomendados, avaliações locais
  ([Múltiplos repositórios de conteúdo](features/content-repos.md)).
- **Backup como snapshot completo** com importação entre
  identidades
  ([Backup e restauro](features/backup.md)).

---

## Páginas relacionadas

- [Primeiros passos](user-guide/getting-started.md)
- [GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases) - notas completas
