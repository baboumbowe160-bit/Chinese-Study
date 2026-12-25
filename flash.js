/* Flashcards (HSK 1 + HSK 2 words) with simple spaced review, and a daily study streak. */
(function () {
  "use strict";
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const day = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dayNum = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
  const GAP = [0, 1, 2, 4, 8, 16];            // days until the card is due again, by box 1..5

  /* ----- streak: one point for every day you study something ----- */
  const Streak = {
    get() { const s = ls.get("streak", { last: "", n: 0 }); if (!s.last) return 0; const d = dayNum(day()) - dayNum(s.last); return d <= 1 ? s.n : 0; },
    today() { return (ls.get("streak", { last: "" }).last) === day(); },
    touch() {
      const s = ls.get("streak", { last: "", n: 0 }), t = day(); if (s.last === t) return;
      const gap = s.last ? dayNum(t) - dayNum(s.last) : 99;
      ls.set("streak", { last: t, n: gap === 1 ? s.n + 1 : 1 });
      const n = ls.get("streak", { n: 1 }).n; ls.set("bestStreak", Math.max(n, ls.get("bestStreak", 0)));
    }
  };

  /* ----- word bank ----- */
  function bank() {
    const out = [];
    (window.SETS || []).filter(s => /^\d+$/.test(s[0])).forEach(s => s[3].forEach(w => out.push({ zh: w[0], py: w[1], en: w[2], book: "HSK 1", n: +s[0] })));
    (window.SETS || []).filter(s => /^(C\d?|H[1-9])$/.test(s[0])).forEach(s => s[3].forEach(w => { if (w[0].length <= 5 && !/[，。？ →]/.test(w[0]) && w[1] && w[2]) out.push({ zh: w[0], py: w[1], en: w[2], book: "Class", n: s[0] }); }));
    if (window.HSK2) for (let n = 1; n <= 15; n++) if (HSK2[n]) HSK2[n].words.forEach(w => out.push({ zh: w.zh, py: w.py, en: w.en, book: "HSK 2", n }));
    if (window.BASICS) {
      (BASICS.radicals || []).forEach(r => out.push({ zh: r.r, py: r.py, en: r.m + " (radical)", book: "Radicals", n: r.n }));
      (BASICS.numbers || []).forEach(x => out.push({ zh: x[0], py: x[1], en: "number " + x[2], book: "Numbers", n: 0 }));
    }
    const seen = new Set(); return out.filter(w => { const k = w.zh + "|" + w.py + (w.book === "Radicals" || w.book === "Numbers" ? "|" + w.book : ""); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const box = () => ls.get("cards", {});
  function pick(words, size) {
    const st = box(), t = dayNum(day());
    const due = words.filter(w => st[w.zh] && dayNum(st[w.zh].due) <= t);
    const fresh = words.filter(w => !st[w.zh]);
    const shuffle = a => a.slice().sort(() => Math.random() - .5);
    return shuffle(due).concat(shuffle(fresh)).slice(0, size);
  }
  function counts(words) { const st = box(), t = dayNum(day()); let due = 0, fresh = 0, known = 0; words.forEach(w => { const s = st[w.zh]; if (!s) fresh++; else if (dayNum(s.due) <= t) due++; else known++; }); return { due, fresh, known }; }

  function render() {
    const b = window.CSB, el = b.el, root = el("div", "fc-root");
    const words = bank(), decks = [["all", "All words"], ["HSK 1", "HSK 1"], ["HSK 2", "HSK 2"], ["Class", "Class & homework"], ["Radicals", "Radicals"], ["Numbers", "Numbers"]];
    let deck = ls.get("fcDeck", "all");
    const head = el("div", "b-card fc-head"); root.append(head);
    const stage = el("div", "fc-stage"); root.append(stage);

    function home() {
      head.innerHTML = ""; stage.innerHTML = "";
      const list = deck === "all" ? words : words.filter(w => w.book === deck), c = counts(list);
      head.append(el("h3", null, "Flashcards"), el("p", "hint", "See the Chinese, think of the meaning, flip the card, then say if you knew it. Cards you miss come back sooner."));
      const seg = el("div", "crs-seg fc-seg");
      decks.forEach(([k, t]) => { const x = el("button", "crs-segb" + (deck === k ? " on" : ""), t); x.onclick = () => { deck = k; ls.set("fcDeck", k); home(); }; seg.append(x); });
      head.append(seg);
      const st = el("div", "fc-stats");
      [[c.due, "to review"], [c.fresh, "new"], [c.known, "learned"]].forEach(([n, t]) => { const d = el("div", "fc-stat"); d.append(el("b", null, String(n)), el("span", null, t)); st.append(d); });
      head.append(st);
      const go = el("button", "primarybtn fc-go", c.due + c.fresh ? "Start · 10 cards" : "All caught up 🎉");
      go.disabled = !(c.due + c.fresh); go.onclick = () => session(pick(list, 10)); head.append(go);
      const sp = el("button", "fc-btn fc-speak", "🎤 Speaking practice · 10 words"); sp.type = "button"; sp.onclick = () => speakSession(shuffleAll(list.filter(x => x.zh.length <= 3)).slice(0, 10)); if (list.length) head.append(sp);
      const s = Streak.get(); head.append(el("p", "hint fc-streak", s ? "🔥 " + s + " day" + (s > 1 ? "s" : "") + " in a row" + (Streak.today() ? "" : " · study today to keep it") : "Study today to start your streak."));
    }

    const shuffleAll = a => a.slice().sort(() => Math.random() - .5);
    function speakSession(queue) {
      head.innerHTML = ""; stage.innerHTML = "";
      let i = 0, good = 0; const total = queue.length;
      const prog = el("div", "px-prog"), bar = el("i"); prog.append(bar); head.append(prog);
      const info = el("div", "px-count", ""); head.append(info);
      function next() {
        stage.innerHTML = "";
        if (i >= total) return end();
        const w = queue[i]; let passed = false;
        bar.style.width = Math.round(100 * i / total) + "%"; info.textContent = "Word " + (i + 1) + " of " + total;
        const card = el("div", "fc-card on sp-card"); card.append(el("div", "fc-zh", w.zh), el("div", "fc-py", w.py), el("div", "fc-en", w.en));
        stage.append(card);
        const snd = b.sayBtn ? b.sayBtn(btn => window.CSSay && CSSay(w.zh, btn), "Listen") : null; if (snd) stage.append(snd);
        const go = el("button", "primarybtn fc-go", "Skip"); go.type = "button";
        stage.append(CSSpeak.widget(w.zh, w.py, ok => { if (ok && !passed) { passed = true; good++; go.textContent = "Next ▶"; } }));
        go.onclick = () => { i++; next(); }; stage.append(go);
        if (!CSSpeak.supported) stage.append(el("p", "sp-note", "Speaking practice needs Chrome on your phone."));
      }
      function end() {
        head.innerHTML = ""; stage.innerHTML = "";
        const c = el("div", "cheer yes"); c.append(el("span", "pnd"), el("span", null, "太好了！ " + good + " of " + total + " said well."));
        stage.append(c); Streak.touch();
        const more = el("button", "primarybtn fc-go", "Back to flashcards"); more.type = "button"; more.onclick = home; stage.append(more);
      }
      next();
    }

    function session(queue) {
      if (!queue.length) return home();
      head.innerHTML = ""; stage.innerHTML = "";
      let total = queue.length, done = 0, right = 0;
      const prog = el("div", "px-prog"), bar = el("i"); prog.append(bar); head.append(prog);
      const info = el("div", "px-count", ""); head.append(info);
      function next() {
        stage.innerHTML = "";
        if (!queue.length) return finish();
        const w = queue[0]; let flipped = false;
        bar.style.width = Math.round(100 * done / total) + "%"; info.textContent = (total - done) + " to go";
        const card = el("button", "fc-card"); card.type = "button";
        const front = el("div", "fc-zh", w.zh), meta = el("div", "fc-meta", w.book + " · Lesson " + w.n), back = el("div", "fc-back");
        back.append(el("div", "fc-py", w.py), el("div", "fc-en", w.en));
        card.append(meta, front, back, el("div", "fc-tap", "tap to flip"));
        const snd = b.sayBtn ? b.sayBtn(btn => window.CSSay && CSSay(w.zh, btn), "Listen") : null;
        const flip = () => { flipped = !flipped; card.classList.toggle("on", flipped); answers.hidden = !flipped; if (flipped && window.CSSay && !window.__fcQuiet) { try { CSSay(w.zh); } catch (e) {} } };
        card.onclick = flip;
        const answers = el("div", "fc-ans"); answers.hidden = true;
        const again = el("button", "fc-btn again", "Again"), got = el("button", "fc-btn got", "Got it");
        const grade = ok => {
          const st = box(), s = st[w.zh] || { b: 0 };
          s.b = ok ? Math.min(5, (s.b || 0) + 1) : 1; const d = new Date(); d.setDate(d.getDate() + GAP[s.b]); s.due = day(d); st[w.zh] = s; ls.set("cards", st);
          Streak.touch(); queue.shift();
          if (ok) { done++; right++; } else queue.push(w);
          next();
        };
        again.onclick = () => grade(false); got.onclick = () => grade(true);
        answers.append(again, got);
        stage.append(card); if (snd) stage.append(snd); if (window.CSSpeak) stage.append(CSSpeak.widget(w.zh, w.py)); stage.append(answers);
      }
      function finish() {
        head.innerHTML = ""; stage.innerHTML = "";
        const c = el("div", "cheer yes"); c.append(el("span", "pnd"), el("span", null, "太好了！ Session finished. " + (Streak.get() ? "🔥 " + Streak.get() + "-day streak" : "")));
        stage.append(c);
        const more = el("button", "primarybtn fc-go", "Back to flashcards"); more.onclick = home; stage.append(more);
      }
      next();
    }
    home();
    return root;
  }
  window.CSFlash = { render };
  window.CSStreak = Streak;
})();
