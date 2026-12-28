/**
 * alarme-card — « Carte Alarme »
 *
 * Synthèse d'un système d'alarme : état, armement, détecteurs, points à surveiller, centrale et derniers
 * événements. Fonctionne avec tout panneau alarm_control_panel de Home Assistant (Ajax via Aegis, Alarmo…).
 *
 * type: custom:alarme-card
 * entity: alarm_control_panel.maison
 * notify: [notify.mobile_app_…], alert_automation: automation.…   (facultatif : boutons d'alerte)
 * sensors: [binary_sensor.porte_entree, …]   (facultatif : détectés seuls s'ils sont liés à la centrale)
 *
 * Le code d'alarme n'est jamais lu dans la configuration, ni enregistré, ni affiché : il est saisi sur la carte,
 * envoyé à Home Assistant, puis effacé.
 *
 * © 2026 Marlboro62.
 */
(() => {
const CARD_VERSION = "0.2.1";

/* ---------------------------------------------------------------- textes */

const TEXT = {
  fr: {
    title: "Alarme",
    s_disarmed: "Désarmée", s_armed_home: "Armée (présent)", s_armed_away: "Armée (absent)", s_armed_night: "Armée (nuit)",
    s_armed_vacation: "Armée (vacances)", s_armed_custom_bypass: "Armée (personnalisé)", s_arming: "Armement en cours",
    s_pending: "Entrée détectée", s_disarming: "Désarmement en cours", s_triggered: "Alarme déclenchée", s_unavailable: "Indisponible",
    m_disarmed: "Désarmer", m_armed_home: "Présent", m_armed_away: "Absent", m_armed_night: "Nuit", m_armed_vacation: "Vacances", m_armed_custom_bypass: "Personnalisé",
    confirm: "Confirmer", cancel: "Annuler", ok: "Valider", erase: "Effacer",
    confirm_disarm: "Appuyez encore pour désarmer.", confirm_open: "Ouvert : {list}. Appuyez encore pour armer quand même.",
    code_disarm: "Code pour désarmer", code_arm: "Code pour armer ({mode})", code_open: "Ouvert : {list}.", digits: "{n} chiffre(s) saisi(s)",
    code_empty: "Saisissez d'abord le code.", failed: "Commande refusée : {msg}", failed_short: "Commande refusée par Home Assistant.", sending: "Envoi de la commande…",
    by: "par {name}", now: "à l'instant", leave: "Sortez : il reste {n} s", enter: "Désarmez : il reste {n} s", leave0: "Sortez maintenant", enter0: "Désarmez maintenant",
    last: "Dernier état connu : {state}", unknown: "L'état réel de l'alarme est inconnu", missing: "Panneau d'alarme introuvable : {id}", choose: "Choisissez un panneau d'alarme dans l'éditeur de la carte.",
    sensors: "Détecteurs", watch: "À surveiller", hub: "Centrale", events: "Derniers événements", groups: "Groupes",
    g_opening: "Ouvertures", g_motion: "Mouvement", g_danger: "Fumée, gaz, eau", g_shock: "Chocs, alertes", g_tamper: "Sabotage",
    calm_opening: "fermées", calm_motion: "calme", calm_danger: "rien", calm_shock: "rien", calm_tamper: "aucun",
    act_opening: "{n} ouverte(s)", act_motion: "{n} actif(s)", act_danger: "{n} alerte(s)", act_shock: "{n} alerte(s)", act_tamper: "{n} alerte(s)",
    offline_n: "{n} hors ligne", offline: "Hors ligne", offline_many: "{n} détecteurs hors ligne",
    c_open: "Ouvert", c_closed: "Fermé", c_motion: "Mouvement", c_smoke: "Fumée", c_gas: "Gaz", c_carbon_monoxide: "Monoxyde de carbone", c_moisture: "Fuite d'eau", c_heat: "Chaleur anormale",
    c_shock: "Alerte", c_vibration: "Vibration", c_tilt: "Inclinaison", c_glass_break: "Bris de vitre", c_ext_alert: "Contact externe", c_wire_input_alert: "Entrée filaire", c_fire_alarm: "Incendie", c_lid: "Couvercle ouvert", c_drilling: "Perçage du boîtier", c_anti_mask: "Détecteur masqué", c_tamper: "Sabotage", c_problem: "Défaut", c_calm: "Rien à signaler",
    battery: "Pile faible", mains_off: "Sur batterie : coupure de courant", mains: "Secteur", malfunctions: "La centrale signale {n} défaut(s)",
    all_good: "Rien à signaler", more: "et {n} de plus", none: "Aucun détecteur lié à cette alarme : choisissez-les dans l'éditeur de la carte.",
    no_events: "Aucun événement sur {n} jours", events_error: "Historique indisponible", loading: "Lecture de l'historique…", restored: "rétabli",
    e_alarm: "Alarme intrusion", e_panic: "Bouton panique", e_fire: "Incendie", e_co_alarm: "Monoxyde de carbone", e_flood: "Fuite d'eau", e_glass_break: "Bris de vitre", e_tilt: "Inclinaison", e_vibration: "Vibration", e_tamper: "Sabotage",
    e_malfunction: "Défaut", e_battery_low: "Pile faible", e_connection_lost: "Connexion perdue", e_arm: "Armée", e_arm_night: "Armée (nuit)", e_disarm: "Désarmée", e_disarm_night: "Mode nuit désactivé",
    e_arm_failed: "Armement refusé", e_door_open: "Ouverture", e_motion: "Mouvement", e_doorbell_pressed: "Sonnette",
    alerts: "Alertes", a_notify: "Prévenir", a_urgent: "Urgence", confirm_notify: "Appuyez encore pour envoyer l'état de l'alarme à {n} appareil(s).", confirm_urgent: "Appuyez encore pour lancer l'alerte urgente.",
    sent_notify: "Notification transmise à Home Assistant.", sent_urgent: "Alerte urgente lancée dans Home Assistant.", failed_notify: "Notification non envoyée : {list}", failed_urgent: "Alerte urgente non lancée : {msg}",
    auto_on: "Alertes automatiques actives", auto_off: "Alertes automatiques désactivées", auto_missing: "Automatisation d'alerte introuvable ou indisponible", auto_last: "dernière : {when}", open_list: "Ouvert : {list}",
    code_config: "Le code d'alarme ne doit jamais être dans la configuration de la carte : retirez « code ». Il se saisit sur la carte.",
  },
  en: {
    title: "Alarm",
    s_disarmed: "Disarmed", s_armed_home: "Armed (home)", s_armed_away: "Armed (away)", s_armed_night: "Armed (night)",
    s_armed_vacation: "Armed (vacation)", s_armed_custom_bypass: "Armed (custom)", s_arming: "Arming",
    s_pending: "Entry detected", s_disarming: "Disarming", s_triggered: "Alarm triggered", s_unavailable: "Unavailable",
    m_disarmed: "Disarm", m_armed_home: "Home", m_armed_away: "Away", m_armed_night: "Night", m_armed_vacation: "Vacation", m_armed_custom_bypass: "Custom",
    confirm: "Confirm", cancel: "Cancel", ok: "Submit", erase: "Delete",
    confirm_disarm: "Press again to disarm.", confirm_open: "Open: {list}. Press again to arm anyway.",
    code_disarm: "Code to disarm", code_arm: "Code to arm ({mode})", code_open: "Open: {list}.", digits: "{n} digit(s) entered",
    code_empty: "Enter the code first.", failed: "Command refused: {msg}", failed_short: "Command refused by Home Assistant.", sending: "Sending the command…",
    by: "by {name}", now: "just now", leave: "Leave now: {n} s left", enter: "Disarm now: {n} s left", leave0: "Leave now", enter0: "Disarm now",
    last: "Last known state: {state}", unknown: "The real state of the alarm is unknown", missing: "Alarm panel not found: {id}", choose: "Choose an alarm panel in the card editor.",
    sensors: "Sensors", watch: "Needs attention", hub: "Hub", events: "Latest events", groups: "Groups",
    g_opening: "Openings", g_motion: "Motion", g_danger: "Smoke, gas, water", g_shock: "Shocks, alerts", g_tamper: "Tamper",
    calm_opening: "closed", calm_motion: "quiet", calm_danger: "none", calm_shock: "none", calm_tamper: "none",
    act_opening: "{n} open", act_motion: "{n} active", act_danger: "{n} alert(s)", act_shock: "{n} alert(s)", act_tamper: "{n} alert(s)",
    offline_n: "{n} offline", offline: "Offline", offline_many: "{n} sensors offline",
    c_open: "Open", c_closed: "Closed", c_motion: "Motion", c_smoke: "Smoke", c_gas: "Gas", c_carbon_monoxide: "Carbon monoxide", c_moisture: "Water leak", c_heat: "Abnormal heat",
    c_shock: "Alert", c_vibration: "Vibration", c_tilt: "Tilt", c_glass_break: "Glass break", c_ext_alert: "External contact", c_wire_input_alert: "Wired input", c_fire_alarm: "Fire", c_lid: "Lid open", c_drilling: "Case drilling", c_anti_mask: "Sensor masked", c_tamper: "Tamper", c_problem: "Problem", c_calm: "All clear",
    battery: "Low battery", mains_off: "On battery: power outage", mains: "Mains power", malfunctions: "The hub reports {n} malfunction(s)",
    all_good: "All clear", more: "and {n} more", none: "No sensor linked to this alarm: choose them in the card editor.",
    no_events: "No event in {n} days", events_error: "History unavailable", loading: "Reading the history…", restored: "restored",
    e_alarm: "Intrusion alarm", e_panic: "Panic button", e_fire: "Fire", e_co_alarm: "Carbon monoxide", e_flood: "Water leak", e_glass_break: "Glass break", e_tilt: "Tilt", e_vibration: "Vibration", e_tamper: "Tamper",
    e_malfunction: "Malfunction", e_battery_low: "Low battery", e_connection_lost: "Connection lost", e_arm: "Armed", e_arm_night: "Armed (night)", e_disarm: "Disarmed", e_disarm_night: "Night mode off",
    e_arm_failed: "Arming refused", e_door_open: "Opening", e_motion: "Motion", e_doorbell_pressed: "Doorbell",
    alerts: "Alerts", a_notify: "Notify", a_urgent: "Emergency", confirm_notify: "Press again to send the alarm state to {n} device(s).", confirm_urgent: "Press again to start the emergency alert.",
    sent_notify: "Notification handed to Home Assistant.", sent_urgent: "Emergency alert started in Home Assistant.", failed_notify: "Notification not sent: {list}", failed_urgent: "Emergency alert not started: {msg}",
    auto_on: "Automatic alerts on", auto_off: "Automatic alerts off", auto_missing: "Alert automation not found or unavailable", auto_last: "last: {when}", open_list: "Open: {list}",
    code_config: "The alarm code must never be in the card configuration: remove “code”. It is typed on the card.",
  },
};
/** Langue : option `language`, sinon celle de Home Assistant ; anglais pour les autres langues. */
const langOf = (config, hass) => {
  const wanted = config?.language && config.language !== "auto" ? config.language : hass?.locale?.language || hass?.language || "fr";
  return String(wanted).toLowerCase().startsWith("fr") ? "fr" : "en";
};
/** « (s) » : pluriel accordé au nombre {n}. */
const translate = (lang, key, vars = {}) => {
  let s = TEXT[lang][key] ?? key;
  if (vars.n !== undefined) s = s.replace(/\(s\)/g, vars.n > 1 ? "s" : "");
  return s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? "");
};

/* ------------------------------------------------------------- constantes */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Modes d'armement : bit de supported_features, action et icône (mêmes valeurs que Home Assistant). */
const MODES = {
  disarmed: { bit: 0, service: "alarm_disarm", icon: "mdi:shield-off-outline" },
  armed_away: { bit: 2, service: "alarm_arm_away", icon: "mdi:shield-lock" },
  armed_home: { bit: 1, service: "alarm_arm_home", icon: "mdi:shield-home" },
  armed_night: { bit: 4, service: "alarm_arm_night", icon: "mdi:shield-moon" },
  armed_vacation: { bit: 32, service: "alarm_arm_vacation", icon: "mdi:shield-airplane" },
  armed_custom_bypass: { bit: 16, service: "alarm_arm_custom_bypass", icon: "mdi:shield-half-full" },
};
const STATE_ICON = { arming: "mdi:shield-sync", pending: "mdi:shield-alert-outline", disarming: "mdi:shield-sync", triggered: "mdi:bell-ring", unavailable: "mdi:shield-remove-outline" };
const toneOf = (s) => (s === "triggered" ? "bad" : ["arming", "pending", "disarming"].includes(s) ? "warn" : s.startsWith("armed") ? "ok" : "idle");

/** Familles de détecteurs, d'après la device_class des binary_sensor. */
const GROUPS = {
  opening: { icon: "mdi:door", on: "mdi:door-open", classes: ["door", "window", "garage_door", "opening"] },
  motion: { icon: "mdi:motion-sensor", on: "mdi:motion-sensor", classes: ["motion", "occupancy", "presence"] },
  danger: { icon: "mdi:fire", on: "mdi:fire-alert", classes: ["smoke", "gas", "carbon_monoxide", "moisture", "heat"] },
  shock: { icon: "mdi:vibrate", on: "mdi:alert-octagon", classes: ["safety", "vibration"] },
  tamper: { icon: "mdi:shield-check-outline", on: "mdi:shield-alert", classes: ["tamper"] },
};
const groupOfClass = (dc) => Object.keys(GROUPS).find((g) => GROUPS[g].classes.includes(dc));
/** Aegis (Ajax) range l'incendie dans « safety » et l'inclinaison dans « tamper » : sa translation_key dit ce que c'est vraiment. */
const AEGIS_GROUP = { fire_alarm: "danger", tilt: "shock", vibration: "shock", glass_break: "shock", ext_alert: "shock", wire_input_alert: "shock", lid: "tamper", drilling: "tamper", anti_mask: "tamper" };
/** Plateformes partagées par des appareils sans rapport : jamais « tous les détecteurs de l'intégration ». */
const SHARED_PLATFORMS = new Set(["mqtt", "template", "manual", "manual_mqtt", "group", "demo", "zha", "zwave_js", "matter", "esphome", "homekit_controller", "alarmo", "tuya", "smartthings"]);

const EVENT_LOOK = {
  alarm: ["mdi:shield-alert", "bad"], panic: ["mdi:alarm-light", "bad"], fire: ["mdi:fire", "bad"], co_alarm: ["mdi:molecule-co", "bad"], flood: ["mdi:water-alert", "bad"], glass_break: ["mdi:window-shutter-alert", "bad"], tilt: ["mdi:angle-acute", "warn"], vibration: ["mdi:vibrate", "warn"],
  tamper: ["mdi:shield-alert", "warn"], malfunction: ["mdi:alert", "warn"], battery_low: ["mdi:battery-alert", "warn"], connection_lost: ["mdi:lan-disconnect", "warn"], arm_failed: ["mdi:shield-alert-outline", "warn"],
  arm: ["mdi:shield-lock", "ok"], arm_night: ["mdi:shield-moon", "ok"], disarm: ["mdi:shield-off-outline", "idle"], disarm_night: ["mdi:shield-off-outline", "idle"],
  door_open: ["mdi:door-open", "idle"], motion: ["mdi:motion-sensor", "idle"], doorbell_pressed: ["mdi:doorbell", "idle"],
};

const DEFAULTS = {
  title: "",
  battery_warn: 20,
  show_modes: true, show_alerts: true, show_sensors: true, show_watch: true, show_hub: true, show_groups: true, show_events: true,
  max_events: 5, event_days: 7,
  language: "auto", theme: "v2", text_size: 100,
};
const CODE_TIMEOUT = 30000; // code oublié à l'écran : effacé au bout de 30 s
const CONFIRM_TIMEOUT = 6000;

/** Actions notify proposées dans l'éditeur : téléphones et tablettes de l'application d'abord. */
const NOT_A_TARGET = ["send_message", "persistent_notification", "notify"];
const notifyActions = (hass) => Object.keys(hass?.services?.notify || {}).filter((n) => !NOT_A_TARGET.includes(n))
  .sort((a, b) => b.startsWith("mobile_app_") - a.startsWith("mobile_app_") || a.localeCompare(b)).map((n) => `notify.${n}`);

const isDead = (st) => !st || st.state === "unavailable" || st.state === "unknown" || st.state === "";
const asList = (v) => (Array.isArray(v) ? v : typeof v === "string" && v ? [v] : []);

/** v2 : bleu nuit ; auto : clair si Home Assistant est en clair ; ha : couleurs du thème Home Assistant. */
const themeClass = (theme, hass) => {
  const light = hass?.themes?.darkMode === false;
  if (theme === "ha") return `th-ha${light ? " light" : ""}`;
  if (theme === "auto") return `th-v2${light ? " light" : ""}`;
  return "th-v2";
};

/* ------------------------------------------------------------------ style */

const STYLE = `<style>
:host {
  --med-bg: #1a2434; --med-surface: #212d40; --med-line: #2f3d55;
  --med-text: #e7edf5; --med-muted: #8fa0b8; --med-green: #96d21f; --med-blue: #1d93e3;
  --al-ok: #5fcf8a; --al-warn: #f0a33a; --al-bad: #ff6b6b;
}
* { box-sizing: border-box; }
ha-card { display: block; background: var(--med-bg); color: var(--med-text); border: 1px solid var(--med-line); border-radius: 18px;
  overflow: hidden; padding: 0 12px 14px; font-variant-numeric: tabular-nums; container-type: inline-size; }
ha-card.st-bad { border-color: var(--al-bad); }
.ok { --c: var(--al-ok); } .warn { --c: var(--al-warn); } .bad { --c: var(--al-bad); } .idle { --c: var(--med-muted); }
header { display: flex; align-items: center; gap: 10px; padding: 16px 6px 12px; }
header ha-icon { --mdc-icon-size: 30px; color: var(--med-accent, var(--med-green)); flex: none; }
.title { font-size: 1.15rem; font-weight: 700; letter-spacing: .2px; overflow-wrap: anywhere; }
.hero { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 14px; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--c) 60%, transparent); background: color-mix(in srgb, var(--c) 12%, transparent); }
.hero > ha-icon { --mdc-icon-size: 38px; color: var(--c); flex: none; }
.hero div { min-width: 0; }
.big { font-size: 1.5rem; font-weight: 700; line-height: 1.2; color: var(--c); }
.hero.idle .big { color: var(--med-text); }
.sub { font-size: .82rem; color: var(--med-muted); margin-top: 3px; overflow-wrap: anywhere; }
.sub b { color: var(--med-text); }
.hero.bad > ha-icon { animation: al-pulse 1.1s ease-in-out infinite; }
@keyframes al-pulse { 50% { opacity: .35; } }
button { font: inherit; color: var(--med-text); background: var(--med-surface); border: 1px solid var(--med-line); border-radius: 12px; cursor: pointer; }
button:disabled { opacity: .45; cursor: not-allowed; }
:focus-visible { outline: 2px solid var(--med-accent, var(--med-blue)); outline-offset: 2px; }
.modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)); gap: 8px; margin-top: 10px; }
.modes button { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 58px; padding: 9px 3px; font-size: .77rem; font-weight: 600; }
.modes ha-icon { --mdc-icon-size: 22px; color: var(--med-muted); }
.modes button.on { border-color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
.modes button.on ha-icon { color: var(--c); }
.modes button.ask { border-color: var(--al-warn); } .modes button.ask ha-icon { color: var(--al-warn); }
.modes button.urgent { border-color: var(--al-bad); background: color-mix(in srgb, var(--al-bad) 22%, transparent); } .modes button.urgent ha-icon { color: var(--al-bad); }
.msg { margin: 8px 4px 0; font-size: .82rem; color: var(--al-warn); overflow-wrap: anywhere; } .msg.err { color: var(--al-bad); } .msg.done { color: var(--al-ok); }
.alerts button { flex-direction: row; justify-content: center; gap: 8px; min-height: 46px; font-size: .84rem; } .alerts { margin: 0 0 6px; }
.pad { margin-top: 10px; padding: 12px; border-radius: 14px; border: 1px solid var(--med-line); background: var(--med-surface); }
.pad-h { font-size: .86rem; font-weight: 600; text-align: center; }
.dots { height: 30px; line-height: 30px; text-align: center; font-size: 1.3rem; letter-spacing: 6px; overflow: hidden; }
.keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 280px; margin: 0 auto; }
.keys button { height: 46px; font-size: 1.1rem; font-weight: 600; background: var(--med-bg); --mdc-icon-size: 20px; }
.pad input { width: 100%; height: 44px; margin: 10px 0; padding: 0 12px; font: inherit; border-radius: 10px; border: 1px solid var(--med-line); background: var(--med-bg); color: var(--med-text); }
.pad-a { display: flex; gap: 8px; max-width: 280px; margin: 10px auto 0; }
.pad-a button { flex: 1; min-height: 42px; font-size: .86rem; font-weight: 600; background: var(--med-bg); }
.pad-a .go { border-color: var(--med-accent, var(--med-blue)); }
h3 { display: flex; align-items: center; gap: 6px; font-size: .86rem; font-weight: 600; margin: 16px 4px 8px; }
h3 ha-icon { --mdc-icon-size: 18px; color: var(--med-accent, var(--med-blue)); }
.tiles { display: flex; flex-wrap: wrap; gap: 8px; } .tiles > * { flex: 1 1 92px; min-width: 0; }
.tile { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 6px; text-align: center; font-size: .74rem; color: var(--med-muted); background: transparent; }
.tile ha-icon { --mdc-icon-size: 22px; } .tile b { color: var(--med-text); font-size: .86rem; }
.tile.ok ha-icon { color: var(--al-ok); }
.tile.warn, .tile.bad { border-color: var(--c); } .tile.warn ha-icon, .tile.warn b, .tile.bad ha-icon, .tile.bad b { color: var(--c); }
.tile[aria-expanded="true"] { background: var(--med-surface); }
.list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; } .tiles + .list { margin-top: 8px; }
.row { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 12px; border: 1px solid var(--med-line); font-size: .84rem; }
.row[data-entity] { cursor: pointer; }
.row ha-icon { --mdc-icon-size: 19px; color: var(--c); flex: none; }
.row span { flex: 1; min-width: 0; overflow-wrap: anywhere; } .row small { color: var(--med-muted); font-size: .76rem; text-align: right; max-width: 50%; }
.row.bad { border-color: color-mix(in srgb, var(--al-bad) 60%, transparent); }
.pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; font-size: .76rem; font-weight: 400; border: 1px solid var(--med-line); background: var(--med-surface); }
.pill i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
.pill.off { color: var(--med-muted); }
.ev { display: flex; align-items: baseline; gap: 9px; padding: 4px; font-size: .82rem; }
.ev ha-icon { --mdc-icon-size: 17px; color: var(--c); align-self: center; flex: none; }
.ev span { flex: 1; min-width: 0; overflow-wrap: anywhere; } .ev small, .hint { color: var(--med-muted); font-size: .78rem; } .ev time { color: var(--med-muted); font-size: .76rem; white-space: nowrap; }
.hint { padding: 2px 4px; }
.empty { padding: 18px 6px; font-size: .9rem; }
ha-card.th-ha {
  --med-accent: var(--primary-color, #1d93e3); --med-bg: var(--ha-card-background, var(--card-background-color, #fff));
  --med-surface: color-mix(in srgb, var(--primary-text-color, #000) 5%, transparent); --med-line: var(--divider-color, rgba(127, 127, 127, .25));
  --med-text: var(--primary-text-color, #1f2937); --med-muted: var(--secondary-text-color, #6b7280);
  border-radius: var(--ha-card-border-radius, 12px); border-width: var(--ha-card-border-width, 1px);
}
ha-card.th-v2.light { --med-bg: #ffffff; --med-surface: #f2f5f9; --med-line: #dbe2ec; --med-text: #1a2434; --med-muted: #5b6b82; --med-green: #4c8a0b; --med-blue: #1673b8;
  box-shadow: 0 1px 3px rgba(26, 36, 52, .08); }
ha-card.light { --al-ok: #1d8a4b; --al-warn: #a85f00; --al-bad: #c92a2a; }
@media (prefers-reduced-motion: reduce) { .hero.bad > ha-icon { animation: none; } }
</style>`;

/* ------------------------------------------------------------------ carte */

class AlarmeCard extends HTMLElement {
  static getConfigElement() { return document.createElement("alarme-card-editor"); }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((id) => id.startsWith("alarm_control_panel."));
    return entity ? { entity } : {};
  }

  setConfig(config) {
    const c = config || {};
    if (["code", "pin", "default_code"].some((k) => k in c)) throw new Error(translate(langOf(c, this._hass), "code_config"));
    if (c.entity && !String(c.entity).startsWith("alarm_control_panel.")) throw new Error("entity : alarm_control_panel.…");
    if (this._config && this._config.entity !== c.entity) { this._history = null; this._histKey = null; this._message = null; }
    this._note = null;
    this._config = { ...DEFAULTS, ...c };
    this._closePad();
    this._confirm = null;
    if (!this.shadowRoot) this._build();
    this._loadHistory();
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._loadHistory();
    this._render();
  }

  connectedCallback() {
    clearInterval(this._tick);
    this._tick = setInterval(() => { this._loadHistory(); this._render(); }, 1000); // compte à rebours et durées ; ne redessine que ce qui change
    this._render();
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    clearTimeout(this._confirmTimer);
    this._confirm = null;
    this._closePad();
  }

  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  _t(key, vars) { return translate(langOf(this._config, this._hass), key, vars); }

  _build() {
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `${STYLE}<ha-card><div id="top"></div><div id="pad"></div><div id="msg" aria-live="polite"></div><div id="rest"></div></ha-card>`;
    this._el = Object.fromEntries(["top", "pad", "msg", "rest"].map((id) => [id, this.shadowRoot.getElementById(id)]));
    this._cardEl = this.shadowRoot.querySelector("ha-card");
    this._html = {};
    this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
    this.shadowRoot.addEventListener("keydown", (ev) => this._key(ev));
  }

  /* ------------------------------------------------------------- actions */

  _click(ev) {
    const el = ev.target.closest?.("[data-act], [data-entity]");
    if (!el || el.disabled) return;
    const { act, value, entity } = el.dataset;
    if (act === "mode") this._press(value);
    else if (act === "alert") this._alert(value);
    else if (act === "digit") this._type(value);
    else if (act === "erase") { this._code = this._code.slice(0, -1); this._dots(); this._armPadTimer(); }
    else if (act === "cancel") this._closePad();
    else if (act === "ok") this._submit();
    else if (act === "group") { this._open = this._open === value ? null : value; this._render(); }
    else if (entity) {
      const e = new Event("hass-more-info", { bubbles: true, composed: true });
      e.detail = { entityId: entity };
      this.dispatchEvent(e);
    }
  }

  _key(ev) {
    const inPad = this._pad && this._el.pad.contains(ev.target);
    if (inPad) {
      if (ev.key === "Escape") { ev.stopPropagation(); this._closePad(); return; }
      if (ev.key === "Enter" && !ev.target.closest("button")) { ev.preventDefault(); this._submit(); return; }
      if (this._pad.format === "number") {
        if (/^\d$/.test(ev.key)) { ev.preventDefault(); this._type(ev.key); }
        else if (ev.key === "Backspace") { ev.preventDefault(); this._code = this._code.slice(0, -1); this._dots(); this._armPadTimer(); }
      }
      ev.stopPropagation(); // pas de raccourci clavier de Home Assistant pendant la saisie
      return;
    }
    const el = ev.target.closest?.("[data-entity]");
    if (el && el.tagName !== "BUTTON" && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); this._click(ev); }
  }

  /** L'entité a un code par défaut dans Home Assistant : il l'ajoute lui-même. On ne garde que oui ou non. */
  async _hasDefaultCode(id) {
    try {
      const reg = await this._hass.callWS({ type: "config/entity_registry/get", entity_id: id });
      return Boolean(reg?.options?.alarm_control_panel?.default_code);
    } catch (e) { return false; }
  }

  async _press(mode) {
    const id = this._config.entity, state = this._state();
    if (!MODES[mode] || this._busy || state === "unavailable" || state === mode) return;
    this._message = this._note = null;
    const a = this._hass.states[id].attributes || {};
    const needCode = a.code_format && (mode === "disarmed" || a.code_arm_required !== false);
    if (needCode) {
      this._busy = true;
      const known = await this._hasDefaultCode(id);
      this._busy = false;
      if (!this.isConnected || this._config.entity !== id || this._state() === "unavailable") return;
      if (!known) { this._confirm = null; this._openPad(mode, a.code_format === "text" ? "text" : "number"); return; }
    }
    const open = mode === "disarmed" ? [] : this._openNames();
    if ((mode === "disarmed" || open.length) && this._confirm !== mode) {
      this._closePad();
      this._ask(mode);
      return;
    }
    this._send(mode);
  }

  /** Premier appui : on demande de confirmer, pendant 6 s. */
  _ask(what) {
    this._confirm = what;
    clearTimeout(this._confirmTimer);
    this._confirmTimer = setTimeout(() => { this._confirm = null; this._render(); }, CONFIRM_TIMEOUT);
    this._render();
  }

  /** « Prévenir » : état de l'alarme aux appareils choisis. « Urgence » : lance l'automatisation d'alerte. Toujours deux appuis. */
  async _alert(kind) {
    if (this._busy || !["notify", "urgent"].includes(kind) || this._hass.connected === false) return;
    this._message = this._note = null;
    if (this._confirm !== kind) { this._closePad(); this._ask(kind); return; }
    clearTimeout(this._confirmTimer);
    this._confirm = null;
    this._busy = true;
    this._render();
    try {
      if (kind === "urgent") await this._hass.callService("automation", "trigger", { entity_id: this._config.alert_automation });
      else {
        const targets = asList(this._config.notify), data = { title: this._config.title || this._t("title"), message: this._summary() };
        const results = await Promise.allSettled(targets.map((id) => this._notify(id, data)));
        const failed = targets.filter((id, i) => results[i].status === "rejected");
        if (failed.length) throw new Error(failed.join(", "));
      }
      this._note = this._t(`sent_${kind}`);
    } catch (e) {
      const msg = String(e?.message || "?");
      this._message = this._t(`failed_${kind}`, { msg, list: msg });
    } finally {
      this._busy = false;
      this._render();
    }
  }

  /** Action notify.… (application mobile) ou entité notify.… */
  async _notify(id, data) {
    const [domain, name] = String(id).split(".");
    if (domain !== "notify" || !name) throw new Error(id);
    if (!this._hass.services?.notify?.[name] && this._hass.states[id]) return this._hass.callService("notify", "send_message", { entity_id: id, ...data });
    return this._hass.callService("notify", name, data);
  }

  _summary() {
    const state = this._state(), open = this._openNames(), danger = this._active(this._resolve().groups.danger);
    return [
      TEXT.fr[`s_${state}`] ? this._t(`s_${state}`) : state,
      state === "unavailable" ? this._t("unknown") : "",
      ...danger.map((id) => `${this._name(id)} : ${this._label(id)}`),
      open.length ? this._t("open_list", { list: open.join(", ") }) : "",
    ].filter(Boolean).join("\n");
  }

  async _send(mode, code) {
    clearTimeout(this._confirmTimer);
    this._confirm = null;
    this._closePad();
    this._busy = true;
    this._message = null;
    this._render();
    const data = { entity_id: this._config.entity };
    if (code) data.code = code;
    try {
      await this._hass.callService("alarm_control_panel", MODES[mode].service, data);
    } catch (e) {
      // le code ne doit jamais apparaître, même si une intégration le répète dans son erreur
      const raw = String(e?.message || "");
      this._message = !raw || (code && raw.includes(code)) ? this._t("failed_short") : this._t("failed", { msg: raw });
    } finally {
      delete data.code;
      this._busy = false;
      this._render();
    }
  }

  /* -------------------------------------------------------- saisie du code */

  _openPad(mode, format) {
    this._closePad();
    this._pad = { mode, format };
    const open = mode === "disarmed" ? [] : this._openNames();
    const title = mode === "disarmed" ? this._t("code_disarm") : this._t("code_arm", { mode: this._t(`m_${mode}`) });
    const key = (n) => `<button data-act="digit" data-value="${n}">${n}</button>`;
    this._el.pad.innerHTML = `<div class="pad" role="group" aria-label="${esc(title)}"><div class="pad-h">${esc(title)}</div>${open.length ? `<div class="msg">${esc(this._t("code_open", { list: open.join(", ") }))}</div>` : ""}${format === "number"
      ? `<div class="dots" aria-live="polite"></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join("")}<span></span>${key(0)}<button data-act="erase" aria-label="${esc(this._t("erase"))}"><ha-icon icon="mdi:backspace-outline"></ha-icon></button></div>`
      : `<input type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(title)}">`}
      <div class="pad-a"><button data-act="cancel">${esc(this._t("cancel"))}</button><button class="go" data-act="ok">${esc(this._t("ok"))}</button></div></div>`;
    const input = this._el.pad.querySelector("input");
    if (input) input.addEventListener("input", () => { this._code = input.value; this._armPadTimer(); });
    (input || this._el.pad.querySelector("button")).focus({ preventScroll: true });
    this._armPadTimer();
    this._render();
  }

  _type(digit) {
    if (!this._pad || this._code.length >= 32) return;
    this._code += digit;
    this._message = null;
    this._dots();
    this._armPadTimer();
    this._render();
  }

  _dots() {
    const el = this._el.pad.querySelector(".dots");
    if (!el) return;
    el.textContent = "•".repeat(this._code.length);
    el.setAttribute("aria-label", this._t("digits", { n: this._code.length }));
  }

  _armPadTimer() {
    clearTimeout(this._padTimer);
    this._padTimer = setTimeout(() => this._closePad(), CODE_TIMEOUT);
  }

  _closePad() {
    clearTimeout(this._padTimer);
    this._code = "";
    this._pad = null;
    if (this._el) {
      const input = this._el.pad.querySelector("input");
      if (input) input.value = "";
      this._el.pad.textContent = "";
    }
  }

  _submit() {
    if (!this._pad || this._busy) return;
    if (!this._code) { this._message = this._t("code_empty"); this._render(); return; }
    if (this._state() === "unavailable") { this._closePad(); this._render(); return; }
    this._send(this._pad.mode, this._code);
  }

  /* -------------------------------------------------------------- lecture */

  /** État du panneau ; « unavailable » dès qu'il n'est pas sûr (absent, inconnu, Home Assistant déconnecté). */
  _state() {
    const st = this._hass?.states?.[this._config.entity];
    return isDead(st) || this._hass.connected === false ? "unavailable" : st.state;
  }

  _name(id) {
    const st = this._hass.states[id], ent = this._hass.entities?.[id], dev = this._hass.devices?.[ent?.device_id];
    // Aegis : un appareil par détecteur, au nom donné dans l'application Ajax
    if (ent?.platform === "aegis_ajax" && dev) return dev.name_by_user || dev.name;
    return st?.attributes?.friendly_name || id;
  }

  /** Nature précise d'une entité Aegis (clé d'AEGIS_GROUP), sinon undefined. */
  _kind(id) {
    const ent = this._hass.entities?.[id];
    return ent?.platform === "aegis_ajax" && Object.hasOwn(AEGIS_GROUP, ent.translation_key || "") ? ent.translation_key : undefined;
  }

  _group(id) { return AEGIS_GROUP[this._kind(id)] || groupOfClass(this._hass.states[id]?.attributes?.device_class); }

  /** Regroupe par appareil : un détecteur Ajax a plusieurs entités de la même famille, toutes à son nom. */
  _units(ids) {
    const out = new Map();
    for (const id of ids) {
      const ent = this._hass.entities?.[id], key = (ent?.platform === "aegis_ajax" && ent.device_id) || id;
      out.set(key, [...(out.get(key) || []), id]);
    }
    return [...out.values()];
  }

  /** Détecteurs, entités de la centrale, piles et groupes liés au panneau (refait si le registre ou la configuration change). */
  _resolve() {
    const h = this._hass, c = this._config;
    const count = Object.keys(h.states).length;
    const members = h.states[c.entity]?.attributes?.member_device_names;
    const sig = asList(members).join("|");
    const m = this._map;
    if (m && m.config === c && m.entities === h.entities && m.devices === h.devices && m.count === count && m.sig === sig) return m;
    const ents = h.entities || {}, devs = h.devices || {}, panel = ents[c.entity] || {}, hubDev = panel.device_id;
    const visible = (id) => h.states[id] && !ents[id]?.hidden && !asList(c.exclude).includes(id);
    const linked = (id) => hubDev && ents[id]?.device_id && (ents[id].device_id === hubDev || devs[ents[id].device_id]?.via_device_id === hubDev);
    const all = Object.keys(h.states);
    const chosen = asList(c.sensors);
    let sensors;
    if (chosen.length) sensors = chosen.filter(visible);
    else {
      const binary = all.filter((id) => id.startsWith("binary_sensor.") && visible(id));
      sensors = binary.filter(linked);
      const useful = (id) => this._group(id);
      if (!sensors.some(useful) && panel.platform && !SHARED_PLATFORMS.has(panel.platform)) sensors = binary.filter((id) => ents[id]?.platform === panel.platform);
      // Panneau d'un groupe Ajax : seulement les appareils de ce groupe (et la centrale)
      if (asList(members).length) {
        const own = sensors.filter((id) => ents[id].device_id === hubDev || members.includes(devs[ents[id].device_id]?.name));
        if (own.some((id) => ents[id].device_id !== hubDev)) sensors = own;
      }
    }
    const groups = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, []]));
    const problems = [], links = [];
    const add = (id) => {
      const dc = h.states[id].attributes?.device_class, g = this._group(id);
      if (g) groups[g].push(id);
      else if (dc === "problem") problems.push(id);
      else if (["connectivity", "plug", "power"].includes(dc)) links.push(id);
    };
    sensors.forEach(add);
    asList(c.hub_entities).filter((id) => visible(id) && !sensors.includes(id)).forEach((id) => (["problem", "connectivity", "plug", "power"].includes(h.states[id].attributes?.device_class) ? add(id) : links.push(id)));
    const hubSide = (id) => asList(c.hub_entities).includes(id) || (hubDev && ents[id]?.device_id === hubDev);
    const devices = new Set(sensors.map((id) => ents[id]?.device_id).filter(Boolean));
    const batteries = all.filter((id) => /^(binary_)?sensor\./.test(id) && h.states[id].attributes?.device_class === "battery" && visible(id)
      && (asList(c.batteries).includes(id) || devices.has(ents[id]?.device_id) || (!chosen.length && linked(id) && !asList(members).length)));
    const event = c.event_entity || all.find((id) => id.startsWith("event.") && asList(h.states[id].attributes?.event_types).includes("arm") && (linked(id) || (panel.platform && ents[id]?.platform === panel.platform && !hubDev)));
    const panels = hubDev ? all.filter((id) => id.startsWith("alarm_control_panel.") && id !== c.entity && ents[id]?.device_id === hubDev && visible(id)) : [];
    this._map = { config: c, entities: h.entities, devices: h.devices, count, sig, groups, problems, batteries, event, panels, hub: links.filter(hubSide), links: links.filter((id) => !hubSide(id)) };
    return this._map;
  }

  _active(ids) {
    return ids.filter((id) => this._hass.states[id]?.state === "on").sort((a, b) => Date.parse(this._hass.states[b].last_changed) - Date.parse(this._hass.states[a].last_changed) || 0);
  }

  /** Ouvertures ouvertes, plus celles que l'alarme annonce elle-même (attribut open_sensors d'Alarmo). */
  _openNames() {
    const m = this._resolve(), attr = this._hass.states[this._config.entity]?.attributes?.open_sensors;
    const told = attr && typeof attr === "object" ? (Array.isArray(attr) ? attr : Object.keys(attr)) : [];
    return [...new Set([...this._active(m.groups.opening), ...told.filter((id) => this._hass.states[id])].map((id) => this._name(id)))];
  }

  /** Fin du délai de sortie ou d'entrée : delay_ends_at (Aegis), sinon delay en secondes (Alarmo). null si inconnue. */
  _deadline(st) {
    const a = st.attributes || {};
    const end = Date.parse(a.delay_ends_at);
    if (Number.isFinite(end)) return end;
    const since = Date.parse(st.last_changed), delay = Number(a.delay);
    return a.delay && Number.isFinite(delay) && Number.isFinite(since) ? since + delay * 1000 : null;
  }

  _ago(ms) {
    if (!Number.isFinite(ms)) return "";
    const min = Math.floor((Date.now() - ms) / 60000);
    if (min < 1) return this._t("now");
    const rtf = new Intl.RelativeTimeFormat(langOf(this._config, this._hass), { style: "short" });
    return min < 60 ? rtf.format(-min, "minute") : min < 2880 ? rtf.format(-Math.floor(min / 60), "hour") : rtf.format(-Math.floor(min / 1440), "day");
  }

  _when(ms) {
    const lang = langOf(this._config, this._hass) === "fr" ? "fr-FR" : "en-GB", d = new Date(ms);
    const h12 = this._hass.locale?.time_format === "12" ? true : this._hass.locale?.time_format === "24" ? false : undefined;
    const time = d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", hour12: h12 });
    return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString(lang, { day: "2-digit", month: "2-digit" })} ${time}`;
  }

  /** Historique du panneau et de l'entité d'événements : relu quand l'un des deux change (10 s au moins entre deux lectures). */
  async _loadHistory() {
    const h = this._hass, c = this._config;
    if (!c?.entity || !h?.callWS || !h.states?.[c.entity]) return;
    const event = this._resolve().event;
    const key = [c.entity, event, h.states[c.entity].last_changed, h.states[event]?.state, c.event_days].join("|");
    if (this._histBusy || key === this._histKey || Date.now() < (this._histNext || 0)) return;
    this._histBusy = true;
    this._histNext = Date.now() + 10000;
    try {
      const days = Math.min(30, Math.max(1, Number(c.event_days) || 7));
      const res = await h.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - days * 86400000).toISOString(), end_time: new Date().toISOString(),
        entity_ids: [c.entity, event].filter(Boolean), significant_changes_only: false, minimal_response: false, no_attributes: false });
      if (this._config.entity !== c.entity) return;
      const rows = (id) => (res?.[id] || []).map((r) => ({ s: r.s, a: r.a || {}, t: (r.lc ?? r.lu) * 1000 }));
      this._history = { panel: rows(c.entity), event: event ? rows(event) : [] };
      this._histError = false;
      this._histKey = key;
    } catch (e) {
      this._histError = true;
    } finally {
      this._histBusy = false;
      this._render();
    }
  }

  _events() {
    const hist = this._history;
    if (!hist) return null;
    const seen = new Set(), out = [];
    for (const r of hist.event) {
      const t = Date.parse(r.s), type = r.a.event_type;
      if (!type || !Number.isFinite(t) || seen.has(r.s)) continue; // un redémarrage réécrit le dernier événement
      seen.add(r.s);
      const [icon, tone] = EVENT_LOOK[type] || ["mdi:shield-outline", "idle"];
      const who = [r.a.device_name, r.a.room_name, r.a.transition === "recovered" && !/arm/.test(type) ? this._t("restored") : ""].filter(Boolean).join(" · ");
      out.push({ t, icon, tone, label: TEXT.fr[`e_${type}`] ? this._t(`e_${type}`) : type, who });
    }
    if (!out.length) {
      let prev;
      for (const r of hist.panel) {
        if (r.s === prev) continue;
        prev = r.s;
        const s = isDead({ state: r.s }) ? "unavailable" : r.s;
        out.push({ t: r.t, icon: MODES[s]?.icon || STATE_ICON[s] || "mdi:shield-outline", tone: toneOf(s), label: this._t(`s_${s}`), who: s === "unavailable" ? "" : r.a.changed_by || "" });
      }
    }
    return out.sort((a, b) => b.t - a.t);
  }

  /* ------------------------------------------------------------ affichage */

  _put(slot, html) {
    if (this._html[slot] === html) return;
    this._html[slot] = html;
    const active = this.shadowRoot.activeElement, had = active && this._el[slot].contains(active) ? active.dataset.key : null;
    this._el[slot].innerHTML = html;
    if (had) this._el[slot].querySelector(`[data-key="${CSS.escape(had)}"]`)?.focus({ preventScroll: true });
  }

  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const c = this._config, st = this._hass.states?.[c.entity], state = this._state();
    const alert = st && this._active(this._resolve().groups.danger).length;
    this._cardEl.className = `${themeClass(c.theme, this._hass)} st-${alert ? "bad" : toneOf(state)}`;
    const size = Number(c.text_size);
    this._cardEl.style.zoom = size > 0 && size !== 100 ? Math.min(200, Math.max(70, size)) / 100 : "";
    const head = `<header><ha-icon icon="${esc(c.icon || "mdi:shield-home")}"></ha-icon><div class="title">${esc(c.title || this._t("title"))}</div></header>`;
    if (!st) {
      this._closePad();
      this._put("top", `${head}<div class="empty">${esc(c.entity ? this._t("missing", { id: c.entity }) : this._t("choose"))}</div>`);
      this._put("msg", "");
      this._put("rest", "");
      return;
    }
    if (state === "unavailable" && this._pad) this._closePad();
    this._put("top", head + this._hero(st, state) + (c.show_modes ? this._modes(st, state) : ""));
    const ask = !this._confirm ? "" : ["notify", "urgent"].includes(this._confirm) ? this._t(`confirm_${this._confirm}`, { n: asList(c.notify).length }) : this._confirm === "disarmed" ? this._t("confirm_disarm") : this._t("confirm_open", { list: this._openNames().join(", ") });
    this._put("msg", this._message ? `<div class="msg err">${esc(this._message)}</div>` : this._busy ? `<div class="msg">${esc(this._t("sending"))}</div>` : ask ? `<div class="msg">${esc(ask)}</div>` : this._note ? `<div class="msg done">${esc(this._note)}</div>` : "");
    this._put("rest", (c.show_alerts ? this._alerts() : "") + (c.show_groups ? this._panels() : "") + (c.show_sensors ? this._sensors(state) : "") + (c.show_watch ? this._watch(st, state) : "") + (c.show_hub ? this._hub() : "") + (c.show_events ? this._timeline() : ""));
  }

  _hero(st, state) {
    const m = this._resolve();
    let sub;
    if (state === "unavailable") {
      const last = (this._history?.panel || []).filter((r) => !isDead({ state: r.s })).pop();
      sub = esc(this._t("unknown")) + (last ? `<br>${esc(this._t("last", { state: this._t(`s_${last.s}`) }))} · ${esc(this._when(last.t))}` : "");
    } else if (state === "arming" || state === "pending") {
      const end = this._deadline(st), left = end === null ? 0 : Math.ceil((end - Date.now()) / 1000);
      const k = state === "arming" ? "leave" : "enter";
      sub = `<b>${esc(left > 0 ? this._t(k, { n: left }) : this._t(`${k}0`))}</b>`;
    } else {
      const by = st.attributes?.changed_by;
      const parts = [by ? this._t("by", { name: by }) : "", this._ago(Date.parse(st.last_changed))];
      if (state === "triggered") {
        // seulement ce qui s'est activé autour du déclenchement (5 min avant au plus), pas une fenêtre ouverte depuis des heures
        const from = Date.parse(st.last_changed) - 300000;
        const names = [...new Set(this._active(Object.values(m.groups).flat()).filter((id) => Date.parse(this._hass.states[id].last_changed) >= from).map((id) => this._name(id)))];
        parts.unshift(names.slice(0, 3).join(", "));
      }
      sub = parts.filter(Boolean).map(esc).join(" · ");
    }
    const icon = STATE_ICON[state] || MODES[state]?.icon || "mdi:shield-outline";
    return `<div class="hero ${toneOf(state)}" data-entity="${esc(this._config.entity)}" data-key="hero" role="button" tabindex="0"><ha-icon icon="${icon}"></ha-icon><div><div class="big">${esc(TEXT.fr[`s_${state}`] ? this._t(`s_${state}`) : state)}</div><div class="sub">${sub}</div></div></div>`;
  }

  _modes(st, state) {
    const feat = Number(st.attributes?.supported_features) || 0, hidden = asList(this._config.hide_modes);
    const running = ["triggered", "arming", "pending", "disarming"].includes(state);
    const list = Object.keys(MODES).filter((k) => k === "disarmed" || k === state || (!running && feat & MODES[k].bit && !hidden.includes(k)));
    const off = state === "unavailable" || this._busy ? " disabled" : "";
    return `<div class="modes">${list.map((k) => {
      const ask = this._confirm === k, urgent = k === "disarmed" && (state === "triggered" || state === "pending");
      return `<button data-act="mode" data-value="${k}" data-key="m-${k}" class="${k === state ? `on ${toneOf(state)}` : ask ? "ask" : urgent ? "urgent" : ""}" aria-pressed="${k === state}"${off}><ha-icon icon="${MODES[k].icon}"></ha-icon>${esc(ask ? this._t("confirm") : k === "disarmed" && k === state ? this._t("s_disarmed") : this._t(`m_${k}`))}</button>`;
    }).join("")}</div>`;
  }

  _section(icon, title, body) { return `<h3><ha-icon icon="${icon}"></ha-icon>${esc(title)}</h3>${body}`; }

  _row(tone, icon, text, small, entity, key) {
    return `<div class="row ${tone}"${entity ? ` data-entity="${esc(entity)}" data-key="${esc(key || entity)}" role="button" tabindex="0"` : ""}><ha-icon icon="${icon}"></ha-icon><span>${esc(text)}</span>${small ? `<small>${esc(small)}</small>` : ""}</div>`;
  }

  /** Boutons d'alerte et état de l'automatisation ; rien tant qu'aucun destinataire n'est choisi. */
  _alerts() {
    const c = this._config, auto = c.alert_automation, kinds = [asList(c.notify).length && "notify", auto && "urgent"].filter(Boolean);
    if (!kinds.length) return "";
    const st = this._hass.states[auto], dead = isDead(st), last = Date.parse(st?.attributes?.last_triggered);
    const off = this._busy || this._hass.connected === false;
    const buttons = kinds.map((k) => `<button data-act="alert" data-value="${k}" data-key="a-${k}" class="${this._confirm === k ? "ask" : k === "urgent" ? "urgent" : ""}"${off || (k === "urgent" && dead) ? " disabled" : ""}><ha-icon icon="${k === "urgent" ? "mdi:alarm-light" : "mdi:cellphone-message"}"></ha-icon>${esc(this._t(this._confirm === k ? "confirm" : `a_${k}`))}</button>`).join("");
    const row = !auto ? "" : dead ? this._row("bad", "mdi:bell-alert", this._t("auto_missing"), "")
      : this._row(st.state === "on" ? "ok" : "warn", st.state === "on" ? "mdi:bell-check" : "mdi:bell-off", this._t(st.state === "on" ? "auto_on" : "auto_off"), Number.isFinite(last) ? this._t("auto_last", { when: this._ago(last) }) : "", auto, "a-auto");
    return this._section("mdi:bell-ring-outline", this._t("alerts"), `<div class="modes alerts">${buttons}</div>${row}`);
  }

  _panels() {
    const { panels } = this._resolve();
    if (!panels.length) return "";
    return this._section("mdi:view-grid-outline", this._t("groups"), `<div class="list">${panels.map((id) => {
      const st = this._hass.states[id], s = isDead(st) ? "unavailable" : st.state;
      return this._row(toneOf(s), MODES[s]?.icon || STATE_ICON[s] || "mdi:shield-outline", st.attributes?.friendly_name || id, TEXT.fr[`s_${s}`] ? this._t(`s_${s}`) : s, id, `p-${id}`);
    }).join("")}</div>`);
  }

  _label(id) {
    const st = this._hass.states[id], dc = st.attributes?.device_class, g = this._group(id), kind = this._kind(id);
    if (isDead(st)) return this._t("offline");
    if (st.state !== "on") return this._t(g === "opening" ? "c_closed" : "c_calm");
    if (kind || dc === "vibration") return this._t(`c_${kind || dc}`);
    return this._t(g === "opening" ? "c_open" : g === "motion" ? "c_motion" : g === "danger" ? `c_${dc}` : g === "shock" ? "c_shock" : g === "tamper" ? "c_tamper" : "c_problem");
  }

  _toneFor(g, state) { return g === "opening" || g === "motion" ? (state === "triggered" ? "bad" : "warn") : "bad"; }

  _sensors(state) {
    const { groups } = this._resolve(), shown = Object.keys(GROUPS).filter((g) => groups[g].length);
    if (!shown.length) return this._section("mdi:access-point", this._t("sensors"), `<div class="hint">${esc(this._t("none"))}</div>`);
    const tiles = shown.map((g) => {
      const on = this._units(this._active(groups[g])).length, dead = this._units(groups[g].filter((id) => isDead(this._hass.states[id]))).length;
      // un mouvement est normal quand l'alarme est désarmée
      const tone = on ? (g === "motion" && state === "disarmed" ? "idle" : this._toneFor(g, state)) : dead ? "warn" : "ok";
      const text = on ? this._t(`act_${g}`, { n: on }) : dead ? this._t("offline_n", { n: dead }) : this._t(`calm_${g}`);
      return `<button class="tile ${tone}" data-act="group" data-value="${g}" data-key="g-${g}" aria-expanded="${this._open === g}"><ha-icon icon="${on ? GROUPS[g].on : GROUPS[g].icon}"></ha-icon>${esc(this._t(`g_${g}`))}<b>${esc(text)}</b></button>`;
    }).join("");
    const g = shown.includes(this._open) ? this._open : null;
    const rank = (id) => { const s = this._hass.states[id]; return s?.state === "on" ? 0 : isDead(s) ? 1 : 2; };
    // une ligne par détecteur : ses alertes actives, sinon son état
    const units = g ? this._units([...groups[g]].sort((a, b) => rank(a) - rank(b) || this._name(a).localeCompare(this._name(b)))) : [];
    const list = g ? `<div class="list">${units.map((ids) => {
      const id = ids[0], s = this._hass.states[id], on = s?.state === "on"; // trié : l'entité active d'abord
      const label = on ? [...new Set(this._active(ids).map((x) => this._label(x)))].join(", ") : this._label(id);
      return this._row(on ? this._toneFor(g, state) : isDead(s) ? "warn" : "ok", on ? GROUPS[g].on : GROUPS[g].icon, this._name(id), label, id, `s-${id}`);
    }).join("")}</div>` : "";
    return this._section("mdi:access-point", this._t("sensors"), `<div class="tiles">${tiles}</div>${list}`);
  }

  _watch(st, state) {
    const m = this._resolve(), S = this._hass.states, rows = [];
    const push = (tone, icon, name, small, id) => rows.push(this._row(tone, icon, name, small, id, `w-${id}`));
    for (const g of ["danger", "shock", "tamper", "opening", ...(state === "triggered" ? ["motion"] : [])]) {
      for (const id of this._active(m.groups[g])) push(this._toneFor(g, state), GROUPS[g].on, this._name(id), this._label(id), id);
    }
    for (const id of this._active(m.problems)) push("warn", "mdi:alert", S[id].attributes?.friendly_name || id, this._t("c_problem"), id);
    for (const id of m.hub) if (["plug", "power"].includes(S[id].attributes?.device_class) && S[id].state === "off") push("bad", "mdi:power-plug-off", this._t("mains_off"), "", id);
    const faults = Number(st.attributes?.malfunctions);
    if (faults > 0 && state !== "unavailable") push("warn", "mdi:alert", this._t("malfunctions", { n: faults }), "", this._config.entity);
    // un appareil hors ligne = une ligne, même s'il a plusieurs entités
    const dead = new Map();
    for (const id of Object.values(m.groups).flat()) if (isDead(S[id])) dead.set(this._hass.entities?.[id]?.device_id || id, id);
    for (const id of m.links) if (S[id].state === "off") dead.set(this._hass.entities?.[id]?.device_id || id, id);
    if (dead.size > 3) rows.push(this._row("warn", "mdi:lan-disconnect", this._t("offline_many", { n: dead.size }), ""));
    else for (const id of dead.values()) push("warn", "mdi:lan-disconnect", this._name(id), this._t("offline"), id);
    const warn = Number(this._config.battery_warn);
    for (const id of m.batteries) {
      const s = S[id].state, pct = Number(s);
      if (id.startsWith("binary_sensor.") ? s === "on" : s !== "" && Number.isFinite(pct) && pct <= warn) push("warn", "mdi:battery-alert", this._name(id), id.startsWith("binary_") ? this._t("battery") : `${this._t("battery")} · ${Math.round(pct)} %`, id);
    }
    const max = 8, more = rows.length - max;
    // « Rien à signaler » seulement si l'alarme répond et que des détecteurs sont suivis
    if (!rows.length) return state === "unavailable" || !Object.values(m.groups).flat().length ? "" : this._section("mdi:eye-check-outline", this._t("watch"), `<div class="list">${this._row("ok", "mdi:check-circle-outline", this._t("all_good"), "")}</div>`);
    return this._section("mdi:eye-outline", this._t("watch"), `<div class="list">${rows.slice(0, max).join("")}</div>${more > 0 ? `<div class="hint">${esc(this._t("more", { n: more }))}</div>` : ""}`);
  }

  _hub() {
    const { hub } = this._resolve();
    if (!hub.length) return "";
    const panelDev = this._hass.devices?.[this._hass.entities?.[this._config.entity]?.device_id];
    return this._section("mdi:router-wireless", this._t("hub"), `<div class="pills">${hub.map((id) => {
      const st = this._hass.states[id], mains = ["plug", "power"].includes(st.attributes?.device_class), on = st.state === "on";
      let name = mains ? this._t("mains") : st.attributes?.friendly_name || id;
      const prefix = panelDev?.name_by_user || panelDev?.name; // « Centrale Ethernet » → « Ethernet »
      if (!mains && prefix && name.startsWith(`${prefix} `)) name = name.slice(prefix.length + 1);
      // une liaison éteinte peut être une simple liaison de secours : gris, pas rouge
      return `<button class="pill ${on ? "ok" : `off ${mains && st.state === "off" ? "bad" : isDead(st) ? "warn" : "idle"}`}" data-entity="${esc(id)}" data-key="h-${esc(id)}"><i></i>${esc(name)}${isDead(st) ? " ?" : ""}</button>`;
    }).join("")}</div>`);
  }

  _timeline() {
    const list = this._events(), max = Math.min(20, Math.max(1, Number(this._config.max_events) || 5));
    const body = list?.length
      ? list.slice(0, max).map((e) => `<div class="ev ${e.tone}"><ha-icon icon="${e.icon}"></ha-icon><span>${esc(e.label)}${e.who ? ` <small>${esc(e.who)}</small>` : ""}</span><time>${esc(this._when(e.t))}</time></div>`).join("")
      : `<div class="hint">${esc(this._histError ? this._t("events_error") : list ? this._t("no_events", { n: this._config.event_days }) : this._t("loading"))}</div>`;
    return this._section("mdi:history", this._t("events"), body);
  }
}

/* ---------------------------------------------------------------- éditeur */

const LABELS = {
  fr: {
    entity: "Panneau d'alarme", title: "Titre (vide = Alarme)", icon: "Icône de l'en-tête", sensors: "Détecteurs (vide = ceux liés à la centrale)", exclude: "Entités à ignorer",
    hub_entities: "Entités de la centrale (secteur, réseau…) à ajouter", batteries: "Piles à ajouter", event_entity: "Entité d'événements (vide = automatique)", hide_modes: "Boutons d'armement à masquer",
    battery_warn: "Pile faible à partir de", notify: "Appareils prévenus par le bouton « Prévenir »", alert_automation: "Automatisation lancée par le bouton « Urgence »", show_alerts: "Section Alertes",
    show_modes: "Boutons d'armement", show_groups: "Section Groupes", show_sensors: "Section Détecteurs", show_watch: "Section À surveiller", show_hub: "Section Centrale",
    show_events: "Section Derniers événements", max_events: "Nombre d'événements affichés", event_days: "Jours d'historique lus", theme: "Couleurs de la carte", language: "Langue", text_size: "Taille du texte (100 % = normal)",
    v2: "Style MyElectricalData (bleu nuit)", auto: "Style MyElectricalData, clair ou sombre selon Home Assistant", ha: "Thème Home Assistant (clair ou sombre)", l_auto: "Automatique (langue de Home Assistant)", days: "jours",
  },
  en: {
    entity: "Alarm panel", title: "Title (empty = Alarm)", icon: "Header icon", sensors: "Sensors (empty = those linked to the hub)", exclude: "Entities to ignore",
    hub_entities: "Hub entities (mains, network…) to add", batteries: "Batteries to add", event_entity: "Event entity (empty = automatic)", hide_modes: "Arming buttons to hide",
    battery_warn: "Low battery from", notify: "Devices reached by the “Notify” button", alert_automation: "Automation started by the “Emergency” button", show_alerts: "Alerts section",
    show_modes: "Arming buttons", show_groups: "Groups section", show_sensors: "Sensors section", show_watch: "Needs attention section", show_hub: "Hub section",
    show_events: "Latest events section", max_events: "Number of events shown", event_days: "Days of history read", theme: "Card colors", language: "Language", text_size: "Text size (100% = normal)",
    v2: "MyElectricalData style (dark blue)", auto: "MyElectricalData style, light or dark following Home Assistant", ha: "Home Assistant theme (light or dark)", l_auto: "Automatic (Home Assistant language)", days: "days",
  },
};
const editorSchema = (lang, targets) => {
  const l = LABELS[lang], bool = (name) => ({ name, selector: { boolean: {} } });
  const pick = (name, options, multiple) => ({ name, selector: { select: { mode: multiple ? "list" : "dropdown", ...(multiple ? { multiple: true } : {}), options } } });
  const number = (name, min, max, unit) => ({ name, selector: { number: { min, max, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } } });
  return [
    { name: "entity", required: true, selector: { entity: { domain: "alarm_control_panel" } } },
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "sensors", selector: { entity: { domain: "binary_sensor", multiple: true } } },
    { name: "exclude", selector: { entity: { domain: ["binary_sensor", "sensor", "alarm_control_panel"], multiple: true } } },
    { name: "hub_entities", selector: { entity: { domain: "binary_sensor", multiple: true } } },
    { name: "batteries", selector: { entity: { device_class: "battery", multiple: true } } },
    { name: "event_entity", selector: { entity: { domain: "event" } } },
    number("battery_warn", 1, 100, "%"),
    pick("hide_modes", Object.keys(MODES).filter((k) => k !== "disarmed").map((value) => ({ value, label: TEXT[lang][`m_${value}`] })), true),
    { name: "notify", selector: { select: { mode: "dropdown", multiple: true, custom_value: true, options: targets.map((value) => ({ value, label: value.replace(/^notify\.(mobile_app_)?/, "").replace(/_/g, " ") })) } } },
    { name: "alert_automation", selector: { entity: { domain: "automation" } } },
    ...["show_modes", "show_alerts", "show_groups", "show_sensors", "show_watch", "show_hub", "show_events"].map(bool),
    number("max_events", 1, 20), number("event_days", 1, 30, l.days),
    pick("theme", ["v2", "auto", "ha"].map((value) => ({ value, label: l[value] }))),
    pick("language", [{ value: "auto", label: l.l_auto }, { value: "fr", label: "Français" }, { value: "en", label: "English" }]),
    { name: "text_size", selector: { number: { min: 70, max: 200, step: 5, mode: "slider", unit_of_measurement: "%" } } },
  ];
};

class AlarmeCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._draw(); }

  set hass(hass) { this._hass = hass; this._draw(); }

  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (f) => LABELS[langOf(this._config, this._hass)][f.name] || f.name;
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        // le YAML ne garde que ce qui diffère des valeurs par défaut
        const v = Object.fromEntries(Object.entries(ev.detail.value).filter(([k, x]) => x !== undefined && x !== null && x !== "" && !(Array.isArray(x) && !x.length) && x !== DEFAULTS[k]));
        this._config = v;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: v }, bubbles: true, composed: true }));
        this._draw();
      });
      this.appendChild(this._form);
    }
    const lang = langOf(this._config, this._hass);
    this._form.hass = this._hass;
    const targets = notifyActions(this._hass), key = [lang, ...targets].join("|");
    if (this._schemaKey !== key) { this._schemaKey = key; this._form.schema = editorSchema(lang, targets); }
    this._form.data = { ...DEFAULTS, ...this._config };
  }
}

/* --------------------------------------------------------- enregistrement */

if (typeof customElements !== "undefined") {
  const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
  define("alarme-card", AlarmeCard);
  define("alarme-card-editor", AlarmeCardEditor);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "alarme-card")) {
    const fr = String(document.documentElement?.lang || navigator.language || "fr").toLowerCase().startsWith("fr");
    window.customCards.push({
      type: "alarme-card",
      name: fr ? "Carte Alarme" : "Alarm Card",
      description: fr ? "Synthèse d'un système d'alarme : état, armement, détecteurs, piles, centrale et derniers événements." : "Alarm system overview: state, arming, sensors, batteries, hub and latest events.",
      preview: true,
      documentationURL: "https://github.com/Marlboro62/alarme-card",
    });
  }
  console.info(`%c ALARME-CARD %c ${CARD_VERSION} © Marlboro62 `, "background:#96d21f;color:#1a2434;font-weight:700", "background:#1d93e3;color:#fff");
}
})();
