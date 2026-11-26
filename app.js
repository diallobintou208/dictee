/* Dictée — application de dictée vocale (PWA)
   Reconnaissance : Web Speech API · Lecture : speechSynthesis · Traduction : API Translator du navigateur, sinon MyMemory */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('dv:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('dv:' + k, JSON.stringify(v)); } catch {} }
};

/* ---------- Textes de l'interface ---------- */
const I18N = {
  fr: {
    appName: 'Dictée', notes: 'Mes notes', theme: 'Thème', settings: 'Réglages', dictationLang: 'Langue de dictée',
    placeholder: 'Touchez le micro et parlez. Vous pouvez aussi écrire ou corriger directement ici.',
    listen: 'Écouter', stopReading: 'Arrêter', translate: 'Traduire', copy: 'Copier', share: 'Partager', export: 'Exporter', undo: 'Annuler', clear: 'Effacer',
    micStart: 'Démarrer la dictée', micStop: 'Arrêter la dictée', tapToSpeak: 'Touchez pour dicter', listeningNow: 'Je vous écoute…', starting: 'Démarrage…',
    translation: 'Traduction', targetLang: 'Langue cible', close: 'Fermer', replaceText: 'Remplacer mon texte',
    myNotes: 'Mes notes', searchNotes: 'Rechercher dans mes notes', newNote: 'Nouvelle note', untitled: 'Note sans titre', noNotes: 'Aucune note trouvée.',
    installTitle: "Installer l'application", installText: "Ouvrez Dictée comme une vraie appli, sans passer par le navigateur.", install: 'Installer',
    installIos: "Sur iPhone : touchez le bouton Partager de Safari, puis « Sur l'écran d'accueil ».", installManual: "Dans le menu du navigateur, choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
    appearance: 'Apparence', auto: 'Auto', light: 'Clair', dark: 'Sombre', uiLang: "Langue de l'interface", textSize: 'Taille du texte',
    dictation: 'Dictée', voiceCmds: 'Commandes vocales', voiceCmdsHelp: "Dites « virgule », « point », « à la ligne », « point d'interrogation »… ou « comma », « new line » en anglais.",
    autoCaps: 'Majuscules automatiques', autoCapsHelp: 'Met une majuscule au début de chaque phrase.',
    keepAwake: "Garder l'écran allumé", keepAwakeHelp: "Pendant la dictée, l'écran ne se met pas en veille.",
    reading: 'Lecture à voix haute', voice: 'Voix', speed: 'Vitesse', defaultVoice: 'Voix par défaut', help: 'Aide',
    help1: 'Raccourci clavier : Ctrl + Entrée pour démarrer ou arrêter la dictée.',
    help2: 'Vos notes sont enregistrées automatiquement sur cet appareil uniquement.',
    help3: 'La reconnaissance vocale passe par le service de votre navigateur (Google pour Chrome, Apple pour Safari) et demande une connexion Internet.',
    help4: 'Fonctionne dans Chrome, Edge et Safari. Firefox ne propose pas la dictée.',
    grpFr: 'Français', grpEn: 'English', grpOther: 'Autres langues',
    words: n => n + (n > 1 ? ' mots' : ' mot'),
    copied: 'Texte copié', copyFail: 'Copie impossible, sélectionnez le texte à la main', nothing: "Il n'y a pas encore de texte",
    cleared: 'Texte effacé', deleted: 'Note supprimée', undone: 'Modification annulée', nothingToUndo: 'Rien à annuler', exported: 'Fichier enregistré',
    noSR: "La dictée n'est pas disponible dans ce navigateur. Ouvrez l'application dans Chrome, Edge ou Safari.",
    noMic: "Accès au micro refusé. Autorisez le micro dans les réglages du navigateur, puis réessayez.",
    noDevice: 'Aucun micro détecté.', netErr: 'La dictée a besoin d\'Internet. Vérifiez votre connexion.',
    langErr: "Cette langue n'est pas prise en charge par votre navigateur.", offline: 'Vous êtes hors ligne : vos notes restent accessibles, la dictée reprendra avec Internet.',
    noTTS: 'La lecture vocale n\'est pas disponible ici.', translating: 'Traduction en cours…', trFail: 'Traduction impossible pour le moment. Vérifiez votre connexion.',
    trLocal: 'Traduit sur votre appareil.', trOnline: 'Traduit par le service en ligne MyMemory (environ 5 000 caractères par jour).',
    sameLang: 'Choisissez une langue différente de celle du texte.', replaced: 'Texte remplacé par la traduction', installed: 'Application installée'
  },
  en: {
    appName: 'Dictation', notes: 'My notes', theme: 'Theme', settings: 'Settings', dictationLang: 'Dictation language',
    placeholder: 'Tap the mic and speak. You can also type or fix things directly here.',
    listen: 'Listen', stopReading: 'Stop', translate: 'Translate', copy: 'Copy', share: 'Share', export: 'Export', undo: 'Undo', clear: 'Clear',
    micStart: 'Start dictation', micStop: 'Stop dictation', tapToSpeak: 'Tap to dictate', listeningNow: 'Listening…', starting: 'Starting…',
    translation: 'Translation', targetLang: 'Target language', close: 'Close', replaceText: 'Replace my text',
    myNotes: 'My notes', searchNotes: 'Search my notes', newNote: 'New note', untitled: 'Untitled note', noNotes: 'No notes found.',
    installTitle: 'Install the app', installText: 'Open Dictation like a real app, without the browser.', install: 'Install',
    installIos: 'On iPhone: tap Safari\'s Share button, then "Add to Home Screen".', installManual: 'In the browser menu, choose "Install app" or "Add to Home screen".',
    appearance: 'Appearance', auto: 'Auto', light: 'Light', dark: 'Dark', uiLang: 'Interface language', textSize: 'Text size',
    dictation: 'Dictation', voiceCmds: 'Voice commands', voiceCmdsHelp: 'Say "comma", "period", "new line", "question mark"… or "virgule", "à la ligne" in French.',
    autoCaps: 'Auto capitalization', autoCapsHelp: 'Capitalizes the first letter of each sentence.',
    keepAwake: 'Keep screen on', keepAwakeHelp: 'The screen stays awake while you dictate.',
    reading: 'Read aloud', voice: 'Voice', speed: 'Speed', defaultVoice: 'Default voice', help: 'Help',
    help1: 'Keyboard shortcut: Ctrl + Enter to start or stop dictation.',
    help2: 'Your notes are saved automatically, on this device only.',
    help3: 'Speech recognition uses your browser\'s service (Google for Chrome, Apple for Safari) and needs an Internet connection.',
    help4: 'Works in Chrome, Edge and Safari. Firefox does not offer dictation.',
    grpFr: 'Français', grpEn: 'English', grpOther: 'Other languages',
    words: n => n + (n === 1 ? ' word' : ' words'),
    copied: 'Text copied', copyFail: 'Could not copy, please select the text manually', nothing: 'There is no text yet',
    cleared: 'Text cleared', deleted: 'Note deleted', undone: 'Change undone', nothingToUndo: 'Nothing to undo', exported: 'File saved',
    noSR: 'Dictation is not available in this browser. Open the app in Chrome, Edge or Safari.',
    noMic: 'Microphone access denied. Allow the microphone in your browser settings, then try again.',
    noDevice: 'No microphone found.', netErr: 'Dictation needs the Internet. Check your connection.',
    langErr: 'This language is not supported by your browser.', offline: 'You are offline: your notes are still here, dictation will resume online.',
    noTTS: 'Read aloud is not available here.', translating: 'Translating…', trFail: 'Translation unavailable right now. Check your connection.',
    trLocal: 'Translated on your device.', trOnline: 'Translated by the MyMemory online service (about 5,000 characters per day).',
    sameLang: 'Pick a language different from the text.', replaced: 'Text replaced with the translation', installed: 'App installed'
  }
};

/* ---------- Langues ---------- */
const LANGS = [
  ['grpFr', [['fr-FR', 'Français (France)'], ['fr-CA', 'Français (Canada)'], ['fr-BE', 'Français (Belgique)'], ['fr-CH', 'Français (Suisse)']]],
  ['grpEn', [['en-US', 'English (United States)'], ['en-GB', 'English (United Kingdom)'], ['en-CA', 'English (Canada)'], ['en-AU', 'English (Australia)'], ['en-IE', 'English (Ireland)'], ['en-IN', 'English (India)'], ['en-NG', 'English (Nigeria)'], ['en-GH', 'English (Ghana)'], ['en-KE', 'English (Kenya)'], ['en-ZA', 'English (South Africa)']]],
  ['grpOther', [['ar-MA', 'العربية (المغرب)'], ['ar-DZ', 'العربية (الجزائر)'], ['ar-TN', 'العربية (تونس)'], ['ar-EG', 'العربية (مصر)'], ['ar-SA', 'العربية (السعودية)'],
    ['de-DE', 'Deutsch'], ['es-ES', 'Español (España)'], ['es-MX', 'Español (México)'], ['is-IS', 'Íslenska'], ['it-IT', 'Italiano'], ['nl-NL', 'Nederlands'],
    ['pl-PL', 'Polski'], ['pt-PT', 'Português (Portugal)'], ['pt-BR', 'Português (Brasil)'], ['ro-RO', 'Română'], ['sw-KE', 'Kiswahili (Kenya)'], ['sw-TZ', 'Kiswahili (Tanzania)'],
    ['tr-TR', 'Türkçe'], ['af-ZA', 'Afrikaans'], ['zu-ZA', 'isiZulu'], ['ru-RU', 'Русский'], ['uk-UA', 'Українська'], ['hi-IN', 'हिन्दी'], ['zh-CN', '中文 (普通话)'], ['ja-JP', '日本語'], ['ko-KR', '한국어']]]
];
const ALL_LANGS = LANGS.flatMap(g => g[1]);
const TR_TARGETS = [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية'], ['de', 'Deutsch'], ['es', 'Español'], ['is', 'Íslenska'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['pt', 'Português'], ['ro', 'Română'], ['sw', 'Kiswahili'], ['tr', 'Türkçe'], ['ru', 'Русский'], ['uk', 'Українська'], ['hi', 'हिन्दी'], ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어']];
const TTS_LOCALE = { fr: 'fr-FR', en: 'en-US', ar: 'ar-SA', de: 'de-DE', es: 'es-ES', is: 'is-IS', it: 'it-IT', nl: 'nl-NL', pl: 'pl-PL', pt: 'pt-PT', ro: 'ro-RO', sw: 'sw-KE', tr: 'tr-TR', ru: 'ru-RU', uk: 'uk-UA', hi: 'hi-IN', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' };
const base = code => code.split('-')[0];

function detectLang() {
  const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr-FR'];
  for (const p of prefs) { const hit = ALL_LANGS.find(l => l[0].toLowerCase() === p.toLowerCase()); if (hit) return hit[0]; }
  for (const p of prefs) { const hit = ALL_LANGS.find(l => base(l[0]) === base(p)); if (hit) return hit[0]; }
  return 'fr-FR';
}
const uiDefault = /^en/i.test(navigator.language || '') ? 'en' : 'fr';

/* ---------- État ---------- */
const state = {
  ui: store.get('ui', uiDefault),
  theme: store.get('theme', 'auto'),
  lang: store.get('lang', detectLang()),
  lastFr: store.get('lastFr', 'fr-FR'),
  lastEn: store.get('lastEn', 'en-US'),
  fs: store.get('fs', 19),
  cmds: store.get('cmds', true),
  caps: store.get('caps', true),
  wake: store.get('wake', true),
  rate: store.get('rate', 1),
  voices: store.get('voices', {}),
  trTo: store.get('trTo', null),
  notes: store.get('notes', []),
  current: store.get('current', null)
};
const t = (k, ...a) => { const v = (I18N[state.ui] || I18N.fr)[k]; return typeof v === 'function' ? v(...a) : (v ?? k); };

/* ---------- Éléments ---------- */
const editor = $('#editor'), interimEl = $('#interim'), micBtn = $('#mic'), statusEl = $('#status');
const timerEl = $('#timer'), countEl = $('#count'), langSelect = $('#langSelect'), toastEl = $('#toast');

/* ---------- Notes ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function currentNote() { return state.notes.find(n => n.id === state.current); }
function ensureNote() {
  if (!currentNote()) {
    const n = { id: uid(), text: '', created: Date.now(), updated: Date.now() };
    state.notes.unshift(n); state.current = n.id; persistNotes();
  }
  return currentNote();
}
function persistNotes() {
  // ne garde pas les notes vides qui ne sont pas ouvertes
  state.notes = state.notes.filter(n => n.text.trim() || n.id === state.current);
  store.set('notes', state.notes); store.set('current', state.current);
}
let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const n = ensureNote();
    if (n.text !== editor.value) { n.text = editor.value; n.updated = Date.now(); }
    persistNotes(); renderTitle();
  }, 300);
}
function flushSave() { clearTimeout(saveTimer); const n = ensureNote(); if (n.text !== editor.value) { n.text = editor.value; n.updated = Date.now(); } persistNotes(); }
function titleOf(n) { const first = (n.text || '').trim().split('\n')[0].trim(); return first ? (first.length > 48 ? first.slice(0, 48) + '…' : first) : t('untitled'); }
function renderTitle() { const n = currentNote(); $('#noteTitle').textContent = n && n.text.trim() ? titleOf(n) : ''; }
function openNote(id) {
  flushSave(); state.current = id; const n = currentNote();
  editor.value = n ? n.text : ''; undoStack.length = 0; stable = editor.value; caret = editor.value.length;
  persistNotes(); renderTitle(); updateCount();
}
function newNote() {
  flushSave();
  const n = { id: uid(), text: '', created: Date.now(), updated: Date.now() };
  state.notes.unshift(n); openNote(n.id);
}

/* ---------- Annuler ---------- */
const undoStack = [];
let stable = '', typingTimer = null, caret = 0;
function pushUndo(v) { if (undoStack[undoStack.length - 1] !== v) undoStack.push(v); if (undoStack.length > 60) undoStack.shift(); }
function setText(v, pos) {
  if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
  pushUndo(editor.value);
  editor.value = v; stable = v;
  caret = pos ?? v.length;
  try { editor.setSelectionRange(caret, caret); } catch {}
  updateCount(); scheduleSave();
}
function undo() {
  if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; stable = editor.value; }
  if (!undoStack.length) return toast(t('nothingToUndo'));
  const v = undoStack.pop(); editor.value = v; stable = v; caret = v.length;
  updateCount(); scheduleSave(); toast(t('undone'));
}
editor.addEventListener('input', () => {
  if (!typingTimer) pushUndo(stable);
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => { typingTimer = null; stable = editor.value; }, 900);
  caret = editor.selectionEnd; updateCount(); scheduleSave();
});
['keyup', 'click', 'select', 'focus'].forEach(ev => editor.addEventListener(ev, () => { caret = editor.selectionEnd; }));

function wordCount(s) { const m = s.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu); return m ? m.length : 0; }
function updateCount() { countEl.textContent = t('words', wordCount(editor.value)); }

/* ---------- Commandes vocales et mise en forme ---------- */
const L = '(?<![\\p{L}\\p{N}])', R = '(?![\\p{L}\\p{N}])';
const rx = (words) => new RegExp(L + '(?:' + words + ')' + R, 'giu');
const COMMANDS = {
  fr: [
    [rx('nouveau paragraphe'), '\n\n'], [rx("(?:retour )?à la ligne|nouvelle ligne"), '\n'],
    [rx("point d['’ ]?interrogation"), '?'], [rx("point d['’ ]?exclamation"), '!'],
    [rx('points? de suspension'), '…'], [rx('point[- ]virgule'), ';'], [rx('deux[- ]points'), ':'],
    [rx('ouvrez? les guillemets|ouvrir les guillemets'), '«'], [rx('fermez? les guillemets|fermer les guillemets'), '»'],
    [rx('ouvrez? la parenthèse|ouvrir la parenthèse'), '('], [rx('fermez? la parenthèse|fermer la parenthèse'), ')'],
    [rx('point final'), '.'], [rx('virgule'), ','], [rx('tiret'), '-'],
    [new RegExp(L + 'point' + '(?=\\s*(?:$|\\n))', 'giu'), '.']
  ],
  en: [
    [rx('new paragraph'), '\n\n'], [rx('new line|next line'), '\n'],
    [rx('question mark'), '?'], [rx('exclamation (?:mark|point)'), '!'], [rx('dot dot dot|ellipsis'), '…'],
    [rx('semi[- ]?colon'), ';'], [rx('colon'), ':'], [rx('open quotes?'), '“'], [rx('close quotes?|end quotes?|unquote'), '”'],
    [rx('open (?:parenthesis|bracket)'), '('], [rx('close (?:parenthesis|bracket)'), ')'],
    [rx('full stop'), '.'], [rx('comma'), ','], [rx('dash|hyphen'), '-'],
    [new RegExp(L + 'period' + '(?=\\s*(?:$|\\n))', 'giu'), '.']
  ]
};
function tidy(s, lb) {
  s = s.replace(/[ \t]+/g, ' ')
       .replace(/ *\n */g, '\n')
       .replace(/ +([,.…)\]])/g, '$1')
       .replace(/([(\[“]) +/g, '$1')
       .replace(/ +”/g, '”')
       .replace(/([,;:!?…])(?=[\p{L}\p{N}«“(])/gu, '$1 ')
       .replace(/\.(?=\p{L})/gu, '. ');
  if (lb === 'fr') {
    s = s.replace(/ *([;:!?»])/g, ' $1').replace(/« */g, '« ')
         .replace(/^ /, '').replace(/\n /g, '\n');
  } else {
    s = s.replace(/ +([;:!?])/g, '$1');
  }
  return s;
}
function capitalize(s) { return s.replace(/^(\s*[«“("']?\s*)(\p{Ll})/u, (m, a, b) => a + b.toLocaleUpperCase()); }
function processPhrase(raw, before) {
  const lb = base(state.lang);
  let s = raw.replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (state.cmds && COMMANDS[lb]) for (const [re, rep] of COMMANDS[lb]) s = s.replace(re, ' ' + rep + ' ');
  s = tidy(s, lb).replace(/[ \t ]+$/, '');
  if (!s.trim()) return s.includes('\n') ? s : '';
  const head = s.replace(/^ +/, '');
  const prev = before.replace(/[  ]+$/, '');
  if (state.caps) {
    const startSentence = !prev.trim() || /[.!?…]["”»)]?$/.test(prev) || /\n$/.test(prev);
    s = startSentence ? capitalize(head) : head;
    s = s.replace(/([.!?…]\s+|\n)(\p{Ll})/gu, (m, a, b) => a + b.toLocaleUpperCase());
  } else s = head;
  // espace entre l'ancien texte et le nouveau
  const needsSpace = before && !/[\s(«“\[-]$/.test(before) && !/^[\n,.…)\]”]/.test(s) && !(lb === 'fr' && /^ /.test(s));
  if (lb === 'fr' && /^ /.test(s) && /\s$/.test(before)) s = s.replace(/^ /, '');
  if (lb !== 'fr' && /^[;:!?]/.test(s) && /\s$/.test(before)) { /* laisse tel quel */ }
  return (needsSpace ? ' ' : '') + s;
}
function insertDictated(raw) {
  const v = editor.value;
  const pos = Math.min(caret ?? v.length, v.length);
  const before = v.slice(0, pos), after = v.slice(pos);
  let piece = processPhrase(raw, before);
  if (!piece) return;
  if (after && !/^[\s,.;:!?…)\]»”]/.test(after) && !/\s$/.test(piece)) piece += ' ';
  setText(before + piece + after, (before + piece).length);
  if (document.activeElement !== editor) editor.scrollTop = editor.scrollHeight;
}

/* ---------- Reconnaissance vocale ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const isAndroid = /Android/i.test(navigator.userAgent);
let rec = null, want = false, active = false, pendingInterim = '', restarts = [], t0 = 0, tick = null, wakeLock = null;

function setListening(on) {
  active = on;
  document.body.classList.toggle('listening', on || want);
  const label = on || want ? t('micStop') : t('micStart');
  micBtn.title = label; micBtn.setAttribute('aria-label', label); micBtn.setAttribute('aria-pressed', String(on || want));
  statusEl.textContent = want ? (on ? t('listeningNow') : t('starting')) : t('tapToSpeak');
}
function startTimer() {
  t0 = Date.now(); clearInterval(tick);
  const draw = () => { const s = Math.floor((Date.now() - t0) / 1000); timerEl.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  draw(); tick = setInterval(draw, 500);
}
async function lockScreen() {
  if (!state.wake || !('wakeLock' in navigator)) return;
  try { wakeLock = await navigator.wakeLock.request('screen'); } catch {}
}
function unlockScreen() { try { wakeLock && wakeLock.release(); } catch {} wakeLock = null; }

function buildRecognizer() {
  const r = new SR();
  r.lang = state.lang;
  r.interimResults = true;
  r.continuous = !isAndroid;   // Chrome Android répète les phrases en mode continu
  r.maxAlternatives = 1;
  r.onstart = () => setListening(true);
  r.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) { insertDictated(res[0].transcript); pendingInterim = ''; }
      else interim += res[0].transcript;
    }
    pendingInterim = interim;
    interimEl.textContent = interim;
  };
  r.onerror = (e) => {
    const err = e.error;
    if (err === 'no-speech' || err === 'aborted') return;
    if (err === 'not-allowed' || err === 'service-not-allowed') { want = false; showBanner(t('noMic')); }
    else if (err === 'audio-capture') { want = false; toast(t('noDevice')); }
    else if (err === 'network') { want = false; toast(t('netErr')); }
    else if (err === 'language-not-supported') { want = false; toast(t('langErr')); }
  };
  r.onend = () => {
    if (pendingInterim.trim()) { insertDictated(pendingInterim); pendingInterim = ''; }
    interimEl.textContent = '';
    if (want) {
      const now = Date.now(); restarts = restarts.filter(x => now - x < 4000); restarts.push(now);
      if (restarts.length > 6) { stopDictation(); return; }
      setTimeout(() => { if (want) { try { r.lang = state.lang; r.start(); } catch { stopDictation(); } } }, isAndroid ? 120 : 60);
      setListening(false);
    } else finishStop();
  };
  return r;
}
function startDictation() {
  if (!SR) { showBanner(t('noSR')); return; }
  if (!navigator.onLine) toast(t('netErr'));
  stopSpeaking();
  want = true; restarts = [];
  caret = document.activeElement === editor ? editor.selectionEnd : (caret ?? editor.value.length);
  if (!rec) rec = buildRecognizer();
  rec.lang = state.lang;
  try { rec.start(); } catch { /* déjà démarré */ }
  setListening(false); startTimer(); lockScreen();
  if (navigator.vibrate) navigator.vibrate(12);
}
function stopDictation() {
  want = false;
  if (rec) { try { rec.stop(); } catch {} }
  setListening(false);
  setTimeout(() => { if (!want && active) { try { rec.abort(); } catch {} finishStop(); } }, 2500);
}
function finishStop() {
  active = false; clearInterval(tick); unlockScreen(); setListening(false);
  if (navigator.vibrate) navigator.vibrate(8);
}
function toggleDictation() { want ? stopDictation() : startDictation(); }
micBtn.addEventListener('click', toggleDictation);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && want) lockScreen(); });

/* ---------- Langue de dictée ---------- */
function renderLangSelect() {
  langSelect.innerHTML = LANGS.map(([g, items]) =>
    `<optgroup label="${t(g)}">${items.map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</optgroup>`).join('');
  langSelect.value = state.lang;
}
function setLang(code) {
  state.lang = code; store.set('lang', code);
  if (base(code) === 'fr') { state.lastFr = code; store.set('lastFr', code); }
  if (base(code) === 'en') { state.lastEn = code; store.set('lastEn', code); }
  langSelect.value = code;
  $$('[data-quick]').forEach(b => b.setAttribute('aria-pressed', String(base(code) === b.dataset.quick)));
  document.documentElement.lang = base(code) === 'fr' || base(code) === 'en' ? state.ui : base(code);
  editor.lang = code; editor.dir = base(code) === 'ar' ? 'rtl' : 'auto';
  renderVoices();
  if (want && rec) { try { rec.stop(); } catch {} } // redémarre avec la nouvelle langue
}
langSelect.addEventListener('change', () => setLang(langSelect.value));
$$('[data-quick]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.quick === 'fr' ? state.lastFr : state.lastEn)));

/* ---------- Lecture à voix haute ---------- */
const synth = window.speechSynthesis;
let speakingBtn = null;
function voicesFor(lb) { return synth ? synth.getVoices().filter(v => base(v.lang.replace('_', '-')) === lb) : []; }
function pickVoice(locale) {
  const lb = base(locale), list = voicesFor(lb);
  if (!list.length) return null;
  const chosen = state.voices[lb] && list.find(v => v.name === state.voices[lb]);
  if (chosen) return chosen;
  const exact = list.filter(v => v.lang.replace('_', '-').toLowerCase() === locale.toLowerCase());
  const pool = exact.length ? exact : list;
  return pool.find(v => /natural|neural|premium|enhanced|google/i.test(v.name)) || pool[0];
}
function chunkText(text, max = 220) {
  const parts = text.replace(/\s+/g, ' ').match(/[^.!?…;:\n]+[.!?…;:]*\s*/g) || [text];
  const out = []; let cur = '';
  for (const p of parts) {
    if ((cur + p).length > max && cur) { out.push(cur); cur = ''; }
    if (p.length > max) { for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max)); }
    else cur += p;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function stopSpeaking() { if (synth) synth.cancel(); setSpeakingBtn(null); }
function setSpeakingBtn(btn) {
  if (speakingBtn) { speakingBtn.classList.remove('on'); const s = speakingBtn.querySelector('span'); if (s) s.textContent = t('listen'); }
  speakingBtn = btn;
  if (btn) { btn.classList.add('on'); const s = btn.querySelector('span'); if (s) s.textContent = t('stopReading'); }
}
function speak(text, locale, btn) {
  if (!synth) return toast(t('noTTS'));
  if (speakingBtn === btn && (synth.speaking || synth.pending)) return stopSpeaking();
  stopSpeaking();
  if (!text.trim()) return toast(t('nothing'));
  if (want) stopDictation();
  const voice = pickVoice(locale), chunks = chunkText(text);
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c);
    u.lang = voice ? voice.lang : locale; if (voice) u.voice = voice; u.rate = state.rate;
    if (i === chunks.length - 1) u.onend = () => { if (speakingBtn === btn) setSpeakingBtn(null); };
    u.onerror = () => { if (speakingBtn === btn) setSpeakingBtn(null); };
    synth.speak(u);
  });
  setSpeakingBtn(btn);
}
function renderVoices() {
  const sel = $('#voiceSelect'), lb = base(state.lang), list = voicesFor(lb);
  sel.innerHTML = `<option value="">${t('defaultVoice')}</option>` +
    list.map(v => `<option value="${esc(v.name)}">${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
  sel.value = state.voices[lb] && list.some(v => v.name === state.voices[lb]) ? state.voices[lb] : '';
}
if (synth) { synth.onvoiceschanged = renderVoices; }
$('#voiceSelect').addEventListener('change', e => { state.voices[base(state.lang)] = e.target.value; store.set('voices', state.voices); });
$('#rate').addEventListener('input', e => { state.rate = +e.target.value; store.set('rate', state.rate); $('#rateOut').textContent = state.rate.toFixed(1) + '×'; });
$('#btnSpeak').addEventListener('click', e => speak(editor.value, state.lang, e.currentTarget));

/* ---------- Traduction ---------- */
const dlgTr = $('#dlgTranslate'), trOut = $('#trOut');
let trResult = '';
function decodeEntities(s) { const d = new DOMParser().parseFromString('<!doctype html><body>' + s, 'text/html'); return d.body.textContent || ''; }
async function translateText(text, from, to) {
  if ('Translator' in self) {
    try {
      const opts = { sourceLanguage: from, targetLanguage: to };
      const avail = await Promise.race([self.Translator.availability(opts), new Promise(r => setTimeout(() => r('timeout'), 2500))]);
      // Modèle pas encore sur l'appareil : on le télécharge en arrière-plan pour la prochaine fois, et on traduit en ligne
      if (avail === 'downloadable') self.Translator.create(opts).catch(() => {});
      if (avail === 'available') {
        const tr = await self.Translator.create({ sourceLanguage: from, targetLanguage: to });
        const lines = text.split('\n'); const out = [];
        for (const line of lines) out.push(line.trim() ? await tr.translate(line) : line);
        return { text: out.join('\n'), local: true };
      }
    } catch {}
  }
  const code = c => (c === 'zh' ? 'zh-CN' : c);
  const lines = text.split('\n'), out = [];
  for (const line of lines) {
    if (!line.trim()) { out.push(line); continue; }
    const pieces = chunkText(line, 450), tl = [];
    for (const p of pieces) {
      const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(p.trim()) + '&langpair=' + code(from) + '|' + code(to);
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
      const res = await fetch(url, { signal: ctl.signal }).finally(() => clearTimeout(timer));
      if (!res.ok) throw new Error('http ' + res.status);
      const j = await res.json();
      if (String(j.responseStatus) !== '200' || !j.responseData) throw new Error(j.responseDetails || 'error');
      tl.push(decodeEntities(j.responseData.translatedText));
    }
    out.push(tl.join(' '));
  }
  return { text: out.join('\n'), local: false };
}
function renderTrTargets() {
  const from = base(state.lang);
  if (!state.trTo || state.trTo === from) state.trTo = from === 'fr' ? 'en' : 'fr';
  $('#trTo').innerHTML = TR_TARGETS.map(([c, n]) => `<option value="${c}">${n}</option>`).join('');
  $('#trTo').value = state.trTo;
  const name = (TR_TARGETS.find(x => x[0] === from) || [, from])[1];
  $('#trFrom').textContent = name;
}
async function runTranslation() {
  const text = editor.value.trim(), from = base(state.lang), to = state.trTo;
  $('#trNote').textContent = '';
  if (!text) { trOut.textContent = t('nothing'); trOut.classList.add('loading'); trResult = ''; return; }
  if (from === to) { trOut.textContent = t('sameLang'); trOut.classList.add('loading'); trResult = ''; return; }
  trOut.textContent = t('translating'); trOut.classList.add('loading'); trResult = '';
  const ticket = Symbol(); runTranslation.ticket = ticket;
  try {
    const r = await translateText(text, from, to);
    if (runTranslation.ticket !== ticket) return;
    trResult = r.text; trOut.textContent = r.text; trOut.classList.remove('loading');
    $('#trNote').textContent = r.local ? t('trLocal') : t('trOnline');
  } catch {
    if (runTranslation.ticket !== ticket) return;
    trOut.textContent = t('trFail');
  }
}
$('#btnTranslate').addEventListener('click', () => { if (want) stopDictation(); renderTrTargets(); openSheet(dlgTr); runTranslation(); });
$('#trTo').addEventListener('change', e => { state.trTo = e.target.value; store.set('trTo', state.trTo); runTranslation(); });
$('#trSpeak').addEventListener('click', e => trResult && speak(trResult, TTS_LOCALE[state.trTo] || state.trTo, e.currentTarget));
$('#trCopy').addEventListener('click', () => trResult && copyText(trResult));
$('#trReplace').addEventListener('click', () => {
  if (!trResult) return;
  setText(trResult);
  const target = ALL_LANGS.find(l => base(l[0]) === state.trTo);
  if (target) setLang(state.trTo === 'fr' ? state.lastFr : state.trTo === 'en' ? state.lastEn : target[0]);
  closeSheet(dlgTr); toast(t('replaced'), t('undo'), undo);
});

/* ---------- Copier, partager, exporter, effacer ---------- */
async function copyText(s) {
  if (!s.trim()) return toast(t('nothing'));
  try { await navigator.clipboard.writeText(s); toast(t('copied')); }
  catch {
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove(); toast(ok ? t('copied') : t('copyFail'));
  }
}
$('#btnCopy').addEventListener('click', () => copyText(editor.value));
$('#btnShare').addEventListener('click', async () => {
  const text = editor.value;
  if (!text.trim()) return toast(t('nothing'));
  if (navigator.share) { try { await navigator.share({ title: titleOf(ensureNote()), text }); } catch {} }
  else copyText(text);
});
$('#btnExport').addEventListener('click', () => {
  const text = editor.value;
  if (!text.trim()) return toast(t('nothing'));
  const d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const name = (titleOf(ensureNote()).replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 40) || 'dictee') + ' ' + stamp + '.txt';
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000); toast(t('exported'));
});
$('#btnUndo').addEventListener('click', undo);
$('#btnClear').addEventListener('click', () => {
  if (!editor.value) return toast(t('nothing'));
  setText(''); toast(t('cleared'), t('undo'), undo);
});

/* ---------- Liste des notes ---------- */
const dlgNotes = $('#dlgNotes');
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function fmtDate(ms) {
  try { return new Intl.DateTimeFormat(state.ui === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ms); }
  catch { return new Date(ms).toLocaleString(); }
}
function renderNotes() {
  const q = $('#noteSearch').value.trim().toLowerCase();
  const list = state.notes.filter(n => n.text.trim()).filter(n => !q || n.text.toLowerCase().includes(q)).sort((a, b) => b.updated - a.updated);
  $('#noteList').innerHTML = list.length ? list.map(n => {
    const preview = n.text.trim().split('\n').slice(1).join(' ').trim() || n.text.trim();
    return `<li class="${n.id === state.current ? 'current' : ''}">
      <button class="note-open" data-id="${esc(n.id)}"><b>${esc(titleOf(n))}</b><small>${esc(fmtDate(n.updated))} · ${esc(t('words', wordCount(n.text)))} · ${esc(preview.slice(0, 60))}</small></button>
      <button class="icon-btn note-del" data-del="${esc(n.id)}" title="${esc(t('clear'))}" aria-label="${esc(t('clear'))}"><svg><use href="#i-trash"/></svg></button></li>`;
  }).join('') : `<li class="empty">${esc(t('noNotes'))}</li>`;
}
$('#noteList').addEventListener('click', e => {
  const open = e.target.closest('[data-id]'), del = e.target.closest('[data-del]');
  if (open) { openNote(open.dataset.id); closeSheet(dlgNotes); }
  if (del) {
    flushSave();
    const idx = state.notes.findIndex(n => n.id === del.dataset.del); if (idx < 0) return;
    const [removed] = state.notes.splice(idx, 1);
    if (removed.id === state.current) { state.current = null; editor.value = ''; stable = ''; ensureNote(); updateCount(); renderTitle(); }
    persistNotes(); renderNotes();
    toast(t('deleted'), t('undo'), () => { state.notes.splice(idx, 0, removed); persistNotes(); renderNotes(); });
  }
});
$('#noteSearch').addEventListener('input', renderNotes);
$('#btnNotes').addEventListener('click', () => { flushSave(); $('#noteSearch').value = ''; renderNotes(); openSheet(dlgNotes); });
$('#btnNewNote').addEventListener('click', () => { newNote(); closeSheet(dlgNotes); editor.focus(); });

/* ---------- Feuilles ---------- */
function openSheet(d) { if (!d.open) { try { d.showModal(); } catch { d.setAttribute('open', ''); } } }
function closeSheet(d) { try { d.close(); } catch { d.removeAttribute('open'); } }
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) closeSheet(d); });
  d.addEventListener('close', () => { if (d === dlgTr && speakingBtn && d.contains(speakingBtn)) stopSpeaking(); });
});
$$('[data-close]').forEach(b => b.addEventListener('click', () => closeSheet(b.closest('dialog'))));

/* ---------- Réglages ---------- */
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const root = document.documentElement;
  if (state.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = state.theme;
  const dark = state.theme === 'dark' || (state.theme === 'auto' && mq.matches);
  root.dataset.dark = dark ? '1' : '0';
  $('#themeColor').setAttribute('content', dark ? '#0f0f12' : '#f4f3ef');
  segPress('#segTheme', state.theme);
}
mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme);
function segPress(sel, v) { $$(sel + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }
$('#segTheme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.theme = b.dataset.v; store.set('theme', state.theme); applyTheme(); });
$('#btnTheme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.dark === '1';
  state.theme = dark ? 'light' : 'dark'; store.set('theme', state.theme); applyTheme();
});
$('#segUi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.ui = b.dataset.v; store.set('ui', state.ui); applyI18n(); });
$('#segSize').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  state.fs = Math.max(15, Math.min(30, state.fs + (b.dataset.v === '+1' ? 2 : -2))); store.set('fs', state.fs); applySize();
});
function applySize() { document.documentElement.style.setProperty('--fs', state.fs + 'px'); }
[['#optCmds', 'cmds'], ['#optCaps', 'caps'], ['#optWake', 'wake']].forEach(([sel, key]) => {
  const el = $(sel); el.checked = state[key];
  el.addEventListener('change', () => { state[key] = el.checked; store.set(key, el.checked); if (key === 'wake' && !el.checked) unlockScreen(); });
});
$('#btnSettings').addEventListener('click', () => { renderVoices(); renderInstall(); openSheet($('#dlgSettings')); });

function applyI18n() {
  document.documentElement.lang = state.ui;
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
  document.title = t('appName');
  segPress('#segUi', state.ui);
  renderLangSelect(); setListening(active); updateCount(); renderTitle(); renderInstall();
  if (speakingBtn) setSpeakingBtn(speakingBtn);
}

/* ---------- Installation (PWA) ---------- */
let installEvt = null;
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); toast(t('installed')); });
function renderInstall() {
  const card = $('#installCard');
  if (standalone()) { card.hidden = true; return; }
  card.hidden = false;
  const btn = $('#btnInstall'), txt = $('#installText');
  if (installEvt) { btn.hidden = false; txt.textContent = t('installText'); }
  else { btn.hidden = true; txt.textContent = isIOS ? t('installIos') : t('installManual'); }
}
$('#btnInstall').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  try { await installEvt.userChoice; } catch {}
  installEvt = null; renderInstall();
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------- Messages ---------- */
let toastTimer = null;
function toast(msg, actionLabel, action) {
  const span = toastEl.querySelector('span'), btn = toastEl.querySelector('button');
  span.textContent = msg; btn.textContent = actionLabel || '';
  btn.onclick = action ? () => { action(); toastEl.hidden = true; } : null;
  toastEl.hidden = false; clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, action ? 5000 : 2600);
}
function showBanner(msg) { const b = $('#banner'); b.textContent = msg; b.hidden = false; }
window.addEventListener('offline', () => toast(t('offline')));

/* ---------- Clavier ---------- */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); toggleDictation(); }
  else if (e.key === 'Escape' && want && !$$('dialog').some(d => d.open)) stopDictation();
});
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); });

/* ---------- Démarrage ---------- */
applyTheme(); applySize();
const n = ensureNote(); editor.value = n.text; stable = n.text; caret = n.text.length;
applyI18n(); setLang(state.lang);
$('#rate').value = state.rate; $('#rateOut').textContent = Number(state.rate).toFixed(1) + '×';
if (!SR) showBanner(t('noSR'));
if (new URLSearchParams(location.search).get('action') === 'new' && editor.value.trim()) newNote();
})();
