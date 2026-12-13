/* HSK 2 book page for the Learn tab (data: hsk2-data.js; helpers: window.CSB from basics.js) */
(function () {
  "use strict";
  const B = () => window.CSB;
  const say = (zh, btn) => (window.CSSay ? CSSay(zh, btn) : null);
  const PAGES = [1, 9, 17, 25, 33, 41, 49, 57, 65, 73, 81, 89, 97, 105, 113];
  const TAGS = { s: ["★", "Beyond the HSK 2 list – the book adds it"], c: ["🔗", "Made from characters you already know"] };
  const passed = () => { try { return new Set(JSON.parse(localStorage.getItem("passed") || "[]")); } catch (e) { return new Set(); } };
  const doneWord = (w, P) => { const cs = [...w].filter(c => /[㐀-鿿]/.test(c)); return cs.length > 0 && cs.every(c => P.has(c)); };
  let view = "lessons";

  function row(w, n, no) {
    const b = B(), r = b.el("div", "u-line h2row"), t = b.el("div", "u-txt");
    const top = b.el("div", "u-zh", (no ? no + ". " : "") + w.zh);
    if (TAGS[w.tag]) { const g = b.el("span", "h2tag", TAGS[w.tag][0]); g.title = TAGS[w.tag][1]; top.append(" ", g); }
    const sub = b.el("div", "u-py", w.py + (w.pos ? "  ·  " + w.pos : ""));
    t.append(top, sub, b.el("div", "u-en", w.en));
    const wr = b.el("button", "nu-ch", "✍ write");
    wr.onclick = e => { e.stopPropagation(); if (window.CSTab) CSTab("p"); setTimeout(() => window.CSWrite && CSWrite.open(n ? "K" + n : "KS", w.zh), 30); };
    r.append(t, wr, b.sayBtn(btn => say(w.zh, btn), "Listen: " + w.zh));
    return r;
  }

  const pref = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch (e) { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} };
  function applyPrefs(root) { root.classList.toggle("nopy", !pref("h2py", true)); root.classList.toggle("noen", !pref("h2en", true)); }

  function lineRow(l) {
    const b = B(), r = b.el("div", "h2line"), sp = b.el("span", "h2sp " + l.sp, l.sp), t = b.el("div", "u-txt");
    t.append(b.el("div", "u-zh", l.zh), b.el("div", "u-py", l.py), b.el("div", "u-en", l.en));
    r.append(sp, t, b.sayBtn(btn => say(l.zh, btn), "Listen"));
    return r;
  }
  function dialogueCard(n, d, P) {
    const b = B(), c = b.el("div", "b-card h2dlg");
    const h = b.el("h3", null, "Text " + d.no + " · " + d.title_zh); h.append(b.el("small", "h2sub", "  " + d.title_en)); c.append(h);
    d.lines.forEach(l => c.append(lineRow(l)));
    const all = b.el("button", "ghost", "▶ Play the conversation"); let on = false;
    all.onclick = async () => {
      if (on) { on = false; return; } on = true; all.textContent = "■ Stop";
      const rows = c.querySelectorAll(".h2line");
      for (let i = 0; i < d.lines.length && on && all.isConnected; i++) { rows[i].classList.add("hl"); const t0 = Date.now(); await say(d.lines[i].zh, rows[i].querySelector(".say")); await new Promise(r => setTimeout(r, Math.max(700, 600 + d.lines[i].zh.length * 140 - (Date.now() - t0)))); rows[i].classList.remove("hl"); }
      on = false; all.textContent = "▶ Play the conversation";
    };
    c.append(all);
    if (d.new_words && d.new_words.length) {
      const nw = b.el("div", "h2nw"); nw.append(b.el("h4", null, "New words"));
      d.new_words.forEach(w => nw.append(row({ zh: w.zh, py: w.py, en: w.en, pos: w.pos, tag: w.star ? "s" : "" }, n, w.no)));
      c.append(nw);
    }
    if (d.proper_nouns && d.proper_nouns.length) {
      const pn = b.el("div", "h2nw"); pn.append(b.el("h4", null, "Proper nouns"));
      d.proper_nouns.forEach(w => pn.append(row({ zh: w.zh, py: w.py, en: w.en, pos: "", tag: "" }, 0)));
      c.append(pn);
    }
    return c;
  }
  const hasZh = s => /[㐀-鿿]/.test(s);
  function noteCard(nt) {
    const b = B(), c = b.el("div", "b-card h2note");
    const h = b.el("h3", null, "Note " + nt.no + " · " + nt.title_zh); h.append(b.el("small", "h2sub", "  " + nt.title_en)); c.append(h);
    if (nt.simple) { const s = b.el("div", "nu-tip"); s.innerHTML = "<b>In simple words:</b> "; s.append(document.createTextNode(nt.simple)); c.append(s); }
    if (nt.pattern) { const p = b.el("div", "h2pat"); p.textContent = nt.pattern; c.append(p); }
    (nt.explain || []).forEach(t => { const en = t.replace(/^[^A-Za-z]*(?=[A-Z"'“])/, ""); c.append(b.el("p", "h2exp", hasZh(t) && en !== t ? en : t)); });
    if (nt.examples && nt.examples.length) {
      c.append(b.el("h4", null, "Examples"));
      nt.examples.forEach((e, i) => {
        const r = b.el("div", "u-line"), t = b.el("div", "u-txt");
        t.append(b.el("div", "u-zh", e.zh), b.el("div", "u-py", e.py), b.el("div", "u-en", e.en));
        const clean = e.zh.replace(/^[AB]:\s*/, "").replace(/\s+[AB]:\s*/g, "，");
        r.append(t, b.sayBtn(btn => say(clean, btn), "Listen")); c.append(r);
      });
    }
    return c;
  }
  function extraCards(ex) {
    const b = B(), box = b.el("div");
    (ex || []).forEach(x => {
      const sec = x.section || x.type || "More";
      const title = x.title || [x.title_zh, x.title_en].filter(Boolean).join(" · ");
      const body = [];
      [x.content, x.text, x.text_zh].forEach(t => { if (t) String(t).split(/\n+/).forEach(p => body.push(p)); });
      if (!body.length && !(x.examples || x.radicals) && !(sec === "Application" && x.title_en)) return;   // nothing to show
      const d = b.el("details", "b-card h2extra"), s = b.el("summary"); s.textContent = (sec === "Characters" ? "Characters" : sec === "Pronunciation" ? "Pronunciation" : sec === "Culture" ? "Culture" : sec === "Application" ? "Practice idea" : sec) + (title ? " · " + title : ""); d.append(s);
      if (sec === "Application" && x.title_en && !body.length) d.append(b.el("p", "h2exp", x.title_en));
      body.forEach(p => d.append(b.el("p", "h2exp", p)));
      (x.examples || []).forEach(e => {
        const r = b.el("div", "u-line"), t = b.el("div", "u-txt");
        t.append(b.el("div", "u-zh", e.zh), b.el("div", "u-py", e.py || ""), b.el("div", "u-en", e.note || e.en || ""));
        r.append(t, b.sayBtn(btn => say(e.zh, btn), "Listen")); d.append(r);
      });
      (x.radicals || []).forEach(rd => {
        d.append(b.el("h4", null, "Radical " + rd.radical)); d.append(b.el("p", "h2exp", rd.explain || ""));
        (rd.chars || []).forEach(c => d.append(row({ zh: c.zh, py: c.py, en: c.en, pos: "", tag: "" }, 0)));
      });
      box.append(d);
    });
    return box;
  }

  function lessonPage(n) {
    const b = B(), p = b.$("bpane"); p.innerHTML = ""; window.scrollTo && window.scrollTo(0, 0);
    p.append(b.header("HSK 2 · Lesson " + n, "二"));
    const L = HSK2[n], P = passed(), D = window.HSK2L && HSK2L[n];
    const back = b.el("button", "ghost", "‹ All 15 lessons"); back.onclick = () => page();
    p.append(back);
    const root = b.el("div", "h2root"); p.append(root);
    const head = b.el("div", "b-card h2head");
    head.append(b.el("div", "h2big", L.zh));
    if (D) head.append(b.el("div", "u-py", D.title_py));
    head.append(b.el("div", "u-en", L.en + "  ·  Textbook p. " + PAGES[n - 1]));
    const tg = b.el("div", "nu-exs");
    [["h2py", "Show pinyin"], ["h2en", "Show English"]].forEach(([k, t]) => {
      const x = b.el("button", "nu-ch" + (pref(k, true) ? " h2on" : ""), t);
      x.onclick = () => { setPref(k, !pref(k, true)); x.classList.toggle("h2on", pref(k, true)); applyPrefs(root); };
      tg.append(x);
    });
    head.append(tg);
    const jump = b.el("div", "nu-exs");
    [["Text", ".h2dlg"], ["Grammar notes", ".h2note"], ["All words", ".h2allw"], ["Quiz", ".h2quiz"]].forEach(([t, sel]) => { const x = b.el("button", "nu-ch", t + " ↓"); x.onclick = () => { const e = root.querySelector(sel); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }; jump.append(x); });
    head.append(jump); root.append(head);
    if (D) {
      D.dialogues.forEach(d => root.append(dialogueCard(n, d, P)));
      if (D.notes && D.notes.length) { const g = b.el("h2", "h2sec", "Grammar and usage notes"); root.append(g); D.notes.forEach(nt => root.append(noteCard(nt))); }
      if (D.extra && D.extra.length) { root.append(b.el("h2", "h2sec", "Pronunciation, characters and more")); root.append(extraCards(D.extra)); }
    } else root.append(b.el("p", "hint", "The full text and notes for this lesson are coming soon. The words are below."));
    const c = b.el("div", "b-card h2allw"); c.append(b.el("h3", null, "All the words of this lesson"));
    c.append(b.el("p", "hint", L.words.length + " words, with the book's own pinyin and meanings."));
    const all = b.el("button", "ghost", "▶ Play all words"); let on = false;
    all.onclick = async () => {
      if (on) { on = false; return; } on = true; all.textContent = "■ Stop";
      const rows = c.querySelectorAll(".h2row");
      for (let i = 0; i < L.words.length && on && all.isConnected; i++) { rows[i].classList.add("hl"); const t0 = Date.now(); await say(L.words[i].zh, rows[i].querySelector(".say")); await new Promise(r => setTimeout(r, Math.max(800, 1400 - (Date.now() - t0)))); rows[i].classList.remove("hl"); }
      on = false; all.textContent = "▶ Play all words";
    };
    c.append(all);
    L.words.forEach(w => { const r = row(w, n); if (doneWord(w.zh, P)) r.classList.add("h2done"); c.append(r); });
    c.append(b.el("p", "hint", "★ = beyond the HSK 2 list, added by the book.  🔗 = made from characters you already know.  Green = you have passed this word in the writing practice."));
    root.append(c);
    const q = quiz(L.words); q.classList.add("h2quiz"); root.append(q);
    const nav = b.el("div", "nu-exs");
    if (n > 1) { const x = b.el("button", "nu-ch", "‹ Lesson " + (n - 1)); x.onclick = () => lessonPage(n - 1); nav.append(x); }
    if (n < 15) { const x = b.el("button", "nu-ch", "Lesson " + (n + 1) + " ›"); x.onclick = () => lessonPage(n + 1); nav.append(x); }
    root.append(nav);
    applyPrefs(root);
  }

  function quiz(words) {
    const b = B(), c = b.el("div", "b-card"); c.append(b.el("h3", null, "Quick quiz"));
    c.append(b.el("p", "hint", "Choose the right meaning. Tap the speaker to hear the word."));
    const box = b.el("div", "h2q"), score = b.el("div", "nu-score"); let right = 0, tot = 0;
    function next() {
      box.innerHTML = ""; const w = words[Math.floor(Math.random() * words.length)];
      const pool = words.filter(x => x.en !== w.en); const opts = [w];
      while (opts.length < Math.min(4, words.length) && pool.length) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      opts.sort(() => Math.random() - 0.5);
      const q = b.el("div", "u-line"), t = b.el("div", "u-txt"); t.append(b.el("div", "u-zh", w.zh), b.el("div", "u-py", w.py)); q.append(t, b.sayBtn(btn => say(w.zh, btn), "Listen")); box.append(q);
      const g = b.el("div", "h2opts"); let done = false;
      opts.forEach(o => {
        const bt = b.el("button", "nu-ch h2opt", o.en);
        bt.onclick = () => {
          if (done) return; done = true; tot++; const ok = o === w; if (ok) right++;
          bt.classList.add(ok ? "ok" : "no"); if (!ok) [...g.children].find(x => x.textContent === w.en).classList.add("ok");
          score.textContent = "Score: " + right + " / " + tot;
          const nx = b.el("button", "ghost", "Next ›"); nx.onclick = next; box.append(nx);
        };
        g.append(bt);
      });
      box.append(g);
    }
    c.append(box, score); next(); return c;
  }

  function listPage() {
    const b = B(), p = b.$("bpane"), P = passed();
    const all = []; for (let n = 1; n <= 15; n++) HSK2[n].words.forEach(w => all.push([w, n])); HSK2.S.forEach(w => all.push([w, 0]));
    const key = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s/g, "");
    all.sort((a, c) => key(a[0].py).localeCompare(key(c[0].py)));
    const card = b.el("div", "b-card"); card.append(b.el("h3", null, "All " + all.length + " words, A–Z"));
    const f = b.el("input"); f.type = "text"; f.placeholder = "Search Chinese, pinyin or English"; f.className = "h2find"; f.autocomplete = "off";
    const list = b.el("div"); card.append(f, list);
    function draw() {
      const q = key(f.value), raw = f.value.trim().toLowerCase(); list.innerHTML = "";
      all.filter(([w]) => !raw || w.zh.includes(raw) || key(w.py).includes(q) || w.en.toLowerCase().includes(raw)).slice(0, 80).forEach(([w, n]) => {
        const r = row(w, n); const lab = b.el("div", "u-en", n ? "Lesson " + n : "Supplementary"); r.firstChild.append(lab); if (doneWord(w.zh, P)) r.classList.add("h2done"); list.append(r);
      });
    }
    f.addEventListener("input", draw); draw(); return card;
  }

  function page() {
    const b = B(), p = b.$("bpane"); p.innerHTML = ""; prep();
    p.append(b.header("HSK 2 book", "二"));
    const P = passed();
    const intro = b.el("div", "b-card");
    intro.innerHTML = "<p><b>HSK Standard Course 2</b> – the words of all 15 lessons, with the book's own pinyin and meanings. Tap a lesson, listen to each word, write it, then try the quiz.</p>";
    p.append(intro);
    const tabs = b.el("div", "nu-exs");
    [["lessons", "Lessons 1–15"], ["az", "All words A–Z"]].forEach(([k, t]) => { const x = b.el("button", "nu-ch" + (view === k ? " h2on" : ""), t); x.onclick = () => { view = k; page(); }; tabs.append(x); });
    p.append(tabs);
    if (view === "az") { p.append(listPage()); return; }
    const g = b.el("div", "h2grid");
    for (let n = 1; n <= 15; n++) {
      const L = HSK2[n], dn = L.words.filter(w => doneWord(w.zh, P)).length;
      const t = b.el("button", "h2lesson"); t.innerHTML = "<span class='h2n'></span><span class='h2t'></span><small></small><i><u></u></i>";
      t.querySelector(".h2n").textContent = n; t.querySelector(".h2t").textContent = L.zh;
      t.querySelector("small").textContent = L.en + " · " + L.words.length + " words";
      t.querySelector("u").style.width = Math.round(dn / L.words.length * 100) + "%";
      t.onclick = () => lessonPage(n); g.append(t);
    }
    p.append(g);
    const sc = b.el("div", "b-card"); sc.append(b.el("h3", null, "Supplementary vocabulary"));
    sc.append(b.el("p", "hint", "Extra words made from characters in the book (the book lists them at the back, with no lesson number)."));
    HSK2.S.forEach(w => sc.append(row(w, 0)));
    p.append(sc);
  }
  function prep() { /* nothing to prepare */ }
  window.CSHsk2 = { page, lesson: lessonPage };
})();
