// OP Sahayi: voice-first OP ticket booking. Plain JS, no API keys, runs in Chrome.
const $ = id => document.getElementById(id);

const STORAGE_KEY = 'op_sahayi_bookings_v1';

const HOSP = {
  kollam: {
    ml: 'കൊല്ലം ജില്ലാ ആശുപത്രി',
    en: 'District Hospital Kollam',
    kw: ['കൊല്ലം', 'കൊല്ലത്ത', 'kollam', 'അടുത്ത', 'adutha', 'nearest']
  },
  karunagappally: {
    ml: 'കരുനാഗപ്പള്ളി താലൂക്ക് ആശുപത്രി',
    en: 'Taluk Hospital Karunagappally',
    kw: ['കരുനാഗപ്പള്ളി', 'karunagappally', 'karunagappalli', 'karunagapally']
  },
  kottarakkara: {
    ml: 'കൊട്ടാരക്കര താലൂക്ക് ആശുപത്രി',
    en: 'Taluk Hospital Kottarakkara',
    kw: ['കൊട്ടാരക്കര', 'kottarakkara', 'kottarakara']
  }
};

const DEPT = {
  gm: {
    ml: 'ജനറൽ മെഡിസിൻ',
    en: 'General Medicine',
    kw: [
      'sugar', 'shugar', 'diabetes', 'പ്രമേഹ', 'ഷുഗർ',
      'bp', 'blood pressure', 'pressure', 'പ്രഷർ', 'രക്തസമ്മർദ്ദം',
      'പനി', 'pani', 'fever', 'ചുമ', 'chuma', 'cough', 'cold', 'ജലദോഷം',
      'ക്ഷീണം', 'weakness', 'tired', 'vomiting', 'ഛർദ്ദി',
      'വയർ', 'വയറ', 'vayar', 'stomach', 'abdomen',
      'തല', 'thala', 'head', 'headache'
    ]
  },
  ortho: {
    ml: 'എല്ല് വിഭാഗം',
    en: 'Orthopaedics',
    kw: [
      'മുട്ട', 'mutt', 'muttu', 'knee',
      'നടുവ', 'nadu', 'back pain', 'backache',
      'joint', 'സന്ധി', 'എല്ല', 'bone', 'fracture',
      'കാൽ', 'കാല', 'kaal', 'leg', 'ankle', 'shoulder', 'തോൾ'
    ]
  },
  ent: {
    ml: 'ENT (ചെവി, മൂക്ക്, തൊണ്ട)',
    en: 'ENT',
    kw: ['ചെവി', 'chevi', 'ear', 'തൊണ്ട', 'thonda', 'throat', 'മൂക്ക', 'mookku', 'mooku', 'nose', 'sinus']
  },
  eye: {
    ml: 'കണ്ണ് വിഭാഗം',
    en: 'Eye',
    kw: ['കണ്ണ', 'kann', 'kannu', 'eye', 'eyes', 'vision', 'കാഴ്ച']
  },
  peds: {
    ml: 'കുട്ടികളുടെ വിഭാഗം',
    en: 'Paediatrics',
    kw: ['കുട്ടി', 'കുഞ്ഞ', 'kutti', 'kunju', 'child', 'children', 'baby', 'kid', 'infant']
  },
  gyn: {
    ml: 'സ്ത്രീരോഗ വിഭാഗം',
    en: 'Gynaecology',
    kw: ['ഗർഭ', 'pregnant', 'pregnancy', 'periods', 'period', 'ആർത്തവ', 'gynae', 'gynaecology']
  }
};

// Check day 2 before day 1 so "day after tomorrow" does not match "tomorrow".
const DAY_ORDER = [2, 1];
const DAYS = {
  1: {
    ml: 'നാളെ',
    en: 'tomorrow',
    kw: ['നാളെ', 'naale', 'nale', 'tomorrow', '1', 'one']
  },
  2: {
    ml: 'മറ്റന്നാൾ',
    en: 'day after tomorrow',
    kw: ['മറ്റന്നാൾ', 'mattannal', 'matannal', 'day after tomorrow', 'day after', '2', 'two']
  }
};

const EMERGENCY = [
  'നെഞ്ച', 'ശ്വാസ', 'ബോധ', 'ചോര', 'രക്തം', 'രക്തസ്രാവ',
  'ഹാർട്ട് അറ്റാക്ക്', 'ഹൃദയാഘാത', 'അപസ്മാര', 'വിഷം',
  'chest pain', 'chest', 'pain in chest', 'heart attack',
  'breath', 'breathing', 'breathless', 'shortness of breath', 'cant breathe', 'cannot breathe',
  'bleeding', 'blood', 'unconscious', 'stroke', 'faint', 'fainted', 'fainting', 'passed out',
  'seizure', 'poison', 'nenju', 'nench', 'shwasam', 'swasam', 'chora', 'raktham', 'bodham'
];

const YES_EXACT = ['ആം', 'ഉവ്വ്'];
const YES = [
  'അതെ', 'ശരി', 'ഓക്കെ',
  'yes', 'yeah', 'yep', 'ok', 'okay', 'correct', 'right', 'athe', 'sheri', 'book', 'confirm'
];
const NO = [
  'അല്ല', 'വേണ്ട', 'ഇല്ല',
  'no', 'nope', 'not', 'alla', 'venda', 'illa', 'wrong', 'change'
];
const BACK = ['മാറ്റണം', 'തിരികെ', 'back', 'previous', 'maatanam'];
const RESTART = ['തുടക്കം', 'start over', 'restart', 'reset'];

const T = {
  welcome: l => l === 'ml'
    ? 'നമസ്കാരം. OP ടിക്കറ്റ് എടുക്കാൻ ഞാൻ സഹായിക്കാം. എന്താണ് അസുഖം?'
    : 'Hello. I can help you book an OP ticket. What is the problem?',
  dept: (l, d) => l === 'ml'
    ? `${DEPT[d].ml.endsWith('വിഭാഗം') ? DEPT[d].ml.replace(/വിഭാഗം$/, 'വിഭാഗത്തിലാണ്') : `${DEPT[d].ml} വിഭാഗത്തിലാണ്`} കാണേണ്ടത്. ശരിയാണോ?`
    : `You should see ${DEPT[d].en}. Is that right?`,
  hosp: l => l === 'ml'
    ? 'ഏത് ആശുപത്രി? കൊല്ലം, കരുനാഗപ്പള്ളി, കൊട്ടാരക്കര?'
    : 'Which hospital? Kollam, Karunagappally or Kottarakkara?',
  day: (l, av) => {
    const d1 = av.find(a => Number(a.day) === 1)?.left ?? 0;
    const d2 = av.find(a => Number(a.day) === 2)?.left ?? 0;
    return l === 'ml'
      ? `നാളെ വേണോ, മറ്റന്നാൾ വേണോ? (നാളെ ${d1}, മറ്റന്നാൾ ${d2} ടോക്കൺ ബാക്കി)`
      : `Tomorrow or the day after? (${d1} and ${d2} tokens left)`;
  },
  sure: (l, s) => l === 'ml'
    ? `${HOSP[s.h].ml}, ${DEPT[s.d].ml}, ${DAYS[s.day].ml}. ബുക്ക് ചെയ്യട്ടെ?`
    : `${HOSP[s.h].en}, ${DEPT[s.d].en}, ${DAYS[s.day].en}. Shall I book it?`,
  done: (l, n, at) => l === 'ml'
    ? `ബുക്ക് ചെയ്തു. ടോക്കൺ നമ്പർ ${n}. ${at} ന് എത്തിയാൽ മതി. പഴയ കുറിപ്പടിയും ആധാറും കൊണ്ടുവരിക.`
    : `Booked. Token number ${n}. Arrive around ${at}. Bring your old prescription and Aadhaar.`,
  retry: l => l === 'ml'
    ? 'ക്ഷമിക്കണം, ഒന്നുകൂടി പറയാമോ?'
    : 'Sorry, could you say that once more?',
  example: (l, ex) => l === 'ml'
    ? `ഇങ്ങനെ പറയൂ: "${ex}"`
    : `Try saying: "${ex}"`,
  help: l => l === 'ml'
    ? 'ആശുപത്രി ഹെൽപ് ഡെസ്കിൽ ചോദിക്കൂ.'
    : 'Please ask at the hospital help desk.',
  heard: (l, t) => l === 'ml'
    ? `ഞാൻ കേട്ടത് "${t}" ആണ്. ശരിയാണോ?`
    : `I heard "${t}". Is that right?`,
  part: l => l === 'ml'
    ? 'എവിടെയാണ് വേദന? തല, നെഞ്ച്, വയർ, കാല്?'
    : 'Where does it hurt? Head, chest, stomach or leg?',
  emerg: l => l === 'ml'
    ? 'അടിയന്തര സാഹചര്യം! ഉടൻ 108 വിളിക്കൂ!'
    : 'Emergency! Call 108 now!',
  full: l => l === 'ml'
    ? 'ആ ദിവസം ടോക്കൺ തീർന്നു. മറ്റൊരു ദിവസം പറയൂ.'
    : 'That day is full. Please pick another day.',
  allFull: l => l === 'ml'
    ? 'ഈ ആശുപത്രിയിൽ അടുത്ത ദിവസങ്ങളിൽ ടോക്കൺ ഇല്ല. മറ്റൊരു ആശുപത്രി പറയൂ.'
    : 'No tokens are left on these days at this hospital. Please pick another hospital.',
  netErr: l => l === 'ml'
    ? 'സെർവറുമായി ബന്ധപ്പെടാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കൂ.'
    : 'Could not reach the booking server. Please try again.',
  afterDone: l => l === 'ml'
    ? 'പുതിയ ടിക്കറ്റ് ബുക്ക് ചെയ്യാൻ "തുടക്കം മുതൽ" അമർത്തൂ.'
    : 'Tap "Start over" or say "start over" to book another ticket.',
  nomic: 'Mic or Malayalam voice not available here. Use Chrome on Android, or type below.'
};

const EXAMPLES = {
  symptom: ['അമ്മയ്ക്ക് മുട്ടിന് വേദനയാണ്', 'My mother has knee pain'],
  hospital: ['കൊല്ലം', 'Kollam'],
  day: ['നാളെ', 'Tomorrow'],
  confirm: ['അതെ', 'Yes']
};

const LABEL = {
  ml: ['അസുഖം', 'ആശുപത്രി', 'ദിവസം', 'ടോക്കൺ'],
  en: ['Problem', 'Hospital', 'Day', 'Token']
};

let S;
let lang = 'ml';
let rec = null;
let lastSpoken = '';
let silent = 0;
let debugTaps = 0;
let debugTimer = null;
let voiceMode = false;
let sayId = 0;
let bookings = loadBookings();

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function norm(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[.,!?"():;\-–—।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchKeyword(normalized, kw) {
  if (/^[\x00-\x7F]+$/.test(kw)) {
    const re = new RegExp(`(^|\\s)${escapeRegExp(kw)}(\\s|$)`);
    return re.test(normalized);
  }
  return normalized.includes(kw);
}

function has(normalized, list) {
  return list.some(kw => matchKeyword(normalized, kw));
}

function hasExactWord(normalized, list) {
  const words = normalized.split(' ').filter(Boolean);
  return list.some(w => words.includes(w));
}

function isYes(normalized) {
  return has(normalized, YES) || hasExactWord(normalized, YES_EXACT);
}

function isBack(normalized) {
  if (/\bback\s+pain\b/.test(normalized)) {
    return false;
  }
  return has(normalized, BACK);
}

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveBookings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch (err) {
    // Ignore storage quota or private browsing errors; in-memory state stays intact.
  }
}

function cancelSpeech() {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

function stopListening() {
  if (rec) {
    const active = rec;
    rec = null;
    try {
      active.abort();
    } catch (err) {
      // Ignore already-stopped SpeechRecognition instance.
    }
  }
  $('mic').classList.remove('live');
}

function reset(keepVoice = false) {
  stopListening();
  cancelSpeech();
  voiceMode = keepVoice;
  silent = 0;
  S = {
    step: 'symptom',
    d: null,
    h: null,
    day: null,
    av: null,
    pending: null,
    asked: false,
    busy: false,
    emergency: false,
    booked: false
  };
  $('heard').textContent = '';
  $('cards').innerHTML = '';
  $('call').style.display = 'none';
  say(T.welcome(lang), keepVoice);
}

function renderSteps() {
  const stepMap = { symptom: 0, dept: 0, hospital: 1, day: 2, confirm: 2, done: 3 };
  const cur = stepMap[S.step] ?? 0;
  $('steps').innerHTML = LABEL[lang]
    .map((label, idx) => {
      if (S.emergency) {
        return `<span>${esc(label)}</span>`;
      }
      const isDone = idx < cur || S.step === 'done';
      const cls = isDone ? 'done' : idx === cur ? 'on' : '';
      const prefix = isDone ? '✓ ' : '';
      return `<span class="${cls}">${prefix}${esc(label)}</span>`;
    })
    .join('');
}

function renderCards() {
  if (S.step === 'done') {
    return;
  }
  $('cards').innerHTML = '';
  if (S.d && S.step !== 'symptom' && S.step !== 'dept') {
    card(esc(DEPT[S.d][lang]));
  }
  if (S.h && (S.step === 'day' || S.step === 'confirm')) {
    card(esc(HOSP[S.h][lang]));
  }
}

function card(html, cls = '') {
  $('cards').insertAdjacentHTML('beforeend', `<div class="card ${cls}">${html}</div>`);
}

function renderBookings() {
  $('bookings-title').textContent = lang === 'ml'
    ? 'എന്റെ ബുക്കിംഗുകൾ · My bookings'
    : 'My bookings';
  const listEl = $('bookings-list');
  if (bookings.length === 0) {
    listEl.innerHTML = `<div class="booking-empty">${
      lang === 'ml' ? 'ഈ സെഷനിൽ ഇതുവരെ ബുക്കിംഗുകൾ ഇല്ല.' : 'No bookings in this session yet.'
    }</div>`;
    return;
  }

  listEl.innerHTML = bookings
    .map(b => {
      const hospName = HOSP[b.hospital]?.[lang] || b.hospital;
      const deptName = DEPT[b.dept]?.[lang] || b.dept;
      const dayName = DAYS[b.day]?.[lang] || String(b.day);
      const cancelLabel = lang === 'ml' ? 'റദ്ദാക്കുക · Cancel' : 'Cancel';
      return `
        <div class="booking-item">
          <div class="booking-meta">
            <strong>Token #${esc(b.token)}</strong> · ${esc(b.arrivalTime)}<br>
            ${esc(hospName)} · ${esc(deptName)} · ${esc(dayName)}
          </div>
          <button type="button" class="cancel-btn" data-id="${esc(b.id)}">${cancelLabel}</button>
        </div>
      `;
    })
    .join('');
}

async function cancelBooking(bookingId, btn) {
  const target = bookings.find(b => b.id === bookingId);
  if (!target) {
    return;
  }
  if (btn) {
    btn.disabled = true;
  }
  $('bookings-status').textContent = '';

  try {
    const res = await fetch('/api/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hospital: target.hospital,
        dept: target.dept,
        day: target.day,
        token: target.token
      })
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok || res.status === 404) {
      bookings = bookings.filter(b => b.id !== bookingId);
      saveBookings();
      renderBookings();
      $('bookings-status').textContent = res.ok
        ? (lang === 'ml'
          ? `ടോക്കൺ #${target.token} റദ്ദാക്കി.`
          : `Cancelled Token #${target.token} and freed the slot.`)
        : (lang === 'ml'
          ? `ടോക്കൺ #${target.token} പട്ടികയിൽ നിന്ന് നീക്കി.`
          : `Removed Token #${target.token} (already freed on server).`);

      if (S.step === 'day' && S.h === target.hospital && S.d === target.dept) {
        const avRes = await fetch(`/api/availability?hospital=${encodeURIComponent(S.h)}&dept=${encodeURIComponent(S.d)}`);
        if (avRes.ok) {
          S.av = await avRes.json();
          say(T.day(lang, S.av), voiceMode);
        }
      }
      return;
    }

    $('bookings-status').textContent = data.error || T.netErr(lang);
  } catch (err) {
    $('bookings-status').textContent = T.netErr(lang);
  } finally {
    if (btn && btn.isConnected) {
      btn.disabled = false;
    }
  }
}

let voiceCache = [];
const isMlVoice = v => v.lang.replace('_', '-').toLowerCase().startsWith('ml');
const NO_ML_VOICE = 'No Malayalam voice on this device, so the reply is shown as text only. On Android: Settings > Google Text-to-speech > Install voice data > Malayalam. Or switch to English.';

function loadVoices() {
  voiceCache = speechSynthesis.getVoices();
  return voiceCache;
}

// Chrome loads voices asynchronously, so the list is empty on the first call.
function waitForVoices(ms = 1500) {
  return new Promise(resolve => {
    if (loadVoices().length) {
      resolve(voiceCache);
      return;
    }
    const timer = setTimeout(() => resolve(loadVoices()), ms);
    speechSynthesis.addEventListener('voiceschanged', () => {
      clearTimeout(timer);
      resolve(loadVoices());
    }, { once: true });
  });
}

async function speak(text) {
  if (!('speechSynthesis' in window)) {
    return;
  }
  const voices = await waitForVoices();
  const mlVoice = voices.find(isMlVoice);
  const android = /android/i.test(navigator.userAgent);
  // Without a Malayalam voice, an English voice reads Malayalam script as noise. Show text instead.
  if (lang === 'ml' && !mlVoice && !android) {
    $('note').textContent = NO_ML_VOICE;
    return;
  }
  return new Promise(resolve => {
    cancelSpeech();
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        clearTimeout(safetyTimer);
        resolve();
      }
    };
    const safetyMs = Math.max(4000, Math.min(12000, text.length * 140));
    const safetyTimer = setTimeout(finish, safetyMs);
    const u = new SpeechSynthesisUtterance(text);
    if (lang === 'ml') {
      if (mlVoice) {
        u.voice = mlVoice;
        u.lang = mlVoice.lang;
      } else {
        u.lang = 'ml-IN'; // Android Chrome can still use Google TTS even if the list is empty
      }
    } else {
      const enVoice =
        voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith('en-in')) ||
        voices.find(v => v.lang.toLowerCase().startsWith('en'));
      if (enVoice) {
        u.voice = enVoice;
        u.lang = enVoice.lang;
      } else {
        u.lang = 'en-IN';
      }
    }
    u.rate = 0.9;
    u.onend = finish;
    u.onerror = finish;
    try {
      speechSynthesis.speak(u);
    } catch (err) {
      finish();
    }
  });
}

async function say(text, listen = true) {
  const currentId = ++sayId;
  lastSpoken = text;
  $('say').textContent = text;
  renderSteps();
  await speak(text);
  if (currentId !== sayId) {
    return;
  }
  if (listen && voiceMode && S.step !== 'done') {
    startListening();
  }
}

function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    voiceMode = false;
    $('note').textContent = T.nomic;
    return;
  }
  stopListening();
  const instance = new SR();
  rec = instance;
  instance.lang = lang === 'ml' ? 'ml-IN' : 'en-IN';
  instance.interimResults = false;
  instance.maxAlternatives = 1;

  let got = false;
  let fatalError = false;

  instance.onstart = () => {
    if (rec === instance) {
      $('mic').classList.add('live');
    }
  };

  instance.onresult = e => {
    if (rec !== instance) {
      return;
    }
    got = true;
    const result = e.results[0][0];
    handle(result.transcript, result.confidence);
  };

  instance.onerror = e => {
    if (rec !== instance) {
      return;
    }
    const fatal = ['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'];
    if (fatal.includes(e.error)) {
      fatalError = true;
      voiceMode = false;
      $('note').textContent = T.nomic;
    }
  };

  instance.onend = () => {
    if (rec !== instance) {
      return;
    }
    rec = null;
    $('mic').classList.remove('live');
    if (!got && !fatalError && voiceMode && S.step !== 'done') {
      onSilence();
    }
  };

  try {
    instance.start();
  } catch (err) {
    rec = null;
    $('mic').classList.remove('live');
  }
}

function onSilence() {
  silent += 1;
  if (silent === 1) {
    say(T.retry(lang), true);
  } else if (silent === 2) {
    const key = S.step === 'dept' ? 'confirm' : (EXAMPLES[S.step] ? S.step : 'symptom');
    const ex = EXAMPLES[key][lang === 'ml' ? 0 : 1];
    say(T.example(lang, ex), true);
  } else {
    silent = 0;
    voiceMode = false;
    say(T.help(lang), false);
  }
}

function matchDept(normalized) {
  let best = null;
  let top = 0;
  for (const [id, dept] of Object.entries(DEPT)) {
    const score = dept.kw.filter(kw => matchKeyword(normalized, kw)).length;
    if (score > top) {
      top = score;
      best = id;
    }
  }
  return best;
}

async function handle(raw, conf) {
  if (S.busy) {
    return;
  }
  const t = norm(raw);
  if (!t) {
    return;
  }
  silent = 0;
  $('heard').textContent = `🗣 ${raw}`;
  $('debug').textContent =
    `transcript: ${raw}\nconfidence: ${conf ?? 'typed'}\nstep: ${S.step}\ndept: ${S.d}\nhospital: ${S.h}\nday: ${S.day}`;

  if (has(t, EMERGENCY)) {
    stopListening();
    S.step = 'done';
    S.emergency = true;
    $('cards').innerHTML = '';
    card(
      lang === 'ml'
        ? '🚑 അടിയന്തര സാഹചര്യം — ഉടൻ 108 ആംബുലൻസ് വിളിക്കൂ.'
        : '🚑 Emergency detected — call 108 ambulance immediately.',
      'warn'
    );
    $('call').style.display = 'block';
    return say(T.emerg(lang), false);
  }

  if (has(t, RESTART)) {
    return reset(voiceMode);
  }

  if (S.step === 'done') {
    return say(T.afterDone(lang), false);
  }

  if (conf !== undefined && conf > 0 && conf < 0.6 && !S.pending) {
    S.pending = raw;
    return say(T.heard(lang, raw));
  }

  if (S.pending) {
    const pendingText = S.pending;
    S.pending = null;
    if (isYes(t)) {
      return handle(pendingText, 1);
    }
    if (has(t, NO)) {
      return say(T.retry(lang));
    }
  }

  if (isBack(t) && S.step !== 'symptom') {
    const prevMap = { dept: 'symptom', hospital: 'symptom', day: 'hospital', confirm: 'day' };
    S.step = prevMap[S.step] || 'symptom';
    if (S.step === 'symptom') {
      S.d = null;
      S.h = null;
      S.day = null;
      S.av = null;
      S.asked = false;
    } else if (S.step === 'hospital') {
      S.h = null;
      S.day = null;
      S.av = null;
    } else if (S.step === 'day') {
      S.day = null;
    }
    return ask();
  }

  if (S.step === 'symptom') {
    const d = matchDept(t);
    if (d) {
      S.d = d;
      S.asked = false;
      S.step = 'dept';
      return say(T.dept(lang, d));
    }
    if (!S.asked) {
      S.asked = true;
      return say(T.part(lang));
    }
    S.d = 'gm';
    S.asked = false;
    S.step = 'dept';
    return say(T.dept(lang, 'gm'));
  }

  if (S.step === 'dept') {
    if (isYes(t)) {
      S.step = 'hospital';
      return ask();
    }
    if (has(t, NO)) {
      const alt = matchDept(t);
      if (alt && alt !== S.d) {
        S.d = alt;
        return say(T.dept(lang, alt));
      }
      S.step = 'symptom';
      S.d = null;
      S.asked = false;
      return say(T.welcome(lang));
    }
    return say(T.dept(lang, S.d));
  }

  if (S.step === 'hospital') {
    const h = Object.keys(HOSP).find(id => has(t, HOSP[id].kw));
    if (!h) {
      return say(T.hosp(lang));
    }
    S.busy = true;
    try {
      const res = await fetch(`/api/availability?hospital=${encodeURIComponent(h)}&dept=${encodeURIComponent(S.d)}`);
      if (!res.ok) {
        return say(T.netErr(lang));
      }
      S.h = h;
      S.av = await res.json();
      S.step = 'day';
      return ask();
    } catch (err) {
      return say(T.netErr(lang));
    } finally {
      S.busy = false;
    }
  }

  if (S.step === 'day') {
    const matchedDay = DAY_ORDER.find(dayNum => has(t, DAYS[dayNum].kw));
    if (!matchedDay) {
      return say(T.day(lang, S.av));
    }
    const slot = Array.isArray(S.av) ? S.av.find(a => Number(a.day) === matchedDay) : null;
    if (!slot || slot.left <= 0) {
      const allDaysFull = DAY_ORDER.every(dayNum => {
        const entry = Array.isArray(S.av) ? S.av.find(a => Number(a.day) === dayNum) : null;
        return !entry || entry.left <= 0;
      });
      if (allDaysFull) {
        S.step = 'hospital';
        S.h = null;
        S.av = null;
        renderCards();
        return say(T.allFull(lang));
      }
      return say(T.full(lang));
    }
    S.day = matchedDay;
    S.step = 'confirm';
    return ask();
  }

  if (S.step === 'confirm') {
    if (has(t, NO)) {
      S.step = 'day';
      S.day = null;
      return ask();
    }
    if (isYes(t)) {
      return book();
    }
    return say(T.sure(lang, S));
  }
}

function ask() {
  renderSteps();
  renderCards();
  if (S.step === 'symptom') {
    return say(T.welcome(lang));
  }
  if (S.step === 'hospital') {
    return say(T.hosp(lang));
  }
  if (S.step === 'day') {
    return say(T.day(lang, S.av));
  }
  if (S.step === 'confirm') {
    return say(T.sure(lang, S));
  }
}

async function book() {
  if (S.busy) {
    return;
  }
  S.busy = true;
  try {
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hospital: S.h, dept: S.d, day: S.day })
    });
    if (res.status === 409) {
      const avRes = await fetch(`/api/availability?hospital=${encodeURIComponent(S.h)}&dept=${encodeURIComponent(S.d)}`);
      if (avRes.ok) {
        S.av = await avRes.json();
      }
      S.step = 'day';
      S.day = null;
      renderCards();
      return say(T.full(lang));
    }
    if (!res.ok) {
      return say(T.netErr(lang));
    }
    const { token } = await res.json();
    const mins = 9 * 60 + Math.floor((token - 1) / 5) * 15;
    const at = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;

    S.step = 'done';
    S.booked = true;
    $('cards').innerHTML = '';
    card(
      `<div class="token">Token<b>${esc(token)}</b>${esc(at)} · ${esc(HOSP[S.h][lang])}<br>${esc(DEPT[S.d][lang])} · ${esc(DAYS[S.day][lang])}</div>`
    );
    card(
      lang === 'ml'
        ? '📱 വൈകുന്നേരം ഓർമ്മപ്പെടുത്തൽ: പഴയ കുറിപ്പടി, ആധാർ എടുക്കുക.'
        : '📱 Evening reminder: bring the old prescription and Aadhaar.'
    );

    bookings.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      hospital: S.h,
      dept: S.d,
      day: S.day,
      token,
      arrivalTime: at
    });
    saveBookings();
    renderBookings();

    return say(T.done(lang, token, at), false);
  } catch (err) {
    return say(T.netErr(lang));
  } finally {
    S.busy = false;
  }
}

$('mic').onclick = () => {
  voiceMode = true;
  stopListening();
  cancelSpeech();
  startListening();
};

$('repeat').onclick = () => say(lastSpoken, voiceMode);

$('restart').onclick = () => reset(voiceMode);

$('typed').onsubmit = e => {
  e.preventDefault();
  const value = $('txt').value.trim();
  if (!value) {
    return;
  }
  voiceMode = false;
  stopListening();
  cancelSpeech();
  $('txt').value = '';
  handle(value);
};

function applyLangLabels() {
  document.documentElement.lang = lang;
  $('repeat').textContent = lang === 'ml' ? 'വീണ്ടും പറയൂ' : 'Say again';
  $('restart').textContent = lang === 'ml' ? 'തുടക്കം മുതൽ' : 'Start over';
  $('txt').placeholder = lang === 'ml'
    ? 'ടൈപ്പ് ചെയ്യുക · Type here if the mic is not working'
    : 'Type here if the mic is not working';
  $('send').textContent = lang === 'ml' ? 'അയയ്ക്കുക' : 'Send';
  $('call').textContent = lang === 'ml' ? '📞 108 വിളിക്കൂ · Call 108' : '📞 Call 108';
}

$('lang').onchange = e => {
  lang = e.target.value;
  applyLangLabels();
  renderBookings();
  reset(false);
};

$('bookings-list').onclick = e => {
  const btn = e.target.closest('.cancel-btn');
  if (!btn) {
    return;
  }
  cancelBooking(btn.dataset.id, btn);
};

$('title').onclick = () => {
  clearTimeout(debugTimer);
  debugTaps += 1;
  if (debugTaps >= 3) {
    const isVisible = $('debug').style.display === 'block';
    $('debug').style.display = isVisible ? 'none' : 'block';
    debugTaps = 0;
    return;
  }
  debugTimer = setTimeout(() => {
    debugTaps = 0;
  }, 1500);
};

if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = loadVoices;
  loadVoices();
}

applyLangLabels();
renderBookings();
reset(false);
