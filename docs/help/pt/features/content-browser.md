# Navegador de Conteúdo

O **Navegador de Conteúdo** ("Meu conteúdo") é o **separador Meu
conteúdo do hub de Conteúdo** em `/content`. Mostra apenas os
conjuntos de lições que já descarregaste, com o campo de pesquisa no
topo e o teu catálogo local por baixo. Para encontrares e descarregares
conjuntos *novos*, usa o separador **Descobrir** - vê
[Descobrir conteúdo](discover.md). Descobrir é o **separador
predefinido**, por isso ao abrir `/content` chegas ao catálogo; muda
para *Meu conteúdo* assim que tiveres descarregado alguma coisa.

O cabeçalho da página traz o título **Meus conteúdos** e um pequeno
**botão de informação** (o ícone ⓘ). O texto de introdução já não está
sempre visível - clica no botão de informação para leres para que serve
este separador (os teus conteúdos descarregados, com as suas fontes),
sem que ele ocupe espaço no resto do tempo.

<!-- TODO: Captura de ecrã - Navegador de Conteúdo com título, botão de informação, seletor de vista e árvore de conjuntos -->

---

## Pesquisa

No topo encontra-se um **campo de pesquisa em largura total**. Ele
filtra instantaneamente (com debounce, contra o catálogo armazenado
localmente em cache) por títulos de conjuntos, descrições, domínio,
títulos de lições, frente e verso de cartões, bem como etiquetas. A
pesquisa é **tolerante** a maiúsculas/minúsculas e acentos e conhece
os dígrafos alemães (ae/oe/ue/ss). Os resultados substituem a árvore
do catálogo, com realce, contagem de resultados e estado vazio.
`Cmd/Ctrl + K` salta diretamente para o campo de pesquisa.

---

## Vista de lista e de grelha

Um **seletor de vista** permite-te mudar a forma como os teus conjuntos
descarregados são mostrados:

- **Visão em lista** - uma lista compacta e plana, rápida de percorrer,
  sobretudo no telemóvel. É a **predefinição**.
- **Visão em grade** (mosaicos) - a vista em árvore mais rica
  *origem → destino → nível*.

A tua escolha é uma **preferência global de vista de conteúdo**:
aplica-se aos separadores *Meu conteúdo* e *Descobrir* e fica memorizada
entre visitas. Também a podes definir em **Configurações > Geral >
Aparência**. (Se já tinhas escolhido a grelha, essa escolha mantém-se;
só quem é novo começa com a lista.)

A vista de lista põe primeiro os conjuntos para o idioma da tua
aplicação. A vista em grelha ordena, dentro de cada nível, pelo
**momento do download**, o mais recente primeiro, para que encontres
facilmente o que acabaste de descarregar.

> **"Continuar a aprender" mudou de lugar.** O painel "Continuar a
> aprender" já não está neste separador - vive no **Painel**, o único
> sítio que lhe pertence. Vê
> [Painel](../user-guide/dashboard.md).

---

## Selecionar e gerir conjuntos descarregados

Em *Meu conteúdo* podes **selecionar vários** conjuntos descarregados e
**eliminá-los em bloco** numa única ação. Também podes **filtrar** a
lista, incluindo **por fonte**, para a reduzires ao que queres.

---

## Idiomas e Conhecimento

Na Visão em grade, o catálogo divide-se em duas árvores:

- **Idiomas** - como árvore *Idioma de origem → Idioma de destino → Nível*,
  a começar pelo idioma da tua aplicação. Os conjuntos para outros
  idiomas de origem estão no grupo recolhido **Outros idiomas de
  origem**.
- **Conhecimento** - domínios não linguísticos (p. ex. programação,
  psicologia) com os seus próprios ícones.

---

## Ligação direta para um conjunto

Cada conjunto tem o seu próprio **deep link** em `/content/set/:setId`,
que abre esse conjunto diretamente, sem passar pela árvore do catálogo.
Abres o link e chegas ao conjunto - em ambos os modos de armazenamento.
É isto que torna possível a **partilha por conjunto**: um código QR ou
um link de partilha de um conjunto pode apontar para um conjunto
concreto e não apenas para a página inicial da aplicação.

Se o conjunto vier de um repositório recomendado que ainda não
adicionaste, a página mostra o conjunto e nomeia o repositório de onde
vem. **Adicionar e começar** adiciona esse repositório às tuas fontes de
conteúdo, descarrega o conjunto e abre a sua primeira lição.

Se nenhum repositório tiver o conjunto, a página mostra um aviso
amigável de **não encontrado**, com um caminho de volta ao catálogo, em
vez de um erro. Quando estás offline, também o diz: não foi possível
consultar os repositórios recomendados.

---

## Badges de origem e filtro de origem

Na Visão em grade, cada conjunto descarregado traz um **badge de
origem** que mostra de onde provém; a vista de lista não mostra nenhum:

- **Incluído** - incorporado na aplicação.
- **GitHub** - de um repositório GitHub.

Um conjunto de um repositório que ligaste mostra também até que ponto
esse repositório é de confiança: **Oficial** (da lista curada de
recomendações), **Privado**, **Validado** ou **Não verificado**. O que
significam está em
[Verificação de conteúdo por IA](../user-guide/ai-validation.md).

Um **filtro de origem** mostra, se necessário, apenas conjuntos de
uma origem específica. Mais sobre isto em
[Múltiplos repositórios de conteúdo](content-repos.md).

---

## Partilha por código de convite

Se tens um **repositório de conteúdo privado** e definiste para ele um
token por repo, podes gerar um **código de convite** (com código QR e
link) que partilha o acesso a esse repo. Quem aprende **resgata um
código de convite** para adicionar o repositório às suas próprias
fontes. Vê [Múltiplos repositórios de conteúdo](content-repos.md).

---

## Recomendações de livros

Se o catálogo mantém livros recomendados para um domínio
(`books.yaml`), o Navegador de Conteúdo mostra-os como **literatura
complementar** para o respetivo domínio. Funciona em ambos os modos
de armazenamento e não precisa de backend. Formato e manutenção:
[Recomendações de livros](../content-creation/books.md).

---

## Filtro de Subject

Se atribuíste Subjects (áreas temáticas) aos teus projetos de
aprendizagem, o **Painel** mostra um filtro de Subject que lista
**apenas os teus próprios** Subjects (oculto quando não há nenhum),
ordenados pelo **uso mais frequente** e, a partir de mais de cinco
entradas, agrupados por categoria.

---

## Minhas lições (agora no separador Importar)

As lições que criaste ou importaste - juntamente com os **botões de
ação** de importação e criação - passaram para o **separador Importar**
do hub de Conteúdo. Aí ficam ao lado da importação de chat, como um
único sítio para trazeres os teus próprios conteúdos, com as mesmas
ações para jogar, editar, eliminar, exportar e partilhar. O separador
*Meu conteúdo* mantém a árvore dos conjuntos descarregados (com as tuas
lições integradas no nó publicado correspondente e uma contagem do tipo
"(+N próprias)"). Como importar lições, também as que uma IA de chat
escreveu para ti, está explicado com exemplos em
[Importar lições](../content-creation/importing.md). Como criar as tuas
próprias lições está descrito em
[Criar lições](../content-creation/overview.md).

---

## Páginas relacionadas

- [Lições e revisões](../user-guide/lessons.md) - o fluxo da lição
- [Múltiplos repositórios de conteúdo](content-repos.md) - ligar e gerir fontes
- [Minhas lições](../user-guide/my-lessons.md)
