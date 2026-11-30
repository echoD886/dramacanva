<p align="center"><img src="public/brand/logo.png" width="76" alt="Logo DramaCanvas" /></p>

# DramaCanvas

**Une interface open source pour la création de films avec l’IA, les séries courtes et la narration visuelle.**

Ce projet open source reconnaît la [communauté LINUX DO](https://linux.do/).

[Essayer DramaCanvas](https://dramacanva.com/) · [Intégration API](docs/api.md) · [Périmètre du dépôt](docs/scope.md)

[English](README.md) · [简体中文](README.zh-CN.md) · Français · [日本語](README.ja.md)

## Communauté

Scannez le code QR avec WeChat pour rejoindre le groupe **dramacanva交流群**. Ce code est valable jusqu’au 7 décembre 2026.

<img src="docs/assets/wechat-group.png" width="360" alt="Code QR WeChat du groupe de discussion dramacanva" />

![DramaCanvas — Du récit à l’écran](docs/assets/cover.png)

DramaCanvas réunit la préparation d’histoires, un canevas infini et des compétences créatives réutilisables dans un même espace de travail. Ce dépôt partage une sélection de pages et de composants du produit pour étudier leur fonctionnement, créer vos propres outils ou connecter votre backend.

**Il s’agit d’un aperçu du frontend, pas du service hébergé complet.** La version locale utilise des données de démonstration isolées. Elle ne fournit ni génération réelle par IA, ni comptes cloud, ni paiements, ni stockage serveur. Le produit complet est accessible sur [dramacanva.com](https://dramacanva.com/).

## Que peut-on faire sur DramaCanvas ?

Sur [dramacanva.com](https://dramacanva.com/), vous pouvez développer une histoire en projet de série courte, préparer les personnages et les plans du storyboard, générer des images et des séquences vidéo avec des modèles d’IA, puis organiser vos éléments sur un canevas infini. Les compétences créatives et les modèles vidéo permettent de réutiliser des méthodes de travail pour des séries courtes, des courts métrages, des clips musicaux et d’autres récits visuels. Les options de génération disponibles dépendent du modèle et de votre compte.

**[Ouvrir l’espace de création en ligne →](https://dramacanva.com/)**

## À découvrir

| Espace | Contenu disponible |
| --- | --- |
| Accueil | Mise en page, points d’entrée créatifs et exemples fictifs |
| Séries courtes | Navigation des projets et interface de création d’histoires |
| Canevas | Espace visuel, composants de nœuds et code d’édition |
| Compétences | Catalogue multilingue et pages de présentation |
| Modèles vidéo | Navigation et formulaires de paramètres de génération |
| Outils | Boîte à outils, interface de bibliothèque de médias et pages publiques sélectionnées |

Les médias originaux et les projets réels ne sont pas distribués. Certaines pages restent vides en l’absence de données serveur. Product Studio et la page À propos sont exclus de cette version.

## Démarrage rapide

Prérequis : Node.js 22.12+ et Bun 1.3+.

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

Ouvrez **http://127.0.0.1:5173**. Aucun compte, aucune clé API et aucun backend ne sont nécessaires.

```bash
bun run build
bun run preview
bun run typecheck
bun run test
bun run audit:public
```

L’aperçu de production est disponible sur **http://127.0.0.1:4173**. Les actions nécessitant un serveur renvoient une erreur explicite ; elles ne simulent pas une génération réussie.

## Connecter votre backend

Les types TypeScript des requêtes et réponses sont inclus. Le [guide d’intégration](docs/api.md) décrit les entrées des projets, compétences, modèles et tâches, ainsi que le transport de démonstration à remplacer.

Conservez les clés des fournisseurs côté serveur. L’authentification, les autorisations, le stockage et l’exécution des tâches restent à implémenter. Cette version ne se connecte pas à l’API du service DramaCanvas.

## Langues et référencement

L’anglais est la langue par défaut. Le README existe aussi en chinois, français et japonais. Le contenu public existant couvre l’anglais, le chinois simplifié et traditionnel, le japonais, le coréen, l’espagnol et le portugais, selon les pages. Ce README français ne signifie pas que toute l’application est traduite en français.

Le code comprend des outils pour les titres, descriptions, URL canoniques, variantes linguistiques et données structurées des compétences, FAQ et procédures. L’aperçu local est en **noindex**. Le prérendu, la soumission des sitemaps et les outils de mesure du site hébergé ne sont pas inclus. Consultez les [notes SEO](docs/seo.md) avant un déploiement.

## Questions fréquentes

### Comment transformer un roman ou un scénario en série courte avec l’IA ?

Commencez par une scène : identifiez les personnages, l’action et les dialogues, puis préparez les plans avant de générer les médias. DramaCanvas réunit projets, storyboards et outils de génération d’images et de vidéos. Le [guide de création de séries courtes](https://dramacanva.com/blog/ai-short-drama-workflow) présente le parcours sur le service en ligne.

### Comment garder des personnages cohérents d’un plan à l’autre ?

Définissez des images de référence et réutilisez-les pour les différents plans. Conservez les indications d’apparence, de vêtements et de décor sur le canevas. Vérifiez chaque résultat : les références orientent la génération, mais la cohérence dépend aussi du modèle et de vos choix.

### Peut-on créer une vidéo IA à partir d’une seule photo ?

Le catalogue en ligne de [modèles vidéo IA](https://dramacanva.com/ai-video-templates) propose des créations à partir de photos. Choisissez un modèle, vérifiez les éléments requis et importez une photo adaptée. Ce dépôt inclut les interfaces, mais pas le service de génération ni les médias originaux des modèles.

### Est-ce un générateur complet de séries courtes IA à héberger soi-même ?

Vous pouvez exécuter et adapter le frontend. La génération, les comptes, la facturation et le stockage cloud nécessitent votre backend. Suivez le démarrage rapide pour explorer les interfaces, ou [essayez le produit en ligne](https://dramacanva.com/) pour utiliser le parcours connecté.

### Où trouver du code React pour un storyboard IA ou un canevas infini ?

Consultez [`src/pages/canvas`](src/pages/canvas), [`src/components/canvas`](src/components/canvas) et [`src/pages/drama`](src/pages/drama). Ils contiennent les interfaces de canevas, de nœuds et de création d’histoires sélectionnées pour cette version. Le [guide API](docs/api.md) précise le périmètre d’intégration.

### Le dépôt donne-t-il accès à des projets privés ou à des clés API ?

Non. Il utilise des exemples fictifs et des réponses de démonstration isolées. Il ne contient ni export de comptes de production ni historique du dépôt privé. Utilisez vos données et votre backend, et ne publiez pas de clés ou de médias privés dans les issues.

## Organisation du projet

Les pages se trouvent dans `src/pages/`, les composants partagés dans `src/components/`, le contenu public dans `src/content/` et les traductions dans `src/i18n/`. `src/services/api/` contient les contrats et clients API ; `src/demo/` fournit les données isolées. `public/` contient le logo et l’image de remplacement, et `docs/` les guides d’intégration et de référencement.

Technologies : React, TypeScript, Vite, Ant Design, Tailwind CSS et Zustand.

## Contributions et licence

Les corrections, traductions et améliorations de documentation sont les bienvenues. Indiquez la page, les étapes de reproduction et le résultat attendu. Utilisez des exemples fictifs ; ne publiez ni données de compte, ni prompts privés, ni clés, ni médias personnels. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

Le code est distribué sous [licence MIT](LICENSE). Ce projet s’appuie sur Open AI Canvas et Infinite Canvas ; leurs mentions sont conservées dans [NOTICE](NOTICE). Les dépendances conservent leurs licences. Le nom et le logo DramaCanvas identifient le projet sans cautionner les projets dérivés.
