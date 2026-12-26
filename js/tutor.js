/* =========================================================
   Rasta — tutor: modo offline (dicionário + regras) e IA opcional
   ========================================================= */

const Tutor = (() => {
  const _idx = { en: null, es: null };

  function buildIndex(lang) {
    if (_idx[lang]) return _idx[lang];
    const idx = { pt: new Map(), target: new Map() };
    const addPt = (key, entry) => { if (key && !idx.pt.has(key)) idx.pt.set(key, entry); };
    const addTarget = (key, entry) => { if (key && !idx.target.has(key)) idx.target.set(key, entry); };

    for (const lvl of LEVELS) {
      for (const item of levelItems(lang, lvl.id)) {
        const entry = {
          lang, term: item.t, tr: item.tr, ph: item.ph, emoji: item.emoji,
          ex: item.ex, exTr: item.exTr, level: lvl.id
        };
        // traduções em português → termo
        addPt(normText(item.tr), entry);
        String(item.tr).split('/').forEach(part => {
          const p = part.trim();
          addPt(normText(p), entry);
          addPt(normText(p.replace(/\(a\)/g, 'a')), entry);
          addPt(normText(p.replace(/\(a\)/g, '')), entry);
          addPt(normText(p.replace(/^(eu|o|a|os|as)\s+/i, '')), entry);
        });
        // termo → entrada
        addTarget(normText(item.t), entry);
        addTarget(normText(item.t.replace(/^(to|the|a|an|el|la|los|las)\s+/i, '')), entry);
      }
    }
    for (const row of EXTRA_DICT[lang]) {
      const entry = { lang, term: row[1], tr: row[0], ph: row[2], emoji: '✨', ex: row[3], exTr: row[4], level: null };
      addPt(normText(row[0]), entry);
      addTarget(normText(row[1]), entry);
      addTarget(normText(String(row[1]).replace(/^(to|the|a|an|el|la|los|las)\s+/i, '')), entry);
    }
    _idx[lang] = idx;
    return idx;
  }

  function lookupPt(lang, query) {
    const i = buildIndex(lang);
    const n = normText(query);
    if (!n) return null;
    let e = i.pt.get(n);
    if (e) return e;
    e = i.pt.get(n.replace(/^(o|a|os|as|um|uma)\s+/i, ''));
    if (e) return e;
    // tenta singular simples
    if (n.endsWith('s')) { e = i.pt.get(n.slice(0, -1)); if (e) return e; }
    return null;
  }

  function lookupTarget(lang, query) {
    const i = buildIndex(lang);
    const n = normText(query);
    if (!n) return null;
    let e = i.target.get(n);
    if (e) return e;
    e = i.target.get(n.replace(/^(to|the|a|an|el|la|los|las)\s+/i, ''));
    if (e) return e;
    return null;
  }

  function cardOf(entry, extra) {
    return { lang: entry.lang, term: entry.term, tr: entry.tr, ph: entry.ph, emoji: entry.emoji, ex: entry.ex, exTr: entry.exTr, ...(extra || {}) };
  }
  function practiceOf(entry, phrase, tr) {
    return { lang: entry.lang, phrase: phrase || entry.term, tr: tr || cleanTr(entry.tr), ph: entry.ph, ex: entry.ex, exTr: entry.exTr };
  }

  /* ---------- Extração de termos da pergunta ---------- */

  function detectLangHint(text) {
    if (/\b(em\s+)?ingl[eê]s\b/i.test(text)) return 'en';
    if (/\b(em\s+)?espanhol\b/i.test(text)) return 'es';
    if (/\b(em\s+)?portugu[eê]s\b/i.test(text)) return 'pt';
    return null;
  }

  function extractTerm(raw) {
    const t = String(raw || '').trim();
    const quoted = t.match(/["“”'‘’]([^"“”'‘’]{1,90})["“”'‘’]/);
    if (quoted) return quoted[1].trim();
    let q = t;
    q = q.replace(/^(oi+|ol[áa]|ei|hey|rasta|loro|por favor|me (?:diz|diga|explica|ensina|fala|ajuda a falar)|voc[eê] (?:pode|sabe|consegue)(?: me)? (?:dizer|ensinar|explicar|falar)?)[\s,!:]*/i, '');
    q = q.replace(/\b(?:como (?:se )?(?:diz|fala|falar|escreve|escrever|pronuncia|pronunciar)|qual (?:é )?(?:a|o) (?:tradução|significado) d[eo]|o que (?:é que )?(?:é|significa|quer dizer)|traduz(?:a|ir|para)?|significa|se diz|em (?:ingl[eê]s|espanhol|portugu[eê]s))\b/gi, ' ');
    q = q.replace(/\b(?:a|o) (?:palavra|frase|termo|expressão)\b/gi, ' ');
    q = q.replace(/\b(?:no|na|em) (?:ingl[eê]s|espanhol|portugu[eê]s)\b/gi, ' ');
    q = q.replace(/[?!.]+/g, ' ').replace(/\s+/g, ' ').trim();
    q = q.replace(/^(?:de|do|da|que|para|pra|em|no|na)\s+/i, '').replace(/^(?:ingl[eê]s|espanhol|portugu[eê]s)\s+/i, '').trim();
    return q;
  }

  /* ---------- Respostas prontas ---------- */

  function teachMessage(entry, opts = {}) {
    const c = COURSES[entry.lang];
    const pron = opts.pronunciation;
    let text = '';
    if (pron) {
      text = `Para pronunciar **${entry.term}** em ${c.lower}, pense no som aproximado:\n**${entry.ph}**\n\nOuça com atenção e repita comigo! 🎧`;
    } else {
      text = `Em ${c.lower}, “${cleanTr(entry.tr)}” se diz:\n**${entry.term}**\n🔊 Pronúncia aproximada: **${entry.ph}**`;
      if (entry.ex) text += `\n\n📝 Exemplo: “${entry.ex}”\n(${entry.exTr})`;
      text += `\n\nQuer fixar? Toque em 🎤 Praticar!`;
    }
    return {
      text,
      card: cardOf(entry),
      practice: practiceOf(entry)
    };
  }

  function meaningMessage(entry) {
    const c = COURSES[entry.lang];
    let text = `“**${entry.term}**” em ${c.lower} significa:\n**${cleanTr(entry.tr)}**\n🔊 Pronúncia aproximada: **${entry.ph}**`;
    if (entry.ex) text += `\n\n📝 Exemplo: “${entry.ex}”\n(${entry.exTr})`;
    text += `\n\nQuer treinar a pronúncia? Toque em 🎤 Praticar!`;
    return { text, card: cardOf(entry), practice: practiceOf(entry) };
  }

  function practiceMessage(ctx) {
    const unlocked = LEVELS.filter(l => levelUnlocked(ctx.lang, l.id)).map(l => l.id);
    const pool = unlocked.flatMap(l => levelItems(ctx.lang, l));
    const item = pool[Math.floor(Math.random() * pool.length)];
    const useExample = ctx.level !== 'basico' && Math.random() < 0.45 && item.ex.split(/\s+/).length <= 9;
    const phrase = useExample ? item.ex : item.t;
    const tr = useExample ? item.exTr : cleanTr(item.tr);
    return {
      text: `Bora treinar! 🎤 Ouça e repita depois de mim:\n**${phrase}**\n(${tr})`,
      card: { lang: item.lang, term: item.t, tr: item.tr, ph: item.ph, emoji: item.emoji, ex: item.ex, exTr: item.exTr },
      practice: { lang: ctx.lang, phrase, tr, ph: item.ph, ex: item.ex, exTr: item.exTr },
      quick: ['Outra frase', 'Como se pronuncia?'],
      autoPractice: true
    };
  }

  const SUGGESTIONS = {
    en: ['Como se diz "obrigado" em inglês?', 'Como se pronuncia "water"?', 'Quero praticar fala', 'Me dá uma dica'],
    es: ['Como se diz "obrigado" em espanhol?', 'Como se pronuncia "trabajo"?', 'Quero praticar fala', 'Me dá uma dica']
  };

  /* ---------- Correções de frases em inglês/espanhol ---------- */

  function grammarCheck(text, lang) {
    const rules = lang === 'en' ? [
      { re: /\bi (is|are)\b/i, fix: 'I am', tip: 'Com “I” usamos sempre **am**: I am happy.' },
      { re: /\bi am not\b/i, ok: true },
      { re: /\b(he|she|it) (are|am)\b/i, fix: (m) => `${m[1]} is`, tip: 'Com he/she/it usamos **is**: She is tired.' },
      { re: /\b(you|we|they) (is|am)\b/i, fix: (m) => `${m[1]} are`, tip: 'Com you/we/they usamos **are**: They are happy.' },
      { re: /\bi have (one|two|three|four|five|six|seven|eight|nine|ten|\d+) years?( old)?\b/i, fix: (m) => `I am ${m[1]} years old`, tip: 'Em inglês a idade usa **to be**: I am 20 years old (não “I have 20 years”).' },
      { re: /\bi am agree\b/i, fix: 'I agree', tip: '“Concordar” é só **agree**: I agree with you.' },
      { re: /\bi have hungry\b/i, fix: 'I am hungry', tip: 'Fome se expressa com **to be**: I am hungry.' },
      { re: /\bi have (\d+|one|two|three|four|five|six|seven|eight|nine|ten) years?\b/i, fix: null, skip: true },
      { re: /\b(he|she) (go|like|want|need|have|do|study|work)\b/i, fix: (m) => `${m[1]} ${m[2]}s`, tip: 'Na 3ª pessoa (he/she/it) o verbo ganha **-s**: She works here.' },
      { re: /\bmore better\b/i, fix: 'better', tip: '“Better” já é o comparativo de “good”. Não use “more” junto.' },
      { re: /\bpeople is\b/i, fix: 'people are', tip: '“People” é plural: People are happy.' },
      { re: /\bdont\b/i, fix: "don't", tip: 'Escreve-se **don\'t** com apóstrofo (do + not).' },
      { re: /\bi didnt\b/i, fix: 'I didn\'t', tip: 'Escreve-se **didn\'t** com apóstrofo.' }
    ] : [
      { re: /\byo soy (cansado|cansada|feliz|contento|contenta|ocupado|ocupada|bien|mal|triste|enojado|enojada)\b/i, fix: (m) => `yo estoy ${m[1]}`, tip: 'Para estado/emoção usamos **estar**: Yo estoy cansado.' },
      { re: /\bme gusta (los|las)\b/i, fix: (m) => `me gustan ${m[1]}`, tip: 'Com plural usamos **gustan**: Me gustan los gatos.' },
      { re: /\bmuy mucho\b/i, fix: 'muchísimo', tip: 'Não use “muy mucho”. O certo é **muchísimo** ou apenas **mucho**.' },
      { re: /\bsoy (\d+|un|una|dos|tres|diez|veinte|quince) años\b/i, fix: null, skip: true },
      { re: /\btengo (feliz|cansado|cansada|ocupado|ocupada|bien|mal)\b/i, fix: (m) => `estoy ${m[1]}`, tip: 'Emoções e estados usam **estar**: Estoy feliz.' },
      { re: /\bvoy a ir (al|a la|a) trabajo\b/i, fix: null, skip: true },
      { re: /\bporque\?/i, fix: '¿Por qué?', tip: '“Por quê?” (pergunta) se escreve **¿Por qué?**; “porque” (resposta) é junto.' }
    ];
    for (const r of rules) {
      const m = text.match(r.re);
      if (m && !r.ok) {
        if (r.skip && r.fix === null) {
          // regra de "não é erro" (ignorada)
          continue;
        }
        const fixed = r.fix === null ? text : text.replace(r.re, r.fix);
        return { changed: fixed.toLowerCase() !== text.toLowerCase(), fixed, tip: r.tip };
      }
    }
    return null;
  }

  function looksLikeTarget(text, lang) {
    const t = ' ' + normText(text) + ' ';
    if (lang === 'en') return /\b(i|you|he|she|it|we|they|the|is|are|am|my|your|this|that|have|has|do|does|want|like|need|hello|hi|good|thank|thanks|please|sorry|yes|no)\b/.test(t);
    return /\b(yo|tu|el|ella|nosotros|hola|gracias|por|favor|quiero|tengo|estoy|eres|esta|usted|buenos|dias|buenas|tardes|noches|si|no|me|gusta|mucho|cómo|como)\b/.test(t);
  }

  /* ---------- Resposta principal (offline) ---------- */

  function reply(input, ctx) {
    const raw = String(input || '').trim();
    const t = raw.toLowerCase();
    const lang = ctx.lang;
    const course = COURSES[lang];
    const name = ctx.name || 'amigo';
    const quick = SUGGESTIONS[lang];

    const out = (text, extra) => ({ text, quick, ...(extra || {}) });

    if (!raw) return out('Manda ver! Pergunte alguma coisa em português que eu te ajudo. 😄');

    // agradecimento
    if (/^(muito )?(obrigad[oa]|valeu|vlw|thanks|thank you|brigad[oa])\b/i.test(t) && t.length < 40) {
      return out(`Por nada, ${name}! 😊 Bora aprender mais uma coisinha?`, { quick });
    }

    // saudação curta
    if (/^(oi+|ol[áa]|e\s*a[ií]|hello|hi|hey|bom dia|boa tarde|boa noite|tudo bem|tudo bom|tudo certo|beleza)\b/i.test(t) && t.length < 32 && !/como (se )?(diz|fala|pronuncia)/i.test(t)) {
      const hour = new Date().getHours();
      const greet = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
      return out(`${greet}, ${name}! ⚔️ Eu sou o Rasta, seu parceiro guerreiro e professor.\nPode me perguntar em português: “como se diz obrigado em ${course.lower}?” ou “como se pronuncia water?”. Também posso puxar uma frase para você repetir!`, {
        quick: [`Como se diz "obrigado" em ${course.lower}?`, 'Quero praticar fala', `Me dá uma dica de ${course.lower}`]
      });
    }

    // ajuda
    if (/^(ajuda|socorro|help|o que voc[eê] (faz|sabe)|comandos|como (te )?uso|como voc[eê] funciona)/i.test(t)) {
      return out(`Eu posso te ajudar assim, ${name}:\n\n🔤 **Traduzir:** “como se diz água em ${course.lower}?”\n🗣️ **Pronúncia:** “como se pronuncia water?”\n📖 **Significado:** “o que significa deadline?”\n🎤 **Treinar fala:** “quero praticar fala”\n✍️ **Corrigir frase:** escreva uma frase em ${course.lower} que eu te ajudo!\n\nE nas configurações você pode ligar minha **IA avançada** para conversas livres.`, { quick });
    }

    // dica de estudo
    if (/(dica|como (eu )?(estudo|aprendo|faço para aprender|começo)|por onde começo|me ajuda a estudar|como estudar)/i.test(t)) {
      const tips = STUDY_TIPS[lang];
      return out(`Minha dica de ouro para ${course.lower}: ✨\n${tips.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nE lembra: 10 minutinhos por dia já fazem diferença!`, { quick });
    }

    // praticar fala
    if (/^(quero |vamos |bora |pode |me )?(praticar|treinar)|^(outra|mais uma|pr[óo]xima)( frase)?$|^de novo$|^quero praticar (fala|pron[úu]ncia)/i.test(t) || /praticar (fala|pron[úu]ncia)|treinar (fala|pron[úu]ncia)/i.test(t)) {
      return practiceMessage(ctx);
    }

    // diferença entre X e Y
    const diff = raw.match(/diferen[çc]a entre\s+(?:["“']?)([^"“”']+?)(?:["”']?)\s+e\s+(?:["“']?)([^"“”']+?)(?:["”']?)(?:\?|$| em )/i);
    if (diff) {
      const a = diff[1].trim(), b = diff[2].trim();
      const ea = lookupTarget(lang, a) || lookupPt(lang, a);
      const eb = lookupTarget(lang, b) || lookupPt(lang, b);
      let text = `Boa pergunta! Vamos comparar:`;
      const cards = [];
      if (ea) { text += `\n\n🔹 **${ea.term}** = ${cleanTr(ea.tr)} — ex.: “${ea.ex}”`; cards.push(cardOf(ea)); }
      else text += `\n\n🔹 Não conheço “${a}” ainda.`;
      if (eb) { text += `\n\n🔸 **${eb.term}** = ${cleanTr(eb.tr)} — ex.: “${eb.ex}”`; cards.push(cardOf(eb)); }
      else text += `\n\n🔸 Não conheço “${b}” ainda.`;
      if (!ea && !eb) text = `Ainda não conheço “${a}” nem “${b}” no meu dicionário. 😅 Tente palavras mais simples ou ative a IA avançada nas configurações!`;
      else text += `\n\nPara explicações mais profundas, ative a IA avançada nas configurações. 😉`;
      return out(text, { cards, practice: ea ? practiceOf(ea) : (eb ? practiceOf(eb) : null) });
    }

    const langHint = detectLangHint(raw);
    const targetLang = (langHint === 'en' || langHint === 'es') ? langHint : lang;
    const term = extractTerm(raw);
    const wantsPron = /pronuncia|sotaque|falar|som/i.test(raw) && !/como se diz/i.test(raw);
    const wantsMeaning = /o que (é|significa|quer dizer)|significado|qual (é )?(a|o) (tradução|significado)|traduz/i.test(raw);
    const wantsTranslation = /como (se )?(diz|fala|falar|escreve|escrever)|em (ingl[eê]s|espanhol)/i.test(raw) || wantsMeaning || wantsPron || /significa|se diz/i.test(raw);

    if (wantsTranslation) {
      if (!term) {
        return out(langHint === 'pt'
          ? `Para traduzir para o português, me mande a palavra: “o que significa deadline?”. 😉`
          : `Qual palavra ou frase você quer saber em ${COURSES[targetLang].lower}? Me manda assim: “como se diz obrigado em ${COURSES[targetLang].lower}?”`, { quick });
      }
      // 1) termo em português → idioma alvo
      let entry = lookupPt(targetLang, term);
      // 2) termo já no idioma alvo → significado
      if (!entry) {
        const rev = lookupTarget(targetLang, term);
        if (rev && (wantsMeaning || wantsPron || !langHint || langHint === targetLang)) {
          if (wantsPron) return { ...teachMessage(rev, { pronunciation: true }), quick };
          return { ...meaningMessage(rev), quick };
        }
      }
      // 3) termo em outro idioma → traduz para o alvo
      if (!entry) {
        for (const other of ['en', 'es']) {
          if (other === targetLang) continue;
          const o = lookupTarget(other, term);
          if (o) {
            const viaPt = lookupPt(targetLang, o.tr);
            if (viaPt) { entry = viaPt; break; }
            if (lookupTarget(targetLang, term)) break;
          }
        }
      }
      if (entry) {
        if (wantsPron) return { ...teachMessage(entry, { pronunciation: true }), quick };
        const msg = teachMessage(entry);
        return { ...msg, quick };
      }
      // não achou
      const otherLang = targetLang === 'en' ? 'es' : 'en';
      const inOther = lookupPt(otherLang, term) || lookupTarget(otherLang, term);
      let txt = `Ainda não aprendi “${term}” no meu dicionário offline. 🤔`;
      if (inOther) txt += `\n\nMas em ${COURSES[otherLang].lower} eu sei: **${inOther.term}** (${cleanTr(inOther.tr)}).`;
      txt += `\n\nTente uma palavra mais simples ou ative a **IA avançada** nas configurações para eu responder qualquer coisa!`;
      return out(txt, { quick });
    }

    // 4) usuário escreveu direto no idioma alvo?
    const directTarget = lookupTarget(lang, raw);
    const knownEx = levelItems(lang, 'basico').concat(levelItems(lang, 'medio'), levelItems(lang, 'avancado'))
      .find(it => normText(it.ex) === normText(raw) || normText(it.t) === normText(raw));
    if (directTarget || knownEx || (looksLikeTarget(raw, lang) && term.length > 1)) {
      const entry = directTarget || knownEx;
      const chk = grammarCheck(raw, lang);
      if (chk && chk.changed) {
        let txt = `Quase! 👀 Você escreveu “${raw}”.\nO jeito certinho é:\n**${chk.fixed}**\n\n💡 ${chk.tip}`;
        const tr = entry ? `\n\nTradução: ${cleanTr(entry.tr)}.` : '';
        return out(txt + tr, { card: entry ? cardOf(entry) : null, practice: entry ? practiceOf(entry, chk.fixed) : null, quick });
      }
      if (entry) {
        return out(`Isso aí! 👏 “**${entry.term}**” está certinho e significa “${cleanTr(entry.tr)}”.\nQue tal treinar a pronúncia agora?`, {
          card: cardOf(entry), practice: practiceOf(entry), quick
        });
      }
      return out(`Boa! 👏 Você escreveu: “${raw}”.\nMeu modo offline ainda não corrige frases livres com precisão — mas posso te ajudar com palavras do curso. Para uma correção completa de frases, ative a **IA avançada** nas configurações. Enquanto isso, experimente: “como se diz obrigado em ${course.lower}?”`, { quick });
    }

    // 5) consulta direta a uma palavra/frase em português
    const directPt = lookupPt(lang, raw);
    if (directPt) {
      return { ...teachMessage(directPt), quick };
    }

    // 6) "sim", "não", "ok", "legal"...
    if (/^(sim|não|nao|ok|okay|legal|top|show|bacana|entendi|ah|hmm+|uau|wow)\b/i.test(t) && t.length < 25) {
      return out(`😄 Bora! Se quiser, me pergunta uma palavra ou pede “quero praticar fala”. Estou aqui pra isso!`, { quick });
    }

    // 7) fallback
    let help = term && term !== raw
      ? `Não encontrei “${term}” no meu dicionário offline. 🤔`
      : `Não entendi direitinho. 🤔`;
    help += `\n\nTente assim:\n• “como se diz obrigado em ${course.lower}?”\n• “como se pronuncia water?”\n• “o que significa deadline?”\n• “quero praticar fala”\n\nPara conversas livres, ative a **IA avançada** nas configurações.`;
    return out(help, { quick });
  }

  /* ---------- IA avançada (opcional, OpenAI-compatível) ---------- */

  function aiSystemPrompt(ctx) {
    const c = COURSES[ctx.lang];
    const lvl = LEVELS.find(l => l.id === ctx.level) || LEVELS[0];
    return `Você é o Rasta, um guerreiro brasileiro jovem, simpático, determinado e parceiro, professor de ${c.name} para brasileiros. O aluno está no nível ${lvl.label} de ${c.name}. Regras: responda SEMPRE em português do Brasil, em no máximo 90 palavras; seja caloroso, direto e prático; use no máximo 1 emoji; quando ensinar uma palavra ou frase em ${c.lower}, escreva-a em **negrito**, dê a tradução, uma pronúncia aproximada em português entre parênteses (ex.: uóter) e um exemplo curto. Se o aluno escrever algo em ${c.lower}, corrija com carinho e mostre a forma certa. Nunca invente que o aluno falou algo que ele não disse.`;
  }

  function aiHistory(chat, currentText) {
    const msgs = [];
    for (const m of (chat || []).slice(-10)) {
      if (!m.text) continue;
      msgs.push({ role: m.from === 'user' ? 'user' : 'assistant', content: m.text + (m.card ? ` [Ensinou: ${m.card.term} = ${m.card.tr}; pronúncia aproximada: ${m.card.ph}]` : '') });
    }
    msgs.push({ role: 'user', content: currentText });
    return msgs;
  }

  async function aiReply(userText, ctx, history) {
    const ai = S.settings.ai;
    const base = (ai.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const url = /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + ai.key.trim() },
        body: JSON.stringify({
          model: ai.model || 'gpt-4o-mini',
          temperature: 0.6,
          max_tokens: 320,
          messages: [{ role: 'system', content: aiSystemPrompt(ctx) }, ...aiHistory(history, userText)]
        })
      });
      if (!res.ok) {
        let detail = '';
        try { const j = await res.json(); detail = (j.error && j.error.message) || ''; } catch (e) {}
        if (res.status === 401) throw new Error('Chave de API inválida ou sem permissão.');
        if (res.status === 429) throw new Error('Muitas requisições ou créditos esgotados na IA.');
        throw new Error(detail ? `Erro da IA (${res.status}): ${detail.slice(0, 120)}` : `Erro da IA (${res.status}).`);
      }
      const data = await res.json();
      const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!text) throw new Error('A IA respondeu vazio.');
      return String(text).trim();
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('A IA demorou demais para responder.');
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    reply, aiReply, lookupPt, lookupTarget, practiceMessage, SUGGESTIONS,
    grammarCheck, extractTerm, detectLangHint, buildIndex
  };
})();
