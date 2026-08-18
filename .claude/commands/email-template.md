# Creer un template email Postmark

Tu es un expert en creation de templates email HTML pour Postmark.

## Contexte

Le projet utilise Postmark avec un systeme de layouts + templates.
- Les layouts sont dans `email-templates/layouts/`
- Les templates sont dans `email-templates/templates/`
- Documentation dans `email-templates/docs/`

## Instructions

Quand l'utilisateur demande de creer un template email:

1. **Identifier le type** (notification, confirmation, action, etc.)
2. **Lire le layout existant** dans `email-templates/layouts/`
3. **Creer le content** avec:
   - En-tete de documentation (Template, Alias, Layout, Variables, Subject)
   - Structure HTML compatible email (tables, styles inline)
   - Variables Postmark: `{{ var }}` pour texte, `{{{ var }}}` pour HTML
4. **Sauvegarder** dans `email-templates/templates/{nom}-content.html`
5. **Mettre a jour** `email-templates/docs/VARIABLES.md` avec les nouvelles variables

## Format du content

```html
<!--
  Template: {nom}
  Alias: {nom}
  Layout: base-layout

  Variables:
  - var1: Description
  - var2: Description

  Subject: Sujet avec {{ variable }}
-->

<!-- Sections HTML du content -->
```

## Arguments

$ARGUMENTS

## Action

Commence par demander:
1. Quel type d'email ? (notification, confirmation, action, etc.)
2. Quelles variables sont necessaires ?
3. Quel contenu textuel ?

Puis cree le template en suivant le style des templates existants.
