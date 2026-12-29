# Arquitectura de sincronización

Adaptive Learner es local-first. En el modo de almacenamiento Servidor
(internamente API), el backend de la aplicación de escritorio guarda los
datos de aprendizaje; solo unas pocas cosas se quedan en el navegador,
por ejemplo algunos ajustes y, hasta que se transfieren, los cambios
guardados sin conexión (ver [Ajustes](../user-guide/settings.md)). En
el modo de almacenamiento Local (Navegador), llamado internamente Dexie,
los datos de aprendizaje residen en el IndexedDB del navegador en el que
se ejecuta la app. La **sincronización** pretende conectar en el futuro
dispositivos a través de la red local; todavía no es utilizable (ver la
sección SYNC-UI-GATE más abajo). La referencia completa está en
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md).

---

## Tres roles de dispositivo

La interfaz de sincronización está planificada de forma distinta según
el rol del dispositivo:

| Rol | Modo de almacenamiento | Interfaz de sincronización |
|---|---|---|
| Escritorio (servidor) | API | generar QR, estado, "Sincronizar ahora" |
| Móvil (cliente) | Dexie | escanear QR / pegar enlace, estado tras el emparejamiento |
| Solo PWA | Dexie | ninguna |

---

## SYNC-UI-GATE: principio y estado actual

El principio es: mostrar solo lo que funciona. El modo LAN (fase 1)
solo está implementado en parte y todavía no es utilizable, así que el
área *Ajustes > Datos > Sincronización* no tiene ningún control que
funcione en ninguno de los dos modos de almacenamiento:

- **Servidor** (internamente API), que solo existe en la aplicación de
  escritorio: campos para el host y el puerto y el botón «Generar código
  de emparejamiento», todos desactivados, con el aviso «El
  emparejamiento está en preparación: ningún dispositivo puede usar
  todavía un código de emparejamiento.»
- **Local (Navegador)**, llamado internamente Dexie: ningún control,
  solo el aviso «La sincronización aún no está disponible.» La versión
  de navegador usa siempre este modo de almacenamiento, también como
  aplicación web instalada (PWA); en la aplicación de escritorio también
  se puede elegir.

La vista que canjea un enlace de emparejamiento en otro dispositivo
(pegar el enlace, escanear el código QR) está desactivada a propósito,
así que no se puede emparejar ningún dispositivo. Por eso nunca aparecen
la vista de un dispositivo emparejado ni su botón «Sincronizar ahora»;
la sincronización no intercambia datos.

Cuando el modo LAN esté implementado, el gate binario (API frente a
Dexie) debe convertirse en el gate de tres valores de la tabla
anterior. La vista para canjear no debe volver a activarse hasta que
exista este gate: el binario no distingue «Móvil (cliente)» de «Solo
PWA», donde la vista sería un control muerto.

---

## Páginas relacionadas

- [Capa de almacenamiento](../developer/storage-layer.md) - la abstracción de almacenamiento dual
- [Copia de seguridad y restauración](../features/backup.md) - transferencia manual de datos sin sincronización
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
