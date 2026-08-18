# BO
## Type de BO
Contexte très improtant (contraintes)
Interface simple 
Peu d'utilisateur
UX variable en fonction du budget

## Exemple d'UI
ADN -> vue, popup pour éditer, liste
Linkedin -> interface partielle
Qonto -> edition directe pas de vue

## Concepts
Liste (soit table, soit liste)
Formulaire d'édition
Et des petits champs par-ci par la

## Snowpact stance
On va faire un BO avec table, formulaire dans la même page 
=> économie de code
=> budget simple
=> UX passable
=> UI passable

## Composants
shadcn
abstraction vs modification (philosopghie shadcn, exemple button)
(cercle abstraction => dev junior non, confirmé oui, expert => non car ca arrive trop rarement, exemple avec emir)
customisation css avec tailwind
modification direct
process d'update : c'est rare, si on passe dans un nouveau projet, on prends le temps d'update les composants, mais en regardant a ne pas perdre les props (button qui a du loading): on a 2 lib : shadcn et extended

## archi composant
Peu d'atoms a créer
Molecules => plus compliqué
Organismes => scaff, form, ou datatable
Nuclei => générateur (plus tard)

## Exemple page
Montrer simplicité page

## Concept Table
Get all
des actions (delete, changement de statut...)
Ouverture de fiche
Action tri, sort... => JS, 10k-20k c'est passable
et le jour ou on a 10k => ServerDataTable, qui lui doit gérer de la pagination

## Concept de confirmation
Provider obligé
Sinon on doit gérer des states

## Concept form
Création nue
Schéma => couplage avec zod
gestion d'erreur (on laisse zod)
initial Value
fetch Iniaitl Value
submit (edit or create)
gestion d'erreur API


## i18n

## Présentation Magics


## Dépendance
RHF
Zod
TanstackQuery
shadcn
tailwind
react-i18next
