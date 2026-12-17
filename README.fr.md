<p align="center"><img src="public/brand/logo.png" width="76" alt="Logo DramaCanvas" /></p>

# DramaCanvas

**Des outils open source pour créer des storyboards avec l’IA et prévisualiser des plans en 3D.**

Ce projet open source reconnaît la [communauté LINUX DO](https://linux.do/).

[Backend de réalisation](backend/README.md) · [Essayer DramaCanvas](https://dramacanva.com/) · [Démarrage rapide](#démarrage-rapide) · [Guide API](docs/api.md)

[English](README.md) · [简体中文](README.zh-CN.md) · Français · [日本語](README.ja.md)

## Communauté

Scannez le code QR avec WeChat pour rejoindre le groupe **dramacanva交流群**. Ce code est valable jusqu’au 23 décembre 2026.

<img src="docs/assets/wechat-group.png" width="360" alt="Code QR WeChat du groupe de discussion dramacanva" />

![DramaCanvas — Du récit à l’écran](docs/assets/cover.png)

DramaCanvas réunit la préparation d’histoires, les storyboards, un canevas infini et des compétences créatives pour les films et les séries courtes avec l’IA.

Dans le navigateur, écrivez un scénario, modifiez les plans et composez une scène fixe dans World Engine. Exportez les images ou confiez le projet à un agent via [12 outils MCP](backend/README.md). Les comptes, le stockage cloud et la génération d’images et de vidéos sont disponibles sur [dramacanva.com](https://dramacanva.com/).

## Fonctionnalités

- **Canevas infini** : disposez textes, images, vidéos et sons, reliez les nœuds et organisez les plans.
- **Espace séries courtes** : préparez histoires, personnages et storyboards par projet.
- **Storyboard avec l’IA** — découpez votre scénario en plans avec votre modèle, puis ajustez les descriptions, les dialogues et les durées.
- **Espace de réalisation 3D** : explorez la composition, le cadrage et la chronologie des plans.
- **Agent** — demandez une modification précise, par exemple « Prolonge le deuxième plan à cinq secondes sans toucher aux autres. »
- **Compétences créatives** : parcourez des méthodes réutilisables pour les histoires et la création visuelle.
- **Modèles vidéo** : découvrez les pages de modèles et leurs formulaires.
- **Bibliothèque de médias** : parcourez et organisez les ressources créatives.

## Démarrage rapide

### Essayer un projet de trois plans

Avec Node.js 22.12 ou une version plus récente et npm, exécutez les commandes suivantes.

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
npm start
```

Le premier démarrage télécharge les dépendances, récupère Bun via npm si nécessaire et compile le site. Lancez `npm run verify` dans un autre terminal.

Ouvrez [l’exemple](http://127.0.0.1:4317/canvas?directorProject=sample) pour en créer une copie. Dans le storyboard, séparez les plans par une ligne vide (24 au maximum). Après [configuration du modèle](backend/README.md) et redémarrage, le bouton de génération envoie le scénario à votre fournisseur. Dans le menu du numéro de plan, créez un aperçu et réglez la caméra dans World Engine. Retrouvez vos brouillons dans [la liste des projets](http://127.0.0.1:4317/canvas) du même navigateur ou exportez un ZIP.

Les trois plans de *Last Train* montrent deux personnes sur un quai, la personne qui parle et une valise à leurs pieds. Décompressez le ZIP exporté et ouvrez `storyboard.html` pour consulter ou imprimer le storyboard illustré.

Vous pouvez demander à un assistant de suivre [AGENTS.md](AGENTS.md), de lancer et vérifier le projet, puis de vous donner le lien de l’exemple.

### Explorer le frontend de démonstration

Installez Node.js 22.12+ et Bun 1.3+, puis lancez :

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

Ouvrez **http://127.0.0.1:5173**. Aucun compte ni clé API n’est nécessaire pour explorer le frontend.

Pour compiler et prévisualiser :

```bash
bun run build
bun run preview
```

La prévisualisation est disponible sur **http://127.0.0.1:4173**.

## Connecter un backend

Le [guide API](docs/api.md) décrit les requêtes et réponses des projets, compétences, modèles et tâches de génération, ainsi que les points de connexion à votre service. Conservez les clés des fournisseurs de modèles côté serveur.

## Organisation du code

```text
backend/           API de réalisation, outils pour agents et exemples
src/pages/         Pages et routes
src/components/    Composants partagés, canevas et éditeurs
src/content/       Compétences et articles
src/i18n/          Traductions de l’interface
src/services/api/  Types et clients API
src/demo/          Données d’exemple
docs/              Documentation de développement
```

Technologies : React, TypeScript, Vite, Ant Design, Tailwind CSS et Zustand.

## Contribuer

Les rapports de bugs, améliorations de documentation et traductions sont les bienvenus. Pour un bug, indiquez la page, les étapes de reproduction et le résultat attendu. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence et remerciements

[Licence MIT](LICENSE). Ce frontend contient du code provenant d’Open AI Canvas et d’Infinite Canvas ; les auteurs sont mentionnés dans [NOTICE](NOTICE).
