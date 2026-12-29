# Backup e restauro

O Adaptive Learner pode guardar todo o teu estado de aprendizagem
num único ficheiro e restaurá-lo noutro dispositivo, numa
instalação nova ou após uma mudança de browser. Encontras tudo em
**Configurações → Dados**.

<!-- TODO: Captura de ecrã - Configurações → Dados com os botões "Criar backup" e "Restaurar" -->

---

## O que está no backup

Um backup é um **snapshot completo**: todas as tabelas de dados
(projetos de aprendizagem, sessões, progresso de lições, erros ao
nível do elemento, gamificação com XP/Streak/Badges, missões,
cartões Anki, notas e mais), **os teus próprios conjuntos de
conteúdo e os que descarregaste** e um **snapshot do localStorage**
(as tuas contribuições, os percursos de aprendizagem próprios e as
preferências locais).

### Conjuntos descarregados: completos ou como referência

Os teus próprios conjuntos entram sempre completos no backup. Um
conjunto que descarregaste entra como **referência** (a sua fonte, o
seu nome e a sua versão) quando a fonte responde no momento do backup e
ainda o oferece; ao restaurar, o conjunto é descarregado de novo. Todos
os outros conjuntos descarregados entram completos: um que a fonte já
não oferece e um cuja fonte não responde, por exemplo porque estás
offline. O ficheiro continua pequeno, e nada falta que não pudesse ser
descarregado de novo.

Para pôr todos os conjuntos descarregados completos no backup, por
exemplo antes de mudares para um dispositivo sem ligação à internet,
ativa **Incluir o conteúdo baixado** antes de criar o backup.

**Também incluídos:** os repositórios de conteúdo ligados, os
convites utilizados e se o Learning Repository está ativo.
No modo de navegador, os resultados das tuas verificações de conteúdo
por IA também são incluídos, por isso o selo "Verificado por IA" mantém-se.

**Não são incluídos**, por exemplo:

- o token de acesso de um repositório privado (introduz-o de novo
  depois de restaurar);
- a pasta do Learning Repository, que pertence ao dispositivo;
- no modo servidor, o progresso de lições e as gravações de voz que
  foram feitos offline e ainda não chegaram ao servidor;
- os índices de pesquisa e as listas de multimédia em cache, o contador
  do backup automático e a posição da sincronização LAN.

Já a definição que indica se o backup automático está ligado ou
desligado vem incluída. No modo servidor, a aplicação guarda neste
browser o que é criado offline: até 50 alterações ao progresso de
lições e às gravações de voz; se se acumularem mais, as mais antigas
são descartadas. Transfere-as por si própria quando a ligação volta
enquanto a aplicação está aberta, ou no próximo arranque com ligação.
Do que é criado offline, só entra no backup o que já chegou ao
servidor; por isso, no modo servidor, cria um backup só quando a
aplicação tiver voltado a correr com ligação depois de aprenderes
offline e tiver conseguido transferir as alterações.

Antes da exportação, a aplicação mostra uma pré-visualização
**"Seu backup contém:"** com contagens de registos por área,
para que vejas antes de guardar o que será salvaguardado.

---

## Criar backup

1. Abre **Configurações → Dados**.
2. Ativa **Incluir o conteúdo baixado** se o backup deve levar todos os
   conjuntos descarregados completos (desativado por predefinição, ver
   acima).
3. Prime **Criar backup**.
4. No modo apenas browser podes escolher diretamente um local de
   gravação através da File System Access API
   ("Guardar no disco"); se o browser não o suportar, a aplicação
   descarrega o ficheiro em vez disso.

**Auto-backup:** No modo Local, a aplicação cria snapshots por si
própria: a cada 10 sessões ou a cada 7 dias, o que ocorrer primeiro.
Guarda os três mais recentes. Está ativado por predefinição e podes
desativá-lo. Não substitui um backup descarregado.

---

## Restaurar

1. **Configurações → Dados → Restaurar**.
2. Escolhe o ficheiro de backup.
3. A aplicação importa cada tabela e desloca para o topo até um
   **resumo por tabela** (adicionado / atualizado / ignorado),
   para que vejas exatamente o que foi importado.

Se algo correr mal durante a importação, aparece um **aviso de erro
permanente** (toast) que não desaparece por si - assim não passas
nenhum erro despercebido. No Modo desenvolvedor (Configurações >
Diagnóstico e suporte), a mensagem contém os detalhes técnicos para um issue no
GitHub.

Se o backup contiver conjuntos descarregados como referência, a
restauração termina primeiro e depois a aplicação descarrega-os,
enquanto o dispositivo estiver online. Um conjunto que este dispositivo
já tem não é descarregado de novo. Um aviso indica os conjuntos que não
puderam ser descarregados; descarrega-os mais tarde, quando estiveres
online. Uma referência traz a versão atual do conjunto, não a que foi
guardada, e o teu progresso mantém-se como após uma atualização do
conjunto.

Se a versão atual de um conjunto alterar exercícios em que tens
progresso, ele não é descarregado: descarrega-o em Meu conteúdo, onde a
aplicação mostra o que mudaria e oferece manter o que ainda corresponde.
Um conjunto cuja fonte não está ligada neste dispositivo é indicado com
a sua fonte; liga a fonte em **Configurações > Dados > Repositórios de
conteúdo**.

Se a mesma lição estiver neste dispositivo e na cópia, as duas são
combinadas: uma lição concluída continua concluída, a menos que
tenha sido recomeçada depois dessa conclusão. De duas lições em
curso, fica a que avançou mais. As tentativas, o melhor resultado
e o histórico de tentativas de ambos os lados são mantidos.

### Mesclar ou redefinir

Depois de escolher o arquivo, o app pergunta como o backup é aplicado:

- **Mesclar** vem pré-selecionado. Adiciona o que falta neste dispositivo e
  não apaga nada. O que você apagou depois do backup volta.
- **Redefinir para o backup** deixa este dispositivo exatamente no estado
  do backup: seu progresso, suas próprias lições e seus sets baixados. Tudo
  o que foi adicionado ou alterado desde o backup é removido e não pode ser
  recuperado. Um diálogo pede confirmação antes que algo aconteça.

A caixa de confirmação oferece primeiro criar uma cópia do estado
atual. Cria-a se talvez quiseres recuperar algo que a redefinição
remove.

Uma redefinição não toca em: suas chaves de IA, os outros perfis de
aprendizagem deste dispositivo e as listas que todos os perfis compartilham
(matérias, catálogo de insígnias).

Todos os perfis de um dispositivo compartilham os sets, então uma
redefinição os altera para todos os perfis. Um conjunto descarregado a
que o backup se refere não é apagado se o dispositivo já o tiver, por isso
não precisa de ser descarregado de novo.

Uma redefinição acontece por completo ou não acontece. Se o backup não
puder ser aplicado por inteiro, nada é alterado e o app avisa.

Um backup que pertence a outro perfil só pode ser mesclado: uma
redefinição substituiria tudo no seu perfil ativo pelos dados do outro.

Valores guardados apenas neste navegador, como as configurações de
exibição, são aplicados como numa mesclagem: o que o backup contém
substitui o seu, o que ele não contém permanece.

Uma configuração alterada depois do backup volta ao valor do backup: a
restauração traz de volta o estado guardado. Duas coisas nunca são
sobrescritas: o perfil com o qual este dispositivo está conectado e o
registro de diagnóstico próprio do dispositivo, com o respectivo interruptor.
Um backup leva o registro de diagnóstico para que possa ser lido no arquivo,
mas a restauração não toca no registro do dispositivo que restaura. O backup
completo de um clique em **Configurações → Dados → Exportação de dados**
contém o mesmo que o backup de **Criar backup** com **Incluir o
conteúdo baixado** desativado.

---

## Importação entre identidades

**Não** tens de ser o mesmo utilizador no mesmo dispositivo.

- **Num dispositivo vazio**, o melhor é importar o backup logo no início
  (ver "Backup no primeiro login"). A app assume então o perfil do backup.
- **Num dispositivo onde já criaste um perfil**, podes importar o backup em
  Configurações > Dados. Se pertencer a outro perfil, o diálogo de confirmação
  diz-to antes da importação. O progresso do backup é então atribuído ao
  teu **perfil ativo** e combinado com o teu: o progresso das lições, os
  erros, as rodadas, as gravações, os projetos e o histórico são
  acrescentados, e o teu próprio progresso mantém-se. O XP, o Streak e as
  definições são retirados do backup. O teu perfil ativo continua ativo;
  não é criado um segundo perfil.

---

## Backup no primeiro login

Enquanto a aplicação estiver vazia, por exemplo no primeiro arranque
num dispositivo, a página de boas-vindas oferece **Restaurar a partir
de um backup existente**. Assim regressas imediatamente ao teu fluxo de aprendizagem após uma
mudança de dispositivo ou browser.

---

## Ambos os modos de armazenamento

O backup e o restauro funcionam em **ambos** os modos de
armazenamento - servidor (API) e apenas browser (Dexie/IndexedDB).
O backup é um **ficheiro `.alb`** - um arquivo ZIP que reúne as
tabelas de dados, o instantâneo do localStorage, os conjuntos de
conteúdo que leva completos e as referências aos restantes. Os
ficheiros `.alb` são aceites em Configurações > Dados e na página de
boas-vindas de uma aplicação vazia. Os backups antigos num único ficheiro JSON continuam a ser importados
sem problemas, tal como os backups antigos que levam todos os
conjuntos descarregados completos.

Uma cópia de uma versão mais recente da app é restaurada com tudo
o que esta versão conhece e, em seguida, um aviso indica o que foi
ignorado. Uma cópia que esta versão não consegue ler, porque o
formato é demasiado recente ou a versão não é legível, não é
importada, e uma mensagem explica porquê.

!!! note "Privacidade"
    O backup fica inteiramente nas tuas mãos. É guardado apenas
    onde o colocares - nada é enviado para um servidor.

---

## Páginas relacionadas

- [Configurações](../user-guide/settings.md) - todas as ações de dados num relance
- [Múltiplos repositórios de conteúdo](content-repos.md) - os repos ligados e os convites utilizados viajam com o backup
