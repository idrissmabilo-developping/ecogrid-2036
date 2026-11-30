# EcoGrid 2036

Prototype web de suivi énergétique, détection de pics de consommation, génération de recommandations et simulation d'impact carbone à l'horizon 2036, conçu pour le défi **Climat et énergie propre** (**Version 2036**).

## Problème résolu
Les écoles, petits bureaux et foyers subissent des pertes énergétiques liées aux équipements laissés actifs, aux pics mal répartis et au manque de visibilité sur l'empreinte carbone, dans des contextes où la connectivité internet peut être instable.

## Fonctionnalités clés
- **Tableau de bord interactif** : consommation totale (`kWh`), émissions estimées (`kg CO₂`), nombre de zones au-dessus du seuil et projection d'économies vers 2036.
- **Détection automatique des pics** : mise en évidence visuelle des zones dépassant le seuil configurable (`kWh`).
- **Moteur de recommandations** : conseils ciblés sur le délestage, le report vers les heures creuses et la sobriété d'usage.
- **Simulateur 2036** : ajustement du taux d'optimisation et du seuil d'alerte avec calcul immédiat des gains cumulés.
- **Résilience locale (`localStorage`) & export JSON** : fonctionnement immédiat hors ligne avec données d'exemple et export des relevés.

## Pile technique
- **Frontend** : HTML5, CSS3, JavaScript (ES6+), stockage local (`localStorage`).
- **Évolutions backend / base de données possibles** : PHP / Python, MySQL ou stockage JSON.

## Exécution rapide
Ouvrez simplement `index.html` dans un navigateur web moderne, ou lancez un serveur local :

```bash
npx serve .
