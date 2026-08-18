# Variables des templates Postmark

## AHI

### tax-receipt (Recu Fiscal)
| Variable | Type | Description |
|----------|------|-------------|
| `name` | string | Nom du donateur |
| `donationAmount` | string | Montant formate (ex: "50,00 EUR") |
| `taxReceiptId` | string | ID du recu fiscal |

### contact-benevole (Contact)
| Variable | Type | Description |
|----------|------|-------------|
| `title` | string | Sujet du message |
| `name` | string | Nom de l'expediteur |
| `message` | HTML | Contenu du message (triple moustache) |

## IsraVoyages

### share-travel (Partage de voyage)
| Variable | Type | Description |
|----------|------|-------------|
| `travelerName` | string | Nom du voyageur qui partage |
| `travelName` | string | Nom court du voyage (pour le bouton) |
| `travelTitle` | string | Titre complet du voyage |
| `startDate` | string | Date de debut |
| `endDate` | string | Date de fin |
| `travelUrl` | string | URL vers la page du voyage |

### reservation-confirmation (Confirmation reservation - utilisateur existant)
| Variable | Type | Description |
|----------|------|-------------|
| `firstName` | string | Prenom du client |
| `travelTitle` | string | Titre du voyage reserve |
| `reservationId` | string | Reference de la reservation |
| `totalPrice` | string | Montant total formate (ex: "1 500,00 EUR") |
| `accountUrl` | string | URL vers l'espace client |

### reservation-welcome (Bienvenue + reservation - nouvel utilisateur)
| Variable | Type | Description |
|----------|------|-------------|
| `firstName` | string | Prenom du client |
| `travelTitle` | string | Titre du voyage reserve |
| `reservationId` | string | Reference de la reservation |
| `totalPrice` | string | Montant total formate (ex: "1 500,00 EUR") |
| `setPasswordUrl` | string | URL pour definir le mot de passe (avec token) |

### reservation-cancellation (Annulation de reservation)
| Variable | Type | Description |
|----------|------|-------------|
| `firstName` | string | Prenom du client |
| `travelTitle` | string | Titre du voyage annule |
| `reservationId` | string | Reference de la reservation |
| `refundedAmount` | string | Montant rembourse formate (ex: "800,00 EUR") - optionnel |
| `cancellationReason` | string | Raison de l'annulation - optionnel |
| `accountUrl` | string | URL vers l'espace client |

## Feedboost

### reset-password (Reinitialisation mot de passe)
| Variable | Type | Description |
|----------|------|-------------|
| `resetPasswordUrl` | string | URL avec token |

### validate-account (Validation compte)
| Variable | Type | Description |
|----------|------|-------------|
| `validateAccountUrl` | string | URL avec token |

### invitation (Invitation admin)
| Variable | Type | Description |
|----------|------|-------------|
| `registrationUrl` | string | URL avec invitationId |
