# Email Templates Postmark - Feedboost

Ce dossier contient les templates email pour Postmark, organises par marque (AHI, IsraVoyages, Feedboost).

## Structure

```
email-templates/
├── layouts/           # Layouts de base (header + footer)
│   ├── ahi-base-layout.html
│   ├── isravoyages-base-layout.html
│   └── feedboost-base-layout.html
├── templates/         # Contenus specifiques
│   ├── tax-receipt-content.html
│   ├── contact-benevole-content.html
│   ├── share-travel-content.html
│   └── feedboost-*.html
├── images/           # Assets images (uploadees sur GCS)
└── docs/             # Documentation
```

## Marques et couleurs

| Marque | Couleur principale | Footer |
|--------|-------------------|--------|
| AHI | `#4b90cb` (bleu) | Logos AHI + Feedboost, adresse, socials |
| IsraVoyages | `#317a54` (vert) | Logo IsraVoyages + Feedboost, adresse, socials |
| Feedboost | `#CF201A` (rouge) | Logo Feedboost seul, simple |

## Syntaxe Postmark

### Variables
```html
{{ variable }}      <!-- Texte echappe (securise) -->
{{{ variable }}}    <!-- HTML brut (pour contenu riche) -->
```

### Layout + Content
Dans Postmark, creer un **Layout** puis des **Templates** qui utilisent ce layout.

Le placeholder `{{{ @content }}}` dans le layout sera remplace par le contenu du template.

## Creer un nouveau template

### 1. Choisir le layout
- `ahi-base-layout` : Pour les emails AHI (dons, contacts)
- `isravoyages-base-layout` : Pour les emails IsraVoyages (voyages)
- `feedboost-base-layout` : Pour les emails admin Feedboost (auth, invitations)

### 2. Structure du content
```html
<!--
  Template: nom-du-template
  Alias: nom-du-template
  Layout: xxx-base-layout

  Variables:
  - var1: Description
  - var2: Description

  Subject: Sujet de l'email avec {{ variable }}
-->

<!-- Content HTML ici -->
```

### 3. Elements communs

#### Titre
```html
<div style="font-family:Arial,sans-serif;font-size:22px;font-weight:bold;line-height:32px;text-align:left;color:#2D3428;">
  Titre de l'email
</div>
```

#### Paragraphe
```html
<div style="font-family:Arial,sans-serif;font-size:16px;line-height:24px;text-align:left;color:#2D3428;">
  Contenu du paragraphe.
</div>
```

#### Bouton (adapter la couleur selon la marque)
```html
<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:separate;line-height:100%;">
  <tbody>
    <tr>
      <td align="center" bgcolor="#CF201A" role="presentation" style="border:none;border-radius:5px;cursor:auto;mso-padding-alt:12px 30px;background:#CF201A;" valign="middle">
        <a href="{{ url }}" rel="noopener" style="display:inline-block;background:#CF201A;color:#ffffff;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;line-height:120%;margin:0;text-decoration:none;text-transform:none;padding:12px 30px;mso-padding-alt:0px;border-radius:5px;" target="_blank">
          Texte du bouton
        </a>
      </td>
    </tr>
  </tbody>
</table>
```

## Upload des images sur GCS

```bash
# AHI
gcloud storage cp images/logo-ahi.png gs://feedboost-media/email-assets/ahi/

# IsraVoyages
gcloud storage cp images/logo-isravoyages.png gs://feedboost-media/email-assets/isravoyages/

# Les images sont accessibles via:
# https://storage.googleapis.com/feedboost-media/email-assets/{marque}/{image}.png
```

## Deploiement sur Postmark

1. Aller sur https://account.postmarkapp.com/
2. Selectionner le serveur
3. **Templates** > **Layouts** > Creer le layout
4. **Templates** > **New Template** > Selectionner le layout > Coller le content
5. Noter l'ID du template pour le code backend

## IDs des templates actuels

| Template | ID Postmark |
|----------|-------------|
| AHI - Tax Receipt | `42354978` |
| AHI - Contact Benevole | `42358037` |
| IsraVoyages - Share Travel | `42361229` |
| Feedboost - Reset Password | `42365069` |
| Feedboost - Validate Account | `42365085` |
| Feedboost - Invitation | `42365054` |
