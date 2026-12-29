# Instalar o Docker Desktop

O Adaptive Learner corre num container Docker no teu próprio
computador. O launcher de desktop inicia-o e para-o por ti, mas primeiro é preciso ter o **Docker** instalado e
em execução. Este guia acompanha-te na instalação do Docker Desktop.

## O que precisas

- Cerca de 800 MB de download para o próprio Docker Desktop.
- Cerca de 110-120 MB de download e aproximadamente 500 MB de disco para
  a imagem do Adaptive Learner na primeira execução (isto acontece uma
  única vez; os arranques seguintes são rápidos e funcionam offline).

## Instalar

1. Abre a página oficial de download do Docker Desktop:
   [docs.docker.com/desktop](https://docs.docker.com/desktop/).
2. Descarrega o instalador para o teu sistema operativo (Windows, macOS
   ou Linux).
3. Executa o instalador e segue as instruções. Aceita as predefinições,
   a menos que tenhas uma razão para as alterar.
4. Inicia o Docker Desktop e espera até o ícone da baleia mostrar
   "Docker Desktop is running".

## Iniciar o launcher

Assim que o Docker Desktop estiver a correr, inicia novamente o launcher
do Adaptive Learner. Ele verifica primeiro o Docker, depois descarrega e
inicia a aplicação e, por fim, oferece um botão "Abrir no navegador". Nada é
construído no teu computador - o launcher obtém uma imagem já pronta e
verificada.

Se o Docker ainda não estiver a correr quando inicias o launcher, ele
mostra um aviso com um botão "Iniciar Docker" para que possas
arrancá-lo sem sair do launcher.

Por omissão, a aplicação em execução só é acessível a partir deste
computador (`127.0.0.1`). Não tem início de sessão, por isso o launcher
não a torna acessível a partir de outros dispositivos - ver
[Iniciar o launcher de desktop](launcher.md) para saberes como e quando
fazê-lo.

## É seguro instalar o Docker?

Sim. O Docker Desktop é feito pela Docker, Inc., uma empresa bem
conhecida, e é usado por milhões de programadores em todo o mundo. É a
forma padrão de correr aplicações em containers num computador pessoal.

O Adaptive Learner usa o Docker apenas para correr os seus próprios
containers no teu computador. Os teus dados de aprendizagem ficam
locais; instalar o Docker não envia nada sobre os teus dados à Docker,
Inc. Podes desinstalar o Docker Desktop a qualquer momento através do
teu sistema operativo, tal como qualquer outra aplicação.

## Resolução de problemas

- **O launcher diz que o Docker não está a correr.** Inicia o Docker
  Desktop e espera pelo estado "running", depois clica em
  "Verificar novamente".
- **A porta já está a ser usada.** O launcher diz "A porta 8501 está
  ocupada." e não inicia a aplicação. Introduz outra porta (1024 ou
  superior), clica em **Aplicar porta** e tenta de novo.
- **Algo mais correu mal.** Inicia de novo o launcher com o flag
  `--debug` (no Windows, `adaptive-learner-launcher.exe --debug`). Ele
  escreve o ficheiro `launcher-debug.log` na pasta `.adaptive-learner`
  do teu diretório pessoal; anexa esse ficheiro ao teu relatório:

  ```bash
  ./adaptive-learner-launcher --debug
  ```
