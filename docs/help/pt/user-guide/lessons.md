# Lições de conteúdo e revisões

Uma **lição de conteúdo** é uma pequena unidade de aprendizagem
feita à mão (normalmente 5–10 minutos), descarregada de um
conjunto de lições público. Corre num visualizador próprio, não
na sessão de chat com IA. Após a lição, a aplicação lembra-se
exatamente de que palavras, pares ou frases respondeste mal e
agenda-os para uma sessão de revisão dirigida mais tarde.

As lições são um **caminho de aprendizagem alternativo** que não
precisa de chave de API de IA - ideal para experimentar a aplicação
ou para conteúdos em que material curado funciona melhor do que o
chat livre.

---

## De onde vêm as lições

As lições vivem em **conjuntos de conteúdo** - pequenos pacotes
publicados em repos GitHub públicos. O **Navegador de conjuntos**
em `/content` lista cada conjunto disponível; clica num para o
descarregar. O conjunto é armazenado localmente em cache (no
sistema de ficheiros em funcionamento com backend, no IndexedDB no
modo apenas browser), para que possas aprender offline após o
primeiro download.

Se uma fonte deixar de oferecer um conjunto que descarregaste, o
conjunto fica no teu conteúdo com o teu progresso e podes continuar a
aprender com ele; a app avisa-te uma vez. Só conta uma fonte que
respondeu: enquanto uma fonte está offline ou inacessível, nada muda.
Uma cópia de segurança guarda esse conjunto completo, porque já não
pode ser descarregado.

Quando descarregas uma nova versão de um conjunto, o autor pode ter
alterado exercícios que já estás a aprender. Se isso te fizesse perder
progresso, a app pergunta primeiro: diz quantos cartões de revisão e
quantas lições guardadas já não correspondem. **Manter o progresso que
ainda corresponde** conserva o progresso que se pode atribuir com
segurança, **Manter a versão atual** deixa tudo como está e **Atualizar
mesmo assim** descarrega a nova versão. As atualizações automáticas
retêm um conjunto destes até o confirmares com o botão **Atualizar** do
conjunto.

A biblioteca incluída continua a crescer em vários idiomas de conteúdo
e domínios; o navegador de conjuntos mostra o inventário atual. Cada
lançamento adiciona mais - vê o
[repo de conjuntos](https://github.com/astrapi69/adaptive-learner-content)
para o catálogo atual.

---

## Modos de lição

Podes jogar uma única lição - ou um conjunto inteiro - em diferentes
**modos**. Um modo que escolhes numa lição vale para essa lição; o teu
modo padrão define-se nas configurações (ver abaixo). O modo é guardado
na tentativa, para que o progresso e as estatísticas saibam como
praticaste:

- **Prática** - o modo padrão, descontraído. Todas as ajudas de
  aprendizagem ficam ativas: dicas, a revisão da teoria, a leitura
  automática e a apresentação da solução.
- **Exame** - recordar em condições realistas. As dicas, a revisão da
  teoria, a leitura automática e a apresentação da solução ficam
  ocultas; o feedback só chega no fim, numa **vista de resultado**
  própria com um **veredicto de aprovação ou reprovação** segundo um
  **limite de aprovação** configurável e **50% mais XP** do que na
  prática, quer passes quer não. Se o conjunto trouxer as suas próprias regras de
  avaliação, o exame usa-as em vez do teu limite de aprovação:
  aprovação ou reprovação segundo o limite do conjunto, uma nota ou uma
  percentagem com um valor recomendado. A vista de resultado indica
  então que foram aplicadas as regras do conjunto. Antes da primeira
  resposta, um aviso lembra-te de que só no fim vês se uma resposta
  estava certa e de que não podes voltar atrás.
- **Cronometrado** - uma contagem decrescente por exercício. A
  dificuldade pode ser escolhida: **Relaxado** (2× tempo), **Normal** ou
  **Rápido** (0,7× tempo). Quando o tempo acaba, a resposta fica
  bloqueada; no fim recebes estatísticas de tempo (respondidas a tempo,
  média / mais rápida / mais lenta).
- **Treinar erros** - repete apenas os exercícios que erraste antes. A
  entrada só aparece quando tens erros para treinar.
- **Inverso** - inverte a direção do exercício (p. ex. produzir em vez
  de reconhecer). Os tipos de exercício que não se podem inverter
  aparecem no formato original.
- **Aleatório** - intercala e baralha a ordem, para que não possas
  confiar apenas na memória muscular.
- **Infinito** - continua a apresentar exercícios sem parar, para uma
  prática sem fim definido.

Em **Configurações > Aprendizagem > Modo de lição** defines o **Modo
padrão** (Prática, Exame ou Cronometrado), o limite de aprovação do
exame e a dificuldade do modo cronometrado.

---

## O fluxo da lição

Abre um conjunto, escolhe uma lição, e o **visualizador de lições**
conduz-te passo a passo por cada cartão e exercício:

1. **Cartões** apresentam material para ler. Clica em "Próximo"
   quando estiveres pronto.
2. **Exercícios** testam o que memorizaste. Os tipos do
   núcleo:
   - **Correspondência** - toca numa peça e depois no seu par na
     outra coluna (palavra ↔ tradução); podes começar por qualquer
     um dos lados. Ambas
     as peças de um par encontrado partilham uma **cor própria** e
     um **badge numérico**, para que a correspondência seja
     reconhecível de forma segura para daltónicos (não apenas pela
     cor), e resolver um par reproduz uma breve **animação** para
     que a ligação seja fácil de seguir. Para mudar um par, toca
     numa peça já emparelhada e depois no seu novo par: o par
     passa para lá. Se o novo par já estiver emparelhado, os dois
     pares trocam de parceiro, por isso o número de pares nunca
     desce. Um simples toque nunca desfaz um par; **Ctrl/Cmd+Z**
     desfaz o último par que formaste.
   - **Escolha de imagem** - escolhe a imagem que corresponde à
     pista.
   - **Texto livre** - escreve a resposta.
   - **Peças de palavras** - monta uma frase a partir de peças.
   - **Texto com lacunas** - preenche as lacunas de uma frase (surge
     também deliberadamente dos teus erros, ver abaixo).
   - **Escolha múltipla** - escolhe uma ou (conforme a tarefa)
     várias respostas corretas.

   A estes juntam-se **tipos de extensão** que um conjunto pode
   trazer: categorização, correção de erros, compreensão de
   leitura, questionário avaliado e **ditado de áudio** (ouvir,
   depois transcrever).

Se um exercício traz uma **dificuldade** atribuída pelo autor, um
pequeno badge indica o nível (**Fácil / Médio / Difícil**). É pura
transparência: vês porque é que o gerador adaptativo pode propor um
cartão mais cedo ou com mais frequência - o badge não altera nem a
pontuação nem a ordem.

Uma lacuna de um **texto com lacunas** existe em quatro variantes:
*escreves* a resposta, *escolhes* uma opção de uma lista, preenches as
lacunas a partir de um [banco de palavras](#word-bank) ou - quando há
várias respostas certas - **"Selecione todas as que se aplicam"** (uma
lacuna de seleção múltipla com caixas de verificação, que só conta como
certa se escolheres exatamente o conjunto correto, nem mais nem menos).
A variante com várias respostas permite aos autores escrever perguntas
como *"Quais destes são primos? 2, 4, 5, 9"* sem um tipo de exercício
"escolha múltipla" separado.
Quando crias tu mesmo uma lição, escolhes no editor de exercícios entre
escrever, escolher uma opção e o banco de palavras, e é aí que
introduzes as respostas erradas.

Um indicador de progresso no topo acompanha até onde estás na
lição. Podes parar a qualquer momento - o teu progresso é guardado
por passo e continua de onde paraste. A exceção é o exame: um exame
iniciado só conta quando é feito de uma vez, por isso recomeça do
início quando o voltas a abrir. Uma tentativa iniciada noutro modo
também não continua como exame, nem uma tentativa de exame como
prática; a lição recomeça nesse caso. Podes ainda mudar de modo até
à primeira resposta da tentativa.

### Texto com lacunas com banco de palavras {#word-bank}

Um **banco de palavras** é uma seleção de palavras já escritas por baixo
de uma frase com lacunas. Em vez de escreveres a resposta, colocas em
cada lacuna a palavra certa. Muitas vezes há mais palavras do que
lacunas: as que sobram estão erradas e ficam no banco.

| Parte | Exemplo |
|---|---|
| Frase | `Nós ___ no sábado ___ cinema.` |
| Banco de palavras | `vai`, `ao`, `vamos`, `à` |
| Correto | Nós **vamos** no sábado **ao** cinema. |

É assim que resolves o exercício:

1. Toca numa palavra. Ela preenche a próxima lacuna vazia e fica esbatida
   no banco de palavras.
2. Se não servir, toca na lacuna preenchida: a palavra volta para o banco
   de palavras.
3. Quando todas as lacunas estiverem preenchidas, toca em **Verificar**.
   As lacunas certas ficam verdes e as erradas, vermelhas.

Com o teclado, usa **Tab** para chegar a uma palavra e **Enter** para a
colocar.

Com as **peças de palavras** montas a frase inteira. Com o banco de
palavras a frase já lá está e só faltam as lacunas.

Para criares tu mesmo um exercício destes, vê
[Criar um texto com lacunas com banco de palavras](../content-creation/overview.md#word-bank-exercise).

### Atalho Enter

Podes operar toda a lição pelo teclado: **Enter** verifica um
exercício respondido e depois passa ao passo seguinte; os campos de
texto livre e de texto com lacunas submetem com Enter (sem quebra de
linha). Os elementos de controlo que precisam do próprio Enter têm
precedência. O atalho é comutável em **Configurações → Aprendizagem**
(ativado por predefinição) e aplica-se também no Replay de Erros
("Repetir erros").

### Links de exemplo e de teoria

- **Ver exemplo:** Um passo de teoria pode trazer um link opcional
  para um exemplo detalhado, que aparece como botão "Ver exemplo".
- **Reler a teoria:** Um exercício mostra um link discreto para a
  teoria precedente mais próxima; daí "Voltar ao exercício"
  leva-te de novo à tarefa. Assim consultas uma regra sem perder o
  fio.

### Leitura em voz alta na lição

Os passos de teoria podem ser lidos em voz alta: com o botão de leitura
do passo, com **"Ler tudo"** ou, com **"Leitura automática"** nas opções
da lição, em cada passo por si só. Enquanto lê, um pequeno leitor
oferece pausa/reproduzir e o passo anterior e o seguinte. O **X**
encerra a leitura para esta lição; com "Leitura automática" ativada, a
lição seguinte volta a ser lida em voz alta. Para a desligar de vez,
usa o interruptor **"Leitura automática"**.

Se o teu dispositivo e o teu browser não tiverem nenhuma voz para o
idioma da lição, os botões de leitura ficam desativados e dizem
**"Nenhuma voz disponível para ..."**. Instala uma voz para esse idioma
nas definições do teu sistema operativo e depois recarrega a aplicação.

### O resumo

Quando o último exercício está concluído, aparece o **resumo da
lição**:

- Uma **classificação por estrelas de 0–3** baseada no teu
  resultado:
  - **3 estrelas** ≥ 90 % correto
  - **2 estrelas** ≥ 75 %
  - **1 estrela** ≥ 50 %
  - **0 estrelas** abaixo de 50 %

  Num exame com regras de avaliação próprias do conjunto não há
  classificação por estrelas; vale o veredicto do conjunto.
- Um **detalhamento exercício a exercício** (a visão geral das
  respostas na avaliação detalhada) que mostra quais exercícios
  passaste e quais continham erros (com a resposta correta para os
  errados).
- **"Corrigir erros (N)"** enquanto houver erros desta tentativa por
  corrigir (ver a ronda de correção mais abaixo).
- **Próxima lição**, **Praticar novamente** e **Voltar ao explorador
  de conteúdo** como botões, para que a próxima ação esteja a um
  clique de distância.

Se consegues 3 estrelas à primeira tentativa, toca uma pequena
animação de celebração. (Se ativaste a definição do SO "reduzir
movimento", a animação respeita-o.)

### Configurar o resumo

Em **Configurações → Aprendizagem** escolhes que secções o resumo no fim
da lição mostra e por que ordem. As secções são: Resultado e
estatísticas, Recompensa de XP, Dica de favoritos, Compartilhar
resultado, Visão geral das respostas, Exportação do resultado, "Porque
errou estes", a ronda de correção e Sugestões de próximos passos. Por
predefinição só estão ativos o resultado e a recompensa de XP: a vista
compacta que cabe num ecrã de telemóvel. Tudo o resto abre-se com o
botão **"Avaliação detalhada"** logo por baixo do título, sem alterar a
definição. As ações para continuar ficam sempre visíveis.

### Exportar o resultado

Na **Avaliação detalhada**, o resumo oferece **"Copiar resultado"** e
**"Salvar como arquivo"**. Ambos geram um **relatório Markdown** com a tua
pontuação, um detalhamento erro a erro (a tua resposta + a resposta
correta) e as áreas ainda fracas. O relatório serve para colar num
assistente de IA que te ajude de forma dirigida. A exportação é um
gerador puro sem backend e funciona em ambos os modos de
armazenamento.

---

## Rastreio de erros ao nível do elemento

Cada resposta errada em cada tipo de exercício escreve uma linha que
aponta para o **elemento concreto que falhaste** - a palavra, o par
ou a frase individual. A aplicação NÃO se lembra apenas de "atingiste
6/10 na lição 3"; lembra-se de "tiveste especial dificuldade com
*bonjour* e *merci*".

Se respondes ao mesmo elemento **corretamente 3 vezes seguidas**,
ele é marcado como **dominado** - e removido da fila de revisão. Se
respondes mais tarde de forma errada a um elemento dominado, ele
**volta a descer** para a fila. Um domínio falhado é um domínio
esquecido.

---

## A fila de revisão

Quando tens um ou mais elementos que precisam de revisão, aparece o
**cartão de revisão** no Painel. Mostra:

- Quantos elementos estão pendentes
- Quantos estão **em atraso** (após a data de revisão agendada)
- **Abrir sessão de revisão**, que abre uma mini-sessão focada, e
  **Revisão rápida**, o mesmo com 5 elementos no máximo

O agendamento usa três níveis, com base na frequência com que
respondeste ao elemento corretamente em sequência:

| Sequência correta | Próxima revisão |
|---|---|
| 0 | 1 dia depois |
| 1 | 3 dias depois |
| 2 | 7 dias depois |
| 3 (dominado) | removido da fila |

Dentro da fila, as entradas ordenam-se: **as em atraso primeiro**,
depois por **número de erros decrescente**, depois por **erro mais
recente primeiro**. Assim, os elementos com que mais lutas sobem ao
topo.

### Bónus do modo de exame

Responder corretamente a um elemento no modo **Exame** é uma prova mais
forte de que o retiveste do que acertar numa prática descontraída -
lembraste-te dele sob pressão, sem feedback imediato. Por isso, um
elemento acertado no exame recebe um **intervalo mais longo até à
próxima revisão** do que a mesma resposta certa receberia no modo de
prática. (É a imagem inversa de usar uma dica, que *encurta* o
intervalo.) Este bónus aplica-se em ambos os modos de armazenamento, por
isso quem usa apenas o browser recebe o mesmo agendamento.

---

## Sessões de revisão

Uma sessão de revisão em `/review/:setId` sintetiza uma
**mini-lição em voo** a partir das entradas no topo da tua fila.
Estratégia mista:

- Se falhaste uma palavra originalmente num exercício de
  **correspondência** ou de **escolha de imagem**, fazes exatamente
  esse exercício de novo (com baralhamento fresco - não apenas
  memória muscular).
- Se falhaste algo em **texto livre** ou **peças de palavras**, a
  revisão tenta gerar um exercício de **texto com lacunas** que
  visa exatamente a palavra falhada. O mesmo conhecimento noutra
  forma - treina-se a flexibilidade, não apenas a repetição de um
  formato de exercício específico.
- Se não for possível construir um texto com lacunas limpo para um
  elemento (p. ex. quando a pista original não continha a resposta
  na frase), a revisão reproduz silenciosamente o exercício
  original. Nunca recebes um passo partido ou vazio.

Cada passo de uma revisão vem de uma das tuas lições. Se essa lição
tiver uma parte de teoria antes do exercício, o passo mostra
**«Reler a teoria»**: o botão abre a teoria dessa lição, com o seu
título, numa janela. Ao fechá-la voltas ao mesmo passo, com a tua
resposta e o teu progresso intactos.

Quando concluis uma sessão de revisão, corre a mesma maquinaria de
avaliação + estrelas + rastreio de elementos. Domina 50 elementos
através de revisões e ganhas o badge **Mestre da revisão**.

## Ronda de correção no fim da lição

Quando concluis uma lição com erros, o resumo compacto mostra
**"Corrigir erros (N)"** logo acima das ações para continuar; N é o
número de erros desta tentativa que ainda estão por corrigir. O botão
abre a **ronda de correção** diretamente no primeiro exercício e não
altera nenhuma definição. Na **avaliação detalhada**, ou se marcares a
secção em **Configurações → Aprendizagem → Resumo após as lições**, a
ronda aparece no resumo como a secção **"Corrija seus erros"** e
abre-se com **"Corrigir agora"**. Ela pega em até cinco erros
concretos dessa lição e oferece cada um como um texto com lacunas
fresco que visa exatamente a palavra / o artigo falhado.

- **Pode saltar-se a qualquer momento.** As ações para continuar
  permanecem visíveis - a ronda de correção é exercício voluntário,
  não um gate.
- **Só aparece se houver algo a corrigir.** As lições com pontuação
  perfeita saltam-na por completo. Se os erros não se puderem
  transformar num texto com lacunas limpo (raro), a secção chama-se
  **"Repita seus erros"** e aí refazes os exercícios falhados.
- **Cada texto com lacunas concluído conta para o domínio.** A ronda
  de correção escreve os mesmos registos de rastreio de elementos
  que a lição principal; a tua sequência nesses elementos avança em
  direção ao limiar de domínio de 3-corretos.

No final aparece uma breve linha "{n} elementos melhorados", para
que vejas o efeito do teu exercício adicional.

Depois da ronda, ou assim que um erro desta tentativa é corrigido,
aparece por baixo **"As tuas correções"**: "Primeira tentativa: X de Y
certas", "N de M corrigidos" e cada erro com o seu estado
(**Corrigido** / **Ainda por corrigir**), a tua primeira resposta ao
lado da correta e, enquanto estiver por corrigir, a explicação do
exercício. O fim de **"Repetir erros"** mostra a mesma visão geral
quando o abres a partir do resumo. O resumo compacto mostra "N de M
corrigidos" assim que algo é corrigido; quando todos os erros estão
corrigidos, o botão "Corrigir erros (N)" desaparece. Na **avaliação
detalhada**, a visão geral das respostas e "Porque errou estes" marcam
cada erro como **Corrigido** ou **Ainda por corrigir**; um erro
corrigido continua listado aí.

## Feedback visual de diff

As respostas erradas de texto livre
e de peças de palavras mostram agora um **diff ao nível do token**
entre a tua entrada e a resposta canónica. Três cores, nunca apenas
a cor sozinha:

- **Vermelho riscado** - o que escreveste e que não pertencia (com
  um marcador × para utilizadores daltónicos).
- **Verde** - o que a resposta canónica contém e que omitiste (com
  um marcador +).
- **Amarelo** com seta → - uma palavra ligeiramente errada,
  representada como `tua-palavra` → `esperada`.

Os leitores de ecrã leem cada marca como uma frase no idioma da tua
interface, por exemplo "A mais: …", "Falta: …" ou "Escrito: …,
esperado: …", e saltam os símbolos visíveis.

O mesmo diff aparece no resumo da lição no detalhamento de cada
exercício - para cada resposta de texto livre ou de peças de
palavras cuja entrada do utilizador o armazenamento conheça.

---

## XP e badges

Cada lição concluída ganha XP segundo uma fórmula de estrelas:

- **30 XP** de base
- **+10 XP por estrela** alcançada (0 → 0, 1 → +10, 2 → +20,
  3 → +30)
- **+20 XP de bónus** se alcançares 3 estrelas à primeira tentativa
  (cada passo com tentativas = 1, sem repetições)
- O mesmo **multiplicador de sequência diária** que nas sessões de
  chat (+25 % por dia consecutivo, com limite aos 7 dias)

Quatro novos badges desbloqueiam-se em torno das lições:

- **Primeira lição** - conclui a tua primeira lição de conteúdo.
- **10 lições concluídas** - conclui 10 lições de conteúdo.
- **Sequência de 3 estrelas** - alcança três lições seguidas com 3
  estrelas.
- **Mestre da revisão** - domina 50 elementos por repetição
  espaçada.

As conclusões de lições também contam para a tua **sequência
diária**, de forma que aprender com lições de conteúdo preenche o
heatmap da mesma maneira que as sessões de chat.

---

## Modos de armazenamento

As lições funcionam em **ambos** os modos de armazenamento - API
(backend) e Dexie (apenas browser / GitHub Pages). O rastreio de
erros ao nível do elemento e o agendamento SRS correm de forma
idêntica contra o IndexedDB no modo apenas browser, de forma que os
utilizadores que visitam a página pública do GitHub Pages obtêm o
ciclo completo de revisão sem backend.

Também a gamificação está alinhada: no modo
apenas browser ganhas pelas lições concluídas os **mesmos XP e
badges de lição** que no modo servidor - a lógica de estrelas,
Streak e badges está portada para TypeScript e protegida contra
valores-ouro idênticos. Já não existe nenhuma diferença de
funcionalidade entre os modos na conclusão de lições.

---

## Privacidade

Todo o progresso das lições, as linhas de erros de elementos, os
estados da fila de revisão e os dados de agendamento são armazenados:
no modo local, no teu browser (IndexedDB), e no modo API, na base de
dados do backend a que a aplicação está ligada; quem opera esse
backend tem acesso a ela. O progresso de lições e as gravações de voz
criados offline no modo API ficam à espera no teu browser até serem
transferidos (ver [Backup](../features/backup.md)).
Outros recebem partes deles só quando uma funcionalidade precisa
delas. Um exemplo é a sessão de chat com IA: as lições em si não usam
IA, mas uma sessão de chat com IA envia ao teu fornecedor de IA, entre
outras coisas, as tuas lições concluídas com os respetivos resultados
e os teus erros recentes, cada um com a tua resposta, a resposta
correta e o número de vezes que o cometeste. Uma sessão a partir de
uma conversa importada envia, em vez do teu progresso, a análise e o
histórico dessa conversa. A
[política de privacidade](../legal/privacy.md) descreve que dados vão
para outros e quando.
