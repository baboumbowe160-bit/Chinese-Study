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

  function row(w, n) {
    const b = B(), r = b.el("div", "u-line h2row"), t = b.el("div", "u-txt");
    const top = b.el("div", "u-zh", w.zh);
    if (TAGS[w.tag]) { const g = b.el("span", "h2tag", TAGS[w.tag][0]); g.title = TAGS[w.tag][1]; top.append(" ", g); }
    const sub = b.el("div", "u-py", w.py + (w.pos ? "  ·  " + w.pos : ""));
    t.append(top, sub, b.el("div", "u-en", w.en));
    const wr = b.el("button", "nu-ch", "✍ write");
    wr.onclick = e => { e.stopPropagation(); if (window.CSTab) CSTab("p"); setTimeout(() => window.CSWrite && CSWrite.open(n ? "K" + n : "KS", w.zh), 30); };
    r.append(t, wr, b.sayBtn(btn => say(w.zh, btn), "Listen: " + w.zh));
    return r;
  }

  function lessonPage(n) {
    const b = B(), p = b.$("bpane"); p.innerHTML = ""; window.scrollTo && window.scrollTo(0, 0);
    p.append(b.header("HSK 2 · Lesson " + n, "二"));
    const L = HSK2[n], P = passed();
    const back = b.el("button", "ghost", "‹ All 15 lessons"); back.onclick = () => page();
    p.append(back);
    const c = b.el("div", "b-card"); c.append(b.el("h3", null, "Lesson " + n + " · " + L.zh));
    c.append(b.el("p", "hint", L.en + "  ·  Textbook p. " + PAGES[n - 1] + "  ·  " + L.words.length + " words"));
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
    p.append(c);
    p.append(quiz(L.words));
    const nav = b.el("div", "nu-exs");
    if (n > 1) { const x = b.el("button", "nu-ch", "‹ Lesson " + (n - 1)); x.onclick = () => lessonPage(n - 1); nav.append(x); }
    if (n < 15) { const x = b.el("button", "nu-ch", "Lesson " + (n + 1) + " ›"); x.onclick = () => lessonPage(n + 1); nav.append(x); }
    p.append(nav);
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
