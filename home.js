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
    ["学", "Learn Chinese from the start", "Sounds, tones, strokes and numbers. Begin here if you are new.", () => { tab("b"); setTimeout(() => window.CSBasics && CSBasics.go("sounds"), 30); }],
    ["写", "Practise writing words", "Pick a lesson, watch each word, trace it, then test yourself.", () => tab("p")],
    ["考", "Get ready for the test", "Class dialogue, “What do you want to buy?” and describe a picture.", () => {
      const s = (window.SETS || []).find(x => x[0] === "C4"); const w = s && s[3][0];
      if (w && window.CSWrite) CSWrite.open("C4", w[0]); else tab("p");
    }],
    ["书", "Words from your book", "Every lesson's words and the workbook exercises.", () => { tab("b"); setTimeout(() => window.CSBasics && CSBasics.go("wb"), 30); }],
  ];

  function render() {
    const p = $("hpane"); if (!p) return; p.innerHTML = "";
    const intro = el("div", "b-intro");
    intro.append(el("h2", null, "What do you want to do?"));
    p.append(intro);

    // 1. the next homework
    const A = window.CSAssign, nx = A && A.next && A.next();
    const hw = el("button", "hnext");
    if (nx) {
      hw.append(el("span", "hnl", "Your next homework"), el("b", null, nx.title), el("span", "hns", A.courseName(nx.course) + " · " + A.progress(nx)), el("span", "hgo", "Open it ›"));
      hw.onclick = () => A.open(nx.id);
    } else {
      hw.append(el("span", "hnl", "Homework"), el("b", null, "All done – well done! ✓"), el("span", "hgo", "See all homework ›"));
      hw.onclick = () => tab("a");
    }
    p.append(hw);

    // 2. four big choices
    const g = el("div", "b-hub one hbig");
    BIG.forEach(([ch, name, sub, fn], i) => {
      const b = el("button", "b-tile t" + (i * 2)); b.append(el("span", "b-tch", ch), el("span", "b-tname", name), el("span", "b-tsub", sub)); b.onclick = fn; g.append(b);
    });
    p.append(g);

    // 3. a short guide for new users
    const hide = store.get("homeGuideHide", false);
    const d = el("details", "hguide"); d.open = !hide;
    d.append(el("summary", null, "New here? How to use this app"));
    const ol = el("ol");
    [["Home", "shows your next homework and the main things to do."],
     ["Homework", "has every assignment your teacher gave. Open one, practise the words, then tick them off."],
     ["Practise", "is where you watch, trace and test any word. Choose a lesson, then a word."],
     ["Learn", "has sounds, numbers, radicals, phrases, the book, games and more."]].forEach(([b, t]) => { const li = el("li"); li.append(el("b", null, b + " "), document.createTextNode(t)); ol.append(li); });
    d.append(ol);
    const ok = el("button", "ghost", "Got it – hide this"); ok.onclick = () => { store.set("homeGuideHide", true); d.open = false; ok.hidden = true; };
    if (!hide) d.append(ok);
    d.addEventListener("toggle", () => { if (!d.open) store.set("homeGuideHide", true); });
    p.append(d);

    // 4. search
    const sr = el("button", "ghost hsearch", "🔎 Look up a word (Chinese, pinyin or English)");
    sr.onclick = () => { tab("p"); setTimeout(() => { const q = $("q"); if (q) { q.scrollIntoView({ block: "center" }); q.focus(); } }, 60); };
    p.append(sr);
  }
  window.CSHome = { render };
  if ($("paneH") && !$("paneH").hidden) render();   // the app opens on Home before this file has loaded
})();
