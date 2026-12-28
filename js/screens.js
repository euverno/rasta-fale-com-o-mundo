/* =========================================================
   Rasta — telas: onboarding, início, trilha, conquistas, perfil
   ========================================================= */

const Screens = (() => {
  /* ================= ONBOARDING ================= */
  const ob = { name: '', lang: 'en' };

  function onboarding() {
    const c = COURSES[ob.lang];
    return `<div class="screen onboarding-screen" style="--c:${c.accent};--c-dark:${c.accentDark};--c-soft:${c.soft}">
      <div class="ob-deco ob-deco1"></div>
      <div class="ob-deco ob-deco2"></div>
      <div class="ob-top">
        <span class="brand-mini">${UI.loro({ head: true, cls: 'no-blink' })}<b>Rasta</b></span>
        <span class="brand-tag">seu guerreiro poliglota</span>
      </div>
      <div class="ob-hero">
        <div class="ob-bubble">Oi! Eu sou o <b>Rasta</b> ⚔️<small>Vou te ensinar a falar sem medo!</small></div>
        <div class="ob-loro">${UI.loro({ mood: 'happy', wave: true })}</div>
      </div>
      <h1 class="ob-title">Fale com o <span class="ob-hl">mundo</span></h1>
      <p class="ob-sub">Aprenda <b>inglês</b> e <b>espanhol</b> do básico ao avançado conversando, ouvindo e repetindo comigo.</p>
      <div class="ob-features">
        <span>🎤 Corrijo sua pronúncia</span>
        <span>💬 Tiro dúvidas em português</span>
        <span>🏆 Provas para destravar níveis</span>
      </div>
      <div class="ob-form">
        <label class="ob-label" for="obName">Como você se chama?</label>
        <input id="obName" class="type-input" type="text" placeholder="Seu nome" value="${esc(ob.name)}" maxlength="24" autocomplete="off" autocapitalize="words" enterkeyhint="done">
        <div class="ob-label">Qual língua você quer desvendar primeiro?</div>
        <div class="ob-langs">
          <button class="ob-lang ${ob.lang === 'en' ? 'on' : ''}" data-act="ob-lang" data-lang="en" style="--x:#0E9F9F;--x-soft:#DDF5F3">
            <span class="ob-flag">🇺🇸</span><b>Inglês</b><small>Básico → Avançado</small>
            ${ob.lang === 'en' ? `<i class="ob-lang-check">${icon('check', 14)}</i>` : ''}
          </button>
          <button class="ob-lang ${ob.lang === 'es' ? 'on' : ''}" data-act="ob-lang" data-lang="es" style="--x:#F26B3A;--x-soft:#FFE7DB">
            <span class="ob-flag">🇪🇸</span><b>Espanhol</b><small>Básico → Avançado</small>
            ${ob.lang === 'es' ? `<i class="ob-lang-check">${icon('check', 14)}</i>` : ''}
          </button>
        </div>
        <button class="btn btn-primary btn-block btn-lg" data-act="ob-start">Bora treinar! ${icon('arrow', 20)}</button>
        <p class="ob-foot">Funciona melhor no celular: adicione o Rasta à tela de início. Seus dados ficam salvos só neste aparelho.</p>
      </div>
    </div>`;
  }

  /* ================= INÍCIO ================= */

  function wordOfDay(lang) {
    const unlocked = LEVELS.filter(l => levelUnlocked(lang, l.id));
    const pool = (unlocked.length ? unlocked : [LEVELS[0]]).flatMap(l => levelItems(lang, l.id));
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now - start) / 86400000);
    return pool[day % pool.length];
  }

  function home() {
    const lang = S.profile.lang;
    const c = COURSES[lang];
    const name = S.profile.name || 'amigo';
    const step = nextStep(lang);
    const lvl = levelById(step.level);
    const goal = S.dailyGoal;
    const goalPct = Math.min(100, Math.round(S.daily.xp / goal * 100));
    const streak = currentStreak();
    const wotd = wordOfDay(lang);

    let h1, sub, cta;
    if (step.kind === 'lesson') {
      h1 = `Bora praticar <span class="hl">${c.lower}</span>?`;
      sub = `${lvl.label} • ${step.lesson.title}`;
      cta = 'Continuar';
    } else if (step.kind === 'test') {
      h1 = `Sua prova de <span class="hl">${lvl.label.toLowerCase()}</span> está pronta!`;
      sub = `${c.name} ${lvl.label} • mostre o que aprendeu`;
      cta = 'Fazer a prova';
    } else {
      h1 = `Você é <span class="hl">poliglota</span> em ${c.lower}!`;
      sub = 'Todos os níveis concluídos — bora revisar?';
      cta = 'Revisar trilha';
    }

    const heroBubble = step.kind === 'test' ? 'Tô torcendo por você! 🏆' : ['Oi! 👋', 'Bora, ' + name + '?', 'Tô te esperando!'][new Date().getDate() % 3];

    return `<div class="screen home-screen" style="--c:${c.accent};--c-dark:${c.accentDark};--c-soft:${c.soft}">
      <header class="home-head">
        <span class="brand-mini">${UI.loro({ head: true, cls: 'no-blink' })}<b>Rasta</b></span>
        <div class="head-pills">
          <span class="pill pill-streak" title="Dias seguidos praticando">🔥 ${streak}</span>
          <span class="pill pill-xp" title="Experiência total">⭐ ${S.xp}</span>
        </div>
      </header>

      <section class="hero">
        <div class="hero-top">
          <span class="hero-eyebrow">${esc(timeGreeting().toUpperCase())}, ${esc(name.toUpperCase())}!</span>
          <span class="hero-bubble">${esc(heroBubble)}</span>
        </div>
        <div class="hero-copy">
          <h1>${h1}</h1>
          <p class="hero-sub">${esc(sub)}</p>
          <button class="btn btn-hero" data-act="continue">${esc(cta)} ${icon('arrow', 18)}</button>
        </div>
        <div class="hero-loro">${UI.loro({ mood: 'happy', wave: true })}</div>
        <div class="hero-goal">
          <div class="hero-goal-row">
            <span>${goalPct >= 100 ? '🎉 Meta de hoje batida!' : '🎯 Meta de hoje'}</span>
            <b>${S.daily.xp}/${goal} XP</b>
          </div>
          <div class="bar bar-on-dark"><i style="width:${goalPct}%"></i></div>
        </div>
      </section>

      <section class="sec">
        <h2 class="sect-title">Minhas línguas</h2>
        <div class="lang-row">
          ${['en', 'es'].map(id => {
            const cc = COURSES[id];
            const pr = courseProgress(id);
            const active = id === lang;
            return `<button class="lang-tile ${active ? 'on' : ''}" data-act="set-lang" data-lang="${id}" aria-pressed="${active}" style="--x:${cc.accent};--x-dark:${cc.accentDark};--x-soft:${cc.soft}">
              <span class="lt-top"><span class="lt-flag">${cc.flag}</span>${active ? `<span class="lt-check">${icon('check', 14)} ativo</span>` : `<span class="lt-badge">${cc.badge}</span>`}</span>
              <b class="lt-name">${cc.name}</b>
              <small class="lt-sub">${pr.lessonsDone}/${pr.total} desafios • ${pr.testsPassed}/3 provas</small>
              <span class="bar bar-sm"><i style="width:${pr.pct}%"></i></span>
            </button>`;
          }).join('')}
        </div>

        <div class="level-row">
          ${LEVELS.map((lv, i) => {
            const unlocked = levelUnlocked(lang, lv.id);
            const lp = levelProgress(lang, lv.id);
            const cur = step.kind !== 'done' && step.level === lv.id;
            let status;
            if (lp.passed) status = 'Concluído';
            else if (lp.testReady) status = 'Prova pronta!';
            else status = `${lp.done}/${lp.total} desafios`;
            const topIco = lp.passed ? `<span class="lm-ok">${icon('check', 13)}</span>`
              : !unlocked ? icon('lock', 14)
              : cur ? `<span class="lm-play">${icon('play', 13)}</span>` : '';
            return `<button class="level-mini ${unlocked ? '' : 'locked'} ${cur ? 'cur' : ''} ${lp.passed ? 'done' : ''}" data-act="open-level" data-course="${lang}" data-level="${lv.id}">
              <span class="lm-top"><span class="lm-num">${lv.num}</span>${topIco}</span>
              <b class="lm-name">${lv.label}</b>
              <small class="lm-status">${status}</small>
              <span class="bar bar-sm"><i style="width:${lp.pct}%"></i></span>
            </button>`;
          }).join('')}
        </div>
        <button class="link-row" data-act="open-trilha">Ver trilha completa de ${c.name} ${icon('arrow', 16)}</button>
      </section>

      <button class="chat-banner" data-act="open-chat">
        <span class="cb-avatar">${UI.loro({ head: true, cls: 'no-blink' })}</span>
        <span class="cb-copy"><b>Converse com o Rasta</b><small>Tire dúvidas, ouça pronúncias e treine falando — tudo em português.</small></span>
        <span class="cb-go">${icon('chat', 20)}</span>
      </button>

      <section class="wotd">
        <div class="wotd-head">
          <span class="wotd-label">${icon('sparkle', 15)} PALAVRA DO DIA • ${c.name.toUpperCase()}</span>
          <span class="wotd-lvl">${levelById(wotd.levelId).label}</span>
        </div>
        <div class="wotd-main">
          <span class="wotd-emoji">${wotd.emoji}</span>
          <div class="wotd-txt">
            <b class="wotd-term">${esc(wotd.t)}</b>
            <span class="wotd-tr">${esc(cleanTr(wotd.tr))}</span>
            <span class="phon phon-sm">${esc(wotd.ph)}</span>
          </div>
          <button class="audio-mini" data-act="speak" data-text="${esc(wotd.t)}" data-lang="${lang}" aria-label="Ouvir palavra">${icon('speaker', 20)}</button>
        </div>
        <div class="wotd-ex"><em>“${esc(wotd.ex)}”</em><span>${esc(wotd.exTr)}</span></div>
        <button class="btn btn-soft btn-sm wotd-btn" data-act="word-practice" data-term="${esc(cleanTr(wotd.tr))}">${icon('mic', 16)} Praticar no chat</button>
      </section>
    </div>`;
  }

  /* ================= TRILHA ================= */

  const POS = [[70, 66], [252, 178], [84, 294], [256, 406], [170, 524]];
  const VB_H = 610;

  function pathHTML(courseId, levelId) {
    const lessons = lessonsOf(courseId, levelId);
    const p = levelProgress(courseId, levelId);
    const currentIdx = p.passed ? -1 : (p.done < lessons.length ? p.done : lessons.length);
    const pts = POS.slice(0, lessons.length + 1);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const cy = (y0 + y1) / 2;
      d += ` C ${x0} ${cy}, ${x1} ${cy}, ${x1} ${y1}`;
    }
    const nodes = lessons.map((ls, i) => {
      const done = lessonDone(courseId, levelId, ls.id);
      const unlocked = lessonUnlocked(courseId, levelId, i);
      const isCur = currentIdx === i;
      const [x, y] = pts[i];
      return `<button class="pnode ${done ? 'done' : ''} ${isCur ? 'current' : ''} ${unlocked ? '' : 'locked'}" style="left:${(x / 340 * 100).toFixed(2)}%;top:${(y / VB_H * 100).toFixed(2)}%" data-act="node-lesson" data-course="${courseId}" data-level="${levelId}" data-index="${i}" aria-label="Desafio ${i + 1}: ${esc(ls.title)}${done ? ' (concluído)' : isCur ? ' (começar)' : unlocked ? '' : ' (bloqueado)'}">
        <span class="pnode-circle"><span class="pnode-ico">${unlocked ? ls.icon : icon('lock', 22)}</span>${done ? `<i class="pnode-check">${icon('check', 13)}</i>` : ''}</span>
        <span class="pnode-label">${esc(ls.title)}</span>
      </button>`;
    }).join('');

    const [tx, ty] = pts[pts.length - 1];
    const testCls = p.passed ? 'done' : currentIdx === lessons.length ? 'current' : 'locked';
    const testNode = `<button class="pnode test ${testCls}" style="left:${(tx / 340 * 100).toFixed(2)}%;top:${(ty / VB_H * 100).toFixed(2)}%" data-act="node-test" data-course="${courseId}" data-level="${levelId}" aria-label="Prova de Nível${p.passed ? ' (aprovado)' : ''}">
        <span class="pnode-circle"><span class="pnode-ico">${p.passed || currentIdx === lessons.length ? '🏆' : icon('lock', 24)}</span>${p.passed ? `<i class="pnode-check">${icon('check', 13)}</i>` : ''}</span>
        <span class="pnode-label">Prova de Nível</span>
        <span class="pnode-sub">${p.passed ? `Aprovado • ${p.testBest}/10` : p.testReady ? 'Liberada!' : 'Complete os desafios'}</span>
      </button>`;

    let buddy = '';
    if (currentIdx >= 0) {
      const [cx, cy] = pts[currentIdx];
      let bx, by;
      if (currentIdx === 0) { bx = cx + 68; by = cy + 36; }
      else if (currentIdx === lessons.length) { bx = cx + 82; by = cy - 46; }
      else { bx = cx < 170 ? cx + 64 : cx - 64; by = cy - 52; }
      buddy = `<div class="path-buddy" style="left:${(bx / 340 * 100).toFixed(2)}%;top:${(by / VB_H * 100).toFixed(2)}%" aria-hidden="true">${UI.loro({ cls: 'no-blink', mood: 'happy' })}</div>`;
    }

    return `<svg class="path-svg" viewBox="0 0 340 ${VB_H}" aria-hidden="true"><path d="${d}" fill="none" stroke="#D8CAB2" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/></svg>
      ${nodes}${testNode}${buddy}`;
  }

  function trilha(params = {}) {
    const courseId = COURSES[params.course] ? params.course : S.profile.lang;
    const c = COURSES[courseId];
    let levelId = LEVELS.some(l => l.id === params.level) ? params.level : null;
    if (!levelId || !levelUnlocked(courseId, levelId)) {
      const n = nextStep(courseId);
      levelId = n.kind === 'done' ? 'avancado' : n.level;
    }
    const lvl = levelById(levelId);
    const p = levelProgress(courseId, levelId);
    const streak = currentStreak();
    const idx = LEVELS.findIndex(l => l.id === levelId);
    const nextLvl = LEVELS[idx + 1];

    return `<div class="screen trilha-screen" style="--c:${c.accent};--c-dark:${c.accentDark};--c-soft:${c.soft}">
      <header class="trilha-head">
        <button class="icon-btn" data-act="go-home" aria-label="Voltar ao início">${icon('back', 22)}</button>
        <div class="trilha-title"><small>TRILHA DE APRENDIZADO</small><h1>${c.name} <span class="trilha-flag">${c.flag}</span></h1></div>
        <span class="pill pill-streak">🔥 ${streak}</span>
      </header>

      <div class="level-tabs" role="tablist" aria-label="Níveis">
        ${LEVELS.map((lv, i) => {
          const unlocked = levelUnlocked(courseId, lv.id);
          const lp = levelProgress(courseId, lv.id);
          return `<button class="level-tab ${lv.id === levelId ? 'on' : ''} ${unlocked ? '' : 'locked'} ${lp.passed ? 'passed' : ''}" data-act="trilha-level" data-course="${courseId}" data-level="${lv.id}" aria-selected="${lv.id === levelId}">
            <span class="lt-tab-ico">${lp.passed ? icon('check', 13) : unlocked ? lv.num : icon('lock', 12)}</span>${lv.label}
          </button>`;
        }).join('')}
      </div>

      <section class="trilha-summary">
        <div class="ts-copy">
          <h2>${c.name} ${lvl.label}</h2>
          <p>${lvl.desc}</p>
          <div class="bar bar-lg"><i style="width:${p.pct || 0}%"></i></div>
          <div class="ts-meta">${p.passed ? '🎉 Nível concluído!' : p.testReady ? '🏆 Prova de Nível liberada!' : `${p.done} de ${p.total} desafios concluídos`}</div>
        </div>
        <div class="ts-loro">${UI.loro({ head: true, cls: 'no-blink', mood: p.passed ? 'celebrate' : 'happy' })}</div>
      </section>

      <div class="path-wrap">${pathHTML(courseId, levelId)}</div>

      ${p.passed && nextLvl ? `<div class="trilha-next">
        <div><small>PRÓXIMO DESAFIO</small><b>${c.name} ${nextLvl.label}</b><span>${nextLvl.desc}</span></div>
        <button class="btn btn-primary btn-sm" data-act="trilha-level" data-course="${courseId}" data-level="${nextLvl.id}">Explorar ${icon('arrow', 16)}</button>
      </div>` : ''}
      ${p.passed && !nextLvl ? `<div class="trilha-next gold">
        <div><small>CURSO COMPLETO</small><b>Você é oficialmente poliglota em ${c.name}! 🏆</b><span>Pode revisar qualquer desafio quando quiser.</span></div>
      </div>` : ''}
    </div>`;
  }

  /* ================= CONQUISTAS ================= */

  function achievements() {
    const list = achievementList();
    const unlockedCount = list.filter(a => a.unlocked).length;
    const streak = currentStreak();
    const avg = S.stats.speakCount ? Math.round(S.stats.speakScoreSum / S.stats.speakCount) : null;
    const pct = Math.round(unlockedCount / list.length * 100);
    return `<div class="screen ach-screen">
      <header class="top-head">
        <div><small>SUA JORNADA</small><h1>Conquistas</h1></div>
        <span class="pill pill-xp">⭐ ${S.xp} XP</span>
      </header>

      <div class="stats-grid">
        <div class="stat-card"><span class="stat-ico flame">🔥</span><b>${streak} ${streak === 1 ? 'dia' : 'dias'}</b><small>de ofensiva</small></div>
        <div class="stat-card"><span class="stat-ico">✅</span><b>${S.stats.lessonsDone}</b><small>desafios feitos</small></div>
        <div class="stat-card"><span class="stat-ico">🏆</span><b>${S.stats.testsPassed}</b><small>provas aprovadas</small></div>
        <div class="stat-card"><span class="stat-ico">🎤</span><b>${avg == null ? '—' : avg + '%'}</b><small>média na pronúncia</small></div>
      </div>

      <section class="card ach-progress">
        <div class="ap-ring">${UI.ring(pct, 74, 9, '#FFC83D', '#EFE6D8')}<span>${unlockedCount}/${list.length}</span></div>
        <div class="ap-copy"><b>${unlockedCount === list.length ? 'Todas desbloqueadas! 🏆' : pct >= 50 ? 'Você está afiado! ⚔️' : 'Continue praticando!'}</b><span>${unlockedCount} de ${list.length} conquistas desbloqueadas</span></div>
      </section>

      <div class="badges">
        ${list.map(a => `<div class="badge ${a.unlocked ? 'on' : ''}">
          <span class="badge-ico">${a.icon}</span>
          <div class="badge-copy"><b>${esc(a.title)}</b><small>${esc(a.desc)}</small><span class="badge-prog">${a.unlocked ? '✓ Desbloqueada' : a.progress}</span></div>
        </div>`).join('')}
      </div>
    </div>`;
  }

  /* ================= PERFIL ================= */

  const VOICE_ENGINES = [
    { id: 'auto', icon: '✨', name: 'Automática', desc: 'Tenta a voz natural online e usa a voz do aparelho se ela falhar. Recomendada.' },
    { id: 'google', icon: '🌐', name: 'Natural online', desc: 'Voz natural do Google Tradutor. Precisa de internet.' },
    { id: 'ai', icon: '🤖', name: 'Voz da IA', desc: 'OpenAI TTS, bem natural. Usa a chave da IA avançada e precisa de internet.' },
    { id: 'device', icon: '📱', name: 'Do aparelho', desc: 'Voz instalada no aparelho. Funciona offline; o timbre varia conforme o dispositivo.' },
    { id: 'clone', icon: '🎙️', name: 'Minha voz', desc: 'Usa a sua voz clonada (ElevenLabs) em inglês, espanhol e português. Precisa da sua chave e de internet na primeira vez; se falhar, cai para a voz natural online.' }
  ];
  const VOICE_ENGINE_IDS = VOICE_ENGINES.map(e => e.id);
  const CLONE_SAMPLE_URL = './reference/voz-rasta-amostra.mp3';
  const CLONE_DEFAULT_NAME = 'Rasta — Minha voz';

  const AI_VOICES = [
    { id: 'nova', name: 'Nova', desc: 'feminina, natural e animada' },
    { id: 'shimmer', name: 'Shimmer', desc: 'feminina, suave' },
    { id: 'coral', name: 'Coral', desc: 'feminina, calorosa' },
    { id: 'alloy', name: 'Alloy', desc: 'neutra e equilibrada' },
    { id: 'sage', name: 'Sage', desc: 'masculina, calma' },
    { id: 'ash', name: 'Ash', desc: 'masculina, jovem' },
    { id: 'onyx', name: 'Onyx', desc: 'masculina, grave' },
    { id: 'echo', name: 'Echo', desc: 'masculina, firme' }
  ];

  const VOICE_TEST = {
    en: { text: "Hi! I'm Rasta. Let's practice English together!", lang: 'en-US' },
    es: { text: '¡Hola! Soy Rasta. ¡Vamos a practicar español juntos!', lang: 'es-ES' }
  };

  function voiceDeviceRowsHTML(vs) {
    const langs = [
      { prefix: 'en', flag: '🇺🇸', label: 'Inglês', lang: 'en-US' },
      { prefix: 'es', flag: '🇪🇸', label: 'Espanhol', lang: 'es-ES' },
      { prefix: 'pt', flag: '🇧🇷', label: 'Português', lang: 'pt-BR' }
    ];
    const any = langs.some(l => Speech.voicesFor(l.lang).length);
    if (!any) return `<p class="hint">Seu navegador não mostrou as vozes do aparelho. O Rasta vai escolher automaticamente a melhor voz disponível.</p>`;
    return `<div class="voice-fields">
      ${langs.map(l => {
        const list = Speech.voicesFor(l.lang);
        const cur = (vs.device && vs.device[l.prefix]) || '';
        const opts = [`<option value="">Automática (recomendada)</option>`]
          .concat(list.map(v => {
            const id = v.voiceURI || v.name;
            return `<option value="${esc(id)}" ${cur === id ? 'selected' : ''}>${esc(v.name)}${v.lang ? ' • ' + esc(String(v.lang).replace('_', '-')) : ''}</option>`;
          }))
          .join('');
        return `<label>${l.flag} Voz do aparelho em ${l.label}
          <select class="voice-select" id="voiceDev_${l.prefix}" data-prefix="${l.prefix}" ${list.length ? '' : 'disabled'}>${list.length ? opts : '<option value="">Nenhuma voz disponível</option>'}</select>
        </label>`;
      }).join('')}
    </div>`;
  }

  function voiceAiFieldsHTML(vs, aiConfigured) {
    const cur = vs.aiVoice || 'nova';
    return `<div class="voice-fields">
      <label>🤖 Voz da IA (OpenAI TTS)
        <select class="voice-select" id="voiceAiVoice">
          ${AI_VOICES.map(v => `<option value="${v.id}" ${cur === v.id ? 'selected' : ''}>${v.name} — ${v.desc}</option>`).join('')}
        </select>
      </label>
      ${aiConfigured ? '' : `<p class="hint warn">⚠️ Para a voz da IA funcionar, ative a <b>IA avançada</b> abaixo com sua chave. Sem isso, o Rasta usa a voz natural online ou a do aparelho.</p>`}
    </div>`;
  }

  function cloneOf(vs) {
    const c = (vs && vs.clone) || {};
    return { apiKey: String(c.apiKey || ''), voiceId: String(c.voiceId || ''), name: String(c.name || '') };
  }

  function ensureClone() {
    if (!S.settings.voice) S.settings.voice = { engine: 'auto', device: {}, aiVoice: 'nova', clone: { apiKey: '', voiceId: '', name: '' } };
    if (!S.settings.voice.clone || typeof S.settings.voice.clone !== 'object') S.settings.voice.clone = { apiKey: '', voiceId: '', name: '' };
    return S.settings.voice.clone;
  }

  function cloneKey() { return cloneOf(S.settings.voice).apiKey.trim(); }

  function voiceCloneHTML(vs) {
    const c = cloneOf(vs);
    const ready = !!(c.apiKey.trim() && c.voiceId.trim());
    return `<div class="voice-fields clone-fields">
      <label>🔑 Chave da API ElevenLabs
        <input class="type-input type-input-sm" id="cloneKey" type="password" value="${esc(c.apiKey)}" placeholder="sk_..." autocomplete="off" autocapitalize="off" spellcheck="false">
      </label>
      <p class="hint">A chave fica salva só neste aparelho. A clonagem de voz da ElevenLabs precisa de uma conta com esse recurso (normalmente plano pago).</p>
      <div class="clone-status ${ready ? 'ok' : ''}">${ready ? `✅ Voz pronta: <b>${esc(c.name || 'Minha voz')}</b> <span class="clone-id">${esc(c.voiceId.slice(0, 12))}…</span>` : '🎙️ Nenhuma voz clonada ainda. Use a amostra pronta do Rasta ou envie o seu áudio.'}</div>
      <div class="clone-actions">
        <button type="button" class="btn btn-soft btn-sm" data-act="clone-sample">${icon('speaker', 15)} Clonar com a amostra do Rasta</button>
        <label class="btn btn-ghost btn-sm clone-upload">${icon('mic', 15)} Enviar outro áudio/vídeo<input type="file" id="cloneFile" accept="audio/*,video/*" hidden></label>
      </div>
      <p class="hint">A amostra tem ~55 s só com a voz (sem música), extraída do vídeo de referência. Envie apenas a sua voz ou de alguém que autorizou o uso.</p>
      <div class="clone-manual-wrap">
        <span class="clone-label">🎙️ Ou use o ID de uma voz que você já criou na ElevenLabs</span>
        <div class="clone-manual">
          <input class="type-input type-input-sm" id="cloneVoiceId" type="text" value="${esc(c.voiceId)}" placeholder="voice_id" autocomplete="off" autocapitalize="off" spellcheck="false">
          <button type="button" class="btn btn-soft btn-sm" data-act="clone-save-id">Usar ID</button>
        </div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" data-act="clone-list">${icon('refresh', 15)} Buscar vozes da minha conta</button>
      <select class="voice-select" id="cloneVoiceSel" hidden></select>
      ${ready ? `<button type="button" class="btn btn-ghost btn-sm" data-act="clone-remove">${icon('trash', 15)} Remover voz clonada deste aparelho</button>` : ''}
    </div>`;
  }

  function setCloneVoice(voiceId, name) {
    const cl = ensureClone();
    cl.voiceId = String(voiceId || '').trim();
    cl.name = String(name || '').trim() || 'Minha voz';
    S.settings.voice.engine = 'clone';
    saveState();
    App.refresh();
    UI.toast('Voz clonada definida como padrão! 🎙️', { icon: '✅' });
    if (S.settings.sound !== false) {
      const sample = VOICE_TEST[S.profile.lang] || VOICE_TEST.en;
      setTimeout(() => Speech.speak(sample.text, sample.lang), 420);
    }
  }

  async function runCloneFile(file, name) {
    const key = cloneKey();
    if (!key) { UI.toast('Cole sua chave da API ElevenLabs primeiro. 🔑'); return; }
    UI.toast('Clonando sua voz… pode levar alguns segundos. ⏳', { ms: 3200 });
    try {
      const res = await Speech.cloneCreate({ file, name: name || CLONE_DEFAULT_NAME, apiKey: key });
      await Speech.cloneCacheClear();
      setCloneVoice(res.voiceId, res.name || name || CLONE_DEFAULT_NAME);
    } catch (err) {
      UI.toast(Speech.cloneErrorText(err));
    }
  }

  async function cloneFromUrl(url) {
    if (!cloneKey()) { UI.toast('Cole sua chave da API ElevenLabs primeiro. 🔑'); return; }
    let blob;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('load');
      blob = await res.blob();
    } catch (e) {
      UI.toast('Não consegui carregar a amostra. Confira a internet e tente de novo. 📡');
      return;
    }
    const type = blob.type || 'audio/mpeg';
    const file = new File([blob], 'rasta-amostra.' + (/mpeg|mp3/.test(type) ? 'mp3' : 'wav'), { type });
    await runCloneFile(file, CLONE_DEFAULT_NAME);
  }

  function profile() {
    const lang = S.profile.lang;
    const c = COURSES[lang];
    const n = nextStep(lang);
    const lvl = levelById(n.kind === 'done' ? 'avancado' : n.level);
    const ai = S.settings.ai;
    const streak = currentStreak();
    const micOk = Speech.isSupported();
    const sndOk = Speech.supported;
    const vs = S.settings.voice || { engine: 'auto', device: {}, aiVoice: 'nova' };
    const engine = VOICE_ENGINE_IDS.includes(vs.engine) ? vs.engine : 'auto';
    const engineInfo = VOICE_ENGINES.find(e => e.id === engine) || VOICE_ENGINES[0];
    const aiConfigured = !!(ai && String(ai.key || '').trim());

    return `<div class="screen profile-screen" style="--c:${c.accent};--c-dark:${c.accentDark};--c-soft:${c.soft}">
      <header class="top-head"><div><small>SEU ESPAÇO</small><h1>Perfil</h1></div></header>

      <section class="profile-card">
        <div class="profile-loro">${UI.loro({ mood: 'happy', wave: true })}</div>
        <div class="profile-info">
          <small>APRENDIZ</small>
          <b>${esc(S.profile.name || 'amigo')}</b>
          <span>${c.name} • nível ${lvl.label}${n.kind === 'done' ? ' (completo!)' : ''} • 🔥 ${streak}</span>
        </div>
        <button class="btn btn-soft btn-sm" data-act="edit-name">${icon('edit', 15)} Editar nome</button>
      </section>

      <section class="settings">
        <h2 class="sect-title">🎯 Meta diária</h2>
        <div class="goal-chips">
          ${[10, 20, 30, 50].map(g => `<button class="goal-chip ${S.dailyGoal === g ? 'on' : ''}" data-act="set-goal" data-goal="${g}">${g} XP</button>`).join('')}
        </div>
        <p class="hint">Hoje você já fez <b>${S.daily.xp} XP</b> de ${S.dailyGoal} XP. ${S.daily.xp >= S.dailyGoal ? 'Meta batida! 🎉' : 'Bora completar? 💪'}</p>
      </section>

      <section class="settings card-list">
        <div class="set-row">
          <div><b>Som e pronúncia</b><small>Ouvir os áudios do Rasta com o motor de voz escolhido abaixo</small></div>
          <button class="switch ${S.settings.sound ? 'on' : ''}" data-act="toggle-sound" role="switch" aria-checked="${S.settings.sound}" aria-label="Ativar ou desativar som"><i></i></button>
        </div>
      </section>

      <section class="settings">
        <h2 class="sect-title">🗣️ Voz do Rasta</h2>
        <div class="voice-box">
          <div class="engine-grid" role="radiogroup" aria-label="Escolha o motor de voz">
            ${VOICE_ENGINES.map(e => `<button type="button" class="engine-opt ${engine === e.id ? 'on' : ''}" data-act="set-voice-engine" data-engine="${e.id}" role="radio" aria-checked="${engine === e.id}"><span class="engine-ico">${e.icon}</span><b>${e.name}</b></button>`).join('')}
          </div>
          <p class="hint engine-desc">${engineInfo.desc}</p>
          ${engine === 'device' ? voiceDeviceRowsHTML({ engine, device: vs.device || {}, aiVoice: vs.aiVoice }) : ''}
          ${engine === 'ai' ? voiceAiFieldsHTML({ aiVoice: vs.aiVoice }, aiConfigured) : ''}
          ${engine === 'clone' ? voiceCloneHTML(vs) : ''}
          <div class="voice-test-row">
            <button class="btn btn-soft btn-sm" data-act="test-voice">${icon('speaker', 16)} Testar voz</button>
            <span class="hint">Ouve uma frase de exemplo no idioma do seu curso.</span>
          </div>
          <p class="hint voice-note">🔒 A voz natural online, a voz da IA e a voz clonada precisam de internet e enviam só o texto lido para o serviço de voz. As chaves ficam salvas só neste aparelho. Depois de gerada, cada frase fica em cache e pode tocar offline. A voz do aparelho funciona sempre offline.</p>
        </div>
      </section>

      <section class="settings">
        <h2 class="sect-title">🤖 IA avançada <span class="tag-opt">opcional</span></h2>
        <div class="ai-box">
          <p class="hint">Sem configurar nada, eu já converso usando meu dicionário e as regras dos cursos (funciona até offline). Para <b>conversas livres</b> e correção de frases com uma IA de verdade, conecte sua chave (OpenAI ou provedor compatível). Ela fica salva só neste aparelho e é enviada direto ao provedor.</p>
          <div class="set-row">
            <div><b>Usar IA avançada no chat</b><small>Respostas livres + correção de frases</small></div>
            <button class="switch ${ai.enabled ? 'on' : ''}" data-act="toggle-ai" role="switch" aria-checked="${ai.enabled}" aria-label="Ativar ou desativar IA avançada"><i></i></button>
          </div>
          <div class="ai-fields ${ai.enabled ? '' : 'muted'}">
            <label>Endereço da API
              <input class="type-input type-input-sm" id="aiBase" type="url" value="${esc(ai.baseUrl)}" placeholder="https://api.openai.com/v1" autocomplete="off" autocapitalize="off" spellcheck="false">
            </label>
            <label>Modelo
              <input class="type-input type-input-sm" id="aiModel" type="text" value="${esc(ai.model)}" placeholder="gpt-4o-mini" autocomplete="off" autocapitalize="off" spellcheck="false">
            </label>
            <label>Chave da API
              <input class="type-input type-input-sm" id="aiKey" type="password" value="${esc(ai.key)}" placeholder="sk-..." autocomplete="off" autocapitalize="off" spellcheck="false">
            </label>
            <button class="btn btn-soft btn-sm" data-act="save-ai">${icon('check', 16)} Salvar configuração da IA</button>
            <p class="hint">Exemplos de endereço: <code>https://api.openai.com/v1</code> (OpenAI) • <code>https://api.groq.com/openai/v1</code> (Groq) • <code>https://openrouter.ai/api/v1</code> (OpenRouter).</p>
          </div>
        </div>
      </section>

      <section class="settings">
        <h2 class="sect-title">📲 Instalar no celular</h2>
        <div class="install-card">
          <div class="install-row"><b>Android (Chrome)</b><span>Menu <b>⋮</b> → <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.</span></div>
          <div class="install-row"><b>iPhone (Safari)</b><span>Botão <b>Compartilhar</b> → <b>Adicionar à Tela de Início</b>.</span></div>
          <div class="install-note">Para o microfone funcionar, o app precisa estar publicado em <b>https://</b> (ou aberto em localhost).</div>
          <div class="device-check">
            <span class="dc-item ${micOk ? 'ok' : 'no'}">${micOk ? '🎤 Microfone disponível' : '🎤 Voz não suportada neste navegador'}</span>
            <span class="dc-item ${sndOk ? 'ok' : 'no'}">${sndOk ? '🔊 Voz do Rasta disponível' : '🔊 Sem voz neste navegador'}</span>
          </div>
        </div>
      </section>

      <section class="settings">
        <button class="btn btn-danger-soft btn-block" data-act="reset-progress">${icon('trash', 18)} Zerar meu progresso</button>
        <p class="hint center">Rasta • feito para aprender brincando ⚔️</p>
      </section>
    </div>`;
  }

  /* ================= AÇÕES ================= */

  registerActions({
    /* onboarding */
    'ob-lang': el => { ob.lang = el.dataset.lang; App.refresh(); },
    'ob-start': () => {
      const inp = document.getElementById('obName');
      if (inp) ob.name = inp.value;
      const name = (ob.name || '').trim().slice(0, 24) || 'amigo';
      S.onboarded = true;
      S.profile.name = name;
      S.profile.lang = ob.lang === 'es' ? 'es' : 'en';
      saveState();
      App.go('home', {}, { root: true });
      setTimeout(() => UI.toast(`Bem-vindo(a), ${name}! Bora treinar ⚔️`, { icon: '🎉' }), 400);
    },

    /* navegação / início */
    'go-home': () => App.go('home'),
    'continue': () => {
      const lang = S.profile.lang;
      const step = nextStep(lang);
      if (step.kind === 'lesson') Player.startLesson(lang, step.level, step.lessonIndex);
      else if (step.kind === 'test') Player.startTest(lang, step.level);
      else App.go('trilha', { course: lang, level: 'avancado' });
    },
    'open-level': el => {
      const { course, level } = el.dataset;
      if (!levelUnlocked(course, level)) {
        const idx = LEVELS.findIndex(l => l.id === level);
        const prev = LEVELS[idx - 1];
        UI.toast(`Passe na Prova de Nível de ${COURSES[course].name} ${prev.label} para desbloquear o ${levelById(level).label}.`);
        return;
      }
      App.go('trilha', { course, level });
    },
    'open-trilha': () => {
      const lang = S.profile.lang;
      const step = nextStep(lang);
      App.go('trilha', { course: lang, level: step.kind === 'done' ? 'avancado' : step.level });
    },
    'open-chat': () => App.go('chat'),
    'word-practice': el => {
      const term = el.dataset.term || '';
      const c = COURSES[S.profile.lang];
      App.go('chat');
      setTimeout(() => Chat.ask(`Como se diz "${term}" em ${c.lower}?`), 140);
    },

    /* trilha */
    'trilha-level': el => {
      const { course, level } = el.dataset;
      if (!levelUnlocked(course, level)) {
        const idx = LEVELS.findIndex(l => l.id === level);
        const prev = LEVELS[idx - 1];
        UI.toast(`Passe na Prova de Nível de ${COURSES[course].name} ${prev.label} para destravar o ${levelById(level).label}.`);
        return;
      }
      App.go('trilha', { course, level });
    },
    'node-lesson': el => {
      const { course, level } = el.dataset;
      const i = Number(el.dataset.index);
      const lessons = lessonsOf(course, level);
      if (!levelUnlocked(course, level)) {
        UI.toast(`Este nível ainda está bloqueado. Continue de onde parou! 💪`);
        return;
      }
      if (!lessonUnlocked(course, level, i)) {
        UI.toast(`Conclua “${lessons[i - 1].title}” primeiro para desbloquear. 😉`);
        return;
      }
      Player.startLesson(course, level, i);
    },
    'node-test': el => {
      const { course, level } = el.dataset;
      if (!levelUnlocked(course, level)) { UI.toast('Este nível ainda está bloqueado.'); return; }
      if (!allLessonsDone(course, level)) {
        const lp = levelProgress(course, level);
        UI.toast(`Conclua os ${lp.total} desafios do nível ${levelById(level).label} para liberar a prova! Faltam ${lp.total - lp.done}.`);
        return;
      }
      Player.startTest(course, level);
    },

    /* perfil */
    'edit-name': () => {
      UI.sheet(`<div class="sheet-handle"></div>
        <h3 class="sheet-title">Como você quer ser chamado?</h3>
        <p class="sheet-text">O Rasta vai usar seu nome nas conversas e comemorações.</p>
        <input id="editNameInput" class="type-input" type="text" value="${esc(S.profile.name || '')}" maxlength="24" placeholder="Seu nome" autocomplete="off" autocapitalize="words">
        <div class="sheet-actions">
          <button class="btn btn-ghost" data-act="close-sheet">Cancelar</button>
          <button class="btn btn-primary" data-act="save-name">Salvar</button>
        </div>`);
      setTimeout(() => { const i = document.getElementById('editNameInput'); if (i) i.focus(); }, 80);
    },
    'save-name': () => {
      const inp = document.getElementById('editNameInput');
      const name = inp ? inp.value.trim().slice(0, 24) : '';
      S.profile.name = name || 'amigo';
      saveState();
      UI.closeSheet();
      App.refresh();
      UI.toast('Nome atualizado! 😊');
    },
    'set-goal': el => {
      S.dailyGoal = Number(el.dataset.goal) || 30;
      saveState();
      App.refresh();
      UI.toast(`Meta diária: ${S.dailyGoal} XP. Bora! 🎯`);
    },
    'toggle-sound': () => {
      S.settings.sound = !S.settings.sound;
      if (!S.settings.sound) Speech.stop();
      saveState();
      App.refresh();
      if (S.settings.sound) {
        UI.toast('Som ligado! 🔊');
        setTimeout(() => sayIn(S.profile.lang, COURSES[S.profile.lang].levels.basico.lessons[0].items[0].t), 250);
      } else UI.toast('Som desligado. 🔇');
    },
    'set-voice-engine': el => {
      const engine = el.dataset.engine;
      if (!VOICE_ENGINE_IDS.includes(engine)) return;
      ensureClone();
      S.settings.voice.engine = engine;
      saveState();
      App.refresh();
      const info = VOICE_ENGINES.find(e => e.id === engine) || VOICE_ENGINES[0];
      if (engine === 'ai' && !String(S.settings.ai.key || '').trim()) UI.toast('Ative a IA avançada com sua chave para a voz da IA funcionar. 🔑');
      else if (engine === 'clone' && !Speech.cloneReady()) UI.toast('Cole sua chave da ElevenLabs e clone sua voz para ativar a “Minha voz”. 🎙️');
      else UI.toast(`Voz: ${info.name} ${info.icon} Toque em “Testar voz” para ouvir.`);
    },
    'test-voice': () => {
      if (S.settings.sound === false) { UI.toast('Ligue o som acima para ouvir o teste. 🔇'); return; }
      const vs = S.settings.voice || {};
      if (vs.engine === 'ai' && !String(S.settings.ai.key || '').trim()) {
        UI.toast('Sem a chave da IA, uso a voz natural online ou a do aparelho. 🔑');
      }
      if (vs.engine === 'clone' && !Speech.cloneReady()) {
        UI.toast('Configure a chave e clone sua voz para ouvir a “Minha voz”. Por enquanto uso a voz natural online. 🎙️');
      }
      const sample = VOICE_TEST[S.profile.lang] || VOICE_TEST.en;
      Speech.speak(sample.text, sample.lang);
    },
    'clone-sample': () => {
      if (!cloneKey()) { UI.toast('Cole sua chave da API ElevenLabs primeiro. 🔑'); return; }
      UI.confirm({
        title: 'Clonar voz com a amostra do Rasta?',
        text: 'Vou enviar a amostra de ~55 s (só a voz) para a ElevenLabs criar a sua voz clonada e deixá-la como padrão do Rasta. Confirme que a voz é sua ou que você tem autorização de quem gravou.',
        confirmLabel: 'Clonar voz',
        onConfirm: () => cloneFromUrl(CLONE_SAMPLE_URL)
      });
    },
    'clone-save-id': () => {
      const inp = document.getElementById('cloneVoiceId');
      const id = inp ? inp.value.trim() : '';
      if (!id) { UI.toast('Cole o ID da voz (voice_id) que você criou na ElevenLabs. 🎙️'); return; }
      setCloneVoice(id, 'Minha voz');
    },
    'clone-list': async () => {
      const key = cloneKey();
      if (!key) { UI.toast('Cole sua chave da API ElevenLabs primeiro. 🔑'); return; }
      const sel = document.getElementById('cloneVoiceSel');
      if (!sel) return;
      sel.hidden = false;
      sel.disabled = true;
      sel.innerHTML = '<option value="">Buscando vozes…</option>';
      try {
        const list = await Speech.cloneVoices(key);
        if (!list.length) { sel.innerHTML = '<option value="">Nenhuma voz encontrada na conta</option>'; return; }
        const cur = cloneOf(S.settings.voice).voiceId;
        sel.disabled = false;
        sel.innerHTML = `<option value="">Escolha uma voz da sua conta (${list.length})</option>` +
          list.map(v => `<option value="${esc(v.voiceId)}" ${v.voiceId === cur ? 'selected' : ''}>${esc(v.name)}${v.category ? ' • ' + esc(v.category) : ''}</option>`).join('');
      } catch (err) {
        sel.innerHTML = '<option value="">Não consegui buscar as vozes</option>';
        sel.disabled = true;
        UI.toast(Speech.cloneErrorText(err));
      }
    },
    'clone-remove': () => {
      const cl = ensureClone();
      cl.voiceId = '';
      cl.name = '';
      S.settings.voice.engine = 'auto';
      saveState();
      Speech.cloneCacheClear();
      App.refresh();
      UI.toast('Voz clonada removida deste aparelho. Voltou para a voz automática.');
    },
    'toggle-ai': () => {
      S.settings.ai.enabled = !S.settings.ai.enabled;
      saveState();
      App.refresh();
      if (S.settings.ai.enabled && !(S.settings.ai.key || '').trim()) UI.toast('Agora cole sua chave da API e toque em salvar. 🔑');
      else if (S.settings.ai.enabled) UI.toast('IA avançada ativa no chat! 🤖');
      else UI.toast('IA avançada desligada. O modo offline continua funcionando.');
    },
    'save-ai': () => {
      const base = document.getElementById('aiBase');
      const model = document.getElementById('aiModel');
      const key = document.getElementById('aiKey');
      S.settings.ai.baseUrl = (base ? base.value.trim() : '') || 'https://api.openai.com/v1';
      S.settings.ai.model = (model ? model.value.trim() : '') || 'gpt-4o-mini';
      S.settings.ai.key = key ? key.value.trim() : '';
      saveState();
      const ai = S.settings.ai;
      if (ai.enabled && !ai.key) { UI.toast('Ativei, mas falta a chave da API para funcionar. 🔑'); return; }
      UI.toast(ai.enabled ? 'Tudo pronto! A IA avançada vai responder no chat. 🤖' : 'Dados salvos. Ative a IA avançada para usar no chat.', { icon: '✅' });
    },
    'reset-progress': () => {
      UI.confirm({
        title: 'Zerar todo o progresso?',
        text: 'Isso apaga XP, ofensiva, lições, provas, conversas e configurações da IA. Não tem como desfazer!',
        confirmLabel: 'Zerar tudo', cancelLabel: 'Cancelar', danger: true,
        onConfirm: () => {
          resetState();
          Chat.resetPractice();
          ob.name = ''; ob.lang = 'en';
          App.go('onboarding', {}, { root: true });
          UI.toast('Progresso zerado. Bora recomeçar! ⚔️');
        }
      });
    }
  });

  /* inputs que vivem fora do jogador */
  document.addEventListener('input', e => {
    if (e.target.id === 'obName') ob.name = e.target.value;
    else if (e.target.id === 'aiBase') { S.settings.ai.baseUrl = e.target.value.trim(); saveState(); }
    else if (e.target.id === 'aiModel') { S.settings.ai.model = e.target.value.trim(); saveState(); }
    else if (e.target.id === 'aiKey') { S.settings.ai.key = e.target.value.trim(); saveState(); }
    else if (e.target.id === 'cloneKey') { ensureClone().apiKey = e.target.value.trim(); saveState(); }
  });

  document.addEventListener('change', e => {
    if (!e.target || !e.target.id) return;
    if (e.target.id.startsWith('voiceDev_')) {
      const prefix = e.target.dataset.prefix || e.target.id.slice('voiceDev_'.length);
      if (!S.settings.voice) S.settings.voice = { engine: 'auto', device: {}, aiVoice: 'nova' };
      if (!S.settings.voice.device || typeof S.settings.voice.device !== 'object') S.settings.voice.device = {};
      S.settings.voice.device[prefix] = e.target.value;
      saveState();
      if (e.target.value) {
        UI.toast('Voz do aparelho salva. 🎙️');
        const sample = VOICE_TEST[prefix] || VOICE_TEST.en;
        Speech.speak(sample.text, sample.lang);
      } else {
        UI.toast('Voz automática do aparelho para este idioma.');
      }
    } else if (e.target.id === 'voiceAiVoice') {
      if (!S.settings.voice) S.settings.voice = { engine: 'auto', device: {}, aiVoice: 'nova' };
      S.settings.voice.aiVoice = e.target.value || 'nova';
      saveState();
      UI.toast('Voz da IA salva. 🤖');
    } else if (e.target.id === 'cloneFile') {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (!cloneKey()) { UI.toast('Cole sua chave da API ElevenLabs primeiro. 🔑'); return; }
      UI.confirm({
        title: 'Clonar a voz deste arquivo?',
        text: `Vou enviar “${f.name}” para a ElevenLabs criar uma voz clonada e deixá-la como padrão do Rasta. Confirme que a voz é sua ou que você tem autorização de quem gravou.`,
        confirmLabel: 'Clonar voz',
        onConfirm: () => runCloneFile(f, CLONE_DEFAULT_NAME)
      });
    } else if (e.target.id === 'cloneVoiceSel') {
      const sel = e.target;
      const id = sel.value;
      if (!id) return;
      const opt = sel.options[sel.selectedIndex];
      const name = (opt ? opt.textContent : 'Minha voz').split(' • ')[0];
      setCloneVoice(id, name);
    }
  });

  return { onboarding, home, trilha, achievements, profile };
})();
