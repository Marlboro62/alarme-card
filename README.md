<p align="center">
  <img src="https://raw.githubusercontent.com/Marlboro62/alarme-card/main/images/icon-256.png" alt="Carte Alarme" width="160">
</p>

<p>
  ☕ <strong>Si cette carte vous est utile, vous pouvez soutenir le projet :</strong>
</p>

<div style="white-space: nowrap; line-height: 0;">
  <a
    href="https://www.buymeacoffee.com/Marlboro62"
    target="_blank"
    rel="noopener noreferrer"
    style="display: inline-block; text-decoration: none; vertical-align: middle;"
  ><img
    src="https://img.buymeacoffee.com/button-api/?text=Offrir%20un%20caf%C3%A9&emoji=%E2%98%95&slug=Marlboro62&button_colour=FF5F5F&font_colour=ffffff&font_family=Cookie&outline_colour=000000&coffee_colour=FFDD00"
    alt="Offrir un café sur Buy Me a Coffee"
    height="45"
    style="display: block; border: 0;"
  ></a>&nbsp;&nbsp;<a
    href="https://ko-fi.com/M4M2QL45X"
    target="_blank"
    rel="noopener noreferrer"
    style="display: inline-block; text-decoration: none; vertical-align: middle;"
  ><img
    src="https://storage.ko-fi.com/cdn/kofi6.png?v=6"
    alt="Soutenir le projet sur Ko-fi"
    height="45"
    style="display: block; border: 0;"
  ></a>
</div>

# Carte Alarme

[![Release](https://img.shields.io/github/v/release/Marlboro62/alarme-card)](https://github.com/Marlboro62/alarme-card/releases)
[![Marketplace Default](https://img.shields.io/badge/Marketplace-Default-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![Licence](https://img.shields.io/badge/licence-AGPL--3.0-blue.svg)](LICENSE)
[![Home Assistant 2024.1+](https://img.shields.io/badge/Home%20Assistant-2024.1%2B-41BDF5.svg)](https://www.home-assistant.io/)

Carte Lovelace qui résume un **système d'alarme** en un coup d'œil : état, armement, détecteurs, piles, centrale et derniers événements.

Elle fonctionne avec tout panneau `alarm_control_panel` de Home Assistant : **Ajax** avec l'intégration [Aegis](https://github.com/bvis/aegis-hass), [Alarmo](https://github.com/nielsfaber/alarmo), etc.

**🎮 [Essayer la démo en ligne](https://marlboro62.github.io/alarme-card/docs/demo.html)** : la vraie carte avec des données inventées, sans Home Assistant ni alarme.

| Désarmée | Armée | Alarme déclenchée |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/Marlboro62/alarme-card/main/images/desarmee.png" alt="Désarmée" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/alarme-card/main/images/armee.png" alt="Armée" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/alarme-card/main/images/declenchee.png" alt="Alarme déclenchée" width="300"> |

*Aperçus réalisés avec la démo et des valeurs fictives.*

## Ce que la carte affiche

- **État** : désarmée, armée (absent, présent, nuit, vacances, personnalisé), armement en cours, entrée détectée, déclenchée ou indisponible, avec depuis quand et par qui si l'intégration le fournit.
- **Compte à rebours** de sortie et d'entrée, si l'intégration donne sa durée (Aegis avec l'option « Show exit / entry delays as panel states », Alarmo).
- **Boutons d'armement** : seulement les modes acceptés par l'alarme.
- **Détecteurs** : ouvertures, mouvement, fumée / gaz / eau, chocs et alertes (vibration, inclinaison, contact externe), sabotage. Un clic sur une case donne la liste.
- **À surveiller** : ce qui est ouvert ou en alerte, les défauts, les détecteurs hors ligne, les piles faibles et les coupures de courant.
- **Centrale** : secteur et liaisons réseau. **Groupes** : état de chaque groupe Ajax.
- **Alertes** (facultatif) : boutons « Prévenir » et « Urgence », et état des alertes automatiques.
- **Derniers événements**, lus dans l'historique de Home Assistant.

## Sécurité

- Le **code d'alarme** se saisit sur un clavier masqué, seulement si l'alarme l'exige. Il est envoyé à Home Assistant puis effacé ; il s'efface aussi à l'annulation ou après 30 secondes. Il n'est **jamais** enregistré, et la carte refuse une configuration qui contient `code`.
- **Sans code**, désarmer demande **deux clics**. Armer avec une ouverture ouverte aussi : la carte la nomme avant.
- Si Home Assistant a déjà un **code par défaut** pour l'alarme, il l'ajoute lui-même : la carte ne demande que la confirmation.
- Si l'alarme est **indisponible**, la carte le dit et bloque les boutons, sans jamais la montrer désarmée.

> Cette carte affiche et commande votre alarme, elle ne la remplace pas. En cas de doute, fiez-vous à l'application ou au clavier de l'alarme.

## Installation

### Avec le Marketplace

La carte est dans le catalogue du Marketplace :

1. Ouvrez **Paramètres › Marketplace** et cherchez **Carte Alarme**.
2. Installez-la, puis rechargez la page (**Ctrl+F5**).
3. Ajoutez la **Carte Alarme** à un tableau de bord.

Avant Home Assistant 2026.11, le Marketplace s'appelait HACS : ouvrez **HACS** et cherchez **Carte Alarme**.

### Manuellement

1. Copiez `alarme-card.js` dans `/config/www/`.
2. **Paramètres › Tableaux de bord › Ressources** : ajoutez `/local/alarme-card.js`, type **Module JavaScript**.
3. Rechargez la page (**Ctrl+F5**), puis ajoutez la **Carte Alarme** à un tableau de bord.

## Configuration

Le plus simple est l'**éditeur visuel**. Avec Ajax (Aegis), le panneau suffit :

```yaml
type: custom:alarme-card
entity: alarm_control_panel.maison
```

Avec une alarme dont les détecteurs viennent d'autres intégrations (Alarmo, par exemple), choisissez-les :

```yaml
type: custom:alarme-card
entity: alarm_control_panel.alarmo
sensors:
  - binary_sensor.porte_entree
  - binary_sensor.mouvement_salon
  - binary_sensor.fumee_cuisine
```

| Option | Rôle | Par défaut |
| --- | --- | --- |
| `entity` | Panneau d'alarme (`alarm_control_panel`) | — |
| `title`, `icon` | Titre et icône de l'en-tête | `Alarme` |
| `sensors` | Détecteurs suivis (`binary_sensor`), classés d'après leur `device_class` | ceux liés à la centrale |
| `exclude` | Entités à ignorer | — |
| `hub_entities` | Entités de la centrale à ajouter (secteur, réseau) | automatique |
| `batteries` | Piles à ajouter à celles des détecteurs | automatique |
| `event_entity` | Entité d'événements de l'alarme | automatique (Aegis) |
| `battery_warn` | Pile faible à partir de … % | `20` |
| `hide_modes` | Boutons à masquer : `armed_away`, `armed_home`, `armed_night`, `armed_vacation`, `armed_custom_bypass` | — |
| `notify` | Appareils du bouton « Prévenir » (actions `notify.…`) | — |
| `alert_automation` | Automatisation du bouton « Urgence » | — |
| `show_modes`, `show_alerts`, `show_groups`, `show_sensors`, `show_watch`, `show_hub`, `show_events` | Afficher les sections | `true` |
| `max_events`, `event_days` | Événements affichés (20 au plus), jours d'historique lus (30 au plus) | `5`, `7` |
| `theme` | `v2` (bleu nuit), `auto` (clair si Home Assistant est en clair), `ha` (thème de Home Assistant) | `v2` |
| `language` | `auto`, `fr` ou `en` | `auto` |
| `text_size` | Taille du texte en % | `100` |

## Alertes sur téléphone, tablette et par SMS

Une carte ne fonctionne que lorsqu'elle est affichée. Les alertes automatiques viennent donc d'une **automatisation** de Home Assistant, fournie prête à importer :

[![Importer l'automatisation](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FMarlboro62%2Falarme-card%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Falarme_alertes.yaml)

1. Importez le modèle, créez l'automatisation, puis choisissez l'alarme et les appareils qui ont l'application Home Assistant.
2. Avec un modem 3G/4G, indiquez son action SMS (par exemple `notify.huawei_lte`) et les numéros à prévenir.
3. Dans la carte, choisissez cette automatisation et les appareils à prévenir :

```yaml
notify:
  - notify.mobile_app_mon_telephone
alert_automation: automation.alertes_alarme
```

| Alerte | Quand | Envoi |
| --- | --- | --- |
| **Urgente** | Alarme déclenchée, fumée, gaz ou fuite (détecteurs choisis), bouton « Urgence » | Notification qui sonne même en silencieux, et SMS si le modem est réglé |
| **Normale** | Alarme injoignable depuis 5 minutes ; armement et désarmement (au choix) | Notification simple |
| **Bouton « Prévenir »** | À la demande | État de l'alarme et ouvertures, aux appareils de `notify` |

- Les deux boutons demandent **deux appuis**. « Urgence » n'arme et ne désarme jamais l'alarme.
- **SMS** : il faut un modem ou un routeur à carte SIM que Home Assistant sait utiliser, comme [Huawei LTE](https://www.home-assistant.io/integrations/huawei_lte/) ou [Netgear LTE](https://www.home-assistant.io/integrations/netgear_lte/). La carte SIM de la centrale Ajax ne peut pas servir à cela.
- **Coupure de courant** : Home Assistant et le modem doivent être sur onduleur pour que le SMS parte. Sans Internet, les notifications n'arrivent pas hors de chez vous, mais le SMS peut partir.
- Sur iPhone, autorisez les **alertes critiques** pour l'application Home Assistant.
- **Faites un essai** après le réglage, puis de temps en temps : la carte confirme que l'alerte est lancée, pas qu'elle est reçue. Le bouton « Urgence » envoie de vraies alertes, SMS compris.

> Ces alertes complètent celles de l'alarme, elles ne remplacent ni l'application Ajax ni une télésurveillance.

## Bon à savoir

- **Ajax n'a qu'un mode partiel** : avec Aegis, « Présent » et « Nuit » font la même chose. Masquez l'un des deux avec `hide_modes: [armed_home]`.
- Aegis désactive par défaut certaines entités de la centrale (secteur, Ethernet, Wi-Fi) : activez-les pour les voir sur la carte.
- La **force du signal** des détecteurs n'est pas affichée : Aegis la désactive par défaut et la donne sans unité.

## Licence

AGPL-3.0, © 2026 Marlboro62.
