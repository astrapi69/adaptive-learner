# Iniciar o launcher de desktop

!!! tip "A maioria dos utilizadores não precisa do launcher"
    O Adaptive Learner corre diretamente no browser, sem instalação, sem
    Docker, sem launcher:
    **[astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/)**.
    O launcher de desktop só é para ti se quiseres alojar a aplicação
    por conta própria ou correr localmente funcionalidades de backend
    (modo servidor, sincronização local).

O launcher de desktop é a forma mais fácil de correr o Adaptive Learner
**com o seu próprio backend** no teu computador. É uma pequena janela que
faz tudo o resto por ti: verifica se o Docker está a correr, descarrega
no primeiro arranque a imagem pronta da aplicação a partir do registo do
GitHub (cerca de 110-120 MB, alguns minutos numa ligação normal - nada é
construído no teu computador), inicia o container e depois abre a
aplicação no teu browser em `http://localhost:8501`. A partir da mesma
janela também podes parar a aplicação, mudar a porta, atualizar ou
desinstalar tudo.

## As três formas de instalar

| Forma | Para quem | O que acontece |
|-------|-----------|----------------|
| **Launcher (padrão)** | Toda a gente | Descarrega a imagem publicada de `ghcr.io/astrapi69/adaptive-learner` e executa-a. Esta página. |
| **Sem registo (arquivo)** | Computadores sem acesso ao registo | Previsto para uma versão futura: um arquivo de imagem por arquitetura, ao lado do launcher na página da release, que é carregado PARA a referência fixada em vez de ser descarregado do registo. Ainda não é disponibilizado - neste momento nenhuma página de release traz este arquivo. |
| **A partir do código-fonte (programadores)** | Quem constrói a aplicação | Clonar o repositório e depois `install.sh` ou a stack do Compose. Constrói localmente; esta release não muda nada aqui. |

O **programa descarregado não tem, de propósito, ícone na área de
notificação**: aí, fechar a janela termina sempre o launcher. A própria
aplicação continua a correr no Docker e volta a estar disponível logo no
arranque seguinte. Só uma instalação a partir do código-fonte pode
acrescentar o ícone, e nesse caso fechar a janela minimiza para o ícone
em vez de terminar.

A porta é por predefinição **8501** e pode ser alterada na janela do
launcher. Se estiver ocupada, o launcher diz "A porta 8501 está
ocupada." e não inicia a aplicação: introduz outra porta (1024 ou
superior), clica em **Aplicar porta** e tenta de novo. Se
usas o modo de armazenamento no browser, mudar a porta muda também o
sítio onde estão os teus dados - vê [Mudar a porta](changing-the-port.md)
antes de o fazeres.

## Quem consegue aceder à aplicação

Por predefinição, a aplicação só está acessível **a partir deste
computador** (`127.0.0.1`). É intencional: não tem autenticação e guarda
as tuas chaves de fornecedores de IA. Visível na rede, qualquer
dispositivo dessa mesma rede - uma LAN de escritório, o wi-fi de um
hotel ou de uma conferência - poderia simplesmente abri-la e usá-la.

O launcher descarregado inicia sempre a aplicação desta forma e não tem
nenhuma definição para o alterar. Aceder a partir de outro dispositivo,
por exemplo do telemóvel na tua própria rede, exige uma instalação a
partir do código-fonte (`install.sh` ou Docker Compose) e é uma decisão
consciente: define `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` no ficheiro
`.env` dela. Faz isso apenas numa rede em que confias e lembra-te de que
todos os que lá estiverem passam a ter o mesmo acesso que tu.

## Pré-requisito: Docker - o launcher verifica-o sozinho

O launcher requer um Docker em execução, porque a própria aplicação corre
num container. **Não** precisas de verificar nada
manualmente: no arranque, o próprio launcher verifica se o Docker está
instalado e a correr, encontra também um Docker que corra sob um contexto
de Docker diferente (como o Docker Desktop para Linux ou o Docker
rootless) e mostra uma mensagem clara com a solução quando algo falta. Se
o Docker ainda não estiver de todo instalado:
[Instalar o Docker Desktop](docker-desktop.md).

As mensagens do launcher e o que significam:

| Mensagem | Significado | Solução |
|----------|-------------|---------|
| "O Docker não está instalado (docker não está no PATH)." | O comando `docker` não foi encontrado. | [Instalar o Docker Desktop](docker-desktop.md). O launcher mostra o link de instalação diretamente. |
| "O Docker está instalado mas não iniciado." ou "O Docker não está em execução. Contexto verificado '...' (...): ..." | O serviço do Docker não está a correr neste momento; a forma detalhada indica o contexto verificado, o socket e o erro original do Docker. | Clica no botão **"Iniciar Docker"** no launcher (Linux) ou abre o Docker Desktop (macOS/Windows), depois **"Verificar novamente"**. |
| "O Docker está em execução, mas o seu usuário não tem permissão ..." | O teu utilizador não está no grupo `docker` (Linux). | O launcher mostra o comando exato; termina e reinicia a sessão a seguir. |
| "O Docker não está respondendo." | O Docker está muito provavelmente ainda a arrancar (típico logo após abrir o Docker Desktop). | Espera um momento, depois **"Verificar novamente"**. |
| "O Docker está em execução através do contexto '...' - o contexto ativo estava inacessível, o launcher conectou-se automaticamente." | Apenas informativo: o Docker corria sob um contexto diferente, o launcher encontrou-o e usa-o. | Nada a fazer. |
| "O Docker Desktop está instalado mas não está no PATH." | A aplicação Docker Desktop está lá, mas a sua ferramenta de linha de comandos (ainda) não está acessível. | Inicia o Docker Desktop através do botão do launcher e espera um pouco. |

A deteção de contexto com mensagens detalhadas vem incluída na versão do
launcher que se segue a docker-app-launcher#26; as versões mais antigas
mostram as mensagens mais curtas da mesma tabela.

## Download

Os três launchers são disponibilizados em cada release em
[github.com/astrapi69/adaptive-learner/releases](https://github.com/astrapi69/adaptive-learner/releases):

| Plataforma | Ficheiro | Checksum |
|------------|----------|----------|
| Linux | `adaptive-learner-launcher` | `adaptive-learner-launcher.sha256` |
| macOS | `adaptive-learner-launcher-macos.zip` | `adaptive-learner-launcher-macos.zip.sha256` |
| Windows | `adaptive-learner-launcher.exe` | `adaptive-learner-launcher.exe.sha256` |

### O que está verificado e o que não está

Cada um destes programas é iniciado uma vez durante a sua construção,
exatamente no sistema operativo a que se destina. Fica assim comprovado
que arranca: em Linux, em Windows e em macOS com Apple Silicon. A imagem
da aplicação é verificada em cada versão: uma transferência anónima
(sem sessão) e um arranque real com verificação de saúde, separadamente
para os dois tipos de processador (Intel/AMD e ARM), em máquinas desse
tipo. O que ainda não foi medido é a transferência a partir do registo
em motores Docker muito antigos (era 20.10); a própria cadeia do motor
está comprovada num motor desses contra outro registo, e a medição
contra o registo do GitHub é acompanhada upstream.

O que não está comprovado é como o teu sistema operativo reage a um
ficheiro **transferido**: os programas não trazem uma assinatura paga,
por isso o macOS avisa na primeira abertura ("programador não
identificado") e o Windows mostra o aviso SmartScreen. É um aviso, não
um defeito; como confirmá-lo uma única vez está descrito abaixo em
[macOS](#macos) e [Windows](#windows). Verifica antes a soma de
verificação: é uma prova mais fiável do que qualquer diálogo.

## Linux

1. Verifica o checksum (ambos os ficheiros na mesma pasta):

    ```bash
    sha256sum -c adaptive-learner-launcher.sha256
    ```

2. Define a permissão de execução. Os downloads do browser retiram-na
   sempre ao binário, por isso este passo é **sempre** necessário:

    ```bash
    chmod +x adaptive-learner-launcher
    ```

3. Inicia-o, mais facilmente a partir do terminal:

    ```bash
    ./adaptive-learner-launcher
    ```

    Fazer duplo clique no gestor de ficheiros também pode funcionar,
    dependendo do teu ambiente; o GNOME/Nautilus exige "Permitir a
    execução do ficheiro como programa" em Propriedades > Permissões. O
    arranque pelo terminal tem a vantagem de veres as mensagens de erro
    diretamente.

Ciladas conhecidas:

- **"Permission denied"**: o passo 2 foi esquecido (`chmod +x`).
- **Erro de GLIBC no arranque**: o binário é construído no Ubuntu 22.04 e
  precisa de glibc 2.35 ou mais recente (Ubuntu 22.04+, Debian 12+,
  Fedora 36+). Em distribuições mais antigas, corre antes a aplicação
  através do `install.sh` ou diretamente com o Docker Compose.
- **Aplicação inacessível no browser**: se o browser não abrir
  automaticamente, abre `http://localhost:8501` manualmente (ou a porta
  indicada na janela do launcher). Por omissão a aplicação escuta apenas
  em `127.0.0.1`, pelo que só é acessível a partir deste computador;
  outros dispositivos só lhe acedem com uma instalação a partir do
  código-fonte e com o acesso pela rede que tenhas ativado nela - ver "Quem consegue aceder à aplicação" acima.

## macOS

1. Verifica o checksum e descompacta o ZIP:

    ```bash
    shasum -a 256 -c adaptive-learner-launcher-macos.zip.sha256
    unzip adaptive-learner-launcher-macos.zip
    ```

2. Na primeira abertura, **o macOS bloqueia o programa**. Consoante a
   versão do macOS, o diálogo só oferece "Mover para o lixo" e
   "Concluído", sem botão para abrir. Não é um erro nem um defeito do
   programa: o Adaptive Learner **não está certificado pela Apple**, o
   que exige uma conta de programador paga.

   Como abri-lo mesmo assim:

    1. Fecha o diálogo com **Concluído** (não mover para o lixo).
    2. Abre **Definições do Sistema > Privacidade e Segurança** e desce
       até ao fim.
    3. Aí aparece o aviso de que o programa foi bloqueado, com o botão
       **Abrir mesmo assim**. Clica nele e confirma no diálogo seguinte.

   A partir daí abre sem perguntar.

   Neste caso, a soma de verificação do passo 1 é a tua verdadeira
   garantia: o sistema não te consegue confirmar a origem do ficheiro;
   uma soma coincidente consegue.

> **Nota para utilizadores técnicos.** `xattr -d com.apple.quarantine <file>`
> também remove o bloqueio a partir da linha de comandos. De propósito,
> NÃO é esse o caminho indicado acima: ensinar as pessoas a eliminar um
> aviso de malware com um comando no terminal é exatamente o que um
> atacante pede a uma vítima. Usa-o só se percebes o que faz e já
> verificaste o checksum.

## Windows

1. Verifica o checksum (PowerShell, ambos os ficheiros na mesma pasta):

    ```powershell
    Get-FileHash .\adaptive-learner-launcher.exe -Algorithm SHA256
    Get-Content .\adaptive-learner-launcher.exe.sha256
    ```

    Os dois valores de hash têm de coincidir.

2. Faz duplo clique em `adaptive-learner-launcher.exe`. No primeiro
   arranque, o SmartScreen avisa ("O Windows protegeu o seu PC"): clica
   em **Mais informações**, depois em **Executar mesmo assim**.

## Limpar restos antigos

Quando o launcher encontra containers ou imagens que sobraram de uma
instalação anterior, oferece **Limpar agora**. Isso liberta espaço em
disco. O teu progresso mantém-se: a aplicação instalada pelo launcher
guarda-o num volume do Docker, que a limpeza não remove.

!!! warning "Linux: launcher 2.20.0 e anteriores, com uma instalação a partir do código-fonte"
    Estes launchers também apresentavam as pastas de uma instalação a
    partir do código-fonte como restos. **Limpar agora** apagava então
    `~/.local/share/adaptive_learner` (a base de dados),
    `~/.config/adaptive_learner` (as chaves de IA) e
    `~/adaptive_learner`. Se também corres a aplicação a partir do
    código-fonte, usa um launcher mais recente antes de limpares.

## Se algo correr mal

- O próprio launcher mostra um diálogo de aviso quando o Docker não está
  a correr e oferece iniciar o Docker Desktop.
- O primeiro arranque descarrega a imagem da aplicação; a lista de
  passos na janela do launcher mostra o progresso, e cada megabyte
  descarregado é visível - nunca uma longa espera silenciosa. Os
  arranques seguintes são rápidos e funcionam offline.
- `--doctor` na linha de comandos mostra um único relatório de
  prontidão: configuração, Docker, ferramentas, porta e estado - todas
  as condições prévias de uma só vez.
- Enquanto a aplicação está a correr podes sempre aceder a ela em
  `http://localhost:8501` (ou na tua porta alterada); o botão
  "Abrir no navegador" no launcher faz o mesmo.
