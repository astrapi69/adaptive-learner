# Arquitetura de sincronização

O Adaptive Learner é local-first. No modo de armazenamento Servidor
(internamente API), o backend da aplicação de desktop guarda os dados
de aprendizagem; apenas pouca coisa fica no browser, por exemplo
algumas definições e, até serem transferidas, as alterações guardadas
offline (ver [Configurações](../user-guide/settings.md)). No modo de
armazenamento Local (Navegador), internamente chamado Dexie, os dados
de aprendizagem ficam no IndexedDB do browser em que a aplicação
corre. A **sincronização** destina-se, no futuro, a ligar dispositivos
através da rede local; ainda não é utilizável (ver a secção
SYNC-UI-GATE abaixo). A referência completa está em
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md).

---

## Três papéis de dispositivo

A interface de sincronização está planeada de forma diferente
consoante o papel do dispositivo:

| Papel | Modo de armazenamento | Interface de sync |
|---|---|---|
| Desktop (servidor) | API | gerar QR, status, "Sincronizar agora" |
| Móvel (cliente) | Dexie | ler QR / colar link, status após emparelhamento |
| Apenas-PWA | Dexie | nenhuma |

---

## SYNC-UI-GATE: princípio e estado atual

O princípio é: mostrar apenas o que funciona. O modo LAN (fase 1) está
apenas parcialmente implementado e ainda não é utilizável. Por isso, a
área *Configurações > Dados > Sincronização* não tem nenhum controlo
funcional em nenhum dos modos de armazenamento:

- **Servidor** (internamente API), que só existe na aplicação de
  desktop: campos para o host e a porta e o botão "Gerar código de
  pareamento", todos desativados, com o aviso "O pareamento está em
  preparação: nenhum dispositivo consegue usar um código de pareamento
  ainda."
- **Local (Navegador)**, internamente chamado Dexie: nenhum controlo, só
  o aviso "A sincronização ainda não está disponível." A versão de
  browser usa sempre este modo de armazenamento, também como aplicação
  web instalada (PWA); na aplicação de desktop também é possível
  escolhê-lo.

A vista que resgata um link de emparelhamento noutro dispositivo (colar
o link, ler o código QR) está desativada de propósito, por isso nenhum
dispositivo pode ser emparelhado. A vista para um dispositivo
emparelhado e o seu botão "Sincronizar agora" nunca aparecem, portanto;
a sincronização não troca dados.

Quando o modo LAN estiver implementado, o gate binário (API vs. Dexie)
deverá passar a ser o gate de três valores da tabela acima. A vista de
resgate só deverá voltar a ser ativada com esse gate: o binário não
distingue "Móvel (cliente)" de "Apenas-PWA", onde a vista seria um
elemento de controlo morto.

---

## Páginas relacionadas

- [Camada de armazenamento](../developer/storage-layer.md) - a abstração dupla de armazenamento
- [Backup e restauro](../features/backup.md) - transferência manual de dados sem sync
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
