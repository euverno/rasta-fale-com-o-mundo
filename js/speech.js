/* =========================================================
   Rasta — fala (Text-to-Speech) e escuta (Speech Recognition)
   Motores de voz:
   - google: voz natural online (Google Tradutor)
   - ai: OpenAI TTS (usa a chave da IA avançada)
   - clone: voz clonada do usuário (ElevenLabs, chave própria)
   - device: voz do aparelho (Web Speech API)
   O perfil escolhe o motor em S.settings.voice.engine:
   'auto' (google → aparelho), 'google', 'ai' (ai → google → aparelho),
   'clone' (clone → google → aparelho) ou 'device'.
   ========================================================= */

const Speech = (() => {
  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  let voices = [];
  let currentUtt = null;
  let currentAudio = null;
  let currentAudioUrl = null;
  let currentAbort = null;
  let cancelCurrent = null;
  let speakToken = 0;

  function refreshVoices() {
    try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; }
  }
  if (synth) {
    refreshVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', refreshVoices);
    else synth.onvoiceschanged = refreshVoices;
    setTimeout(refreshVoices, 350);
    setTimeout(refreshVoices, 1400);
  }

  function langPrefix(lang) { return String(lang || 'en').split(/[-_]/)[0].toLowerCase(); }
  function normLang(lang) { return String(lang || 'en-US').toLowerCase().replace('_', '-'); }

  /* Código usado pelo TTS do Google Tradutor */
  function googleCode(lang) {
    const p = langPrefix(lang);
    if (p === 'es') return 'es';
    if (p === 'pt') return 'pt-BR';
    return 'en';
  }

  /* ---------- Configuração de voz ---------- */
  function voiceSettings() {
    const v = (typeof S !== 'undefined' && S.settings && S.settings.voice) || {};
    const engines = ['auto', 'google', 'ai', 'device', 'clone'];
    const c = (v.clone && typeof v.clone === 'object') ? v.clone : {};
    return {
      engine: engines.includes(v.engine) ? v.engine : 'auto',
      device: (v.device && typeof v.device === 'object') ? v.device : {},
      aiVoice: v.aiVoice || 'nova',
      clone: {
        apiKey: String(c.apiKey || ''),
        voiceId: String(c.voiceId || ''),
        name: String(c.name || '')
      }
    };
  }

  /* Vozes de novidade do macOS que soaríamos robóticas demais */
  const BAD_DEVICE_VOICE = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|princess|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)$/i;
  const GOOD_DEVICE_VOICE = /(natural|neural|online|enhanced|premium|google|samantha|ava|zoe|allison|susan|karen|moira|tessa|serena|daniel|oliver|alex|monica|mónica|paulina|marisol|luciana|fernanda|joana|catarina|jorge|diego|juan|miguel|andrea|valentina|sofia|emma|jenny|aria|guy|clara|libby|sonia|ryan|helena|elena|laura|pablo|raul|raúl|alva|kari|felipe|francisca|linda|mark|zira|david|hazel|catherine|heather|ricky|nora|yuna)/i;

  function voiceBaseName(v) {
    return String((v && v.name) || '').replace(/^.*?:\s*/, '').trim();
  }

  function deviceVoiceScore(v, prefix, want) {
    const vl = normLang(v.lang);
    const base = voiceBaseName(v);
    let s = 0;
    if (vl === want) s += 40;
    else if (vl.startsWith(prefix + '-')) s += 25;
    else if (vl === prefix) s += 20;
    if (/natural|neural/i.test(v.name || '')) s += 32;
    if (/online/i.test(v.name || '')) s += 12;
    if (/^google/i.test(base)) s += 24;
    if (/enhanced|premium|siri/i.test(v.name || '')) s += 18;
    if (GOOD_DEVICE_VOICE.test(base)) s += 14;
    if (v.default) s += 2;
    if (v.localService === false) s += 3; // vozes de rede costumam ser mais naturais
    return s;
  }

  function deviceCandidates(lang) {
    if (!voices.length) refreshVoices();
    const prefix = langPrefix(lang);
    const want = normLang(lang);
    return voices
      .filter(v => v && v.lang && langPrefix(v.lang) === prefix)
      .filter(v => !BAD_DEVICE_VOICE.test(voiceBaseName(v)))
      .sort((a, b) => deviceVoiceScore(b, prefix, want) - deviceVoiceScore(a, prefix, want));
  }

  function pickDeviceVoice(lang) {
    const prefix = langPrefix(lang);
    const want = normLang(lang);
    const cands = deviceCandidates(lang);
    if (!cands.length) return null;
    const prefUri = voiceSettings().device[prefix];
    if (prefUri) {
      const chosen = cands.find(v => v.voiceURI === prefUri || v.name === prefUri);
      if (chosen) return chosen;
    }
    return cands[0];
  }

  /* API pública compatível: escolhe a melhor voz do aparelho para o idioma */
  function pickVoice(lang) { return pickDeviceVoice(lang); }

  /* Lista de vozes do aparelho para a UI (já ordenada da melhor para a pior) */
  function voicesFor(lang) { return deviceCandidates(lang); }

  function setTalking(on) {
    if (typeof document !== 'undefined') document.body.classList.toggle('talking', !!on);
  }

  /* ---------- Reprodução de áudio (Google / IA) ---------- */

  function splitChunks(text, max = 180) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    if (clean.length <= max) return [clean];
    const parts = [];
    let rest = clean;
    while (rest.length > max) {
      const win = rest.slice(0, max + 1);
      let cut = -1;
      const m = win.match(/^(.{30,}?[.!?…;:])(?:\s|$)/);
      if (m) cut = m[1].length;
      if (cut < 0) { const c = win.lastIndexOf(', '); if (c > 30) cut = c + 1; }
      if (cut < 0) { const sp = win.lastIndexOf(' '); if (sp > 20) cut = sp; }
      if (cut < 0) cut = max;
      parts.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) parts.push(rest);
    return parts.filter(Boolean);
  }

  function googleUrl(text, lang) {
    return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(googleCode(lang))}&q=${encodeURIComponent(text)}`;
  }

  /* Toca uma sequência de URLs num mesmo elemento <audio>. */
  function playAudioSequence(urls, rate, token, onStart) {
    return new Promise(resolve => {
      const audio = new Audio();
      currentAudio = audio;
      let i = 0, done = false, started = false, everStarted = false;
      let startTimer = null, safetyTimer = null;

      const cancelMe = () => finish(false);
      function finish(ok) {
        if (done) return; done = true;
        clearTimeout(startTimer); clearTimeout(safetyTimer);
        audio.onplaying = audio.onended = audio.onerror = audio.onloadedmetadata = null;
        if (currentAudio === audio) {
          currentAudio = null;
          try { audio.pause(); } catch (e) {}
        }
        if (cancelCurrent === cancelMe) cancelCurrent = null;
        resolve(ok);
      }

      function playChunk() {
        if (done) return;
        if (token !== speakToken) { finish(false); return; }
        if (i >= urls.length) { finish(everStarted); return; }
        started = false;
        try {
          audio.src = urls[i];
          audio.preload = 'auto';
          audio.playbackRate = rate || 1;
          try { audio.preservesPitch = true; } catch (e) {}
          try { audio.webkitPreservesPitch = true; } catch (e) {}
        } catch (e) { finish(false); return; }
        const p = audio.play();
        if (p && p.catch) p.catch(() => { if (!started) finish(false); });
        clearTimeout(startTimer);
        startTimer = setTimeout(() => { if (!started) finish(false); }, 4500);
      }

      audio.onplaying = () => {
        started = true; everStarted = true;
        clearTimeout(startTimer);
        if (onStart) onStart();
        clearTimeout(safetyTimer);
        const dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 14;
        safetyTimer = setTimeout(() => finish(false), (dur * 1000 / (rate || 1)) + 3500);
      };
      audio.onended = () => {
        clearTimeout(startTimer); clearTimeout(safetyTimer);
        i++;
        playChunk();
      };
      audio.onerror = () => finish(false);

      cancelCurrent = cancelMe;
      playChunk();
    });
  }

  /* ---------- Motores ---------- */

  async function tryGoogle(text, lang, opts, token) {
    const chunks = splitChunks(text);
    if (!chunks.length) return false;
    const urls = chunks.map(c => googleUrl(c, lang));
    let ok = false;
    try {
      ok = await playAudioSequence(urls, opts.slow ? 0.68 : 1, token, () => setTalking(true));
    } finally {
      if (token === speakToken) setTalking(false);
    }
    return ok;
  }

  async function tryAi(text, lang, opts, token) {
    const ai = (S.settings && S.settings.ai) || {};
    if (!String(ai.key || '').trim()) return false;
    const base = String(ai.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const ctrl = new AbortController();
    currentAbort = ctrl;
    let blob = null;
    const fetchTimer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 7000);
    try {
      const res = await fetch(base + '/audio/speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(ai.key).trim() },
        body: JSON.stringify({
          model: 'gpt-4o-mini-tts',
          voice: voiceSettings().aiVoice,
          input: text,
          response_format: 'mp3'
        }),
        signal: ctrl.signal
      });
      if (!res || !res.ok) return false;
      const type = (res.headers.get('content-type') || '').toLowerCase();
      if (!/audio|mpeg|mp3|wav|ogg|octet/.test(type)) return false;
      blob = await res.blob();
    } catch (e) {
      return false;
    } finally {
      clearTimeout(fetchTimer);
      if (currentAbort === ctrl) currentAbort = null;
    }
    if (token !== speakToken || !blob || blob.size < 200) return false;
    const url = URL.createObjectURL(blob);
    currentAudioUrl = url;
    let ok = false;
    try {
      ok = await playAudioSequence([url], opts.slow ? 0.74 : 1, token, () => setTalking(true));
    } finally {
      if (token === speakToken) setTalking(false);
      try { URL.revokeObjectURL(url); } catch (e) {}
      if (currentAudioUrl === url) currentAudioUrl = null;
    }
    return ok;
  }

  /* ---------- Voz clonada (ElevenLabs) ---------- */

  const CLONE_BASE = 'https://api.elevenlabs.io/v1';
  const CLONE_MODEL = 'eleven_flash_v2_5';
  const CLONE_MODEL_FALLBACK = 'eleven_multilingual_v2';
  const CLONE_DB = 'rasta-voice-cache';
  const CLONE_STORE = 'clips';

  function cloneConf() {
    const c = voiceSettings().clone;
    return { apiKey: c.apiKey.trim(), voiceId: c.voiceId.trim(), name: c.name.trim() || 'Minha voz' };
  }

  function cloneReady() {
    const c = cloneConf();
    return !!(c.apiKey && c.voiceId);
  }

  /* Cache local (IndexedDB) dos áudios já gerados na voz clonada:
     economiza créditos e deixa as frases repetidas funcionarem offline. */
  function cloneDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('no-idb')); return; }
      let req;
      try { req = indexedDB.open(CLONE_DB, 1); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(CLONE_STORE)) db.createObjectStore(CLONE_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('idb'));
    });
  }

  async function cloneCacheGet(key) {
    try {
      const db = await cloneDb();
      return await new Promise(resolve => {
        try {
          const rq = db.transaction(CLONE_STORE, 'readonly').objectStore(CLONE_STORE).get(key);
          rq.onsuccess = () => resolve((rq.result && rq.result.blob) ? rq.result.blob : null);
          rq.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
      });
    } catch (e) { return null; }
  }

  async function cloneCachePut(key, blob) {
    try {
      const db = await cloneDb();
      await new Promise(resolve => {
        try {
          const tx = db.transaction(CLONE_STORE, 'readwrite');
          tx.objectStore(CLONE_STORE).put({ blob, at: Date.now() }, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (e) { resolve(); }
      });
    } catch (e) {}
  }

  async function cloneCacheClear() {
    try {
      const db = await cloneDb();
      await new Promise(resolve => {
        try {
          const tx = db.transaction(CLONE_STORE, 'readwrite');
          tx.objectStore(CLONE_STORE).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (e) { resolve(); }
      });
    } catch (e) {}
  }

  function cloneReq(text, lang, c, model, withLang, ctrl) {
    const url = `${CLONE_BASE}/text-to-speech/${encodeURIComponent(c.voiceId)}?output_format=mp3_44100_128`;
    const body = {
      text,
      model_id: model,
      voice_settings: { stability: 0.5, similarity_boost: 0.82, style: 0.12, use_speaker_boost: true, speed: 1 }
    };
    if (withLang) body.language_code = langPrefix(lang);
    return fetch(url, {
      method: 'POST',
      headers: { 'xi-api-key': c.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
  }

  async function tryClone(text, lang, opts, token) {
    const c = cloneConf();
    if (!c.apiKey || !c.voiceId) return false;
    const cacheKey = `${c.voiceId}|${langPrefix(lang)}|${text}`;
    let blob = await cloneCacheGet(cacheKey);
    if (!blob) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
      const ctrl = new AbortController();
      currentAbort = ctrl;
      const fetchTimer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 15000);
      try {
        let res = await cloneReq(text, lang, c, CLONE_MODEL, true, ctrl);
        if (res && (res.status === 400 || res.status === 422)) {
          res = await cloneReq(text, lang, c, CLONE_MODEL_FALLBACK, false, ctrl);
        }
        if (!res || !res.ok) return false;
        const type = (res.headers.get('content-type') || '').toLowerCase();
        if (!/audio|mpeg|mp3|ogg|octet/.test(type)) return false;
        blob = await res.blob();
        if (!blob || blob.size < 200) return false;
        await cloneCachePut(cacheKey, blob);
      } catch (e) {
        return false;
      } finally {
        clearTimeout(fetchTimer);
        if (currentAbort === ctrl) currentAbort = null;
      }
    }
    if (token !== speakToken) return false;
    const url = URL.createObjectURL(blob);
    currentAudioUrl = url;
    let ok = false;
    try {
      ok = await playAudioSequence([url], opts.slow ? 0.8 : 1, token, () => setTalking(true));
    } finally {
      if (token === speakToken) setTalking(false);
      try { URL.revokeObjectURL(url); } catch (e) {}
      if (currentAudioUrl === url) currentAudioUrl = null;
    }
    return ok;
  }

  function cloneApiError(res, data) {
    const err = new Error('api');
    err.status = res ? res.status : 0;
    const d = data && data.detail;
    err.apiMessage = (d && typeof d === 'object' && (d.message || d.status)) || (typeof d === 'string' ? d : '') || (data && data.message) || '';
    return err;
  }

  /* Cria uma voz clonada na ElevenLabs a partir de um arquivo de áudio/vídeo. */
  async function cloneCreate({ file, name, apiKey } = {}) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('missing_key');
    if (!file || !file.size) throw new Error('missing_file');
    const voiceName = String(name || '').trim() || 'Rasta — Minha voz';
    const fd = new FormData();
    fd.append('name', voiceName);
    fd.append('files', file, file.name || 'amostra.mp3');
    fd.append('remove_background_noise', 'true');
    fd.append('description', 'Voz do Rasta clonada a partir de uma amostra enviada pelo usuario.');
    let res;
    try {
      res = await fetch(CLONE_BASE + '/voices/add', {
        method: 'POST',
        headers: { 'xi-api-key': key },
        body: fd
      });
    } catch (e) { throw new Error('network'); }
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw cloneApiError(res, data);
    if (!data.voice_id) throw cloneApiError(res, {});
    return { voiceId: data.voice_id, name: voiceName, requiresVerification: !!data.requires_verification };
  }

  /* Lista as vozes já existentes na conta ElevenLabs. */
  async function cloneVoices(apiKey) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('missing_key');
    let res;
    try {
      res = await fetch(CLONE_BASE + '/voices', { headers: { 'xi-api-key': key } });
    } catch (e) { throw new Error('network'); }
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw cloneApiError(res, data);
    return (data.voices || [])
      .filter(v => v && v.voice_id)
      .map(v => ({ voiceId: v.voice_id, name: v.name || 'Minha voz', category: v.category || '' }));
  }

  function cloneErrorText(err) {
    const status = err && err.status;
    const msg = String((err && (err.apiMessage || err.message)) || '').toLowerCase();
    if (err && err.message === 'missing_key') return 'Cole sua chave da API ElevenLabs primeiro. 🔑';
    if (err && err.message === 'missing_file') return 'Escolha um áudio ou vídeo com a sua voz. 🎙️';
    if (err && err.message === 'network') return 'Não consegui conectar com a ElevenLabs. Confira a internet. 📡';
    if (status === 401 || /invalid.*key|api_key|unauthorized/.test(msg)) return 'Chave da ElevenLabs inválida. Confira e tente de novo. 🔑';
    if (status === 402 || /quota|credit|payment|plan|subscription/.test(msg)) return 'A conta ElevenLabs não tem créditos ou um plano com clonagem de voz. 💳';
    if (status === 403 || /verif|permission/.test(msg)) return 'A ElevenLabs pediu verificação da voz. Conclua no painel deles e tente de novo. 🛡️';
    if (status === 429) return 'Muitas tentativas na ElevenLabs. Espere um pouco e tente de novo. ⏳';
    if (status === 422) return 'A ElevenLabs recusou o áudio. Use de 30 s a 1 min de voz limpa e tente de novo. 🎧';
    return 'Não consegui clonar agora. Tente de novo em instantes.';
  }

  function tryDevice(text, lang, opts, token) {
    return new Promise(resolve => {
      if (!synth) { resolve(false); return; }
      let u;
      try { u = new SpeechSynthesisUtterance(text); } catch (e) { resolve(false); return; }
      let done = false, timer = null;
      const cancelMe = () => finish(false);
      function finish(ok) {
        if (done) return; done = true;
        clearTimeout(timer);
        if (currentUtt === u) currentUtt = null;
        if (cancelCurrent === cancelMe) cancelCurrent = null;
        if (token === speakToken) setTalking(false);
        resolve(ok);
      }
      u.lang = lang || 'en-US';
      u.rate = opts.slow ? 0.62 : 0.92;
      u.pitch = 1.02;
      const v = pickDeviceVoice(u.lang);
      if (v) u.voice = v;
      u.onstart = () => { if (token === speakToken) setTalking(true); };
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      currentUtt = u;
      cancelCurrent = cancelMe;
      try { synth.speak(u); } catch (e) { finish(false); return; }
      timer = setTimeout(() => { if (!done && currentUtt === u) finish(false); }, Math.max(5000, text.length * 260));
    });
  }

  /* ---------- API principal ---------- */

  function halt() {
    speakToken++;
    if (cancelCurrent) { const c = cancelCurrent; cancelCurrent = null; try { c(); } catch (e) {} }
    if (currentAudio) {
      const a = currentAudio; currentAudio = null;
      try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {}
    }
    if (currentAbort) { try { currentAbort.abort(); } catch (e) {} currentAbort = null; }
    if (currentAudioUrl) { try { URL.revokeObjectURL(currentAudioUrl); } catch (e) {} currentAudioUrl = null; }
    currentUtt = null;
    try { if (synth) synth.cancel(); } catch (e) {}
    setTalking(false);
  }

  /* Lê um texto em voz alta. Retorna Promise<boolean>. */
  function speak(text, lang, opts = {}) {
    const clean = String(text == null ? '' : text).trim();
    if (!clean || (typeof S !== 'undefined' && S.settings && S.settings.sound === false)) return Promise.resolve(false);
    halt();
    const token = ++speakToken;
    const engine = voiceSettings().engine;
    const chain = [];
    if (engine === 'device') {
      chain.push('device');
    } else if (engine === 'google') {
      chain.push('google', 'device');
    } else if (engine === 'ai') {
      chain.push('ai', 'google', 'device');
    } else if (engine === 'clone') {
      chain.push('clone', 'google', 'device');
    } else {
      if (typeof navigator === 'undefined' || navigator.onLine !== false) chain.push('google');
      chain.push('device');
    }
    return (async () => {
      for (const eng of chain) {
        if (token !== speakToken) return false;
        let ok = false;
        try {
          if (eng === 'google') ok = await tryGoogle(clean, lang, opts, token);
          else if (eng === 'ai') ok = await tryAi(clean, lang, opts, token);
          else if (eng === 'clone') ok = await tryClone(clean, lang, opts, token);
          else ok = await tryDevice(clean, lang, opts, token);
        } catch (e) { ok = false; }
        if (token !== speakToken) return false;
        if (ok) return true;
      }
      return false;
    })();
  }

  function stop() { halt(); }

  /* ---------- Reconhecimento de voz ---------- */
  function getSR() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
  function isSupported() { return !!getSR(); }

  let active = null;

  /* Escuta uma frase. Retorna Promise<{ok, transcript?, error?}> */
  function listen(lang, handlers = {}) {
    return new Promise(resolve => {
      const SR = getSR();
      if (!SR) { resolve({ ok: false, error: 'unsupported' }); return; }
      if (active) { try { active.cancel(); } catch (e) {} active = null; }

      let rec;
      try { rec = new SR(); } catch (e) { resolve({ ok: false, error: 'unsupported' }); return; }

      let finalText = '', interimText = '', done = false, timer = null;
      const ctrl = {
        cancel: () => { finish({ ok: false, error: 'cancelled' }); try { rec.abort(); } catch (e) {} }
      };
      active = ctrl;

      function finish(res) {
        if (done) return;
        done = true;
        if (timer) clearTimeout(timer);
        if (active === ctrl) active = null;
        resolve(res);
      }

      rec.lang = lang || 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onresult = ev => {
        let f = '', it = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) f += r[0].transcript + ' ';
          else it += r[0].transcript + ' ';
        }
        if (f.trim()) finalText = f.trim();
        interimText = it.trim();
        if (handlers.onInterim) handlers.onInterim((finalText + ' ' + interimText).trim());
      };
      rec.onerror = ev => {
        const err = ev.error || 'unknown';
        if (err === 'aborted') finish({ ok: false, error: 'cancelled' });
        else if (err === 'no-speech') finish({ ok: false, error: 'no-speech' });
        else finish({ ok: false, error: err });
      };
      rec.onend = () => {
        const text = (finalText || interimText).trim();
        if (text) finish({ ok: true, transcript: text });
        else finish({ ok: false, error: 'no-speech' });
      };

      try { rec.start(); } catch (e) { finish({ ok: false, error: 'start-failed' }); return; }
      if (handlers.onStart) handlers.onStart();
      timer = setTimeout(() => {
        try { rec.stop(); } catch (e) {}
        setTimeout(() => { if (!done) finish({ ok: false, error: 'no-speech' }); }, 800);
      }, 9000);
    });
  }

  function stopListening() { if (active) active.cancel(); }

  function errorMessage(error) {
    switch (error) {
      case 'unsupported': return 'Este navegador não escuta pelo microfone. Digite o que você falou ou abra no Chrome/Safari do celular.';
      case 'not-allowed':
      case 'service-not-allowed': return 'Não consegui usar o microfone. Permita o microfone no navegador ou digite o que você falou.';
      case 'no-speech': return 'Não ouvi nada... Toque no microfone e fale de novo, pertinho.';
      case 'network': return 'O reconhecimento de voz não conseguiu conectar agora. Digite o que você falou ou tente de novo.';
      case 'audio-capture': return 'Não encontrei um microfone. Digite o que você falou para eu avaliar.';
      default: return 'Não consegui ouvir direito. Tente de novo ou digite o que você falou.';
    }
  }

  return {
    speak, stop, listen, stopListening, isSupported, errorMessage,
    pickVoice, voicesFor,
    cloneReady, cloneCreate, cloneVoices, cloneErrorText, cloneCacheClear,
    get voices() { return voices; },
    get supported() { return !!synth || typeof Audio !== 'undefined'; },
    get hasDeviceVoices() { return !!synth; }
  };
})();

/* Atalho para ler algo no idioma do curso */
function sayIn(courseId, text, opts = {}) {
  return Speech.speak(text, COURSES[courseId].tts, opts);
}
