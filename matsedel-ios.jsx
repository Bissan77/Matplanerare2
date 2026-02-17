import { useState, useEffect, useRef, useCallback } from "react";

// ─── PERSISTENCE ─────────────────────────────────────────────────────────────
const load = (key, fb) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };
const uid = () => Math.random().toString(36).slice(2, 10);

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const DAYS_SV = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const DAYS_SHORT = ["Mån","Tis","Ons","Tor","Fre","Lör","Sön"];

const TAGS = ["Vegetariskt","Veganskt","Snabbt","Barnvänligt","Glutenfritt","Budget","Lyxigt","Fisk","Kyckling","Pasta"];

// ─── SHOPPING CATEGORIES + SUGGESTIONS ───────────────────────────────────────
const CATEGORIES = [
  { id: "mejeri",    label: "Mejeri & Ägg",     emoji: "🥛" },
  { id: "kott",      label: "Kött",              emoji: "🥩" },
  { id: "fisk",      label: "Fisk & Skaldjur",   emoji: "🐟" },
  { id: "frukt",     label: "Frukt & Bär",        emoji: "🍎" },
  { id: "gront",     label: "Grönsaker",          emoji: "🥦" },
  { id: "torr",      label: "Torrvaror & Pasta",  emoji: "🌾" },
  { id: "konserver", label: "Konserver & Såser",  emoji: "🥫" },
  { id: "brod",      label: "Bröd & Bageri",      emoji: "🍞" },
  { id: "fryst",     label: "Fryst",              emoji: "🧊" },
  { id: "kryddor",   label: "Kryddor & Oljor",    emoji: "🫙" },
  { id: "dryck",     label: "Dryck",              emoji: "🧃" },
  { id: "ovrigt",    label: "Övrigt",             emoji: "🛒" },
];

const SUGGESTIONS_DB = [
  // Mejeri
  { text: "Mjölk", cat: "mejeri" }, { text: "Mjölk 3%", cat: "mejeri" }, { text: "Mjölk 1.5%", cat: "mejeri" },
  { text: "Ägg", cat: "mejeri" }, { text: "Smör", cat: "mejeri" }, { text: "Grädde", cat: "mejeri" },
  { text: "Crème fraîche", cat: "mejeri" }, { text: "Filmjölk", cat: "mejeri" },
  { text: "Yoghurt naturell", cat: "mejeri" }, { text: "Yoghurt turkisk", cat: "mejeri" },
  { text: "Ost", cat: "mejeri" }, { text: "Mozzarella", cat: "mejeri" }, { text: "Parmesan", cat: "mejeri" },
  { text: "Kvarg", cat: "mejeri" }, { text: "Kesella", cat: "mejeri" }, { text: "Cottage cheese", cat: "mejeri" },
  { text: "Riven ost", cat: "mejeri" }, { text: "Feta", cat: "mejeri" }, { text: "Halloumi", cat: "mejeri" },
  // Kött
  { text: "Kycklingfilé", cat: "kott" }, { text: "Kycklinglår", cat: "kott" }, { text: "Hel kyckling", cat: "kott" },
  { text: "Nötfärs", cat: "kott" }, { text: "Fläskfärs", cat: "kott" }, { text: "Blandfärs", cat: "kott" },
  { text: "Fläskfilé", cat: "kott" }, { text: "Fläskkotlett", cat: "kott" }, { text: "Bacon", cat: "kott" },
  { text: "Prosciutto", cat: "kott" }, { text: "Korv", cat: "kott" }, { text: "Köttbullar", cat: "kott" },
  { text: "Entrecôte", cat: "kott" }, { text: "Lammkött", cat: "kott" }, { text: "Kalkon", cat: "kott" },
  // Fisk
  { text: "Lax", cat: "fisk" }, { text: "Laxfilé", cat: "fisk" }, { text: "Torsk", cat: "fisk" },
  { text: "Räkor", cat: "fisk" }, { text: "Tonfisk på burk", cat: "fisk" }, { text: "Makrill", cat: "fisk" },
  { text: "Seabass", cat: "fisk" }, { text: "Tilapia", cat: "fisk" }, { text: "Hummer", cat: "fisk" },
  { text: "Musslor", cat: "fisk" }, { text: "Bläckfisk", cat: "fisk" }, { text: "Abborre", cat: "fisk" },
  // Frukt
  { text: "Äpplen", cat: "frukt" }, { text: "Päron", cat: "frukt" }, { text: "Bananer", cat: "frukt" },
  { text: "Apelsiner", cat: "frukt" }, { text: "Citroner", cat: "frukt" }, { text: "Lime", cat: "frukt" },
  { text: "Jordgubbar", cat: "frukt" }, { text: "Blåbär", cat: "frukt" }, { text: "Hallon", cat: "frukt" },
  { text: "Vindruvor", cat: "frukt" }, { text: "Mango", cat: "frukt" }, { text: "Ananas", cat: "frukt" },
  { text: "Avokado", cat: "frukt" }, { text: "Kiwi", cat: "frukt" }, { text: "Melon", cat: "frukt" },
  // Grönsaker
  { text: "Broccoli", cat: "gront" }, { text: "Blomkål", cat: "gront" }, { text: "Morot", cat: "gront" },
  { text: "Lök", cat: "gront" }, { text: "Rödlök", cat: "gront" }, { text: "Vitlök", cat: "gront" },
  { text: "Purjolök", cat: "gront" }, { text: "Tomat", cat: "gront" }, { text: "Körsbärstomater", cat: "gront" },
  { text: "Gurka", cat: "gront" }, { text: "Paprika", cat: "gront" }, { text: "Zucchini", cat: "gront" },
  { text: "Aubergine", cat: "gront" }, { text: "Spenat", cat: "gront" }, { text: "Rucola", cat: "gront" },
  { text: "Isbergssallad", cat: "gront" }, { text: "Potatis", cat: "gront" }, { text: "Sötpotatis", cat: "gront" },
  { text: "Champinjoner", cat: "gront" }, { text: "Majs", cat: "gront" }, { text: "Chili", cat: "gront" },
  { text: "Ingefära", cat: "gront" }, { text: "Selleri", cat: "gront" }, { text: "Fänkål", cat: "gront" },
  // Torrvaror
  { text: "Pasta", cat: "torr" }, { text: "Spaghetti", cat: "torr" }, { text: "Penne", cat: "torr" },
  { text: "Ris", cat: "torr" }, { text: "Basmatiris", cat: "torr" }, { text: "Couscous", cat: "torr" },
  { text: "Quinoa", cat: "torr" }, { text: "Linser", cat: "torr" }, { text: "Kikärtor", cat: "torr" },
  { text: "Mjöl", cat: "torr" }, { text: "Mjöl vetemjöl", cat: "torr" }, { text: "Mjöl råg", cat: "torr" },
  { text: "Socker", cat: "torr" }, { text: "Havregryn", cat: "torr" }, { text: "Mandelflarn", cat: "torr" },
  { text: "Mandlar", cat: "torr" }, { text: "Valnötter", cat: "torr" }, { text: "Cashewnötter", cat: "torr" },
  // Konserver
  { text: "Krossade tomater", cat: "konserver" }, { text: "Tomater på burk", cat: "konserver" },
  { text: "Kokosmjölk", cat: "konserver" }, { text: "Passata", cat: "konserver" },
  { text: "Buljong kycklingtärning", cat: "konserver" }, { text: "Buljong grönsak", cat: "konserver" },
  { text: "Sojasås", cat: "konserver" }, { text: "Fisksås", cat: "konserver" }, { text: "Sriracha", cat: "konserver" },
  { text: "Ketchup", cat: "konserver" }, { text: "Dijonsenap", cat: "konserver" }, { text: "Majonnäs", cat: "konserver" },
  // Bröd
  { text: "Bröd", cat: "brod" }, { text: "Frankoskt bröd", cat: "brod" }, { text: "Surdegsbröd", cat: "brod" },
  { text: "Knäckebröd", cat: "brod" }, { text: "Tortilla", cat: "brod" }, { text: "Pitabröd", cat: "brod" },
  { text: "Bagels", cat: "brod" }, { text: "Croissanter", cat: "brod" },
  // Fryst
  { text: "Frysta grönsaker", cat: "fryst" }, { text: "Frysta ärtor", cat: "fryst" },
  { text: "Frysta räkor", cat: "fryst" }, { text: "Glass", cat: "fryst" },
  // Kryddor
  { text: "Salt", cat: "kryddor" }, { text: "Svartpeppar", cat: "kryddor" }, { text: "Olivolja", cat: "kryddor" },
  { text: "Rapsolja", cat: "kryddor" }, { text: "Curry", cat: "kryddor" }, { text: "Gurkmeja", cat: "kryddor" },
  { text: "Paprikapulver", cat: "kryddor" }, { text: "Spiskummin", cat: "kryddor" }, { text: "Oregano", cat: "kryddor" },
  { text: "Basilika", cat: "kryddor" }, { text: "Koriander", cat: "kryddor" }, { text: "Dill", cat: "kryddor" },
  { text: "Persilja", cat: "kryddor" }, { text: "Rosmarin", cat: "kryddor" }, { text: "Balsamvinäger", cat: "kryddor" },
  // Dryck
  { text: "Juice apelsin", cat: "dryck" }, { text: "Juice äpple", cat: "dryck" },
  { text: "Mineralvatten", cat: "dryck" }, { text: "Kaffe", cat: "dryck" }, { text: "Te", cat: "dryck" },
  { text: "Vin", cat: "dryck" }, { text: "Öl", cat: "dryck" },
];

const normalizeStr = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const getSuggestions = (query) => {
  if (!query || query.length < 2) return [];
  const q = normalizeStr(query);
  return SUGGESTIONS_DB.filter(s => normalizeStr(s.text).startsWith(q)).slice(0, 6);
};

const guessCategoryFromText = (text) => {
  const t = normalizeStr(text);
  for (const s of SUGGESTIONS_DB) {
    if (normalizeStr(s.text) === t) return s.cat;
  }
  for (const s of SUGGESTIONS_DB) {
    if (normalizeStr(s.text).startsWith(t) || t.startsWith(normalizeStr(s.text).split(" ")[0])) return s.cat;
  }
  return "ovrigt";
};

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────
const SAMPLE_RECIPES = [
  {
    id: uid(), name: "Pastagratäng med bacon", tags: ["Barnvänligt","Budget"],
    ingredients: ["400 g pasta","200 g bacon","3 dl grädde","1.5 dl riven ost","2 ägg","1 lök"],
    instructions: ["Koka pasta al dente.","Stek bacon och lök.","Blanda grädde, ägg och ost.","Varva i form, grädda 200° i 25 min."],
    portions: 4, source: "", image: "", notes: ""
  },
  {
    id: uid(), name: "Linssoppa med kokos", tags: ["Vegetariskt","Snabbt","Budget"],
    ingredients: ["300 g röda linser","400 ml kokosmjölk","800 ml grönsaksbuljong","2 tomater","1 lök","1 msk curry"],
    instructions: ["Fräs lök och kryddor.","Tillsätt linser och buljong, koka 20 min.","Häll i kokosmjölk och tomater, simma 10 min."],
    portions: 4, source: "", image: "", notes: ""
  },
  {
    id: uid(), name: "Lax med citronsmör", tags: ["Snabbt","Lyxigt","Fisk"],
    ingredients: ["600 g laxfilé","80 g smör","1 citron","2 vitlöksklyftor","Dill"],
    instructions: ["Krydda laxen och stek 3 min/sida.","Smält smör med vitlök och citronskal.","Häll citronsmöret över vid servering."],
    portions: 4, source: "", image: "", notes: ""
  },
];

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Ico = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{flexShrink:0}}>
    <path d={d}/>
  </svg>
);
const I = {
  week:    "M19 4H18V2H16V4H8V2H6V4H5C3.89 4 3 4.9 3 6V20C3 21.1 3.89 22 5 22H19C20.1 22 21 21.1 21 20V6C21 4.9 20.1 4 19 4ZM19 20H5V9H19V20ZM7 11H9V13H7V11ZM11 11H13V13H11V11ZM15 11H17V13H15V11Z",
  chef:    "M18.06 22.99H11.03V21H4.84L2.91 22.99H1.07L3 21.07V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V19.93L23 21.99H21.17L19.24 20.07C18.9 20.04 18.22 20.01 18.06 22.99ZM19 5H5V19.52L6.11 18.41C6.85 17.67 7.97 17.47 8.93 17.9L9.87 18.32C10.57 18.63 11.38 18.63 12.08 18.32L13.02 17.9C13.98 17.47 15.1 17.67 15.84 18.41L17 19.58V5Z",
  cart:    "M17 18C15.9 18 15 18.9 15 20S15.9 22 17 22 19 21.1 19 20 18.1 18 17 18ZM1 2V4H3L6.6 11.59L5.25 14C5.09 14.32 5 14.65 5 15C5 16.1 5.9 17 7 17H19V15H7.42C7.28 15 7.17 14.89 7.17 14.75L7.2 14.63L8.1 13H15.55C16.3 13 16.96 12.59 17.3 11.97L20.88 5.48C20.96 5.34 21 5.17 21 5C21 4.45 20.55 4 20 4H5.21L4.27 2H1ZM7 18C5.9 18 5 18.9 5 20S5.9 22 7 22 9 21.1 9 20 8.1 18 7 18Z",
  plus:    "M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  check:   "M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z",
  trash:   "M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z",
  edit:    "M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C21.1 6.65 21.1 6.02 20.71 5.63L18.37 3.29C17.98 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z",
  close:   "M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",
  back:    "M20 11H7.83L13.42 5.41L12 4L4 12L12 20L13.41 18.59L7.83 13H20V11Z",
  search:  "M15.5 14H14.7L14.4 13.7C15.4 12.5 16 11 16 9.5C16 5.9 13.1 3 9.5 3C5.9 3 3 5.9 3 9.5C3 13.1 5.9 16 9.5 16C11 16 12.5 15.4 13.7 14.4L14 14.7V15.5L19 20.5L20.5 19L15.5 14ZM9.5 14C7 14 5 12 5 9.5C5 7 7 5 9.5 5C12 5 14 7 14 9.5C14 12 12 14 9.5 14Z",
  link:    "M17 7H13V9H17C18.65 9 20 10.35 20 12C20 13.65 18.65 15 17 15H13V17H17C19.76 17 22 14.76 22 12C22 9.24 19.76 7 17 7ZM11 15H7C5.35 15 4 13.65 4 12C4 10.35 5.35 9 7 9H11V7H7C4.24 7 2 9.24 2 12C2 14.76 4.24 17 7 17H11V15ZM8 13H16V11H8V13Z",
  tag:     "M21.41 11.58L12.41 2.58C12.05 2.22 11.55 2 11 2H4C2.9 2 2 2.9 2 4V11C2 11.55 2.22 12.05 2.59 12.42L11.59 21.42C11.95 21.78 12.45 22 13 22C13.55 22 14.05 21.78 14.41 21.41L21.41 14.41C21.78 14.05 22 13.55 22 13C22 12.45 21.77 11.94 21.41 11.58Z",
};

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Nunito:wght@300;400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #F7F3EE;
      --surface: #FFFFFF;
      --surface2: #F0EBE3;
      --border: #E4DDD3;
      --text: #1C1410;
      --text2: #7A6A5A;
      --text3: #B0A090;
      --accent: #3D6B4F;
      --accent-soft: #E8F2EC;
      --accent2: #C05C2A;
      --accent2-soft: #FAF0EA;
      --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06);
      --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
      --r: 16px;
      --r-sm: 10px;
      --r-xs: 7px;
      --fd: 'Lora', Georgia, serif;
      --fb: 'Nunito', system-ui, sans-serif;
      --tab-h: 82px;
    }

    html { font-size: 16px; }
    body, #root {
      font-family: var(--fb);
      background: var(--bg);
      color: var(--text);
      -webkit-font-smoothing: antialiased;
      overscroll-behavior: none;
      height: 100%;
      height: -webkit-fill-available;
    }

    button { cursor: pointer; border: none; background: none; font-family: inherit; -webkit-tap-highlight-color: transparent; }
    input, textarea, select { font-family: inherit; -webkit-appearance: none; }

    .app {
      display: flex; flex-direction: column;
      height: 100vh;
      height: -webkit-fill-available;
      max-width: 430px;
      margin: 0 auto;
      background: var(--bg);
      position: relative;
      overflow: hidden;
    }

    /* SCROLLABLE CONTENT */
    .scroll-area {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      padding-bottom: calc(var(--tab-h) + 12px);
    }

    /* TAB BAR */
    .tab-bar {
      position: fixed;
      bottom: 0; left: 50%;
      transform: translateX(-50%);
      width: 100%; max-width: 430px;
      height: var(--tab-h);
      background: rgba(255,255,255,0.92);
      backdrop-filter: blur(20px) saturate(1.8);
      -webkit-backdrop-filter: blur(20px) saturate(1.8);
      border-top: 1px solid rgba(228,221,211,0.6);
      display: flex;
      z-index: 50;
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }
    .tab-item {
      flex: 1;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      gap: 4px;
      color: var(--text3);
      transition: color 0.18s ease;
      padding-bottom: 4px;
      -webkit-tap-highlight-color: transparent;
    }
    .tab-item.active { color: var(--accent); }
    .tab-icon {
      width: 28px; height: 28px;
      display: flex; align-items: center; justify-content: center;
      border-radius: 8px;
      transition: background 0.18s ease, transform 0.15s ease;
    }
    .tab-item.active .tab-icon {
      background: var(--accent-soft);
      transform: scale(1.08);
    }
    .tab-label {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    /* HEADER */
    .page-header {
      padding: 16px 20px 12px;
      padding-top: calc(16px + env(safe-area-inset-top, 0px));
      background: var(--bg);
      position: sticky; top: 0; z-index: 20;
    }
    .page-title {
      font-family: var(--fd);
      font-size: 26px; font-weight: 700;
      color: var(--text);
      line-height: 1.1;
    }
    .page-sub {
      font-size: 13px; color: var(--text2);
      margin-top: 2px;
    }

    /* WEEK NAV */
    .week-nav {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 20px 16px;
    }
    .week-nav-btn {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: var(--surface);
      border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      color: var(--text2);
      font-size: 18px; font-weight: 300;
      box-shadow: var(--shadow);
    }
    .week-label-box {
      font-family: var(--fd);
      font-size: 15px; font-weight: 600;
      color: var(--text);
      background: var(--surface);
      padding: 7px 18px;
      border-radius: 20px;
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
    }

    /* DAY CARDS */
    .day-cards { padding: 0 20px; display: flex; flex-direction: column; gap: 10px; }
    .day-card {
      background: var(--surface);
      border-radius: var(--r);
      border: 1px solid var(--border);
      overflow: hidden;
      box-shadow: var(--shadow);
    }
    .day-card-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 16px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .day-name-row { display: flex; align-items: center; gap: 10px; }
    .day-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: var(--border);
      flex-shrink: 0;
    }
    .day-dot.has-meal { background: var(--accent); }
    .day-full-name {
      font-family: var(--fd);
      font-size: 15px; font-weight: 600;
      color: var(--text);
    }
    .day-meal-preview {
      font-size: 12px; color: var(--text2);
      margin-left: 18px; padding-bottom: 12px;
      padding-left: 16px;
    }
    .day-meals-body { padding: 0 16px 14px; display: flex; flex-direction: column; gap: 8px; }
    .meal-row {
      display: flex; align-items: center; gap: 10px;
      background: var(--bg);
      border-radius: var(--r-sm);
      padding: 10px 12px;
      border: 1px solid var(--border);
    }
    .meal-row-text {
      flex: 1;
      font-size: 14px;
      font-weight: 500;
      color: var(--text);
    }
    .meal-row-text.placeholder { color: var(--text3); font-weight: 400; font-style: italic; }
    .meal-remove { color: var(--text3); font-size: 18px; line-height: 1; padding: 2px 4px; }
    .meal-type-badge {
      font-size: 10px; font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text3);
      width: 26px; flex-shrink: 0;
    }

    /* RECIPE SECTION */
    .section-title {
      font-family: var(--fd);
      font-size: 18px; font-weight: 600;
      padding: 0 20px 12px;
      color: var(--text);
    }
    .recipe-scroll {
      display: flex; gap: 12px;
      padding: 0 20px 4px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .recipe-scroll::-webkit-scrollbar { display: none; }
    .recipe-card {
      flex-shrink: 0; width: 150px;
      background: var(--surface);
      border-radius: var(--r);
      border: 1px solid var(--border);
      overflow: hidden;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      box-shadow: var(--shadow);
      transition: transform 0.15s ease;
      active-scale: 0.97;
    }
    .recipe-card:active { transform: scale(0.97); }
    .recipe-card-img {
      height: 90px;
      background: var(--surface2);
      display: flex; align-items: center; justify-content: center;
      color: var(--text3);
      overflow: hidden;
    }
    .recipe-card-img img { width: 100%; height: 100%; object-fit: cover; }
    .recipe-card-body { padding: 10px 10px 12px; }
    .recipe-card-name {
      font-family: var(--fd);
      font-size: 13px; font-weight: 600;
      line-height: 1.3;
      color: var(--text);
      margin-bottom: 5px;
    }

    /* RECIPE GRID (list view) */
    .recipe-list { padding: 0 20px; display: flex; flex-direction: column; gap: 10px; }
    .recipe-list-item {
      background: var(--surface);
      border-radius: var(--r);
      border: 1px solid var(--border);
      display: flex; align-items: center; gap: 12px;
      padding: 12px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      box-shadow: var(--shadow);
    }
    .recipe-list-item:active { background: var(--surface2); }
    .recipe-list-img {
      width: 60px; height: 60px;
      border-radius: var(--r-sm);
      background: var(--surface2);
      display: flex; align-items: center; justify-content: center;
      color: var(--text3);
      flex-shrink: 0;
      overflow: hidden;
    }
    .recipe-list-img img { width: 100%; height: 100%; object-fit: cover; }
    .recipe-list-name {
      font-family: var(--fd);
      font-size: 15px; font-weight: 600;
      color: var(--text);
      margin-bottom: 3px;
    }

    /* CHIPS / TAGS */
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 4px 11px;
      border-radius: 20px;
      font-size: 11.5px; font-weight: 600;
      background: var(--surface2);
      color: var(--text2);
      border: 1.5px solid var(--border);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .chip.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .chip.green { background: var(--accent-soft); color: var(--accent); border-color: transparent; }

    /* SHOPPING */
    .shop-add-row {
      padding: 0 20px 16px;
      position: relative;
    }
    .shop-input-wrap {
      display: flex; gap: 10px; align-items: center;
    }
    .shop-input {
      flex: 1;
      padding: 12px 16px;
      border-radius: var(--r-sm);
      border: 1.5px solid var(--border);
      background: var(--surface);
      font-size: 15px;
      color: var(--text);
      outline: none;
      box-shadow: var(--shadow);
    }
    .shop-input:focus { border-color: var(--accent); }
    .shop-add-btn {
      width: 46px; height: 46px;
      border-radius: var(--r-sm);
      background: var(--accent);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(61,107,79,0.3);
    }

    /* AUTOCOMPLETE */
    .autocomplete-drop {
      position: absolute;
      top: 100%; left: 20px; right: 76px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--r-sm);
      overflow: hidden;
      box-shadow: var(--shadow-lg);
      z-index: 40;
      animation: acFadeIn 0.15s ease;
    }
    @keyframes acFadeIn { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
    .autocomplete-item {
      padding: 12px 16px;
      display: flex; align-items: center; gap: 10px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background 0.1s;
    }
    .autocomplete-item:not(:last-child) { border-bottom: 1px solid var(--border); }
    .autocomplete-item:active { background: var(--surface2); }
    .autocomplete-cat-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: var(--accent);
      flex-shrink: 0;
    }
    .autocomplete-text { font-size: 14px; font-weight: 500; color: var(--text); flex: 1; }
    .autocomplete-cat { font-size: 11px; color: var(--text3); }

    /* CATEGORY SECTION */
    .cat-section { margin-bottom: 4px; }
    .cat-header {
      display: flex; align-items: center; gap: 8px;
      padding: 14px 20px 6px;
    }
    .cat-emoji { font-size: 16px; }
    .cat-title {
      font-size: 12px; font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text2);
    }
    .cat-count {
      font-size: 11px;
      background: var(--surface2);
      color: var(--text3);
      padding: 1px 7px;
      border-radius: 10px;
      margin-left: auto;
    }
    .shop-item {
      display: flex; align-items: center; gap: 12px;
      padding: 11px 20px;
      background: var(--surface);
      margin: 0 12px 4px;
      border-radius: var(--r-sm);
      border: 1px solid var(--border);
      transition: opacity 0.2s;
    }
    .shop-item.checked { opacity: 0.38; }
    .shop-item.checked .shop-item-text { text-decoration: line-through; }
    .check-circle {
      width: 24px; height: 24px;
      border-radius: 50%;
      border: 2px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .check-circle.on { background: var(--accent); border-color: var(--accent); color: #fff; }
    .shop-item-text { flex: 1; font-size: 14.5px; font-weight: 500; }
    .shop-delete { color: var(--text3); padding: 6px; opacity: 0.4; transition: opacity 0.15s; }
    .shop-item:hover .shop-delete { opacity: 0.7; }

    /* BOTTOM SAFE AREA */
    .safe-bottom { height: env(safe-area-inset-bottom, 0px); }

    /* INPUTS & FORMS */
    .field { margin-bottom: 16px; }
    .field-label {
      display: block;
      font-size: 11.5px; font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text2);
      margin-bottom: 7px;
    }
    .field-input {
      width: 100%;
      padding: 12px 14px;
      border: 1.5px solid var(--border);
      border-radius: var(--r-sm);
      font-size: 15px;
      color: var(--text);
      background: var(--surface);
      outline: none;
    }
    .field-input:focus { border-color: var(--accent); }
    .field-input::placeholder { color: var(--text3); }
    textarea.field-input { min-height: 90px; resize: none; line-height: 1.6; }

    /* MODAL / SHEET */
    .sheet-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.38);
      z-index: 80;
      display: flex; align-items: flex-end;
      animation: overlayIn 0.2s ease;
    }
    @keyframes overlayIn { from { opacity: 0 } to { opacity: 1 } }
    .sheet {
      width: 100%; max-width: 430px;
      margin: 0 auto;
      background: var(--bg);
      border-radius: 24px 24px 0 0;
      max-height: 90vh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      animation: sheetUp 0.3s cubic-bezier(0.32,1.25,0.68,1);
      padding-bottom: env(safe-area-inset-bottom, 20px);
    }
    @keyframes sheetUp { from { transform: translateY(100%) } to { transform: none } }
    .sheet-handle {
      width: 36px; height: 4px;
      background: var(--border);
      border-radius: 2px;
      margin: 12px auto 0;
    }
    .sheet-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px 12px;
    }
    .sheet-title {
      font-family: var(--fd);
      font-size: 20px; font-weight: 700;
      color: var(--text);
    }
    .sheet-body { padding: 0 20px; }
    .sheet-footer { padding: 12px 20px 4px; }

    /* BUTTON STYLES */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      padding: 13px 20px;
      border-radius: var(--r-sm);
      font-size: 15px; font-weight: 600;
      transition: opacity 0.15s, transform 0.1s;
      letter-spacing: 0.01em;
      -webkit-tap-highlight-color: transparent;
    }
    .btn:active { transform: scale(0.97); opacity: 0.9; }
    .btn-full { width: 100%; }
    .btn-green { background: var(--accent); color: #fff; box-shadow: 0 2px 10px rgba(61,107,79,0.25); }
    .btn-ghost { color: var(--text2); background: var(--surface); border: 1.5px solid var(--border); }
    .btn-sm { padding: 8px 14px; font-size: 13px; }
    .btn-danger { background: #FEE8E2; color: #C93B1A; }
    .btn-icon-round {
      width: 38px; height: 38px;
      border-radius: 50%;
      background: var(--surface);
      border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      color: var(--text2);
      box-shadow: var(--shadow);
    }

    /* RECIPE DETAIL */
    .recipe-detail-hero {
      height: 220px;
      background: var(--surface2);
      display: flex; align-items: center; justify-content: center;
      color: var(--text3);
      position: relative;
      overflow: hidden;
    }
    .recipe-detail-hero img { width: 100%; height: 100%; object-fit: cover; }
    .detail-body { padding: 20px; }
    .detail-section-label {
      font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.1em;
      color: var(--text3);
      margin-bottom: 10px; margin-top: 20px;
    }
    .ing-pill {
      display: inline-flex;
      background: var(--surface2);
      border-radius: 20px;
      padding: 5px 12px;
      font-size: 13.5px;
      color: var(--text);
      margin: 3px;
    }
    .step-row { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
    .step-n {
      font-family: var(--fd);
      font-size: 22px; font-weight: 700;
      color: var(--border);
      min-width: 24px; line-height: 1.2;
    }
    .step-t { font-size: 14px; line-height: 1.7; color: var(--text); }

    /* PORTIONS */
    .portions-row { display: flex; align-items: center; gap: 14px; }
    .port-btn {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: var(--surface2);
      border: 1px solid var(--border);
      font-size: 18px; font-weight: 400;
      color: var(--text2);
      display: flex; align-items: center; justify-content: center;
    }
    .port-num {
      font-family: var(--fd);
      font-size: 20px; font-weight: 700;
      min-width: 24px; text-align: center;
    }

    /* EMPTY */
    .empty {
      text-align: center;
      padding: 50px 30px;
      color: var(--text2);
    }
    .empty-icon { font-size: 44px; margin-bottom: 14px; opacity: 0.5; }
    .empty h3 { font-family: var(--fd); font-size: 19px; font-weight: 600; color: var(--text); margin-bottom: 7px; }
    .empty p { font-size: 14px; line-height: 1.6; color: var(--text2); }

    /* SEARCH */
    .search-wrap {
      padding: 0 20px 16px;
    }
    .search-inner {
      display: flex; align-items: center; gap: 10px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      border-radius: var(--r-sm);
      padding: 10px 14px;
    }
    .search-inner input { flex: 1; border: none; background: transparent; outline: none; font-size: 15px; color: var(--text); }
    .search-inner input::placeholder { color: var(--text3); }

    /* FAB */
    .fab {
      position: fixed;
      bottom: calc(var(--tab-h) + 16px);
      right: max(20px, calc(50% - 195px));
      width: 52px; height: 52px;
      border-radius: 50%;
      background: var(--accent);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 16px rgba(61,107,79,0.35);
      z-index: 30;
      -webkit-tap-highlight-color: transparent;
    }
    .fab:active { transform: scale(0.94); }

    /* tabs in sheet */
    .stabs { display: flex; gap: 0; background: var(--surface2); border-radius: var(--r-xs); padding: 3px; margin-bottom: 16px; }
    .stab {
      flex: 1; padding: 8px; border-radius: calc(var(--r-xs) - 2px);
      font-size: 13px; font-weight: 600; color: var(--text2);
      text-align: center; cursor: pointer;
    }
    .stab.active { background: var(--surface); color: var(--text); box-shadow: var(--shadow); }

    ::-webkit-scrollbar { width: 0; }
  `}</style>
);

// ─── SCALE INGREDIENTS ────────────────────────────────────────────────────────
const scaleIngredients = (ings, factor) =>
  ings.map(ing => {
    const m = ing.match(/^([\d,.]+)\s*(.*)/);
    if (!m) return ing;
    const num = parseFloat(m[1].replace(",", "."));
    const scaled = Math.round(num * factor * 4) / 4;
    return `${scaled % 1 === 0 ? scaled : scaled.toString()} ${m[2]}`;
  });

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("week");
  const [recipes, setRecipes] = useState(() => load("mp2_recipes", SAMPLE_RECIPES));
  const [menus, setMenus] = useState(() => load("mp2_menus", { v1: { id:"v1", name:"Vecka 1", days: {} } }));
  const [activeWeek, setActiveWeek] = useState(() => load("mp2_week", "v1"));
  const [shopping, setShopping] = useState(() => load("mp2_shop", []));
  const [sheet, setSheet] = useState(null);
  const [detailRecipe, setDetailRecipe] = useState(null);

  useEffect(() => save("mp2_recipes", recipes), [recipes]);
  useEffect(() => save("mp2_menus", menus), [menus]);
  useEffect(() => save("mp2_week", activeWeek), [activeWeek]);
  useEffect(() => save("mp2_shop", shopping), [shopping]);

  const weeks = Object.values(menus);
  const weekIdx = weeks.findIndex(w => w.id === activeWeek);
  const currentMenu = menus[activeWeek] || weeks[0];

  const addWeek = () => {
    const id = uid();
    const n = weeks.length + 1;
    setMenus(p => ({ ...p, [id]: { id, name: `Vecka ${n}`, days: {} } }));
    setActiveWeek(id);
  };

  const setMeal = (day, val) => {
    setMenus(p => ({
      ...p,
      [activeWeek]: {
        ...p[activeWeek],
        days: { ...p[activeWeek].days, [day]: val }
      }
    }));
  };
  const clearMeal = (day) => {
    setMenus(p => {
      const days = { ...p[activeWeek].days };
      delete days[day];
      return { ...p, [activeWeek]: { ...p[activeWeek], days } };
    });
  };

  const addRecipe = (r) => setRecipes(p => [{ id: uid(), ...r }, ...p]);
  const updateRecipe = (id, r) => { setRecipes(p => p.map(x => x.id === id ? { ...x, ...r } : x)); setDetailRecipe(pr => pr?.id === id ? { ...pr, ...r } : pr); };
  const deleteRecipe = (id) => { setRecipes(p => p.filter(x => x.id !== id)); setDetailRecipe(null); };

  const addShoppingItems = (items) => setShopping(p => [...p, ...items]);
  const toggleShop = (id) => setShopping(p => p.map(x => x.id === id ? { ...x, checked: !x.checked } : x));
  const deleteShop = (id) => setShopping(p => p.filter(x => x.id !== id));
  const clearChecked = () => setShopping(p => p.filter(x => !x.checked));

  return (
    <>
      <GS />
      <div className="app">
        <div className="scroll-area">
          {tab === "week" && !sheet && (
            <WeekTab
              menus={menus} weeks={weeks} weekIdx={weekIdx} activeWeek={activeWeek}
              setActiveWeek={setActiveWeek} currentMenu={currentMenu}
              recipes={recipes} setMeal={setMeal} clearMeal={clearMeal}
              addWeek={addWeek} setSheet={setSheet}
              onRecipeTap={(r) => { setDetailRecipe(r); setTab("recipes"); }}
            />
          )}
          {tab === "recipes" && !sheet && (
            detailRecipe
              ? <RecipeDetail
                  recipe={detailRecipe}
                  onBack={() => setDetailRecipe(null)}
                  onEdit={() => setSheet({ type:"editRecipe", recipe: detailRecipe })}
                  onDelete={() => { deleteRecipe(detailRecipe.id); }}
                  addToShopping={(items) => addShoppingItems(items)}
                />
              : <RecipesTab
                  recipes={recipes}
                  onSelect={setDetailRecipe}
                  onNew={() => setSheet({ type:"newRecipe" })}
                />
          )}
          {tab === "shopping" && !sheet && (
            <ShoppingTab
              items={shopping}
              onToggle={toggleShop}
              onDelete={deleteShop}
              onClearChecked={clearChecked}
              onAdd={(items) => addShoppingItems(items)}
            />
          )}
        </div>

        {/* TAB BAR */}
        <div className="tab-bar">
          {[
            { id:"week", icon: I.week, label:"Matsedel" },
            { id:"recipes", icon: I.chef, label:"Recept" },
            { id:"shopping", icon: I.cart, label:"Inköp" },
          ].map(t => (
            <div key={t.id} className={`tab-item${tab === t.id ? " active":""}`}
              onClick={() => { setTab(t.id); if (t.id !== "recipes") setDetailRecipe(null); }}
            >
              <div className="tab-icon"><Ico d={t.icon} size={22}/></div>
              <span className="tab-label">{t.label}</span>
            </div>
          ))}
        </div>

        {/* FAB – new recipe */}
        {tab === "recipes" && !detailRecipe && !sheet && (
          <button className="fab" onClick={() => setSheet({ type:"newRecipe" })}>
            <Ico d={I.plus} size={24}/>
          </button>
        )}

        {/* SHEETS */}
        {sheet?.type === "newRecipe" && (
          <RecipeSheet onClose={() => setSheet(null)} onSave={(r) => { addRecipe(r); setSheet(null); }}/>
        )}
        {sheet?.type === "editRecipe" && (
          <RecipeSheet initial={sheet.recipe} onClose={() => setSheet(null)} onSave={(r) => { updateRecipe(sheet.recipe.id, r); setSheet(null); }}/>
        )}
        {sheet?.type === "addMeal" && (
          <AddMealSheet
            day={sheet.day} recipes={recipes}
            onClose={() => setSheet(null)}
            onSave={(val) => { setMeal(sheet.day, val); setSheet(null); }}
          />
        )}
      </div>
    </>
  );
}

// ─── WEEK TAB ─────────────────────────────────────────────────────────────────
function WeekTab({ weeks, weekIdx, activeWeek, setActiveWeek, currentMenu, recipes, clearMeal, addWeek, setSheet, onRecipeTap }) {
  const [expanded, setExpanded] = useState(null);
  const current = currentMenu || {};
  const days = current.days || {};

  const getRecipe = (id) => id ? recipes.find(r => r.id === id) : null;
  const recentRecipes = recipes.slice(0, 8);

  return (
    <>
      <div className="page-header">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div className="page-title">Matsedel</div>
            <div className="page-sub">Planera veckans middagar</div>
          </div>
          <button className="btn-icon-round" onClick={addWeek} title="Ny vecka">
            <Ico d={I.plus} size={18}/>
          </button>
        </div>
      </div>

      {/* Week nav */}
      <div className="week-nav">
        <button className="week-nav-btn" onClick={() => setActiveWeek(weeks[Math.max(0, weekIdx-1)]?.id)} disabled={weekIdx===0} style={{opacity:weekIdx===0?0.3:1}}>‹</button>
        <span className="week-label-box">{current.name || "Vecka"}</span>
        <button className="week-nav-btn" onClick={() => setActiveWeek(weeks[Math.min(weeks.length-1, weekIdx+1)]?.id)} disabled={weekIdx===weeks.length-1} style={{opacity:weekIdx===weeks.length-1?0.3:1}}>›</button>
      </div>

      {/* Days */}
      <div className="day-cards">
        {DAYS_SV.map((day, di) => {
          const val = days[day];
          const recipe = val?.recipeId ? getRecipe(val.recipeId) : null;
          const mealName = recipe ? recipe.name : (val?.custom || null);
          const isOpen = expanded === day;

          return (
            <div key={day} className="day-card">
              <div className="day-card-header" onClick={() => setExpanded(isOpen ? null : day)}>
                <div className="day-name-row">
                  <div className={`day-dot${mealName ? " has-meal" : ""}`}/>
                  <span className="day-full-name">{day}</span>
                  {mealName && !isOpen && (
                    <span style={{ fontSize:13, color:"var(--text2)", fontStyle:"italic", maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{mealName}</span>
                  )}
                </div>
                <span style={{ color:"var(--text3)", fontSize:18, lineHeight:1 }}>{isOpen ? "⌃" : "⌄"}</span>
              </div>

              {isOpen && (
                <div className="day-meals-body">
                  {mealName ? (
                    <div className="meal-row">
                      <span className="meal-type-badge">🍽</span>
                      <span
                        className="meal-row-text"
                        onClick={() => recipe && onRecipeTap(recipe)}
                        style={{ cursor: recipe ? "pointer" : "default" }}
                      >{mealName}</span>
                      <button className="meal-remove" onClick={() => clearMeal(day)}>×</button>
                    </div>
                  ) : (
                    <div className="meal-row" style={{ cursor:"pointer" }} onClick={() => setSheet({ type:"addMeal", day })}>
                      <span className="meal-type-badge">🍽</span>
                      <span className="meal-row-text placeholder">Lägg till middag…</span>
                      <Ico d={I.plus} size={18} />
                    </div>
                  )}
                  {!mealName && (
                    <button className="btn btn-ghost btn-sm btn-full" style={{marginTop:4}} onClick={() => setSheet({ type:"addMeal", day })}>
                      + Välj recept eller skriv in rätt
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick recipes */}
      {recentRecipes.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop:28 }}>Dina recept</div>
          <div className="recipe-scroll">
            {recentRecipes.map(r => (
              <div key={r.id} className="recipe-card" onClick={() => onRecipeTap(r)}>
                <div className="recipe-card-img">
                  {r.image ? <img src={r.image} alt={r.name}/> : <Ico d={I.chef} size={32}/>}
                </div>
                <div className="recipe-card-body">
                  <div className="recipe-card-name">{r.name}</div>
                  <div className="chips">
                    {r.tags?.slice(0,2).map(t => <span key={t} className="chip green">{t}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ height: 16 }} />
        </>
      )}
    </>
  );
}

// ─── ADD MEAL SHEET ──────────────────────────────────────────────────────────
function AddMealSheet({ day, recipes, onClose, onSave }) {
  const [mode, setMode] = useState("custom"); // "custom" | "recipe"
  const [custom, setCustom] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [addShop, setAddShop] = useState(false);
  const [portions, setPortions] = useState(4);

  const filtered = recipes.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
  const selected = selectedId ? recipes.find(r => r.id === selectedId) : null;

  const handleSave = () => {
    if (mode === "custom" && !custom.trim()) return;
    if (mode === "recipe" && !selectedId) return;
    onSave({
      recipeId: mode === "recipe" ? selectedId : null,
      custom: mode === "custom" ? custom.trim() : null,
      portions: mode === "recipe" ? portions : null,
      addShop: mode === "recipe" ? addShop : false,
    });
  };

  return (
    <div className="sheet-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="sheet-handle"/>
        <div className="sheet-header">
          <div className="sheet-title">Lägg till — {day}</div>
          <button className="btn-icon-round" onClick={onClose}><Ico d={I.close} size={18}/></button>
        </div>
        <div className="sheet-body">
          <div className="stabs" style={{ marginBottom: 16 }}>
            <div className={`stab${mode==="custom"?" active":""}`} onClick={() => setMode("custom")}>Skriv in rätt</div>
            <div className={`stab${mode==="recipe"?" active":""}`} onClick={() => setMode("recipe")}>Välj recept</div>
          </div>

          {mode === "custom" && (
            <div className="field">
              <label className="field-label">Vad ska du laga?</label>
              <input
                className="field-input"
                placeholder="T.ex. Tacos, Soppa, Pizza…"
                value={custom}
                onChange={e => setCustom(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {mode === "recipe" && (
            <>
              <div className="search-wrap" style={{ padding:"0 0 12px" }}>
                <div className="search-inner">
                  <Ico d={I.search} size={16}/>
                  <input placeholder="Sök bland recept…" value={search} onChange={e => setSearch(e.target.value)} autoFocus/>
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8, maxHeight:240, overflowY:"auto" }}>
                {filtered.map(r => (
                  <div key={r.id}
                    className="recipe-list-item"
                    style={{ border: selectedId===r.id ? "2px solid var(--accent)" : undefined }}
                    onClick={() => { setSelectedId(r.id); setPortions(r.portions||4); }}
                  >
                    <div className="recipe-list-img">
                      {r.image ? <img src={r.image} alt=""/> : <Ico d={I.chef} size={24}/>}
                    </div>
                    <div style={{ flex:1 }}>
                      <div className="recipe-list-name">{r.name}</div>
                      <div style={{ fontSize:12, color:"var(--text2)" }}>{r.portions} port.</div>
                    </div>
                    {selectedId===r.id && <Ico d={I.check} size={20} />}
                  </div>
                ))}
                {filtered.length === 0 && <div className="empty" style={{padding:"20px 0"}}><p>Inga recept hittades</p></div>}
              </div>

              {selected && (
                <div style={{ marginTop:12, padding:"12px 14px", background:"var(--surface)", borderRadius:"var(--r-sm)", border:"1px solid var(--border)" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:"var(--text2)" }}>Portioner</span>
                    <div className="portions-row">
                      <button className="port-btn" onClick={() => setPortions(p => Math.max(1,p-1))}>−</button>
                      <span className="port-num">{portions}</span>
                      <button className="port-btn" onClick={() => setPortions(p => p+1)}>+</button>
                    </div>
                  </div>
                  <label style={{ display:"flex", alignItems:"center", gap:9, fontSize:13.5, fontWeight:500 }}>
                    <input type="checkbox" checked={addShop} onChange={e => setAddShop(e.target.checked)} style={{ width:18, height:18 }}/>
                    Lägg ingredienser i inköpslistan
                  </label>
                </div>
              )}
            </>
          )}
        </div>
        <div className="sheet-footer">
          <button className="btn btn-green btn-full" onClick={handleSave}
            disabled={(mode==="custom" && !custom.trim()) || (mode==="recipe" && !selectedId)}
            style={{ opacity: ((mode==="custom"&&!custom.trim())||(mode==="recipe"&&!selectedId)) ? 0.4 : 1 }}
          >Spara</button>
        </div>
      </div>
    </div>
  );
}

// ─── RECIPES TAB ──────────────────────────────────────────────────────────────
function RecipesTab({ recipes, onSelect, onNew }) {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState(null);

  const filtered = recipes.filter(r => {
    const ms = r.name.toLowerCase().includes(search.toLowerCase());
    const mt = !activeTag || r.tags?.includes(activeTag);
    return ms && mt;
  });

  const usedTags = [...new Set(recipes.flatMap(r => r.tags || []))];

  return (
    <>
      <div className="page-header">
        <div className="page-title">Recept</div>
        <div className="page-sub">{recipes.length} sparade</div>
      </div>
      <div className="search-wrap">
        <div className="search-inner">
          <Ico d={I.search} size={16}/>
          <input placeholder="Sök recept…" value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      {usedTags.length > 0 && (
        <div style={{ padding:"0 20px 16px" }}>
          <div className="chips">
            <div className={`chip${!activeTag?" active":""}`} onClick={() => setActiveTag(null)}>Alla</div>
            {usedTags.map(t => (
              <div key={t} className={`chip${activeTag===t?" active":""}`} onClick={() => setActiveTag(activeTag===t?null:t)}>{t}</div>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0
        ? <div className="empty">
            <div className="empty-icon">🍽️</div>
            <h3>Inga recept</h3>
            <p>Tryck på + för att lägga till ditt första recept.</p>
          </div>
        : <div className="recipe-list">
            {filtered.map(r => (
              <div key={r.id} className="recipe-list-item" onClick={() => onSelect(r)}>
                <div className="recipe-list-img">
                  {r.image ? <img src={r.image} alt=""/> : <Ico d={I.chef} size={26}/>}
                </div>
                <div style={{ flex:1 }}>
                  <div className="recipe-list-name">{r.name}</div>
                  <div style={{ fontSize:12, color:"var(--text2)", marginBottom:4 }}>{r.portions} port. · {r.ingredients?.length} ingredienser</div>
                  <div className="chips">
                    {r.tags?.slice(0,3).map(t => <span key={t} className="chip green">{t}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
      }
      <div style={{ height: 20 }}/>
    </>
  );
}

// ─── RECIPE DETAIL ───────────────────────────────────────────────────────────
function RecipeDetail({ recipe, onBack, onEdit, onDelete, addToShopping }) {
  const [portions, setPortions] = useState(recipe.portions || 4);
  const factor = portions / (recipe.portions || 4);
  const scaled = scaleIngredients(recipe.ingredients || [], factor);

  const handleAddShopping = () => {
    const items = scaled.map(ing => ({
      id: uid(),
      text: ing,
      cat: guessCategoryFromText(ing.replace(/^\d+[.,]?\d*\s*[a-zA-ZåäöÅÄÖ]*\s*/, "")),
      recipe: recipe.name,
      checked: false,
    }));
    addToShopping(items);
    alert("Ingredienser tillagda i inköpslistan!");
  };

  return (
    <>
      <div className="page-header" style={{ display:"flex", alignItems:"center", gap:12 }}>
        <button className="btn-icon-round" onClick={onBack}><Ico d={I.back} size={18}/></button>
        <div style={{ flex:1 }}>
          <div className="page-title" style={{ fontSize:20 }}>{recipe.name}</div>
        </div>
        <button className="btn-icon-round" onClick={onEdit}><Ico d={I.edit} size={16}/></button>
        <button className="btn-icon-round btn-danger" style={{ background:"#fee8e2" }} onClick={() => { if(confirm("Ta bort?")) onDelete(); }}><Ico d={I.trash} size={16}/></button>
      </div>

      <div className="recipe-detail-hero">
        {recipe.image ? <img src={recipe.image} alt={recipe.name}/> : <Ico d={I.chef} size={60}/>}
      </div>

      <div className="detail-body">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <div className="chips">
            {recipe.tags?.map(t => <span key={t} className="chip green">{t}</span>)}
          </div>
          {recipe.source && (
            <a href={recipe.source} target="_blank" rel="noreferrer" style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, color:"var(--accent)" }}>
              <Ico d={I.link} size={14}/>Källa
            </a>
          )}
        </div>

        {recipe.notes && (
          <div style={{ background:"var(--surface2)", borderRadius:"var(--r-sm)", padding:"12px 14px", fontSize:14, color:"var(--text2)", fontStyle:"italic", marginBottom:12 }}>
            {recipe.notes}
          </div>
        )}

        {/* Portions + shopping */}
        <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r)", padding:"14px 16px", marginBottom:4 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--text3)", marginBottom:5 }}>Portioner</div>
              <div className="portions-row">
                <button className="port-btn" onClick={() => setPortions(p => Math.max(1,p-1))}>−</button>
                <span className="port-num">{portions}</span>
                <button className="port-btn" onClick={() => setPortions(p => p+1)}>+</button>
              </div>
            </div>
            <button className="btn btn-green btn-sm" onClick={handleAddShopping}>
              <Ico d={I.cart} size={15}/>Lägg i inköpslista
            </button>
          </div>
        </div>

        <div className="detail-section-label">Ingredienser {factor!==1&&`(för ${portions} port.)`}</div>
        <div style={{ display:"flex", flexWrap:"wrap" }}>
          {scaled.map((ing, i) => <span key={i} className="ing-pill">{ing}</span>)}
        </div>

        {recipe.instructions?.length > 0 && (
          <>
            <div className="detail-section-label" style={{ marginTop:20 }}>Gör så här</div>
            {recipe.instructions.map((step, i) => (
              <div key={i} className="step-row">
                <span className="step-n">{i+1}</span>
                <span className="step-t">{step}</span>
              </div>
            ))}
          </>
        )}
        <div style={{ height:16 }}/>
      </div>
    </>
  );
}

// ─── SHOPPING TAB ─────────────────────────────────────────────────────────────
function ShoppingTab({ items, onToggle, onDelete, onClearChecked, onAdd }) {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const inputRef = useRef(null);

  const handleInputChange = (val) => {
    setInput(val);
    setSuggestions(getSuggestions(val));
  };

  const addItem = (text, cat) => {
    const resolved = cat || guessCategoryFromText(text);
    onAdd([{ id: uid(), text, cat: resolved, checked: false, recipe: "Manuellt" }]);
    setInput("");
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && input.trim()) {
      addItem(input.trim());
    }
  };

  const checkedCount = items.filter(x => x.checked).length;

  // Group by category
  const byCat = {};
  items.forEach(item => {
    const c = item.cat || "ovrigt";
    if (!byCat[c]) byCat[c] = [];
    byCat[c].push(item);
  });

  const orderedCats = CATEGORIES.filter(c => byCat[c.id]);

  return (
    <>
      <div className="page-header">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div className="page-title">Inköpslista</div>
            <div className="page-sub">{items.length - checkedCount} kvar · {checkedCount} klara</div>
          </div>
          {checkedCount > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={onClearChecked}>Rensa klara</button>
          )}
        </div>
      </div>

      {/* Add input */}
      <div className="shop-add-row">
        <div className="shop-input-wrap">
          <input
            ref={inputRef}
            className="shop-input"
            placeholder="Lägg till vara…"
            value={input}
            onChange={e => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          <button className="shop-add-btn" onClick={() => input.trim() && addItem(input.trim())}>
            <Ico d={I.plus} size={22}/>
          </button>
        </div>

        {/* Autocomplete */}
        {suggestions.length > 0 && (
          <div className="autocomplete-drop">
            {suggestions.map((s, i) => {
              const cat = CATEGORIES.find(c => c.id === s.cat);
              return (
                <div key={i} className="autocomplete-item" onPointerDown={e => { e.preventDefault(); addItem(s.text, s.cat); }}>
                  <div className="autocomplete-cat-dot" style={{ background: s.cat === "kott" ? "#c93b1a" : s.cat === "fisk" ? "#1a6bc9" : s.cat === "gront" ? "#3d6b4f" : s.cat === "mejeri" ? "#c9841a" : "#8b7355" }}/>
                  <span className="autocomplete-text">{s.text}</span>
                  <span className="autocomplete-cat">{cat?.emoji} {cat?.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🛒</div>
          <h3>Inköpslistan är tom</h3>
          <p>Skriv in varor ovan eller generera från ett recept.</p>
        </div>
      ) : (
        orderedCats.map(cat => {
          const catItems = byCat[cat.id] || [];
          return (
            <div key={cat.id} className="cat-section">
              <div className="cat-header">
                <span className="cat-emoji">{cat.emoji}</span>
                <span className="cat-title">{cat.label}</span>
                <span className="cat-count">{catItems.filter(x=>!x.checked).length}/{catItems.length}</span>
              </div>
              {catItems.map(item => (
                <div key={item.id} className={`shop-item${item.checked?" checked":""}`}>
                  <div
                    className={`check-circle${item.checked?" on":""}`}
                    onPointerDown={e => { e.preventDefault(); onToggle(item.id); }}
                    style={{ touchAction:"none" }}
                  >
                    {item.checked && <Ico d={I.check} size={13}/>}
                  </div>
                  <span className="shop-item-text">{item.text}</span>
                  <button
                    className="shop-delete"
                    onPointerDown={e => { e.preventDefault(); onDelete(item.id); }}
                    style={{ touchAction:"none" }}
                  >
                    <Ico d={I.trash} size={15}/>
                  </button>
                </div>
              ))}
            </div>
          );
        })
      )}
      <div style={{ height: 16 }} />
    </>
  );
}

// ─── RECIPE FORM SHEET ────────────────────────────────────────────────────────
function RecipeSheet({ initial, onSave, onClose }) {
  const [tab, setTab] = useState(initial ? "info" : "import");
  const [form, setForm] = useState({
    name: initial?.name || "",
    portions: initial?.portions || 4,
    source: initial?.source || "",
    image: initial?.image || "",
    notes: initial?.notes || "",
    tags: initial?.tags || [],
    ingredients: initial?.ingredients?.join("\n") || "",
    instructions: initial?.instructions?.join("\n\n") || "",
  });

  // ── Import state ──
  const [importQuery, setImportQuery] = useState("");
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState("");
  const [importDone, setImportDone] = useState(false);
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const [parsed, setParsed] = useState(null); // holds the parsed recipe object

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const toggleTag = (t) => set("tags", form.tags.includes(t) ? form.tags.filter(x=>x!==t) : [...form.tags, t]);

  const chatInstruction = importQuery.trim()
    ? `Hämta receptet "${importQuery.trim()}" och svara ENBART med detta JSON (ingen annan text, inga backticks):\n{"name":"","portions":4,"ingredients":[""],"instructions":[""],"notes":"","image":""}`
    : "";

  const handleCopy = () => {
    navigator.clipboard.writeText(chatInstruction).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // fallback: select text in textarea
    });
    setStep(2);
  };

  const handlePasteJson = () => {
    setImportError("");
    const raw = importJson.trim();
    if (!raw) { setImportError("Klistra in JSON-svaret från Claude här."); return; }
    try {
      const clean = raw.replace(/```json|```/gi, "").trim();
      const match = clean.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Ingen JSON hittad");
      const p = JSON.parse(match[0]);
      if (!p.name && (!Array.isArray(p.ingredients) || p.ingredients.length === 0)) {
        throw new Error("Receptet verkar tomt – kontrollera JSON-formatet");
      }
      setParsed(p);
      setImportDone(true);
      setStep(4);
    } catch(e) {
      setImportError("Kunde inte läsa: " + e.message);
    }
  };

  const handleConfirmImport = () => {
    if (!parsed) return;
    setForm({
      name: parsed.name || "",
      portions: Number(parsed.portions) || 4,
      source: importQuery.trim(),
      image: parsed.image || "",
      notes: parsed.notes || "",
      tags: [],
      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients.join("\n") : "",
      instructions: Array.isArray(parsed.instructions) ? parsed.instructions.join("\n\n") : "",
    });
    setTab("info");
  };

  const handleSave = (overrideData) => {
    const src = overrideData || form;
    if (!src.name?.trim()) { alert("Ange ett receptnamn."); return; }
    onSave({
      name: src.name.trim(),
      portions: parseInt(src.portions) || 4,
      source: (src.source || "").trim(),
      image: (src.image || "").trim(),
      notes: (src.notes || "").trim(),
      tags: src.tags || [],
      ingredients: typeof src.ingredients === "string"
        ? src.ingredients.split("\n").map(s=>s.trim()).filter(Boolean)
        : src.ingredients || [],
      instructions: typeof src.instructions === "string"
        ? src.instructions.split("\n\n").map(s=>s.trim()).filter(Boolean)
        : src.instructions || [],
    });
  };

  const tabs = initial
    ? ["info","ingredients","instructions"]
    : ["import","info","ingredients","instructions"];
  const tabLabels = { import:"Importera", info:"Info", ingredients:"Ingredienser", instructions:"Instruktioner" };

  return (
    <div className="sheet-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" style={{ maxHeight:"94vh" }}>
        <div className="sheet-handle"/>
        <div className="sheet-header">
          <div className="sheet-title">{initial ? "Redigera" : "Nytt recept"}</div>
          <button className="btn-icon-round" onClick={onClose}><Ico d={I.close} size={18}/></button>
        </div>

        <div style={{ padding:"0 20px 12px" }}>
          <div className="stabs">
            {tabs.map(t => (
              <div key={t} className={`stab${tab===t?" active":""}`} onClick={() => setTab(t)}>
                {tabLabels[t]}
              </div>
            ))}
          </div>
        </div>

        <div className="sheet-body">

          {/* ── IMPORT FLIKEN ── */}
          {tab === "import" && (
            <div>
              {/* Steg-indikator */}
              <div style={{ display:"flex", gap:8, marginBottom:20 }}>
                {[1,2,3].map(n => (
                  <div key={n} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                    <div style={{
                      width:28, height:28, borderRadius:"50%",
                      background: step >= n ? "var(--accent)" : "var(--surface2)",
                      color: step >= n ? "#fff" : "var(--text3)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:13, fontWeight:700, border: step >= n ? "none" : "1px solid var(--border)"
                    }}>{n}</div>
                    <div style={{ fontSize:10, color:"var(--text3)", textAlign:"center", lineHeight:1.3 }}>
                      {n===1?"Ange recept":n===2?"Fråga Claude":"Klistra in"}
                    </div>
                  </div>
                ))}
              </div>

              {/* Steg 1 */}
              {step === 1 && (
                <>
                  <div style={{ background:"var(--surface2)", borderRadius:"var(--r-sm)", padding:"12px 14px", marginBottom:16, fontSize:13, color:"var(--text2)", lineHeight:1.5 }}>
                    Ange ett receptnamn eller klistra in en länk. Sedan får du en färdig fråga att ställa till Claude i chatten.
                  </div>
                  <div className="field">
                    <label className="field-label">Receptnamn eller länk</label>
                    <input
                      className="field-input"
                      placeholder='T.ex. "Lasagne" eller en ICA-länk'
                      value={importQuery}
                      onChange={e => setImportQuery(e.target.value)}
                      autoFocus
                      onKeyDown={e => e.key === "Enter" && importQuery.trim() && setStep(2)}
                    />
                  </div>
                  <button
                    className="btn btn-green btn-full"
                    disabled={!importQuery.trim()}
                    style={{ opacity: importQuery.trim() ? 1 : 0.4 }}
                    onClick={() => setStep(2)}
                  >
                    Nästa →
                  </button>
                </>
              )}

              {/* Steg 2 */}
              {step === 2 && (
                <>
                  <div style={{ background:"var(--surface2)", borderRadius:"var(--r-sm)", padding:"12px 14px", marginBottom:14, fontSize:13, color:"var(--text2)", lineHeight:1.5 }}>
                    <strong style={{ color:"var(--text)" }}>Kopiera texten nedan</strong> och klistra in den i ett <em>nytt</em> chattfönster med Claude. Svara på vad Claude svarar i steg 3.
                  </div>

                  {/* Textruta med instruktionen */}
                  <div style={{ position:"relative", marginBottom:12 }}>
                    <textarea
                      readOnly
                      value={chatInstruction}
                      style={{
                        width:"100%", minHeight:100,
                        background:"var(--surface)", border:"1.5px solid var(--border)",
                        borderRadius:"var(--r-sm)", padding:"10px 12px",
                        fontSize:13, color:"var(--text)", lineHeight:1.6,
                        resize:"none", fontFamily:"monospace"
                      }}
                      onFocus={e => e.target.select()}
                    />
                  </div>

                  <button className="btn btn-green btn-full" onClick={handleCopy} style={{ marginBottom:10 }}>
                    {copied ? "✓ Kopierat!" : "Kopiera frågan"}
                  </button>
                  <button className="btn btn-ghost btn-full" onClick={() => setStep(3)}>
                    Jag har frågat Claude → Gå till steg 3
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)} style={{ marginTop:8, color:"var(--text3)" }}>
                    ← Tillbaka
                  </button>
                </>
              )}

              {/* Steg 3 */}
              {step === 3 && (
                <>
                  <div style={{ background:"var(--surface2)", borderRadius:"var(--r-sm)", padding:"12px 14px", marginBottom:14, fontSize:13, color:"var(--text2)", lineHeight:1.5 }}>
                    <strong style={{ color:"var(--text)" }}>Kopiera Claudes hela svar</strong> (JSON-blocket) och klistra in det nedan.
                  </div>
                  <div className="field">
                    <label className="field-label">Klistra in Claudes svar här</label>
                    <textarea
                      className="field-input"
                      placeholder={'{"name":"Lasagne","portions":4,"ingredients":[...],...}'}
                      value={importJson}
                      onChange={e => { setImportJson(e.target.value); setImportError(""); }}
                      style={{ minHeight:140, fontFamily:"monospace", fontSize:12 }}
                      autoFocus
                    />
                  </div>
                  {importError && (
                    <div style={{ background:"#fff0ed", border:"1px solid #fcc", borderRadius:"var(--r-xs)", padding:"10px 12px", fontSize:12, color:"#c0392b", marginBottom:12 }}>
                      {importError}
                    </div>
                  )}
                  <button className="btn btn-green btn-full" onClick={handlePasteJson} disabled={!importJson.trim()} style={{ opacity: importJson.trim() ? 1 : 0.4, marginBottom:8 }}>
                    Läs in receptet
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setStep(2)} style={{ color:"var(--text3)" }}>
                    ← Tillbaka
                  </button>
                </>
              )}

              {/* Steg 4 – förhandsgranskning */}
              {step === 4 && parsed && (
                <>
                  <div style={{ background:"var(--accent-soft)", border:"1px solid #c8e6d4", borderRadius:"var(--r-sm)", padding:"12px 14px", marginBottom:16, display:"flex", alignItems:"center", gap:8, fontSize:13, color:"var(--accent)", fontWeight:600 }}>
                    <Ico d={I.check} size={16}/>Receptet är inläst – se förhandsgranskning nedan
                  </div>

                  <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r)", overflow:"hidden", marginBottom:14 }}>
                    <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
                      <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--text3)", marginBottom:4 }}>Namn</div>
                      <div style={{ fontSize:16, fontWeight:600, fontFamily:"var(--fd)", color:"var(--text)" }}>{parsed.name}</div>
                      <div style={{ fontSize:13, color:"var(--text2)", marginTop:2 }}>{parsed.portions} portioner</div>
                    </div>

                    {Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0 && (
                      <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
                        <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--text3)", marginBottom:8 }}>
                          Ingredienser ({parsed.ingredients.length} st)
                        </div>
                        {parsed.ingredients.map((ing, i) => (
                          <div key={i} style={{ fontSize:13, color:"var(--text)", padding:"4px 0", display:"flex", alignItems:"center", gap:8, borderBottom:"1px solid var(--border)" }}>
                            <span style={{ width:5, height:5, borderRadius:"50%", background:"var(--accent)", flexShrink:0, display:"inline-block" }}/>
                            {ing}
                          </div>
                        ))}
                      </div>
                    )}

                    {Array.isArray(parsed.instructions) && parsed.instructions.length > 0 && (
                      <div style={{ padding:"14px 16px" }}>
                        <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", color:"var(--text3)", marginBottom:8 }}>
                          Instruktioner ({parsed.instructions.length} steg)
                        </div>
                        {parsed.instructions.map((s, i) => (
                          <div key={i} style={{ fontSize:13, color:"var(--text)", padding:"6px 0", borderBottom: i < parsed.instructions.length-1 ? "1px solid var(--border)" : "none", display:"flex", gap:10 }}>
                            <span style={{ fontFamily:"var(--fd)", fontSize:18, fontWeight:700, color:"var(--border)", flexShrink:0, lineHeight:1.3 }}>{i+1}</span>
                            <span style={{ lineHeight:1.6 }}>{s}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button className="btn btn-green btn-full" onClick={() => {
                    handleSave({
                      name: parsed.name,
                      portions: parsed.portions,
                      source: importQuery.trim(),
                      image: parsed.image || "",
                      notes: parsed.notes || "",
                      tags: [],
                      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients.join("\n") : "",
                      instructions: Array.isArray(parsed.instructions) ? parsed.instructions.join("\n\n") : "",
                    });
                  }} style={{ marginBottom:8 }}>
                    <Ico d={I.check} size={18}/>Spara recept
                  </button>
                  <button className="btn btn-ghost btn-full btn-sm" onClick={handleConfirmImport} style={{ color:"var(--text2)" }}>
                    Redigera innan jag sparar
                  </button>
                </>
              )}

              <div style={{ marginTop:20, borderTop:"1px solid var(--border)", paddingTop:16 }}>
                <button className="btn btn-ghost btn-full" onClick={() => setTab("info")} style={{ fontSize:13 }}>
                  Hoppa över – fyll i manuellt
                </button>
              </div>
            </div>
          )}

          {tab === "info" && (
            <>
              {importDone && (
                <div style={{ background:"var(--accent-soft)", border:"1px solid #c8e6d4", borderRadius:"var(--r-sm)", padding:"10px 14px", fontSize:13, color:"var(--accent)", marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
                  <Ico d={I.check} size={15}/>Recept inläst! Granska och justera nedan.
                </div>
              )}
              <div className="field">
                <label className="field-label">Namn *</label>
                <input className="field-input" placeholder="Receptets namn" value={form.name} onChange={e => set("name",e.target.value)}/>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <div className="field" style={{ flex:"0 0 100px" }}>
                  <label className="field-label">Portioner</label>
                  <input type="number" className="field-input" value={form.portions} min={1} onChange={e => set("portions",e.target.value)}/>
                </div>
                <div className="field" style={{ flex:1 }}>
                  <label className="field-label">Källänk</label>
                  <input className="field-input" placeholder="https://…" value={form.source} onChange={e => set("source",e.target.value)}/>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Bild-URL</label>
                <input className="field-input" placeholder="https://…" value={form.image} onChange={e => set("image",e.target.value)}/>
              </div>
              <div className="field">
                <label className="field-label">Anteckningar</label>
                <textarea className="field-input" placeholder="Tips, anpassningar…" value={form.notes} onChange={e => set("notes",e.target.value)} style={{minHeight:70}}/>
              </div>
              <div className="field">
                <label className="field-label">Taggar</label>
                <div className="chips" style={{marginTop:6}}>
                  {TAGS.map(t => <div key={t} className={`chip${form.tags.includes(t)?" active":""}`} onClick={() => toggleTag(t)}>{t}</div>)}
                </div>
              </div>
            </>
          )}

          {tab === "ingredients" && (
            <div className="field">
              <label className="field-label">En ingrediens per rad</label>
              <textarea className="field-input" placeholder={"400 g pasta\n200 g bacon\n3 dl grädde"} value={form.ingredients} onChange={e => set("ingredients",e.target.value)} style={{minHeight:300}}/>
            </div>
          )}

          {tab === "instructions" && (
            <div className="field">
              <label className="field-label">Ett steg per stycke (blank rad = nytt steg)</label>
              <textarea className="field-input" placeholder={"Koka pasta.\n\nStek bacon.\n\nBlanda ihop."} value={form.instructions} onChange={e => set("instructions",e.target.value)} style={{minHeight:300}}/>
            </div>
          )}
        </div>

        {tab !== "import" && (
          <div className="sheet-footer">
            <button className="btn btn-green btn-full" onClick={handleSave}>
              <Ico d={I.check} size={18}/>Spara recept
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
