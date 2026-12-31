# Instalar Docker Desktop

Adaptive Learner se ejecuta en un contenedor de Docker en tu propio
equipo. El lanzador de escritorio lo inicia y lo detiene por ti, pero primero necesita que **Docker** esté
instalado y en ejecución. Esta guía te acompaña en la instalación de
Docker Desktop.

## Qué necesitas

- Alrededor de 800 MB de descarga para el propio Docker Desktop.
- Alrededor de 110-120 MB de descarga y unos 500 MB de disco para la
  imagen de Adaptive Learner en el primer inicio (esto ocurre una sola
  vez; los inicios posteriores son rápidos y funcionan sin conexión).

## Instalación

1. Abre la página oficial de descarga de Docker Desktop:
   [docs.docker.com/desktop](https://docs.docker.com/desktop/).
2. Descarga el instalador para tu sistema operativo (Windows, macOS o
   Linux).
3. Ejecuta el instalador y sigue las indicaciones. Acepta los valores
   predeterminados salvo que tengas un motivo para cambiarlos.
4. Inicia Docker Desktop y espera hasta que su icono de la ballena
   muestre "Docker Desktop is running".

## Iniciar el lanzador

Una vez que Docker Desktop esté en ejecución, vuelve a iniciar el
lanzador de Adaptive Learner. Primero comprueba Docker, luego descarga e
inicia la app y, por último, ofrece un botón "Abrir en el navegador". No
se compila nada en tu equipo: el lanzador descarga una imagen ya
preparada y verificada.

Si Docker aún no está en ejecución cuando inicias el lanzador, este
muestra un aviso con un botón "Iniciar Docker" para que puedas
arrancarlo sin salir del lanzador.

La app en ejecución solo es accesible por defecto desde este equipo
(`127.0.0.1`). No tiene inicio de sesión, así que el lanzador no la hace
accesible desde otros dispositivos - consulta
[Iniciar el lanzador de escritorio](launcher.md) para saber cómo y
cuándo hacerlo.

## ¿Es seguro instalar Docker?

Sí. Docker Desktop está desarrollado por Docker, Inc., una empresa muy
conocida, y lo usan millones de desarrolladores en todo el mundo. Es la
forma estándar de ejecutar aplicaciones en contenedores en un ordenador
personal.

Adaptive Learner usa Docker únicamente para ejecutar sus propios
contenedores en tu equipo. Tus datos de aprendizaje permanecen locales;
al instalar Docker no se envía nada sobre tus datos a Docker, Inc.
Puedes desinstalar Docker Desktop en cualquier momento desde tu sistema
operativo, igual que cualquier otra aplicación.

## Solución de problemas

- **El lanzador dice que Docker no está en ejecución.** Inicia Docker
  Desktop, espera al estado "running" y luego haz clic en "Comprobar
  de nuevo".
- **El puerto ya está en uso.** El lanzador dice "El puerto 8501
  está ocupado." y no inicia la app. Introduce otro puerto (1024 o
  superior), haz clic en **Aplicar puerto** e inténtalo de nuevo.
- **Algo más salió mal.** Vuelve a iniciar el lanzador con el flag
  `--debug` (en Windows `adaptive-learner-launcher.exe --debug`).
  Escribe el archivo `launcher-debug.log` en la carpeta
  `.adaptive-learner` de tu directorio personal; adjunta ese archivo a
  tu informe:

  ```bash
  ./adaptive-learner-launcher --debug
  ```
