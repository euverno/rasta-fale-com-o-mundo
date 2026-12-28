/* =========================================================
   Rasta — estado, progresso, geração de desafios e avaliação
   ========================================================= */

const STORAGE_KEY = 'loro_state_v1';

function pad2(n) { return String(n).padStart(2, '0'); }
function dateStr(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function todayStr() { return dateStr(new Date()); }
function dateOffset(days) { const d = new Date(); d.setDate(d.getDate() + days); return dateStr(d); }

function defaultState() {
  const courses = {};
  for (const c of ['en', 'es']) {
    courses[c] = {};
    for (const l of LEVELS) courses[c][l.id] = { lessons: {}, test: { passed: false, best: 0, date: '' } };
  }
  return {
    v: 1,
    onboarded: false,
    profile: { name: '', lang: 'en' },
    xp: 0,
    daily: { date: todayStr(), xp: 0 },
    dailyGoal: 30,
    streak: { count: 0, last: '' },
    courses,
    chat: { en: [], es: [] },
    settings: {
      sound: true,
      voice: { engine: 'auto', device: { en: '', es: '', pt: '' }, aiVoice: 'nova', clone: { apiKey: '', voiceId: '', name: '' } },
      ai: { enabled: false, baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini', key: '' }
    },
    stats: { speakCount: 0, speakScoreSum: 0, greatSpeaks: 0, lessonsDone: 0, testsPassed: 0, correct: 0, answered: 0 },
    achSeen: []
  };
}

function deepMerge(base, extra) {
  if (!extra || typeof extra !== 'object' || Array.isArray(extra)) return base;
  const out = Array.isArray(base) ? base : { ...base };
  for (const k of Object.keys(extra)) {
    if (base && typeof base[k] === 'object' && base[k] !== null && !Array.isArray(base[k])) {
      out[k] = deepMerge(base[k], extra[k]);
    } else if (extra[k] !== undefined) {
      out[k] = extra[k];
    }
  }
  return out;
}

function loadState() {
  const fresh = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw);
    const merged = deepMerge(fresh, saved);
    if (merged.daily.date !== todayStr()) merged.daily = { date: todayStr(), xp: 0 };
    return merged;
  } catch (e) {
    return fresh;
  }
}

let S = loadState();

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) { /* armazenamento indisponível */ }
}

function resetState() {
  S = defaultState();
  saveState();
}

/* ---------- XP, meta diária e ofensiva ---------- */

function awardXp(amount) {
  if (!amount) return;
  const t = todayStr();
  if (S.daily.date !== t) S.daily = { date: t, xp: 0 };
  if (S.streak.last !== t) {
    S.streak.count = (S.streak.last === dateOffset(-1)) ? S.streak.count + 1 : 1;
    S.streak.last = t;
  }
  S.xp += amount;
  S.daily.xp += amount;
}

function currentStreak(st) {
  const s = st || S;
  if (!s.streak.last) return 0;
  if (s.streak.last === todayStr() || s.streak.last === dateOffset(-1)) return s.streak.count;
  return 0;
}

/* ---------- Progresso ---------- */

function lessonsOf(courseId, levelId) { return COURSES[courseId].levels[levelId].lessons; }
function lessonRecord(courseId, levelId) {
  const rec = S.courses[courseId][levelId];
  if (!rec.lessons) rec.lessons = {};
  return rec.lessons;
}
function passedTest(st, courseId, levelId) {
  const s = st || S;
  return !!(s.courses[courseId] && s.courses[courseId][levelId] && s.courses[courseId][levelId].test.passed);
}
function levelUnlocked(courseId, levelId) {
  const idx = LEVELS.findIndex(l => l.id === levelId);
  if (idx <= 0) return true;
  return passedTest(S, courseId, LEVELS[idx - 1].id);
}
function lessonDone(courseId, levelId, lessonId) {
  return !!lessonRecord(courseId, levelId)[lessonId];
}
function lessonUnlocked(courseId, levelId, index) {
  if (index === 0) return true;
  const lessons = lessonsOf(courseId, levelId);
  return lessonDone(courseId, levelId, lessons[index - 1].id);
}
function allLessonsDone(courseId, levelId) {
  return lessonsOf(courseId, levelId).every(l => lessonDone(courseId, levelId, l.id));
}
function levelProgress(courseId, levelId) {
  const lessons = lessonsOf(courseId, levelId);
  const done = lessons.filter(l => lessonDone(courseId, levelId, l.id)).length;
  const rec = S.courses[courseId][levelId];
  return {
    done, total: lessons.length, pct: Math.round(done / lessons.length * 100),
    passed: passedTest(S, courseId, levelId), testBest: rec.test.best || 0,
    testReady: done === lessons.length && !passedTest(S, courseId, levelId),
    allDone: done === lessons.length
  };
}
function courseProgress(courseId) {
  let lessonsDone = 0, total = 0, testsPassed = 0;
  for (const l of LEVELS) {
    const p = levelProgress(courseId, l.id);
    lessonsDone += p.done; total += p.total;
    if (p.passed) testsPassed++;
  }
  return { lessonsDone, total, testsPassed, pct: Math.round(lessonsDone / total * 100) };
}

/* Próximo passo sugerido para um idioma */
function nextStep(courseId) {
  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    const p = levelProgress(courseId, lvl.id);
    if (p.passed) continue;
    const lessons = lessonsOf(courseId, lvl.id);
    for (let j = 0; j < lessons.length; j++) {
      if (!lessonDone(courseId, lvl.id, lessons[j].id)) {
        return { kind: 'lesson', level: lvl.id, levelIndex: i, lessonIndex: j, lesson: lessons[j] };
      }
    }
    return { kind: 'test', level: lvl.id, levelIndex: i };
  }
  return { kind: 'done', level: 'avancado', levelIndex: 2 };
}

/* ---------- Utilidades de texto ---------- */

function normText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function tokenize(str) {
  const n = normText(str);
  return n ? n.split(' ') : [];
}
function cleanTr(tr) {
  return String(tr).split('/')[0].trim();
}
function escapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function shuffle(arr, rng) {
  const r = rng || Math.random;
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Banco de itens e geração de desafios ---------- */

const _itemCache = {};
function levelItems(courseId, levelId) {
  const key = courseId + ':' + levelId;
  if (_itemCache[key]) return _itemCache[key];
  const out = [];
  COURSES[courseId].levels[levelId].lessons.forEach((lesson, li) => {
    lesson.items.forEach((it, ii) => out.push({ ...it, courseId, levelId, lessonId: lesson.id, lessonIndex: li, itemIndex: ii, key: `${courseId}:${levelId}:${lesson.id}:${ii}` }));
  });
  _itemCache[key] = out;
  return out;
}

function buildDistractors(pool, field, correct, n = 3) {
  const seen = new Set([normText(correct)]);
  const picks = [];
  for (const it of shuffle(pool)) {
    const val = it[field];
    const k = normText(val);
    if (seen.has(k)) continue;
    seen.add(k);
    picks.push(val);
    if (picks.length >= n) break;
  }
  return picks;
}

function makeChallenge(type, item, courseId, levelId) {
  const course = COURSES[courseId];
  const pool = levelItems(courseId, levelId);
  let ch = null;

  if (type === 'listen') {
    const options = shuffle([item.tr, ...buildDistractors(pool, 'tr', item.tr)]);
    ch = { type, item, audio: item.t, options, answer: item.tr,
      prompt: 'Ouça com atenção e escolha o que você entendeu.' };
  } else if (type === 'choose') {
    const options = shuffle([item.t, ...buildDistractors(pool, 't', item.t)]);
    ch = { type, item, options, answer: item.t,
      prompt: `Como se diz “${cleanTr(item.tr)}” em ${course.lower}?` };
  } else if (type === 'type') {
    ch = { type, item, answer: item.t,
      prompt: `Escreva em ${course.lower}: “${cleanTr(item.tr)}”` };
  } else if (type === 'speak') {
    ch = { type, item, speakText: item.t, answer: item.t,
      prompt: 'Ouça e repita em voz alta:' };
  } else if (type === 'order') {
    const tokens = item.ex.split(/\s+/).filter(Boolean);
    if (tokens.length < 2) return null;
    ch = { type, item, tokens, answer: item.ex,
      prompt: 'Monte a frase na ordem certa:' };
  } else if (type === 'fill') {
    const re = new RegExp(escapeRegExp(item.t), 'i');
    if (!re.test(item.ex)) return null;
    const blanked = item.ex.replace(re, '_____');
    const options = shuffle([item.t, ...buildDistractors(pool, 't', item.t)]);
    ch = { type, item, blanked, options, answer: item.t,
      prompt: 'Complete a frase corretamente:' };
  }
  if (ch) ch.key = `${ch.type}:${item.key}`;
  return ch;
}

const LESSON_PLAN = {
  basico: [['listen', 0], ['speak', 0], ['choose', 1], ['order', 1], ['fill', 2], ['listen', 3]],
  medio: [['listen', 0], ['speak', 0], ['choose', 1], ['type', 1], ['fill', 2], ['order', 3]],
  avancado: [['listen', 0], ['speak', 0], ['choose', 1], ['order', 1], ['type', 2], ['fill', 3]]
};

function buildLesson(courseId, levelId, lessonIndex) {
  const lesson = lessonsOf(courseId, levelId)[lessonIndex];
  const plan = LESSON_PLAN[levelId];
  const challenges = [];
  const used = new Set();
  for (const [type, itemIndex] of plan) {
    const item = lesson.items[itemIndex];
    let ch = makeChallenge(type, item, courseId, levelId);
    if (!ch) ch = makeChallenge('choose', item, courseId, levelId);
    if (!ch) ch = makeChallenge('listen', item, courseId, levelId);
    if (ch && used.has(ch.key)) {
      // evita repetição exata: tenta outro tipo
      for (const alt of ['choose', 'order', 'listen']) {
        const c2 = makeChallenge(alt, item, courseId, levelId);
        if (c2 && !used.has(c2.key)) { ch = c2; break; }
      }
    }
    if (ch) { used.add(ch.key); challenges.push(ch); }
  }
  return challenges.map((c, i) => ({ ...c, id: 'c' + i }));
}

const TEST_PLAN = ['listen', 'choose', 'fill', 'order', 'type', 'listen', 'choose', 'type', 'order', 'fill'];

function buildTest(courseId, levelId) {
  const pool = shuffle(levelItems(courseId, levelId)).slice(0, TEST_PLAN.length);
  const challenges = [];
  pool.forEach((item, i) => {
    let ch = makeChallenge(TEST_PLAN[i], item, courseId, levelId);
    if (!ch) ch = makeChallenge('choose', item, courseId, levelId);
    if (ch) challenges.push({ ...ch, id: 't' + i });
  });
  return challenges;
}

/* ---------- Avaliação de fala (similaridade palavra a palavra) ---------- */

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[n];
}

function wordMatch(a, b) {
  if (a === b) return true;
  const min = Math.min(a.length, b.length);
  if (min < 4) return false;
  const d = levenshtein(a, b);
  return d <= 1 || (d <= 2 && min >= 7);
}

function evalSpeech(expected, transcript) {
  const exp = tokenize(expected);
  const got = tokenize(transcript);
  const result = { score: 0, words: exp.map(w => ({ w, ok: false })), extra: [], total: exp.length, heard: got.length > 0 };
  if (!exp.length) return result;
  // LCS com correspondência aproximada
  const dp = Array.from({ length: exp.length + 1 }, () => new Array(got.length + 1).fill(0));
  for (let i = 1; i <= exp.length; i++) {
    for (let j = 1; j <= got.length; j++) {
      dp[i][j] = wordMatch(exp[i - 1], got[j - 1])
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  let i = exp.length, j = got.length;
  const matchedGot = new Set();
  while (i > 0 && j > 0) {
    if (wordMatch(exp[i - 1], got[j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) {
      result.words[i - 1].ok = true;
      matchedGot.add(j - 1);
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  result.extra = got.filter((_, idx) => !matchedGot.has(idx));
  const matched = result.words.filter(w => w.ok).length;
  result.score = Math.round(100 * matched / exp.length);
  return result;
}

function speakTier(score) {
  if (score >= 85) return { label: 'Excelente!', msg: 'Pronúncia afiada! Você mandou muito bem.', mood: 'celebrate', ok: true };
  if (score >= 70) return { label: 'Muito bem!', msg: 'Deu para entender direitinho. Continue assim!', mood: 'happy', ok: true };
  if (score >= 50) return { label: 'Quase!', msg: 'Dá para melhorar. Ouça de novo e capriche no ritmo.', mood: 'think', ok: false };
  return { label: 'Vamos treinar mais', msg: 'Respira, ouve com calma e tenta de novo. Você consegue!', mood: 'sad', ok: false };
}

/* ---------- Conquistas ---------- */

function achievementList() {
  return ACHIEVEMENTS.map(a => ({ ...a, unlocked: a.goal(S), progress: a.p(S) }));
}
function syncAchievements() {
  const seen = new Set(S.achSeen || []);
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (a.goal(S) && !seen.has(a.id)) { fresh.push(a); seen.add(a.id); }
  }
  if (fresh.length) { S.achSeen = Array.from(seen); saveState(); }
  return fresh;
}
