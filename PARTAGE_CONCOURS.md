# Partage de la maquette ENP (Portail Concours uniquement)

La version autonome **Concours uniquement** (`dist-concours/`) utilise des chemins relatifs (`./assets/...`) et fonctionne directement sur **GitHub Pages**, **Netlify Drop** ou en réseau local, sans inclure `ENT Étudiant`, `Back-office Agent` ni la barre de démonstration.

## Option 1 (recommandée, sans installer Git) : GitHub Pages par téléversement
1. Sur GitHub, cliquez sur **New repository** (ex. `enp-concours-maquette`, visibilité **Public**).
2. Cliquez sur **uploading an existing file**.
3. Glissez **le contenu** de `C:\Users\39lig\.gemini\antigravity\scratch\enp-maquette\dist-concours\` (`index.html`, `.nojekyll` et le dossier `assets/`) puis cliquez sur **Commit changes**.
4. Ouvrez **Settings > Pages**. Sous **Build and deployment**, choisissez **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
5. Après ~1 minute, votre lien consultable directement par l’équipe apparaît :
   `https://<votre-pseudo>.github.io/enp-concours-maquette/`

## Option 2 (mise à jour automatique) : Dépôt complet + GitHub Actions
Si vous installez Git (`https://git-scm.com/download/win`) et poussez le dossier source `enp-maquette` sur la branche `main` d’un dépôt GitHub :
1. Ouvrez **Settings > Pages > Source : GitHub Actions**.
2. Le workflow `.github/workflows/deploy-concours.yml` compile automatiquement la version **Concours uniquement** et publie le lien à chaque `git push`.

## Option 3 : Sans compte GitHub (lien en 1 minute)
Glissez-déposez `enp-maquette-concours.zip` sur [Netlify Drop](https://app.netlify.com/drop) pour obtenir un lien HTTPS immédiat.

## Compte de test inclus (données factices)
- **Suivi de dossier admis** : `koffi.mensah@exemple.tg` (mot de passe prérempli).
- **Réinitialiser la démo** : lien discret en bas de page (`Réinitialiser l’aperçu`).

## Régénérer après une modification

```powershell
npm.cmd run build:concours
```
