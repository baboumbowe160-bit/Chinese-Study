/* Courses tab: HSK 1 and HSK 2, lesson by lesson (text, words, notes, quiz, write) + a word finder.
   Data: SETS (HSK 1 lessons "1".."15"), HSK2 / HSK2L (HSK 2), helpers from window.CSB (basics.js). */
(function () {
  "use strict";
  const B = () => window.CSB;
  const say = (zh, btn) => (window.CSSay ? CSSay(zh, btn) : null);
  const PAGES2 = [1, 9, 17, 25, 33, 41, 49, 57, 65, 73, 81, 89, 97, 105, 113];
  const TAGS = { s: ["★", "Beyond the HSK 2 list – the book adds it"], c: ["🔗", "Made from characters you already know"] };
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const passed = () => new Set(ls.get("passed", []));
  const doneWord = (w, P) => { const cs = [...w].filter(c => /[㐀-鿿]/.test(c)); return cs.length > 0 && cs.every(c => P.has(c)); };
  const pref = (k, d) => ls.get(k, d);
  const hasZh = s => /[㐀-鿿]/.test(s);
  function applyPrefs(root) { root.classList.toggle("nopy", !pref("h2py", true)); root.classList.toggle("noen", !pref("h2en", true)); }

  /* ---------- data per book ---------- */
  function lessonData(book, n) {
    if (book === "hsk1") {
      const s = (window.SETS || []).find(x => x[0] === String(n)); if (!s) return null;
      return { id: String(n), zh: s[1], en: s[2], words: s[3].map(w => ({ zh: w[0], py: w[1], en: w[2], pos: "", tag: "" })), text: window.HSK1L && HSK1L[n] };
    }
    const L = window.HSK2 && HSK2[n]; if (!L) return null;
    return { id: "K" + n, zh: L.zh, en: L.en, words: L.words, page: PAGES2[n - 1], text: window.HSK2L && HSK2L[n] };
  }
  const BOOKS = { hsk1: { name: "HSK 1", sub: "Standard Course 1 · 15 lessons" }, hsk2: { name: "HSK 2", sub: "Standard Course 2 · 15 lessons" } };

  /* ---------- reusable pieces ---------- */
  function row(w, setId, no) {
    const b = B(), r = b.el("div", "u-line h2row"), t = b.el("div", "u-txt");
    const top = b.el("div", "u-zh", (no ? no + ". " : "") + w.zh);
    if (TAGS[w.tag]) { const g = b.el("span", "h2tag", TAGS[w.tag][0]); g.title = TAGS[w.tag][1]; top.append(" ", g); }
    t.append(top, b.el("div", "u-py", w.py + (w.pos ? "  ·  " + w.pos : "")), b.el("div", "u-en", w.en));
    r.append(t);
    if (setId) { const wr = b.el("button", "nu-ch", "✍ write"); wr.onclick = e => { e.stopPropagation(); if (window.CSTab) CSTab("p"); setTimeout(() => window.CSWrite && CSWrite.open(setId, w.zh), 30); }; r.append(wr); }
    r.append(b.sayBtn(btn => say(w.zh, btn), "Listen: " + w.zh));
    if (window.CSSpeak && !/[A-Za-z0-9]/.test(w.zh) && w.zh.length <= 6) { const sw = CSSpeak.widget(w.zh, w.py, null, true); t.append(sw.querySelector(".sp-out")); r.append(sw); }
    return r;
  }
  function lineRow(l) {
    const b = B(), r = b.el("div", "h2line"), sp = b.el("span", "h2sp " + l.sp, l.sp), t = b.el("div", "u-txt");
    t.append(b.el("div", "u-zh", l.zh), b.el("div", "u-py", l.py), b.el("div", "u-en", l.en));
    r.append(sp, t, b.sayBtn(btn => say(l.zh, btn), "Listen"));
    return r;
  }
  function dialogueCard(n, d, P, setId) {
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
      d.new_words.forEach(w => nw.append(row({ zh: w.zh, py: w.py, en: w.en, pos: w.pos, tag: w.star ? "s" : "" }, setId || ("K" + n), w.no)));
      c.append(nw);
    }
    if (d.proper_nouns && d.proper_nouns.length) {
      const pn = b.el("div", "h2nw"); pn.append(b.el("h4", null, "Proper nouns"));
      d.proper_nouns.forEach(w => pn.append(row({ zh: w.zh, py: w.py, en: w.en, pos: "", tag: "" }, null)));
      c.append(pn);
    }
    return c;
  }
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
        (rd.chars || []).forEach(c => d.append(row({ zh: c.zh, py: c.py, en: c.en, pos: "", tag: "" }, null)));
      });
      box.append(d);
    });
    return box;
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
          const YES = ["太好了！ Great!", "对了！ Correct!", "真棒！ Well done!", "很好！ Very good!"], NO = ["没关系！ Never mind, try the next one.", "加油！ Keep going!"];
          const say2 = ok ? (right % 5 === 0 ? "你真棒！ " + right + " right!" : YES[tot % YES.length]) : NO[tot % NO.length];
          const ch = b.el("div", "cheer " + (ok ? "yes" : "no")); ch.append(b.el("span", "pnd"), b.el("span", null, say2)); box.append(ch);
          const nx = b.el("button", "ghost", "Next ›"); nx.onclick = next; box.append(nx);
        };
        g.append(bt);
      });
      box.append(g);
    }
    c.append(box, score); next(); return c;
  }


  /* ---------- state ---------- */
  let st = { book: ls.get("courseTab", ls.get("courseBook", "hsk1")), n: 0, sec: null, view: "list" };
  { const cv = ls.get("courseView", null); if (cv && cv.n) st = { book: cv.book, n: cv.n, sec: cv.sec || null, view: "lesson" }; }
  const pane = () => B().$("cpane");

  function top(title, sub) {
    const b = B(), h = b.el("div", "b-intro"); h.append(b.el("h2", null, title)); if (sub) h.append(b.el("p", null, sub)); return h;
  }

  /* ---------- course list ---------- */
  let lTok = null;
  function list() {
    if (st.view === "lesson" && lTok && window.CSNav && !CSNav.restoring) { const t = lTok; lTok = null; if (CSNav.done(t)) return; }
    lTok = null; ls.set("courseView", null);
    const b = B(), p = pane(); p.innerHTML = ""; st.view = "list"; window.scrollTo && window.scrollTo(0, 0);
    p.append(top("Courses", "Pick a book, then a lesson. Each lesson has everything in one place."));
    const tabs = b.el("div", "crs-seg");
    [["hsk1", "HSK 1"], ["hsk2", "HSK 2"], ["cards", "Cards"], ["find", "Find"]].forEach(([k, t]) => { const x = b.el("button", "crs-segb" + (st.book === k ? " on" : ""), t); x.onclick = () => { st.book = k; if (k !== "find" && k !== "cards") ls.set("courseBook", k); ls.set("courseTab", k); list(); }; tabs.append(x); });
    p.append(tabs);
    if (st.book === "find") { p.append(finder()); return; }
    if (st.book === "cards") { p.append(window.CSFlash ? CSFlash.render() : b.el("p", "hint", "Flashcards are not available.")); return; }
    const bk = BOOKS[st.book], P = passed();
    p.append(b.el("p", "hint", bk.sub + (st.book === "hsk2" || window.HSK1L ? " · text, words, grammar notes, quiz" : " · words, quiz, writing")));
    const g = b.el("div", "h2grid");
    for (let n = 1; n <= 15; n++) {
      const L = lessonData(st.book, n); if (!L) continue;
      const dn = L.words.filter(w => doneWord(w.zh, P)).length;
      const t = b.el("button", "h2lesson"); t.innerHTML = "<span class='h2n'></span><span class='h2t'></span><small></small><i><u></u></i>";
      t.querySelector(".h2n").textContent = n; t.querySelector(".h2t").textContent = L.zh;
      t.querySelector("small").textContent = L.en + " · " + L.words.length + " words";
      t.querySelector("u").style.width = Math.round(dn / Math.max(1, L.words.length) * 100) + "%";
      t.onclick = () => lesson(st.book, n); g.append(t);
    }
    p.append(g);
  }

  /* ---------- one lesson ---------- */
  function lesson(book, n, sec) {
    const b = B(), L = lessonData(book, n); if (!L) return list();
    st = { book, n, view: "lesson", sec: sec || (L.text ? "text" : "words") };
    ls.set("courseBook", book); ls.set("lastLesson", { book, n }); ls.set("courseView", { book, n, sec: st.sec });
    if (!lTok && window.CSNav && !CSNav.restoring) lTok = CSNav.push(() => { lTok = null; list(); }, "lesson");
    const p = pane(); p.innerHTML = ""; window.scrollTo && window.scrollTo(0, 0);
    const back = b.el("button", "crs-back", "‹ " + BOOKS[book].name + " lessons"); back.onclick = list; p.append(back);
    const root = b.el("div", "h2root"); p.append(root);
    const head = b.el("div", "b-card h2head");
    head.append(b.el("div", "crs-kick", BOOKS[book].name + " · Lesson " + n + (L.page ? " · Textbook p. " + L.page : "")));
    head.append(b.el("div", "h2big", L.zh));
    if (L.text) head.append(b.el("div", "u-py", L.text.title_py));
    head.append(b.el("div", "u-en", L.en));
    const tg = b.el("div", "nu-exs");
    [["h2py", "Pinyin"], ["h2en", "English"]].forEach(([k, t]) => { const x = b.el("button", "nu-ch" + (pref(k, true) ? " h2on" : ""), t); x.title = "Show or hide " + t; x.onclick = () => { ls.set(k, !pref(k, true)); x.classList.toggle("h2on", pref(k, true)); applyPrefs(root); }; tg.append(x); });
    if (L.text) head.append(tg);
    root.append(head);
    const exSet = book === "hsk1" ? "HSK1EX" : "HSK2EX", hasEx = window.CSPractice && CSPractice.has(exSet, n);
    const secs = L.text ? [["text", "Text"], ["words", "Words"], ["notes", "Notes"]].concat(hasEx ? [["practice", "Practice"]] : [], [["quiz", "Quiz"], ["write", "Write"]]) : [["words", "Words"], ["quiz", "Quiz"], ["write", "Write"]];
    const bar = b.el("div", "crs-tabs"), body = b.el("div", "crs-body");
    function show(k) {
      st.sec = k; ls.set("courseView", { book, n, sec: k }); body.innerHTML = ""; [...bar.children].forEach(x => x.classList.toggle("on", x.dataset.k === k));
      const P = passed();
      if (k === "text") L.text.dialogues.forEach(d => body.append(dialogueCard(n, d, P, L.id)));
      else if (k === "words") body.append(wordsCard(L, P));
      else if (k === "notes") {
        const D = L.text; if (D.notes && D.notes.length) D.notes.forEach(nt => body.append(noteCard(nt)));
        if (D.extra && D.extra.length) { body.append(b.el("h2", "h2sec", "Pronunciation, characters and more")); body.append(extraCards(D.extra)); }
      } else if (k === "quiz") { const q = quiz(L.words); q.classList.add("h2quiz"); body.append(q); }
      else if (k === "practice") body.append(CSPractice.render(book + n, window[exSet][n]));
      else if (k === "write") body.append(writeCard(L));
      applyPrefs(root);
      if (bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: "start" });
    }
    secs.forEach(([k, t]) => { const x = b.el("button", "crs-tab", t); x.dataset.k = k; x.onclick = () => show(k); bar.append(x); });
    root.append(bar, body);
    const nav = b.el("div", "nu-exs");
    if (n > 1) { const x = b.el("button", "nu-ch", "‹ Lesson " + (n - 1)); x.onclick = () => lesson(book, n - 1, st.sec); nav.append(x); }
    if (n < 15) { const x = b.el("button", "nu-ch", "Lesson " + (n + 1) + " ›"); x.onclick = () => lesson(book, n + 1, st.sec); nav.append(x); }
    root.append(nav);
    show(st.sec);
  }

  function wordsCard(L, P) {
    const b = B(), c = b.el("div", "b-card h2allw"); c.append(b.el("h3", null, "Words of this lesson"));
    c.append(b.el("p", "hint", L.words.length + " words. Tap 🔊 to listen, ✍ to write."));
    const all = b.el("button", "ghost", "▶ Play all words"); let on = false;
    all.onclick = async () => {
      if (on) { on = false; return; } on = true; all.textContent = "■ Stop";
      const rows = c.querySelectorAll(".h2row");
      for (let i = 0; i < L.words.length && on && all.isConnected; i++) { rows[i].classList.add("hl"); const t0 = Date.now(); await say(L.words[i].zh, rows[i].querySelector(".say")); await new Promise(r => setTimeout(r, Math.max(800, 1400 - (Date.now() - t0)))); rows[i].classList.remove("hl"); }
      on = false; all.textContent = "▶ Play all words";
    };
    c.append(all);
    L.words.forEach(w => { const r = row(w, L.id); if (doneWord(w.zh, P)) r.classList.add("h2done"); c.append(r); });
    if (st.book === "hsk2") c.append(b.el("p", "hint", "★ = beyond the HSK 2 list, added by the book.  🔗 = made from characters you already know.  Green = passed in the writing practice."));
    return c;
  }

  function writeCard(L) {
    const b = B(), c = b.el("div", "b-card"); c.append(b.el("h3", null, "Write this lesson"));
    c.append(b.el("p", null, "Watch the stroke order, trace it with your finger, then test yourself. Pick a word to start:"));
    const go = b.el("button", "primarybtn", "Start with " + L.words[0].zh);
    go.onclick = () => { if (window.CSTab) CSTab("p"); setTimeout(() => window.CSWrite && CSWrite.open(L.id, L.words[0].zh), 30); };
    c.append(go);
    const g = b.el("div", "nu-exs");
    L.words.forEach(w => { const x = b.el("button", "nu-ch crs-w", w.zh); x.title = w.py + " – " + w.en; x.onclick = () => { if (window.CSTab) CSTab("p"); setTimeout(() => window.CSWrite && CSWrite.open(L.id, w.zh), 30); }; g.append(x); });
    c.append(g); return c;
  }

  /* ---------- word finder (all books) ---------- */
  function finder() {
    const b = B(), P = passed(), all = [];
    for (let n = 1; n <= 15; n++) { const L = lessonData("hsk1", n); if (L) L.words.forEach(w => all.push([w, L.id, "HSK 1 · Lesson " + n])); }
    for (let n = 1; n <= 15; n++) { const L = lessonData("hsk2", n); if (L) L.words.forEach(w => all.push([w, L.id, "HSK 2 · Lesson " + n])); }
    if (window.HSK2) HSK2.S.forEach(w => all.push([w, "KS", "HSK 2 · extra"]));
    const key = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s/g, "");
    const card = b.el("div", "b-card"); card.append(b.el("h3", null, "Find a word"));
    card.append(b.el("p", "hint", "Search all " + all.length + " words of HSK 1 and HSK 2 by Chinese, pinyin or English."));
    const f = b.el("input"); f.type = "text"; f.placeholder = "e.g. 你好, nihao or hello"; f.className = "h2find"; f.autocomplete = "off";
    const out = b.el("div"); card.append(f, out);
    function draw() {
      const raw = f.value.trim().toLowerCase(), q = key(f.value); out.innerHTML = "";
      if (!raw) { out.append(b.el("p", "hint", "Type to search.")); return; }
      const hits = all.filter(([w]) => w.zh.includes(raw) || key(w.py).includes(q) || w.en.toLowerCase().includes(raw)).slice(0, 60);
      if (!hits.length) out.append(b.el("p", "hint", "No words found."));
      hits.forEach(([w, id, lab]) => { const r = row(w, id); r.firstChild.append(b.el("div", "u-en", lab)); if (doneWord(w.zh, P)) r.classList.add("h2done"); out.append(r); });
    }
    f.addEventListener("input", draw); draw(); return card;
  }

  /* ---------- entry points ---------- */
  function open(book, n, sec) {
    if (window.CSTab) CSTab("c");
    if (n) lesson(book, n, sec); else { st.book = book || st.book; list(); }
  }
  function render() { if (st.view === "lesson" && st.n) lesson(st.book, st.n, st.sec); else list(); }
  window.CSCourses = { render, open, cards: () => { st = { book: "cards", n: 0, sec: null, view: "list" }; ls.set("courseTab", "cards"); }, last: () => ls.get("lastLesson", null), lessonTitle: (book, n) => { const L = lessonData(book, n); return L ? L.zh : ""; } };
  window.CSHsk2 = { page: () => open("hsk2"), lesson: n => open("hsk2", n) };
  // reopened on Lessons (after a refresh): draw it now, this file loads after the start-up code
  if (document.body && document.body.dataset.tab === "c") try { render(); } catch (e) {}
})();
