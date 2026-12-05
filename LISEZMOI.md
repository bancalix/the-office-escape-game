# The Office — application compagnon

## Les fichiers

| Fichier | Rôle | À modifier ? |
|---|---|---|
| `data.js` | **Tous** les textes, numéros, indices et réponses (hash) | ✅ oui, c'est fait pour |
| `outil.html` | Calcule le hash d'une nouvelle réponse et vérifie data.js | non (outil) |
| `img/gelee.jpg` | Photo de la machine 12 (remplaçable par une image du même nom) | ✅ si tu veux |
| `sw.js` | Mode hors connexion : **augmenter `VERSION`** après chaque mise à jour | juste le numéro |
| `index.html`, `style.css`, `app.js`, `sha256.js`, `manifest.webmanifest`, `icons/` | Le code | non |

### Changer une réponse
1. Ouvre `outil.html` dans ton navigateur (double-clic).
2. Choisis le type, tape la réponse, copie le hash.
3. Dans `data.js`, remplace l'ancien hash (entre guillemets) par le nouveau.
4. Toujours dans `outil.html`, la zone « Vérifier data.js » permet de contrôler (format `type = réponse`).

---

## 1. Tester en local et sur l'iPhone par le Wi-Fi

L'ordinateur et l'iPhone doivent être sur **le même Wi-Fi**.

**Mac** — ouvre l'app « Terminal » et tape :
```
cd ~/Downloads/the-office-app
python3 -m http.server 8000
```
Dans un **deuxième** Terminal, trouve l'adresse de ton Mac : `ipconfig getifaddr en0` (ex. `192.168.1.23`).

**Windows** — ouvre « Invite de commandes » :
```
cd %USERPROFILE%\Downloads\the-office-app
py -m http.server 8000
```
Adresse : tape `ipconfig` et lis la ligne « Adresse IPv4 ».

- Sur l'ordinateur : ouvre `http://localhost:8000`
- Sur l'iPhone (Safari) : ouvre `http://192.168.1.23:8000` (avec ton adresse)
- Pour arrêter : `Ctrl + C` dans le Terminal.

> En test Wi-Fi, tout fonctionne **sauf le mode hors connexion** (Safari l'exige en HTTPS). Il marchera sur GitHub Pages.
> Si l'iPhone ne charge pas : autorise Python dans le pare-feu quand l'ordinateur le demande.

---

## 2. Mettre en ligne gratuitement sur GitHub Pages

1. **Créer un compte** sur https://github.com (bouton *Sign up*), puis valider l'e-mail.
2. **Créer un dépôt** : en haut à droite **+** → *New repository*.
   - *Repository name* : `the-office` (ce nom apparaîtra dans l'adresse)
   - Coche **Public** (GitHub Pages gratuit l'exige)
   - Clique *Create repository*.
3. **Envoyer les fichiers** : sur la page du dépôt, clique le lien *uploading an existing file*.
   - Ouvre le dossier `the-office-app` sur ton ordinateur, sélectionne **tout son contenu** (pas le dossier lui-même : `index.html` doit être à la racine) et glisse-le dans la page. Les sous-dossiers `img` et `icons` doivent apparaître.
   - En bas, clique **Commit changes**.
4. **Activer Pages** : onglet **Settings** → menu de gauche **Pages** →
   *Source* : *Deploy from a branch* ; *Branch* : `main`, dossier `/ (root)` → **Save**.
5. Attends 1 à 2 minutes et recharge la page *Pages* : l'adresse s'affiche, du type
   `https://ton-pseudo.github.io/the-office/`.

**Mettre à jour plus tard** : modifie `data.js`, augmente `VERSION` dans `sw.js` (ex. `theoffice-v2`), puis dans le dépôt : *Add file* → *Upload files* → glisse les fichiers modifiés → *Commit changes*. Sur l'iPhone, ouvre l'appli avec Internet deux fois pour récupérer la nouvelle version.

> ⚠️ Un site GitHub Pages est **public** : quiconque a l'adresse peut l'ouvrir, et le code (donc les indices, lisibles dans data.js) est visible. Les réponses, elles, sont protégées par les hash.

---

## 3. Ajouter l'appli à l'écran d'accueil de l'iPhone

1. Ouvre l'adresse GitHub Pages dans **Safari** (pas Chrome).
2. Touche le bouton **Partager** (carré avec une flèche vers le haut).
3. Fais défiler et choisis **Sur l'écran d'accueil**.
4. Vérifie le nom « The Office » → **Ajouter**.
5. Lance l'appli depuis l'icône (elle s'ouvre en plein écran), puis laisse-la ouverte quelques secondes avec Internet : elle est ensuite utilisable **hors connexion**.

### Bon à savoir pendant la partie
- La partie est sauvegardée en continu : si Safari se ferme, rouvre l'appli et touche **Reprendre**. Le chrono continue de tourner pendant la fermeture (sauf en Pause).
- **Nouvelle partie** efface la partie en cours (avec confirmation).
- Le bouton **Pénalité** sert aux cartes erreur.
