/* Home: one clear starting point. Says what to do next and gives four big buttons. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  const tab = t => window.CSTab && CSTab(t);

  const BIG = [
    ["课", "Lessons", "HSK 1 and HSK 2: the text, words and notes of every lesson.", () => tab("c")],
    ["写", "Write characters", "Pick a word, watch the strokes, trace it, then test yourself.", () => tab("p")],
    ["库", "More", "Sounds, numbers, maths, money, radicals, phrases and games.", () => tab("b")],
    ["考", "Get ready for the test", "Class dialogue, “What do you want to buy?” and describe a picture.", () => {
      const s = (window.SETS || []).find(x => x[0] === "C4"); const w = s && s[3][0];
      if (w && window.CSWrite) CSWrite.open("C4", w[0]); else tab("p");
    }],
  ];


  const LANTERN = '<svg viewBox="0 0 120 120" aria-hidden="true"><g><path d="M30 0v20" stroke="#f4d27a" stroke-width="2"/><rect x="21" y="18" width="18" height="6" rx="2" fill="#f4d27a"/><ellipse cx="30" cy="46" rx="21" ry="24" fill="#e0262d" stroke="#f4d27a" stroke-width="2"/><path d="M30 22c-9 8-9 38 0 48M30 22c9 8 9 38 0 48" fill="none" stroke="#f4d27a" stroke-opacity=".55" stroke-width="1.6"/><rect x="21" y="68" width="18" height="6" rx="2" fill="#f4d27a"/><path d="M26 74v20M30 74v26M34 74v20" stroke="#f4d27a" stroke-width="2" stroke-linecap="round"/></g><g transform="translate(58 0) scale(.78)"><path d="M30 0v20" stroke="#f4d27a" stroke-width="2"/><rect x="21" y="18" width="18" height="6" rx="2" fill="#f4d27a"/><ellipse cx="30" cy="46" rx="21" ry="24" fill="#e0262d" stroke="#f4d27a" stroke-width="2"/><path d="M30 22c-9 8-9 38 0 48M30 22c9 8 9 38 0 48" fill="none" stroke="#f4d27a" stroke-opacity=".55" stroke-width="1.6"/><rect x="21" y="68" width="18" height="6" rx="2" fill="#f4d27a"/><path d="M26 74v20M30 74v26M34 74v20" stroke="#f4d27a" stroke-width="2" stroke-linecap="round"/></g></svg>';

  function render() {
    const p = $("hpane"); if (!p) return; p.innerHTML = "";
    const A = window.CSAssign, nx = A && A.next && A.next();
    const txt = id => { const e = $(id); return e ? e.textContent : ""; };

    // hero: greeting, date and two numbers
    const hero = el("div", "hhero");
    const lan = el("div", "hlan"); lan.innerHTML = LANTERN;
    const wm = el("span", "hwm", "学"); wm.setAttribute("aria-hidden", "true");
    const who = el("button", "hwho"); who.setAttribute("aria-label", "My profile and settings");
    const seal = el("span", "hseal"); seal.append(el("span", null, "学"));
    const hello = el("span", "hhello"); hello.append(el("span", "hzh", txt("hello") || "你好！"), el("span", "hdate", (txt("today") + " " + txt("helloName")).trim()));
    who.append(seal, hello); who.onclick = () => { const b = $("profileBtn"); if (b) b.click(); };
    const stats = el("div", "hstats");
    const todo = A && A.todo ? A.todo() : 0;
    const passed = txt("count").trim();
    const c1 = el("span", "hchip"); c1.append(el("b", null, "✍"), document.createTextNode(" " + (passed || "Start practising")));
    const c2 = el("span", "hchip"); c2.append(el("b", null, "📚"), document.createTextNode(" " + (todo ? todo + " homework to do" : "Homework done")));
    stats.append(c1, c2);
    const sk = window.CSStreak ? CSStreak.get() : 0;
    if (sk) { const c3 = el("span", "hchip"); c3.append(el("b", null, "🔥"), document.createTextNode(" " + sk + "-day streak")); stats.append(c3); }
    hero.append(wm, lan, who, stats);
    p.append(hero);

    // next homework, overlapping the hero
    const hw = el("button", "hnext");
    if (nx) {
      const [d, t] = A.frac(nx), pct = t ? Math.round(100 * d / t) : 0;
      hw.append(el("span", "hnl", "Your next homework"), el("b", null, nx.title), el("span", "hns", A.courseName(nx.course)));
      const bar = el("span", "hbar"); const fill = el("i"); fill.style.width = pct + "%"; bar.append(fill);
      hw.append(bar, el("span", "hbt", t ? d + " of " + t + " done" : "Not started"), el("span", "hgo", "Open it  ›"));
      hw.onclick = () => A.open(nx.id);
    } else {
      hw.append(el("span", "hnl", "Homework"), el("b", null, "All done – well done! ✓"), el("span", "hgo", "See all homework  ›"));
      hw.onclick = () => tab("a");
    }
    p.append(hw);

    // four big colourful choices
    p.append(el("h3", "hsec", "What do you want to do?"));
    const g = el("div", "hgrid");
    BIG.forEach(([ch, name, sub, fn], i) => {
      const b = el("button", "hcard hc" + i);
      b.append(el("span", "hcw", ch), el("span", "hci", ch), el("span", "hct", name), el("span", "hcs", sub));
      b.onclick = fn; g.append(b);
    });
    p.append(g);

    // continue where you stopped
    const last = window.CSCourses && CSCourses.last && CSCourses.last();
    if (last && last.n) {
      const ct = el("button", "hsearch");
      ct.append(el("span", "hsi", "▶"), el("span", null, "Continue: " + (last.book === "hsk2" ? "HSK 2" : "HSK 1") + " · Lesson " + last.n), el("small", null, CSCourses.lessonTitle(last.book, last.n)));
      ct.onclick = () => CSCourses.open(last.book, last.n);
      p.append(ct);
    }

    // flashcards
    const fc = el("button", "hsearch");
    fc.append(el("span", "hsi", "🃏"), el("span", null, "Flashcards"), el("small", null, "10 words a day · HSK 1 and 2"));
    fc.onclick = () => { if (window.CSCourses && CSCourses.cards) CSCourses.cards(); tab("c"); };
    p.append(fc);

    // search
    const sr = el("button", "hsearch");
    sr.append(el("span", "hsi", "🔎"), el("span", null, "Look up a word"), el("small", null, "Chinese, pinyin or English"));
    sr.onclick = () => { tab("p"); setTimeout(() => { const q = $("q"); if (q) { q.scrollIntoView({ block: "center" }); q.focus(); } }, 60); };
    p.append(sr);

    // short guide for new users
    const hide = store.get("homeGuideHide", false);
    const d = el("details", "hguide"); d.open = !hide;
    d.append(el("summary", null, "New here? How to use this app"));
    const ol = el("ol");
    [["Home", "shows your next homework and the main things to do."],
     ["Lessons", "has every lesson of HSK 1 and HSK 2: text, words, grammar notes, practice from the book, a quiz, and flashcards."],
     ["Write", "is where you watch, trace and test a word. Choose a lesson, then a word."],
     ["Homework", "has every assignment from class. Open one, practise the words, then tick them off."],
     ["More", "has sounds, numbers, maths, money, radicals, phrases, games and more."]].forEach(([b, t]) => { const li = el("li"); li.append(el("b", null, b + " "), document.createTextNode(t)); ol.append(li); });
    d.append(ol);
    const ok = el("button", "ghost", "Got it – hide this"); ok.onclick = () => { store.set("homeGuideHide", true); d.open = false; ok.hidden = true; };
    if (!hide) d.append(ok);
    d.addEventListener("toggle", () => { if (!d.open) store.set("homeGuideHide", true); });
    p.append(d);
  }
  window.CSHome = { render };
  if ($("paneH") && !$("paneH").hidden) render();   // the app opens on Home before this file has loaded
})();
