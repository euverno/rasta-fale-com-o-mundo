/* =========================================================
   Rasta — chat com o tutor (offline + IA opcional + prática de fala)
   ========================================================= */

const Chat = (() => {
  let draft = '';
  let aiBusy = false;
  let listeningQuery = false;
  let pending = null; // prática de fala em andamento
  let focusInput = false;

  function lang() { return S.profile.lang; }
  function msgs() { if (!S.chat[lang()]) S.chat[lang()] = []; return S.chat[lang()]; }
  function ctx() {
    const c = lang();
    const n = nextStep(c);
    return { lang: c, level: n.level, name: S.profile.name || 'amigo' };
  }

  function ensureWelcome() {
    if (msgs().length) return;
    const c = COURSES[lang()];
    const name = S.profile.name || 'amigo';
    msgs().push({
      from: 'loro',
      text: `Oi, ${name}! ⚔️ Eu sou o Rasta, seu parceiro guerreiro e professor.\n\nMe pergunte em **português** que eu te ajudo com ${c.lower}: “como se diz obrigado em ${c.lower}?”, “como se pronuncia water?” ou “quero praticar fala”.`,
      quick: Tutor.SUGGESTIONS[lang()]
    });
    saveState();
  }

  function pushMsg(m) {
    msgs().push(m);
    if (msgs().length > 60) S.chat[lang()] = msgs().slice(-50);
  }
  function flushChat() { saveState(); }

  function scrollBottom() {
    setTimeout(() => {
      const s = document.getElementById('chatScroll');
      if (s) s.scrollTop = s.scrollHeight;
    }, 30);
  }

  /* ---------- HTML ---------- */

  function cardHTML(card) {
    if (!card) return '';
    return `<div class="word-card">
      <div class="wc-head">
        <span class="wc-emoji">${esc(card.emoji || '✨')}</span>
        <div>
          <div class="wc-term">${esc(card.term)}</div>
          <div class="wc-tr">${esc(card.tr)}</div>
        </div>
      </div>
      <div class="wc-phon"><span>Pronúncia aproximada</span><b>${esc(card.ph || '—')}</b></div>
      ${card.ex ? `<div class="wc-ex"><em>“${esc(card.ex)}”</em><span>${esc(card.exTr || '')}</span></div>` : ''}
    </div>`;
  }

  function renderMsg(m, i, total) {
    if (m.from === 'user') {
      const scoreChip = (m.score != null)
        ? `<span class="msg-score ${m.score >= 70 ? 'ok' : 'bad'}">${m.score}%</span>` : '';
      return `<div class="msg user"><div class="bubble user-bubble">${fmt(m.text)}${scoreChip}</div></div>`;
    }
    const isLast = i === total - 1;
    const actions = [];
    if (m.card) {
      actions.push(`<button class="chip-act" data-act="speak" data-text="${esc(m.card.term)}" data-lang="${esc(m.card.lang)}">${icon('speaker', 15)} Ouvir</button>`);
      actions.push(`<button class="chip-act" data-act="speak" data-text="${esc(m.card.term)}" data-lang="${esc(m.card.lang)}" data-slow="1">🐢 Devagar</button>`);
    }
    if (m.practice) {
      actions.push(`<button class="btn btn-accent btn-sm" data-act="chat-practice" data-idx="${i}">${icon('mic', 16)} Praticar pronúncia</button>`);
    }
    const cards = (m.cards || []).map(cardHTML).join('');
    return `<div class="msg loro">
      <div class="msg-avatar ${isLast && aiBusy ? 'talking' : ''}">${UI.loro({ head: true, cls: 'no-blink' })}</div>
      <div class="msg-col">
        <div class="bubble loro-bubble">${fmt(m.text)}${cards ? `<div class="mini-cards">${cards}</div>` : ''}</div>
        ${m.card ? cardHTML(m.card) : ''}
        ${actions.length ? `<div class="msg-actions">${actions.join('')}</div>` : ''}
      </div>
    </div>`;
  }

  function typingBubble() {
    return `<div class="msg loro">
      <div class="msg-avatar talking">${UI.loro({ head: true, cls: 'no-blink', mood: 'think' })}</div>
      <div class="bubble loro-bubble typing-bubble"><i></i><i></i><i></i></div>
    </div>`;
  }

  function activeQuick() {
    const list = msgs();
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i].quick;
      if (Array.isArray(q) && q.length) return q;
      if (q === true) return Tutor.SUGGESTIONS[lang()];
    }
    return Tutor.SUGGESTIONS[lang()];
  }

  /* ---------- Barra de prática de fala ---------- */

  function setPending(pr) {
    pending = {
      lang: pr.lang || lang(), phrase: pr.phrase, tr: pr.tr || '', ph: pr.ph || '',
      ex: pr.ex, exTr: pr.exTr,
      phase: 'idle', transcript: '', result: null, typed: '', error: '', interim: ''
    };
  }

  function wordsHTML(r) {
    const ok = r.words.map(w => `<span class="wchip ${w.ok ? 'ok' : 'miss'}">${esc(w.w)}</span>`).join('');
    const extra = r.extra.map(w => `<span class="wchip extra">${esc(w)}</span>`).join('');
    return `<div class="word-chips">${ok}${extra}</div>`;
  }

  function practiceBarHTML() {
    if (!pending) return '';
    const c = COURSES[pending.lang] || COURSES[lang()];
    let zone = '';
    if (pending.phase === 'result' && pending.result) {
      const r = pending.result, tier = r.tier;
      if (!r.heard) {
        zone = `<div class="pb-result bad">
          <div class="pb-score-row"><span class="pb-msg"><b>Não ouvi nada</b> — toque no microfone e fale pertinho.</span></div>
          <div class="pb-actions">
            <button class="btn btn-soft btn-sm" data-act="practice-mic">${icon('refresh', 16)} Tentar de novo</button>
            <button class="btn btn-ghost btn-sm" data-act="practice-type">⌨️ Digitar</button>
          </div>
        </div>`;
      } else {
        zone = `<div class="pb-result ${tier.ok ? 'ok' : 'bad'}">
          <div class="pb-score-row"><span class="pb-score">${r.score}%</span><span class="pb-msg"><b>${esc(tier.label)}</b> ${esc(tier.msg)}</span></div>
          <div class="pb-heard">Você disse: <em>“${esc(r.transcript)}”</em></div>
          ${wordsHTML(r)}
          <div class="pb-actions">
            <button class="btn btn-soft btn-sm" data-act="practice-mic">${icon('refresh', 16)} Tentar de novo</button>
            <button class="btn btn-primary btn-sm" data-act="practice-next">Outra frase ${icon('arrow', 16)}</button>
          </div>
        </div>`;
      }
    } else if (pending.phase === 'listening') {
      zone = `<div class="pb-listening">
          <div class="pb-mic listening" aria-hidden="true">${icon('mic', 26)}</div>
          <div class="pb-col">
            <div class="pb-hint">Ouvindo... <span id="practiceInterim">${esc(pending.interim || '')}</span></div>
            <div class="pb-links"><button class="chip-act" data-act="practice-cancel">Parar</button></div>
          </div>
        </div>`;
    } else if (pending.phase === 'typing') {
      zone = `${pending.error ? `<div class="pb-error">${esc(pending.error)}</div>` : ''}
        <div class="pb-type-row">
          <input id="practiceInput" class="type-input type-input-sm" type="text" value="${esc(pending.typed || '')}" placeholder="Digite em ${esc(c.lower)} o que você falaria..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Digite a frase">
          <button class="btn btn-primary btn-sm" data-act="practice-eval">Avaliar</button>
        </div>
        <div class="pb-links"><button class="chip-act" data-act="practice-mic">${icon('mic', 15)} Usar microfone</button></div>`;
    } else {
      zone = `${pending.error ? `<div class="pb-error">${esc(pending.error)}</div>` : ''}
        <div class="pb-controls">
          <button class="pb-mic" data-act="practice-mic" aria-label="Gravar minha voz">${icon('mic', 26)}</button>
          <div class="pb-col">
            <div class="pb-hint">Toque no microfone e repita a frase</div>
            <div class="pb-links">
              <button class="chip-act" data-act="chat-speak-phrase" data-slow="0">${icon('speaker', 15)} Ouvir</button>
              <button class="chip-act" data-act="chat-speak-phrase" data-slow="1">🐢 Devagar</button>
              <button class="chip-act" data-act="practice-type">⌨️ Digitar</button>
            </div>
          </div>
        </div>`;
    }
    return `<div class="practice-bar" id="practiceBar">
      <div class="pb-top">
        <span class="pb-tag">🎤 PRATIQUE FALANDO</span>
        <button class="pb-close" data-act="practice-close" aria-label="Fechar prática">${icon('close', 16)}</button>
      </div>
      <div class="pb-phrase">${esc(pending.phrase)}</div>
      <div class="pb-sub">${esc(pending.tr)}${pending.ph ? ` • Pronúncia: <b>${esc(pending.ph)}</b>` : ''}</div>
      ${zone}
    </div>`;
  }

  /* ---------- Tela ---------- */

  function html() {
    ensureWelcome();
    const l = lang();
    const c = COURSES[l];
    const n = ctx();
    const lvl = levelById(n.level);
    const list = msgs();
    const quick = activeQuick();
    const showQuick = !aiBusy && quick && quick.length;
    return `<div class="screen chat-screen" style="--c:${c.accent};--c-dark:${c.accentDark};--c-soft:${c.soft}">
      <header class="chat-head">
        <div class="chat-title">
          ${UI.loro({ head: true, cls: 'chat-avatar no-blink' })}
          <div><b>Fale com o Rasta</b><small>Tutor de ${esc(c.lower)} • nível ${esc(lvl.label)}</small></div>
        </div>
        <div class="lang-switch" role="tablist" aria-label="Idioma do chat">
          <button class="lang-pill ${l === 'en' ? 'on' : ''}" data-act="set-lang" data-lang="en">🇺🇸 EN</button>
          <button class="lang-pill ${l === 'es' ? 'on' : ''}" data-act="set-lang" data-lang="es">🇪🇸 ES</button>
        </div>
      </header>
      <div class="chat-scroll" id="chatScroll" aria-live="polite">
        ${list.map((m, i) => renderMsg(m, i, list.length)).join('')}
        ${aiBusy ? typingBubble() : ''}
      </div>
      ${showQuick ? `<div class="quick-row" aria-label="Sugestões">${quick.map(q => `<button class="quick-chip" data-act="chat-quick" data-suggest="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
      ${practiceBarHTML()}
      <div class="chat-composer">
        <button class="composer-mic ${listeningQuery ? 'on' : ''}" data-act="chat-mic-query" aria-label="${listeningQuery ? 'Parar de ouvir' : 'Falar em português'}">${icon('mic', 20)}</button>
        <input id="chatInput" class="composer-input" type="text" value="${esc(draft)}" placeholder="${listeningQuery ? 'Ouvindo...' : 'Pergunte em português...'}" autocomplete="off" enterkeyhint="send" aria-label="Mensagem para o Rasta">
        <button class="composer-send" data-act="chat-send" aria-label="Enviar mensagem">${icon('send', 20)}</button>
      </div>
    </div>`;
  }

  function renderChat() {
    const inp0 = document.getElementById('chatInput');
    if (inp0) draft = inp0.value;
    const root = document.getElementById('screen');
    root.innerHTML = html();
    scrollBottom();
    if (focusInput) {
      focusInput = false;
      const inp = document.getElementById('chatInput');
      if (inp && window.matchMedia('(pointer: fine)').matches) inp.focus();
    }
  }

  /* ---------- Enviar mensagem ---------- */

  async function send(text) {
    const inp = document.getElementById('chatInput');
    const t = (text != null ? text : (inp ? inp.value : draft)).trim();
    if (!t || aiBusy) return;
    draft = '';
    if (inp) inp.value = '';
    pushMsg({ from: 'user', text: t });

    const c = ctx();
    const ai = S.settings.ai;
    let reply;

    if (ai.enabled && ai.key && ai.key.trim()) {
      aiBusy = true;
      flushChat();
      renderChat();
      const hist = msgs().slice(0, -1);
      try {
        const aiText = await Tutor.aiReply(t, c, hist);
        reply = { text: aiText, quick: true };
      } catch (err) {
        reply = Tutor.reply(t, c);
        reply.text += `\n\n⚠️ Não consegui falar com a IA avançada agora (${err.message}). Respondi com meu modo offline.`;
      }
      aiBusy = false;
    } else {
      reply = Tutor.reply(t, c);
    }

    const msg = { from: 'loro', text: reply.text };
    if (reply.card) msg.card = reply.card;
    if (reply.cards) msg.cards = reply.cards;
    if (reply.practice) msg.practice = reply.practice;
    if (reply.quick && reply.quick !== false) msg.quick = Array.isArray(reply.quick) ? reply.quick.slice(0, 4) : true;
    pushMsg(msg);
    if (reply.autoPractice && reply.practice) setPending(reply.practice);
    flushChat();
    focusInput = true;
    renderChat();
  }

  /* ---------- Prática de fala ---------- */

  function practiceStartListening() {
    if (!pending) return;
    if (!Speech.isSupported()) {
      pending.error = Speech.errorMessage('unsupported');
      pending.phase = 'typing';
      renderChat();
      focusPracticeInput();
      return;
    }
    Speech.stop();
    const p = pending;
    p.phase = 'listening';
    p.error = '';
    p.interim = '';
    renderChat();
    Speech.listen(COURSES[p.lang].tts, {
      onInterim: txt => {
        if (pending === p && p.phase === 'listening') {
          p.interim = txt;
          const n = document.getElementById('practiceInterim');
          if (n) n.textContent = txt;
        }
      }
    }).then(res => {
      if (pending !== p || p.phase !== 'listening') return;
      if (res.ok) { evaluatePractice(res.transcript); return; }
      if (res.error === 'cancelled') { p.phase = 'idle'; renderChat(); return; }
      p.error = Speech.errorMessage(res.error);
      if (['unsupported', 'network', 'not-allowed', 'service-not-allowed', 'audio-capture'].includes(res.error)) p.phase = 'typing';
      else p.phase = 'idle';
      renderChat();
      if (p.phase === 'typing') focusPracticeInput();
    });
  }

  function focusPracticeInput() {
    const i = document.getElementById('practiceInput');
    if (i) setTimeout(() => i.focus(), 60);
  }

  function evaluatePractice(transcript) {
    if (!pending) return;
    const r = evalSpeech(pending.phrase, transcript);
    const tier = speakTier(r.score);
    pending.phase = 'result';
    pending.result = { ...r, transcript, tier };
    pending.typed = '';
    pending.error = '';
    S.stats.speakCount++;
    S.stats.speakScoreSum += r.heard ? r.score : 0;
    if (r.score >= 85) S.stats.greatSpeaks++;
    pushMsg({ from: 'user', text: `🎤 ${transcript}`, score: r.heard ? r.score : 0 });
    const reaction = !r.heard
      ? 'Não consegui ouvir direitinho... Tenta de novo, pertinho do microfone! 🎤'
      : tier.ok
        ? `${tier.label} ${r.score >= 85 ? 'Pronúncia afiada, hein! 🌟' : 'Continue assim! 👏'} Quer tentar outra frase?`
        : `${tier.label} Ouça de novo no botão “Ouvir” e capricha no ritmo — depois tenta outra vez! 💪`;
    pushMsg({ from: 'loro', text: reaction });
    flushChat();
    renderChat();
  }

  function resetPractice() { pending = null; listeningQuery = false; }

  /* ---------- Ações ---------- */

  registerActions({
    'chat-send': () => {
      listeningQuery = false;
      send();
    },
    'chat-quick': el => send(el.dataset.suggest),
    'chat-practice': el => {
      const idx = Number(el.dataset.idx);
      const m = msgs()[idx];
      if (!m) return;
      const pr = m.practice || (m.card ? { lang: m.card.lang, phrase: m.card.term, tr: m.card.tr, ph: m.card.ph } : null);
      if (!pr) return;
      setPending(pr);
      renderChat();
    },
    'chat-speak-phrase': el => {
      if (!pending) return;
      Speech.speak(pending.phrase, COURSES[pending.lang].tts, { slow: el.dataset.slow === '1' });
    },
    'practice-mic': () => {
      if (!pending) return;
      pending.result = null;
      pending.transcript = '';
      practiceStartListening();
    },
    'practice-cancel': () => {
      if (!pending) return;
      Speech.stopListening();
      pending.phase = 'idle';
      renderChat();
    },
    'practice-type': () => {
      if (!pending) return;
      pending.phase = 'typing';
      pending.result = null;
      pending.error = '';
      renderChat();
      focusPracticeInput();
    },
    'practice-eval': () => {
      if (!pending) return;
      const inp = document.getElementById('practiceInput');
      const txt = inp ? inp.value.trim() : (pending.typed || '').trim();
      if (!txt) { UI.toast('Digite o que você falaria primeiro 😉'); focusPracticeInput(); return; }
      evaluatePractice(txt);
    },
    'practice-next': () => {
      pending = null;
      send('outra frase');
    },
    'practice-close': () => {
      Speech.stopListening();
      pending = null;
      renderChat();
    },
    'chat-mic-query': () => {
      if (aiBusy) return;
      if (listeningQuery) {
        Speech.stopListening();
        listeningQuery = false;
        renderChat();
        return;
      }
      if (!Speech.isSupported()) {
        UI.toast('Este navegador não escuta pelo microfone. Digite sua pergunta 😉');
        return;
      }
      Speech.stop();
      listeningQuery = true;
      const inp = document.getElementById('chatInput');
      if (inp) { inp.placeholder = 'Ouvindo...'; inp.value = ''; }
      const mic = document.querySelector('.composer-mic');
      if (mic) mic.classList.add('on');
      Speech.listen('pt-BR', {
        onInterim: txt => {
          const i = document.getElementById('chatInput');
          if (i) i.value = txt;
        }
      }).then(res => {
        listeningQuery = false;
        if (res.ok) {
          draft = res.transcript;
          send(res.transcript);
        } else {
          if (res.error !== 'cancelled') UI.toast(Speech.errorMessage(res.error));
          renderChat();
        }
      });
    }
  });

  /* ---------- Inputs ---------- */

  document.addEventListener('input', e => {
    if (e.target.id === 'chatInput') draft = e.target.value;
    else if (e.target.id === 'practiceInput' && pending) pending.typed = e.target.value;
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'chatInput') { e.preventDefault(); listeningQuery = false; send(); }
    else if (e.target.id === 'practiceInput' && pending) { e.preventDefault(); Actions['practice-eval'](); }
  });

  return { html, render: renderChat, resetPractice, scrollBottom, ask: send, get pending() { return pending; } };
})();
