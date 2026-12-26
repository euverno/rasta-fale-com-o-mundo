/* =========================================================
   Rasta — player de lições e provas
   ========================================================= */

const Player = (() => {
  let sess = null;
  let cur = null;

  function rootEl() { return document.getElementById('playerRoot'); }
  function current() { return sess.challenges[sess.idx]; }
  function course() { return COURSES[sess.courseId]; }
  function level() { return levelById(sess.levelId); }

  /* ---------- Controle de sessão ---------- */

  function startLesson(courseId, levelId, lessonIndex) {
    const lesson = lessonsOf(courseId, levelId)[lessonIndex];
    const challenges = buildLesson(courseId, levelId, lessonIndex);
    sess = {
      kind: 'lesson', courseId, levelId, lessonIndex, title: lesson.title, icon: lesson.icon,
      challenges, idx: 0, correct: 0, xp: 0, wrong: [], results: [], done: false, finished: null
    };
    show();
    enterChallenge();
  }

  function startTest(courseId, levelId) {
    const challenges = buildTest(courseId, levelId);
    sess = {
      kind: 'test', courseId, levelId, title: 'Prova de Nível', icon: '🏆',
      challenges, idx: 0, correct: 0, xp: 0, wrong: [], results: [], done: false, finished: null
    };
    show();
    enterChallenge();
  }

  function show() {
    const r = rootEl();
    const c = COURSES[sess.courseId];
    r.style.setProperty('--c', c.accent);
    r.style.setProperty('--c-dark', c.accentDark);
    r.style.setProperty('--c-soft', c.soft);
    r.classList.remove('opening');
    void r.offsetWidth;
    r.classList.add('open', 'opening');
    document.body.classList.add('no-scroll', 'player-open');
    setTimeout(() => r.classList.remove('opening'), 450);
  }

  function close() {
    Speech.stop();
    Speech.stopListening();
    sess = null; cur = null;
    const r = rootEl();
    r.classList.remove('open');
    r.innerHTML = '';
    document.body.classList.remove('no-scroll', 'player-open');
    if (window.App && App.refresh) App.refresh();
  }

  function goTrilha(levelId) {
    const c = sess.courseId;
    const l = levelId || sess.levelId;
    close();
    App.go('trilha', { course: c, level: l });
  }

  function initCur(ch) {
    const c = {
      selected: null, typed: '', checked: false, correct: false, recorded: false,
      best: 0, speakPhase: 'idle', speakTyped: '', typing: false, speakError: '',
      interim: '', speakResult: null
    };
    if (ch.type === 'order') {
      c.pool = shuffle(ch.tokens.map((w, i) => ({ w, id: i })));
      c.built = [];
    }
    return c;
  }

  function enterChallenge() {
    const ch = current();
    cur = initCur(ch);
    render();
    if ((ch.type === 'listen' || ch.type === 'speak') && S.settings.sound !== false) {
      const mySess = sess;
      setTimeout(() => {
        if (sess === mySess && cur && current() === ch && !cur.checked) {
          Speech.speak(ch.type === 'listen' ? ch.audio : ch.speakText, course().tts);
        }
      }, 420);
    }
  }

  /* ---------- Renderização principal ---------- */

  function promptMood(ch) {
    if (sess.kind !== 'lesson') return 'happy';
    if (ch.type === 'speak') {
      if (cur.speakResult) return cur.speakResult.tier.mood;
      return cur.speakPhase === 'listening' ? 'think' : 'happy';
    }
    if (cur.checked) return cur.correct ? 'celebrate' : 'sad';
    return cur.speakPhase === 'listening' ? 'think' : 'happy';
  }

  function render() {
    if (!sess) return;
    const ch = current();
    if (!ch) return;
    const r = rootEl();
    if (sess.done) { r.innerHTML = `<div class="player-shell result-shell">${resultHTML()}</div>`; afterRender(); return; }

    const segs = sess.challenges.map((_, i) =>
      `<span class="seg ${i < sess.idx ? 'done' : ''} ${i === sess.idx ? 'now' : ''}"></span>`).join('');

    r.innerHTML = `<div class="player-shell">
      <div class="player-top">
        <button class="icon-btn" data-act="player-close" aria-label="Fechar desafio">${icon('close', 22)}</button>
        <div class="segments" aria-hidden="true">${segs}</div>
        <span class="player-count">${sess.idx + 1}/${sess.challenges.length}</span>
      </div>
      <div class="player-main" id="playerMain">
        ${sess.kind === 'test' && sess.idx === 0 ? `<div class="test-banner"><span class="test-banner-ico">🏆</span><div><b>Prova de Nível • ${course().name} ${level().label}</b><small>Acerte ${Math.ceil(sess.challenges.length * 0.7)} de ${sess.challenges.length} para passar. Sem dicas, hein! 😉</small></div></div>` : ''}
        ${sess.kind === 'test' && sess.idx > 0 ? `<div class="test-mini">🏆 Prova de Nível • ${course().name} ${level().label}</div>` : ''}
        <div class="prompt-row">
          <button type="button" class="prompt-loro prompt-loro-btn" data-act="rasta-cheer" aria-label="Falar com o Rasta">${UI.loro({ head: true, mood: promptMood(ch), cls: 'no-blink' })}</button>
          <div class="prompt-bubble">${esc(ch.prompt)}</div>
        </div>
        <div id="playerBody" class="player-body">${bodyHTML(ch)}</div>
      </div>
      <div class="player-foot" id="playerFoot">${footHTML(ch)}</div>
    </div>`;
    afterRender();
  }

  function afterRender() {
    const r = rootEl();
    if (!r) return;
    if (sess && !sess.done) {
      const ch = current();
      if (ch && ch.type === 'type' && cur && !cur.checked) {
        const inp = r.querySelector('#typeInput');
        if (inp && window.matchMedia('(pointer: fine)').matches) setTimeout(() => inp.focus(), 60);
      }
    }
    // rola para o feedback quando ele aparecer
    if (cur && cur.checked) {
      const main = r.querySelector('#playerMain');
      if (main) setTimeout(() => { main.scrollTo({ top: main.scrollHeight, behavior: 'smooth' }); }, 60);
    }
  }

  /* ---------- Corpo por tipo de desafio ---------- */

  function bodyHTML(ch) {
    const c = course();
    switch (ch.type) {
      case 'listen':
        return `<div class="listen-zone">
            <button class="audio-big" data-act="play-main" data-slow="0" aria-label="Ouvir áudio">${icon('speaker', 44)}<i class="ring1"></i><i class="ring2"></i></button>
            <div class="audio-hint">Toque para ouvir de novo</div>
          </div>
          ${optionsHTML(ch)}
          ${cur.checked ? `<div class="reveal-card"><span class="reveal-emoji">${esc(ch.item.emoji || '💡')}</span><div><b>${esc(ch.item.t)}</b><span>${esc(cleanTr(ch.item.tr))}</span></div></div>` : ''}`;

      case 'choose':
        return `<div class="q-card">
            <span class="q-label">Você quer dizer:</span>
            <div class="q-term">“${esc(cleanTr(ch.item.tr))}”</div>
          </div>
          ${optionsHTML(ch)}`;

      case 'type':
        return `<div class="type-zone">
            <input id="typeInput" class="type-input" type="text" value="${esc(cur.typed)}" placeholder="Digite em ${esc(c.lower)}..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${cur.checked ? 'disabled' : ''} aria-label="Sua resposta">
            ${cur.checked
              ? `<div class="type-after ${cur.correct ? 'ok' : 'bad'}">${cur.correct ? icon('check', 20) + ' <b>Certinho!</b>' : `Resposta correta: <b>${esc(ch.answer)}</b>`}</div>`
              : `<p class="type-hint">${icon('sparkle', 16)} Dica: não precisa se preocupar com maiúsculas.</p>`}
          </div>`;

      case 'order':
        return `<div class="q-card">
            <span class="q-label">Significa:</span>
            <div class="q-term q-term-sm">“${esc(cleanTr(ch.item.exTr))}”</div>
          </div>
          <div id="orderArea">${orderHTML(ch)}</div>`;

      case 'fill':
        return `<div class="fill-card">
            <div class="fill-sentence">${esc(ch.blanked)}</div>
            <div class="fill-tr">${esc(cleanTr(ch.item.exTr))}</div>
          </div>
          ${optionsHTML(ch)}`;

      case 'speak':
        return `<div class="speak-card">
            <div class="speak-top">
              <span class="speak-emoji">${esc(ch.item.emoji || '🗣️')}</span>
              <div class="speak-audio-row">
                <button class="audio-mini" data-act="play-main" data-slow="0" aria-label="Ouvir">${icon('speaker', 20)}</button>
                <button class="audio-mini" data-act="play-main" data-slow="1" aria-label="Ouvir devagar">🐢</button>
              </div>
            </div>
            <div class="speak-term">${esc(ch.speakText)}</div>
            <div class="phon"><span class="phon-label">Pronúncia aproximada</span> ${esc(ch.item.ph)}</div>
            <div class="speak-tr">${esc(cleanTr(ch.item.tr))}</div>
            ${ch.item.ex && ch.speakText !== ch.item.ex ? `<div class="speak-ex"><em>“${esc(ch.item.ex)}”</em><span>${esc(ch.item.exTr)}</span></div>` : ''}
          </div>
          <div id="speakZone">${speakZoneHTML(ch)}</div>`;

      default:
        return '';
    }
  }

  function optionsHTML(ch) {
    const cls = 'options';
    const withAudio = ch.type === 'choose' || ch.type === 'fill';
    const items = ch.options.map(opt => {
      const isSel = cur.selected !== null && normText(cur.selected) === normText(opt);
      const isAns = normText(opt) === normText(ch.answer);
      let c = 'opt';
      if (isSel) c += ' selected';
      if (cur.checked) {
        if (isAns) c += ' correct';
        else if (isSel) c += ' wrong';
        c += ' locked';
      }
      const ico = cur.checked && isAns ? `<span class="opt-ico">${icon('check', 20)}</span>`
        : cur.checked && isSel ? `<span class="opt-ico">${icon('close', 20)}</span>` : '';
      const btn = `<button type="button" class="${c}" data-act="select-opt" data-val="${esc(opt)}" ${cur.checked ? 'disabled' : ''}><span class="opt-text">${esc(opt)}</span>${ico}</button>`;
      if (!withAudio) return btn;
      const speak = `<button type="button" class="opt-speak" data-act="speak-opt" data-text="${esc(opt)}" aria-label="Ouvir ${esc(opt)}">${icon('speaker', 20)}</button>`;
      return `<div class="opt-row">${btn}${speak}</div>`;
    }).join('');
    return `<div class="${cls}" role="group">${items}</div>`;
  }

  /* ---------- Ordenar frase ---------- */

  function orderHTML(ch) {
    const selected = cur.selected;
    const bank = cur.pool.filter(p => !cur.built.includes(p.id));
    const builtHTML = cur.built.map((id, pos) => {
      const word = ch.tokens[id];
      let c = 'chip built';
      if (cur.checked) c += normText(word) === normText(ch.tokens[pos]) ? ' ok' : ' bad';
      return `<button type="button" class="${c}" data-act="${cur.checked ? 'noop' : 'order-remove'}" data-id="${id}">${esc(word)}</button>`;
    }).join('');
    const bankHTML = bank.map(p =>
      `<button type="button" class="chip" data-act="order-add" data-id="${p.id}">${esc(p.w)}</button>`).join('');
    void selected;
    return `<div class="order-built ${cur.checked ? (cur.correct ? 'ok' : 'bad') : ''}" aria-label="Sua frase">${builtHTML || `<span class="order-placeholder">Toque nas palavras para montar a frase</span>`}</div>
      <div class="order-bank" aria-label="Palavras disponíveis">${bankHTML || (cur.built.length === ch.tokens.length ? '<span class="order-placeholder">Frase completa! Toque em Verificar.</span>' : '')}</div>
      ${cur.checked && !cur.correct ? `<div class="order-answer">Ordem certa: <b>${esc(ch.answer)}</b></div>` : ''}`;
  }

  function updateOrderDOM() {
    const ch = current();
    const area = rootEl().querySelector('#orderArea');
    if (area) area.innerHTML = orderHTML(ch);
    updateFooterDom();
  }

  /* ---------- Fala (microfone / digitação) ---------- */

  function speakZoneHTML(ch) {
    const c = course();
    const err = cur.speakError ? `<div class="speak-err">${esc(cur.speakError)}</div>` : '';

    if (cur.speakPhase === 'result' && cur.speakResult) {
      const r = cur.speakResult;
      const tier = r.tier;
      if (!r.heard) {
        return `<div class="speak-result bad">
          <div class="sr-head"><div class="sr-score">—</div><div class="sr-msg"><b>Não ouvi nada</b><span>Toque no microfone e fale pertinho. Ou digite o que você falou.</span></div></div>
          <div class="sr-actions">
            <button class="btn btn-soft btn-sm" data-act="speak-retry">${icon('refresh', 16)} Tentar de novo</button>
            <button class="btn btn-ghost btn-sm" data-act="speak-type-toggle">Digitar em vez de falar</button>
          </div>
        </div>`;
      }
      const chips = r.words.map(w => `<span class="wchip ${w.ok ? 'ok' : 'miss'}">${esc(w.w)}</span>`).join('')
        + r.extra.map(w => `<span class="wchip extra">${esc(w)}</span>`).join('');
      return `${err}<div class="speak-result ${tier.ok ? 'ok' : 'bad'}">
        <div class="sr-head">
          <div class="sr-score">${r.score}%</div>
          <div class="sr-msg"><b>${tier.label}</b><span>${tier.msg}</span></div>
        </div>
        <div class="sr-heard"><span>Você disse:</span> <em>“${esc(r.transcript)}”</em></div>
        <div class="word-chips">${chips}</div>
        <div class="sr-legend">${icon('check', 13)} verde = acertou &nbsp;•&nbsp; <span class="miss-dot"></span> vermelho = faltou / trocou</div>
        <div class="sr-actions">
          <button class="btn btn-soft btn-sm" data-act="speak-retry">${icon('refresh', 16)} Tentar de novo</button>
          <button class="btn btn-ghost btn-sm" data-act="speak-type-toggle">Digitar em vez de falar</button>
        </div>
      </div>`;
    }

    if (cur.speakPhase === 'listening') {
      return `<div class="mic-zone listening">
          <div class="mic-btn listening" aria-hidden="true">${icon('mic', 34)}</div>
          <div class="mic-waves" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="mic-label">Ouvindo... <span id="speakInterim">${esc(cur.interim || '')}</span></div>
          <button class="btn btn-soft btn-sm" data-act="speak-cancel">Parar</button>
        </div>`;
    }

    if (cur.typing) {
      return `${err}<div class="speak-type">
          <div class="speak-type-row">
            <input id="speakTypeInput" class="type-input" type="text" value="${esc(cur.speakTyped)}" placeholder="Digite em ${esc(c.lower)} o que você falaria..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Digite a frase">
          </div>
          <div class="speak-type-actions">
            <button class="btn btn-primary btn-sm" data-act="speak-type-eval">${icon('check', 16)} Avaliar</button>
            <button class="btn btn-ghost btn-sm" data-act="speak-mic-mode">${icon('mic', 16)} Usar microfone</button>
          </div>
        </div>`;
    }

    return `${err}<div class="mic-zone">
        <button class="mic-btn" data-act="speak-mic" aria-label="Gravar minha voz">${icon('mic', 34)}</button>
        <div class="mic-label">Toque e ${ch.speakText.includes(' ') ? 'fale a frase' : 'fale a palavra'} em ${esc(c.lower)}</div>
        <button class="link-btn" data-act="speak-type-toggle">Prefiro digitar</button>
      </div>`;
  }

  function renderSpeakZone() {
    const z = rootEl().querySelector('#speakZone');
    if (!z || !cur) return;
    z.innerHTML = speakZoneHTML(current());
    updateFooterDom();
  }

  function updateFooterDom() {
    const f = rootEl().querySelector('#playerFoot');
    if (f && sess && !sess.done) { f.innerHTML = footHTML(current()); }
  }

  function startSpeakListening() {
    if (!cur || !sess || sess.done) return;
    const ch = current();
    if (!Speech.isSupported()) {
      cur.typing = true;
      cur.speakPhase = 'idle';
      cur.speakError = Speech.errorMessage('unsupported');
      renderSpeakZone();
      focusSpeakInput();
      return;
    }
    Speech.stop();
    const c = cur, mySess = sess;
    c.speakPhase = 'listening';
    c.speakError = '';
    c.interim = '';
    renderSpeakZone();
    Speech.listen(course().tts, {
      onInterim: txt => {
        if (cur === c && c.speakPhase === 'listening') {
          c.interim = txt;
          const n = document.getElementById('speakInterim');
          if (n) n.textContent = txt;
        }
      }
    }).then(res => {
      if (cur !== c || sess !== mySess || c.speakPhase !== 'listening') return;
      if (res.ok) { evaluateSpeak(res.transcript); return; }
      if (res.error === 'cancelled') { c.speakPhase = 'idle'; renderSpeakZone(); return; }
      c.speakPhase = 'idle';
      c.speakError = Speech.errorMessage(res.error);
      if (['unsupported', 'network', 'not-allowed', 'service-not-allowed', 'audio-capture'].includes(res.error)) c.typing = true;
      renderSpeakZone();
      if (c.typing) focusSpeakInput();
    });
  }

  function focusSpeakInput() {
    const i = document.getElementById('speakTypeInput');
    if (i) setTimeout(() => i.focus(), 50);
  }

  function evaluateSpeak(transcript) {
    const ch = current();
    const r = evalSpeech(ch.speakText, transcript);
    const tier = speakTier(r.score);
    cur.speakPhase = 'result';
    cur.speakResult = { ...r, transcript, tier };
    cur.interim = '';
    cur.speakError = '';
    cur.best = Math.max(cur.best || 0, r.heard ? r.score : 0);
    S.stats.speakCount++;
    S.stats.speakScoreSum += r.heard ? r.score : 0;
    if (r.score >= 85) S.stats.greatSpeaks++;
    render();
  }

  /* ---------- Rodapé / feedback ---------- */

  function canSubmit(ch) {
    if (!cur) return false;
    switch (ch.type) {
      case 'listen': case 'choose': case 'fill': return cur.selected !== null;
      case 'type': return cur.typed.trim().length > 0;
      case 'order': return cur.built.length === ch.tokens.length;
      case 'speak': return cur.speakPhase === 'result';
      default: return false;
    }
  }

  const OK_TITLES = ['Mandou bem!', 'Isso aí!', 'Certinho!', 'Boa demais!'];

  function feedbackDetail(ch) {
    const it = ch.item;
    const course = COURSES[sess.courseId];
    switch (ch.type) {
      case 'listen': return `“${it.t}” significa **${cleanTr(it.tr)}**.\nExemplo: “${it.ex}” — ${it.exTr}`;
      case 'choose': return `**${it.t}** = ${cleanTr(it.tr)}.\nExemplo: “${it.ex}” — ${it.exTr}`;
      case 'type': return `${cur.correct ? '' : `O jeito certo é **${it.t}**.\n`}Exemplo: “${it.ex}” — ${it.exTr}`;
      case 'fill': return `Frase completa: “${it.ex}”\n${it.exTr}`;
      case 'order': return `Frase completa: “${it.ex}”\n${it.exTr}`;
      default: return '';
    }
  }

  function footHTML(ch) {
    if (sess.done) return '';

    if (sess.kind === 'test') {
      return `<div class="foot-inner">
        <button class="btn btn-primary btn-block" data-act="test-confirm" ${canSubmit(ch) ? '' : 'disabled'}>Confirmar ${icon('arrow', 18)}</button>
      </div>`;
    }

    if (ch.type === 'speak') {
      const ready = cur.speakPhase === 'result';
      return `<div class="foot-inner">
        <div class="foot-note">${ready ? (cur.best >= 70 ? 'Boa pronúncia! Pode tentar de novo ou continuar.' : 'Você pode tentar de novo antes de continuar.') : 'Grave sua voz ou digite para eu avaliar.'}</div>
        <button class="btn btn-primary btn-block" data-act="next" ${ready ? '' : 'disabled'}>Continuar ${icon('arrow', 18)}</button>
      </div>`;
    }

    if (cur.checked) {
      const ok = cur.correct;
      return `<div class="foot-feedback ${ok ? 'ok' : 'bad'}">
          <div class="fb-row">
            <span class="fb-ico">${ok ? icon('check', 20) : '✕'}</span>
            <div class="fb-copy">
              <div class="fb-title">${ok ? OK_TITLES[sess.idx % OK_TITLES.length] : 'Quase! Olha só:'}</div>
              <div class="fb-text">${fmt(feedbackDetail(ch))}</div>
            </div>
          </div>
        </div>
        <div class="foot-inner">
          <button class="btn btn-primary btn-block" data-act="next">Continuar ${icon('arrow', 18)}</button>
        </div>`;
    }

    return `<div class="foot-inner">
      <button class="btn btn-primary btn-block" data-act="check" ${canSubmit(ch) ? '' : 'disabled'}>Verificar</button>
    </div>`;
  }

  /* ---------- Registro de respostas ---------- */

  function promptSummary(ch) {
    const it = ch.item;
    switch (ch.type) {
      case 'listen': return `O que significa “${it.t}”?`;
      case 'choose': return `Como se diz “${cleanTr(it.tr)}” em ${course().lower}?`;
      case 'type': return `Escreva em ${course().lower}: “${cleanTr(it.tr)}”`;
      case 'fill': return `Complete a frase: “${ch.blanked}”`;
      case 'order': return `Monte a frase que significa “${cleanTr(it.exTr)}”`;
      case 'speak': return `Repita: “${ch.speakText}”`;
      default: return ch.prompt;
    }
  }
  function answerSummary(ch) {
    const it = ch.item;
    switch (ch.type) {
      case 'listen': return cleanTr(it.tr);
      case 'choose': return `${it.t} (${cleanTr(it.tr)})`;
      case 'type': return it.t;
      case 'fill': return `${it.t} → “${it.ex}”`;
      case 'order': return it.ex;
      default: return ch.answer;
    }
  }

  function recordResult(ch, correct, extra) {
    if (cur.recorded) return;
    cur.recorded = true;
    cur.correct = correct;
    if (correct) {
      sess.correct++;
      sess.xp += 10;
      sess.results.push({ correct: true, prompt: promptSummary(ch) });
    } else {
      sess.wrong.push({ prompt: promptSummary(ch), answer: answerSummary(ch), your: extra || '', explanation: '' });
      sess.results.push({ correct: false, prompt: promptSummary(ch), answer: answerSummary(ch) });
    }
  }

  function evalObjective(ch) {
    switch (ch.type) {
      case 'listen': case 'choose': case 'fill':
        return cur.selected !== null && normText(cur.selected) === normText(ch.answer);
      case 'type':
        return normText(cur.typed) === normText(ch.answer);
      case 'order':
        return cur.built.length === ch.tokens.length &&
          cur.built.map(id => normText(ch.tokens[id])).join(' ') === normText(ch.answer);
      default: return false;
    }
  }

  function userAnswer(ch) {
    switch (ch.type) {
      case 'type': return cur.typed;
      case 'order': return cur.built.map(id => ch.tokens[id]).join(' ');
      default: return cur.selected || '';
    }
  }

  /* ---------- Ações ---------- */

  function checkObjective() {
    const ch = current();
    if (cur.checked || !canSubmit(ch)) return;
    const correct = evalObjective(ch);
    recordResult(ch, correct, userAnswer(ch));
    cur.checked = true;
    render();
  }

  function testConfirm() {
    const ch = current();
    if (!canSubmit(ch)) return;
    const correct = evalObjective(ch);
    recordResult(ch, correct, userAnswer(ch));
    cur.checked = true;
    if (sess.idx + 1 >= sess.challenges.length) finish();
    else { sess.idx++; enterChallenge(); }
  }

  function nextQuestion() {
    const ch = current();
    if (ch.type === 'speak') {
      if (cur.speakPhase !== 'result') return;
      if (!cur.recorded) {
        const correct = (cur.best || 0) >= 70;
        recordResult(ch, correct, cur.speakResult ? cur.speakResult.transcript : '');
      }
      Speech.stopListening();
    } else if (!cur.checked) {
      return;
    }
    if (sess.idx + 1 >= sess.challenges.length) finish();
    else { sess.idx++; enterChallenge(); }
  }

  function finish() {
    Speech.stopListening();
    const courseId = sess.courseId, levelId = sess.levelId;

    if (sess.kind === 'lesson') {
      const lesson = lessonsOf(courseId, levelId)[sess.lessonIndex];
      const rec = lessonRecord(courseId, levelId);
      const prev = rec[lesson.id];
      const firstTime = !prev;
      const accuracy = Math.round(sess.correct / sess.challenges.length * 100);
      const bonus = 20;
      const totalXp = sess.xp + bonus;
      rec[lesson.id] = {
        done: true,
        best: Math.max(prev ? prev.best || 0 : 0, accuracy),
        xp: Math.max(prev ? prev.xp || 0 : 0, totalXp),
        date: todayStr()
      };
      if (firstTime) S.stats.lessonsDone++;
      S.stats.correct += sess.correct;
      S.stats.answered += sess.challenges.length;
      awardXp(totalXp);
      saveState();
      const fresh = syncAchievements();
      sess.finished = {
        type: 'lesson', accuracy, xp: totalXp, bonus, correct: sess.correct,
        total: sess.challenges.length, firstTime,
        unlockedTest: allLessonsDone(courseId, levelId) && !passedTest(S, courseId, levelId)
      };
      sess.freshAchievements = fresh;
    } else {
      const rec = S.courses[courseId][levelId];
      const wasPassed = rec.test.passed;
      const total = sess.challenges.length;
      const correct = sess.correct;
      const passMark = Math.ceil(total * 0.7);
      const passed = correct >= passMark;
      rec.test.best = Math.max(rec.test.best || 0, correct);
      if (passed && !wasPassed) {
        rec.test.passed = true;
        rec.test.date = todayStr();
        S.stats.testsPassed++;
      }
      const xpGain = passed ? (wasPassed ? 30 : 100) : 20;
      S.stats.correct += correct;
      S.stats.answered += total;
      awardXp(xpGain);
      saveState();
      const fresh = syncAchievements();
      sess.finished = {
        type: 'test', passed, correct, total, accuracy: Math.round(correct / total * 100),
        xp: xpGain, firstPass: passed && !wasPassed, wasPassed, passMark
      };
      sess.freshAchievements = fresh;
    }

    sess.done = true;
    render();
    if (sess.finished.passed !== false) UI.confetti(sess.kind === 'test' ? 120 : 80);
    const fresh = sess.freshAchievements || [];
    fresh.forEach((a, i) => setTimeout(() => {
      UI.toast(`${a.title} — ${a.desc}`, { icon: a.icon, ms: 4200 });
    }, 900 + i * 550));
  }

  /* ---------- Telas de resultado ---------- */

  function resultHTML() {
    const f = sess.finished || {};
    const c = course(), lvl = level();
    const name = S.profile.name || 'amigo';
    if (f.type === 'lesson') {
      const next = nextStep(sess.courseId);
      let nextLabel = 'Voltar à trilha';
      if (f.unlockedTest) nextLabel = 'Fazer a Prova de Nível 🏆';
      else if (next.kind === 'lesson' && next.level === sess.levelId) nextLabel = 'Próximo desafio';
      else if (next.kind === 'test' && next.level === sess.levelId) nextLabel = 'Fazer a Prova de Nível 🏆';
      const great = f.accuracy >= 80;
      return `<div class="result-top">
          <span class="brand-mini">${UI.loro({ head: true, cls: 'brand-loro' })}<b>Rasta</b></span>
          <button class="icon-btn" data-act="finish-trilha" aria-label="Voltar à trilha">${icon('close', 22)}</button>
        </div>
        <div class="result-scroll">
          <div class="result-loro">${UI.loro({ mood: 'celebrate', wave: true })}</div>
          <div class="result-eyebrow">DESAFIO CONCLUÍDO • ${esc(c.name.toUpperCase())} ${esc(lvl.label.toUpperCase())}</div>
          <h1 class="result-title">${great ? 'Mandou muito bem!' : 'Desafio concluído!'}</h1>
          <p class="result-sub">${esc(sess.icon)} ${esc(sess.title)} — ${great ? `arrasou, ${esc(name)}!` : `cada passo conta, ${esc(name)}!`} ${f.unlockedTest ? '' : 'Bora para o próximo?'}</p>
          <div class="result-stats">
            <div class="rstat"><span class="rstat-ico">🎯</span><b>${f.accuracy}%</b><small>precisão</small></div>
            <div class="rstat"><span class="rstat-ico">✅</span><b>${f.correct}/${f.total}</b><small>acertos</small></div>
            <div class="rstat rstat-xp"><span class="rstat-ico">⚡</span><b>+${f.xp}</b><small>XP</small></div>
          </div>
          ${f.unlockedTest ? `<div class="result-callout"><span>🏆</span><div><b>Prova de Nível liberada!</b><p>Você concluiu todos os desafios de ${esc(c.name)} ${esc(lvl.label)}. Hora de provar que aprendeu e destravar o próximo nível!</p></div></div>` : ''}
          <div class="result-actions">
            <button class="btn btn-primary btn-block" data-act="finish-next">${esc(nextLabel)} ${icon('arrow', 18)}</button>
            <button class="btn btn-ghost btn-block" data-act="finish-trilha">Voltar à trilha</button>
          </div>
        </div>`;
    }

    // resultado de prova
    const idx = LEVELS.findIndex(l => l.id === sess.levelId);
    const nextLvl = LEVELS[idx + 1];
    const nextInfo = nextLvl ? `${c.name} ${nextLvl.label}` : null;
    if (f.passed) {
      const completeCourse = !nextLvl;
      return `<div class="result-top">
          <span class="brand-mini">${UI.loro({ head: true, cls: 'brand-loro' })}<b>Rasta</b></span>
          <button class="icon-btn" data-act="finish-trilha" aria-label="Voltar à trilha">${icon('close', 22)}</button>
        </div>
        <div class="result-scroll">
          <div class="result-loro">${UI.loro({ mood: 'celebrate', wave: true })}</div>
          <div class="result-eyebrow">PROVA DE NÍVEL • ${esc(c.name.toUpperCase())} ${esc(lvl.label.toUpperCase())}</div>
          <h1 class="result-title">${f.wasPassed && !f.firstPass ? 'Mandou bem de novo!' : 'Aprovado! 🎉'}</h1>
          <div class="score-ring-wrap">
            ${UI.ring(f.accuracy, 148, 13, c.accent, '#EFE6D8')}
            <div class="score-ring-txt"><b>${f.accuracy}%</b><small>${f.correct} de ${f.total} acertos</small></div>
          </div>
          <p class="result-sub">${completeCourse
            ? `Você concluiu o nível Avançado de ${esc(c.name)}! Agora você é oficialmente <b>Poliglota</b> no Rasta. ⚔️🌎`
            : `Você acertou pelo menos ${f.passMark} de ${f.total} e destravou o próximo nível!`}</p>
          ${completeCourse
            ? `<div class="result-callout gold"><span>🏆</span><div><b>Curso de ${esc(c.name)} completo!</b><p>Continue revisando quando quiser para não enferrujar. E que tal começar o outro idioma?</p></div></div>`
            : `<div class="result-callout gold"><span>🔓</span><div><b>Novo nível desbloqueado: ${esc(nextInfo)}</b><p>Seus novos desafios já estão esperando na trilha.</p></div></div>`}
          ${sess.wrong.length ? `<details class="review-details"><summary>Ver o que revisar (${sess.wrong.length})</summary><div class="review">${sess.wrong.map(w => `<div class="review-item"><div class="review-q">${esc(w.prompt)}</div><div class="review-a">Resposta certa: <b>${esc(w.answer)}</b></div></div>`).join('')}</div></details>` : ''}
          <div class="result-actions">
            ${nextLvl || completeCourse
              ? `<button class="btn btn-primary btn-block" data-act="finish-next">${nextLvl ? `Começar ${esc(nextInfo)}` : 'Voltar à trilha'} ${icon('arrow', 18)}</button>`
              : ''}
            <button class="btn btn-ghost btn-block" data-act="finish-trilha">Voltar à trilha</button>
          </div>
        </div>`;
    }

    return `<div class="result-top">
        <span class="brand-mini">${UI.loro({ head: true, cls: 'brand-loro' })}<b>Rasta</b></span>
        <button class="icon-btn" data-act="finish-trilha" aria-label="Voltar à trilha">${icon('close', 22)}</button>
      </div>
      <div class="result-scroll">
        <div class="result-loro">${UI.loro({ mood: 'sad', wave: false })}</div>
        <div class="result-eyebrow">PROVA DE NÍVEL • ${esc(c.name.toUpperCase())} ${esc(lvl.label.toUpperCase())}</div>
        <h1 class="result-title">Faltou pouquinho!</h1>
        <div class="score-ring-wrap">
          ${UI.ring(f.accuracy, 148, 13, '#F26B3A', '#EFE6D8')}
          <div class="score-ring-txt"><b>${f.accuracy}%</b><small>${f.correct} de ${f.total} acertos</small></div>
        </div>
        <p class="result-sub">Você precisa de <b>${f.passMark} acertos</b> para passar. Respira, revisa os pontos abaixo e tenta de novo — eu acredito em você, ${esc(name)}! 💪</p>
        ${sess.wrong.length ? `<div class="review"><h3 class="review-title">Pontos para revisar</h3>${sess.wrong.map(w => `<div class="review-item"><div class="review-q">${esc(w.prompt)}</div><div class="review-a">Resposta certa: <b>${esc(w.answer)}</b></div></div>`).join('')}</div>` : ''}
        <div class="result-actions">
          <button class="btn btn-primary btn-block" data-act="test-retry">${icon('refresh', 18)} Tentar de novo</button>
          <button class="btn btn-ghost btn-block" data-act="finish-trilha">Revisar na trilha</button>
        </div>
      </div>`;
  }

  /* ---------- Falas do Rasta (ao tocar no mascote) ---------- */

  const RASTA_LINES = {
    correct: ['Mandou bem, guerreiro(a)!', 'É isso! Sua espada tá afiada!', 'Acertou na mosca! Bora pra próxima!', 'Uau, que memória! Continua assim!'],
    wrong: ['Não desiste! Errar faz parte do treino.', 'Respira fundo e foca na próxima. Você consegue!', 'Tudo bem errar, guerreiro(a). O importante é tentar de novo!', 'Quase! Anota essa e parte pro próximo desafio.'],
    listen: ['Tô ouvindo... manda ver!', 'Fala pertinho do microfone, guerreiro(a)!', 'Calma e confiança: respira e fala!'],
    idle: ['Foco total! Uma pergunta de cada vez.', 'Sem medo de errar, guerreiro(a)!', 'Sua arma é a prática. Bora!', 'Eu tô do seu lado! Vamos nessa!', 'Cada palavra nova é um golpe a mais!', 'Você é mais forte do que imagina!']
  };
  let cheerIdx = 0;

  function rastaCheer() {
    const ch = current();
    let key = 'idle';
    if (ch) {
      if (ch.type === 'speak' && cur && cur.speakPhase === 'listening') key = 'listen';
      else if (cur && cur.checked) key = cur.correct ? 'correct' : 'wrong';
    }
    const list = RASTA_LINES[key];
    const line = list[(cheerIdx++) % list.length];
    UI.toast(line, { icon: '⚔️', ms: 2800 });
    if (S.settings.sound !== false) Speech.speak(line, 'pt-BR');
  }

  /* ---------- Ações registradas ---------- */

  registerActions({
    'player-close': () => {
      if (!sess) return;
      if (sess.done) { goTrilha(); return; }
      UI.confirm({
        title: 'Sair do desafio?',
        text: 'O progresso desta tentativa não será salvo. Você pode voltar quando quiser!',
        confirmLabel: 'Sair mesmo assim', cancelLabel: 'Continuar praticando', danger: true,
        onConfirm: () => goTrilha()
      });
    },
    'select-opt': el => {
      if (!cur || cur.checked || !sess || sess.done) return;
      cur.selected = el.dataset.val;
      rootEl().querySelectorAll('.opt').forEach(o => {
        o.classList.toggle('selected', normText(o.dataset.val) === normText(cur.selected));
      });
      updateFooterDom();
    },
    'order-add': el => {
      if (!cur || cur.checked || sess.done) return;
      const id = Number(el.dataset.id);
      if (!cur.built.includes(id)) cur.built.push(id);
      if (cur.built.length === current().tokens.length) cur.selected = true;
      updateOrderDOM();
    },
    'order-remove': el => {
      if (!cur || cur.checked || sess.done) return;
      const id = Number(el.dataset.id);
      cur.built = cur.built.filter(x => x !== id);
      cur.selected = null;
      updateOrderDOM();
    },
    'play-main': el => {
      if (!sess) return;
      const ch = current();
      const text = ch.type === 'listen' ? ch.audio : ch.type === 'speak' ? ch.speakText : ch.answer;
      Speech.speak(text, course().tts, { slow: el.dataset.slow === '1' });
    },
    'speak-opt': el => {
      if (!sess) return;
      const text = el.dataset.text || '';
      if (!text) return;
      rootEl().querySelectorAll('.opt-speak.playing').forEach(b => { if (b !== el) b.classList.remove('playing'); });
      el.classList.add('playing');
      const clear = () => el.classList.remove('playing');
      Speech.speak(text, course().tts).then(clear);
      setTimeout(clear, 9000);
    },
    'rasta-cheer': rastaCheer,
    'check': checkObjective,
    'next': nextQuestion,
    'test-confirm': testConfirm,
    'speak-mic': () => { if (cur) { cur.typing = false; startSpeakListening(); } },
    'speak-cancel': () => {
      if (!cur) return;
      Speech.stopListening();
      cur.speakPhase = 'idle';
      renderSpeakZone();
    },
    'speak-retry': () => {
      if (!cur) return;
      cur.speakResult = null;
      cur.speakPhase = 'idle';
      cur.speakError = '';
      cur.typing = false;
      startSpeakListening();
    },
    'speak-type-toggle': () => {
      if (!cur) return;
      cur.typing = true;
      cur.speakPhase = 'idle';
      cur.speakResult = null;
      cur.speakTyped = '';
      cur.speakError = '';
      renderSpeakZone();
      focusSpeakInput();
    },
    'speak-mic-mode': () => {
      if (!cur) return;
      cur.typing = false;
      cur.speakError = '';
      startSpeakListening();
    },
    'speak-type-eval': () => {
      if (!cur) return;
      const inp = document.getElementById('speakTypeInput');
      const txt = inp ? inp.value.trim() : '';
      if (!txt) { UI.toast('Digite o que você falou primeiro 😉'); if (inp) inp.focus(); return; }
      cur.speakTyped = txt;
      evaluateSpeak(txt);
    },
    'finish-next': () => {
      if (!sess) return;
      const c = sess.courseId, l = sess.levelId;
      if (sess.kind === 'lesson' || (sess.finished && sess.finished.type === 'lesson')) {
        const p = levelProgress(c, l);
        if (p.done < p.total) { startLesson(c, l, p.done); return; }
        if (!p.passed) { startTest(c, l); return; }
        const i = LEVELS.findIndex(x => x.id === l);
        goTrilha(LEVELS[i + 1] ? LEVELS[i + 1].id : l);
        return;
      }
      const f = sess.finished;
      if (f.passed) {
        const i = LEVELS.findIndex(x => x.id === l);
        goTrilha(LEVELS[i + 1] ? LEVELS[i + 1].id : l);
      } else {
        startTest(c, l);
      }
    },
    'test-retry': () => { if (sess) startTest(sess.courseId, sess.levelId); },
    'finish-trilha': () => { if (sess) goTrilha(); }
  });

  /* ---------- Inputs e teclado ---------- */

  document.addEventListener('input', e => {
    if (!cur || !sess || sess.done) return;
    if (e.target.id === 'typeInput') {
      cur.typed = e.target.value;
      updateFooterDom();
    } else if (e.target.id === 'speakTypeInput') {
      cur.speakTyped = e.target.value;
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !cur || !sess || sess.done) return;
    if (e.target.id === 'typeInput' && !cur.checked) {
      e.preventDefault();
      if (canSubmit(current())) checkObjective();
    } else if (e.target.id === 'speakTypeInput' && cur.speakPhase !== 'listening') {
      e.preventDefault();
      Actions['speak-type-eval']();
    }
  });

  return { startLesson, startTest, close, get active() { return !!(sess && rootEl().classList.contains('open')); } };
})();
