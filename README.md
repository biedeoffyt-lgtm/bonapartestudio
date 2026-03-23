# 🦅 Bonaparte Studio — Site Officiel

> *"Je ne joue pas. Je construis le jeu."*

Site officiel de **Bonaparte Studio**, studio de développement indépendant fondé par Aaron Thoué à Charleville-Mézières, France.

---

## 🗂 Structure du projet

```
bonapartestudio/
├── index.html          ← Accueil (warning + loading + hero + sections)
├── projects.html       ← Tous les projets avec filtres et modals
├── studio.html         ← À propos + timeline + compétences
├── blog.html           ← Devlogs et articles
├── contact.html        ← Formulaire + FAQ + liens
├── 404.html            ← Page d'erreur custom
├── css/
│   └── style.css       ← Styles globaux partagés
├── js/
│   └── main.js         ← Moteur partagé (cursor, stars, audio, utils)
└── README.md
```

---

## ✨ Fonctionnalités

### Expérience
- ⚠️ Écran d'avertissement officiel animé
- 🔄 Loading screen avec 6 indicateurs système
- 🎬 Intro cinématique style cinéma (barres noires)
- 🌟 Fond spatial 3D — 380 étoiles réactives à la souris
- 🎵 Audio engine WebAudio pur (zéro fichier externe)

### Interface
- 🔮 Curseur custom diamant doré avec inertie
- 💥 Explosion de particules dorées à chaque clic
- 🖥 HUD 4 coins (horloge, FPS, particules)
- 📱 Responsive mobile

### Pages
- 🏠 **Accueil** — Hero animé + projets + valeurs + CTA
- 🎮 **Projets** — 4 projets avec filtres + modals détaillés
- 🏛 **Studio** — Bio + compétences animées + timeline + stats
- 📝 **Blog** — 6 articles avec modals de lecture
- 📬 **Contact** — Formulaire complet + FAQ interactive
- 🔴 **404** — Page d'erreur custom animée

---

## 🚀 Déploiement GitHub Pages

1. Fork ou push ce repo sur GitHub
2. Aller dans **Settings → Pages**
3. Source : **Deploy from a branch** → `main` → `/ (root)`
4. Le site sera disponible sur `https://[username].github.io/bonapartestudio/`

### Optionnel — Domaine custom
1. Acheter un domaine (ex: bonapartestudio.fr)
2. Dans Settings → Pages → Custom domain
3. Ajouter les DNS chez votre registrar

---

## 🛠 Technologies

| Technologie | Usage |
|---|---|
| HTML5 | Structure de toutes les pages |
| CSS3 | Animations, transitions, responsive |
| Vanilla JavaScript | Logique, interactions, audio |
| WebAudio API | Moteur sonore complet sans fichiers |
| Canvas 2D | Fond spatial 3D animé |
| Google Fonts | Cinzel, Cinzel Decorative, EB Garamond |

---

## 📌 Personnalisation rapide

### Changer les infos de contact
→ Modifier `contact.html` — section `.contact-link-item`

### Ajouter un projet
→ Dans `projects.html`, dupliquer un `.proj-card-full` et ajouter une entrée dans `modalData`

### Ajouter un article de blog
→ Dans `blog.html`, dupliquer un `.blog-card` et ajouter une entrée dans `articles`

### Modifier les sons
→ Dans `js/main.js`, section `window.BS` — modifier les fréquences et durées

---

## 📄 Licence

© 2025 Bonaparte Studio — Aaron Thoué  
Charleville-Mézières, Ardennes, France  
Tous droits réservés.

---

*Vive la République, Vive la France 🇫🇷*
