# ENP — Prototype interactif Lot 1 (Maquette React + Vite)

Maquette interactive couvrant le **Lot 1 complet** de la plateforme numérique unique et modulaire de gestion de la scolarité de l’**École Nationale Polytechnique (ENP)** — campus de **Lomé** et de **Kara**.

## Charte visuelle (extraite du logo officiel ENP)

| Token | Code Hex | Usage |
|---|---|---|
| Blanc institutionnel | `#FFFFFF` | Fond dominant, cartes, en-têtes |
| Surface douce | `#F7F9FB` | Fonds de sections, lignes alternées |
| Bleu Nuit ENP | `#0B2545` (`#071A32`) | Titres, actions principales, pied de page, carte étudiante |
| Sarcelle ENP | `#008080` (`#14A09C` sur fond sombre) | États actifs, CTAs, progression, badges QR |
| Bordure fine | `#E2E8F0` | Séparateurs discrets |

Police : **Plus Jakarta Sans** + **DM Mono** (matricules, références, reçus, audit).

## Portails inclus dans le prototype

1. **Portail Public (`concours.enp.tg`)** : sessions ouvertes, offre exacte Lomé & Kara (§1.1 du CdC v02), inscription/connexion, formulaire de candidature en 4 étapes avec sauvegarde auto locale (`TEC-08`), dépôt de pièces, suivi, paiement simulé (Mixx by Yas / TMoney, Flooz, carte, banque), convocation QR, **bascule sans ressaisie (`CON-18`)**.
2. **ENT Étudiant (`ent.enp.tg`)** : tableau de bord personnalisé, dossier personnel, inscription administrative + carte étudiante QR, inscription pédagogique (contrôle prérequis, capacités, plafond 30 crédits, groupes TD/TP), situation financière & reçus, demandes de documents & certificat QR, emploi du temps, aperçu modulaire Lot 2.
3. **Back-office Agent (`admin.enp.tg`)** : sélecteur de profil, cloisonnement multi-campus (`SEC-10`), porte 2FA simulable (`SEC-07`), tableau de bord avec graphiques Recharts, file d’instruction Concours + guichet assisté (`CON-04`), **simulateur interactif de seuils et quotas (`CON-08`)**, validation des inscriptions, rapprochement des paiements + export CSV, journal d’audit live (`SOC-09`).
4. **Vérification QR publique (`verif.enp.tg`)** : contrôle d’authenticité des actes émis (valide / révoqué / introuvable — `SCO-05`).

> **Note** : toutes les données présentées sont strictement factices (`SEC-14`).

## Lancer localement

```bash
npm install
npm run dev
```

Build de production :

```bash
npm run build
npm run preview
```
