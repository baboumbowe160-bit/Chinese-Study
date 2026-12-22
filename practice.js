/* Practice tab for a lesson: the book's exercises, checked in the app.
   Right/wrong and hints only: the answer is never shown for you.
   Data: window.HSK1EX[n] = { exercises: [ {id, type, instr, items} ] } (choose | fill | order | match). */
(function () {
  "use strict";
  const KEY = "exdone";
  const store = {
    all() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } },
    has(lk, id) { return (this.all()[lk] || []).includes(id); },
    add(lk, id) { try { const a = this.all(); (a[lk] = a[lk] || []); if (!a[lk].includes(id)) a[lk].push(id); localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} },
    reset(lk) { try { const a = this.all(); delete a[lk]; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  };
  const flat = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s。？！，、,.?!;:；：'"“”‘’…\-—_()（）]/g, "");
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const hasZh = s => /[㐀-鿿]/.test(s);

  function render(lessonKey, ex) {
    const b = window.CSB, el = b.el;
    const wrap = el("div", "px-wrap");
    const total = ex.exercises.reduce((n, e) => n + itemCount(e), 0);
    const head = el("div", "b-card px-head");
    const prog = el("div", "px-prog"), bar = el("i"); prog.append(bar);
    const count = el("div", "px-count");
    const reset = el("button", "nu-ch", "Start again");
    head.append(el("h3", null, "Practice from the book"),
      el("p", "hint", "Do each exercise. Tap or type your answer: the app says right or wrong and gives a hint. It never shows the answer, so you work it out yourself."),
      prog, count, reset);
    wrap.append(head);

    function refresh() {
      const done = ex.exercises.reduce((n, e) => n + e.items.reduce((m, _, i) => m + (store.has(lessonKey, e.id + ":" + i) ? 1 : 0), 0) , 0);
      const pct = total ? Math.round(100 * done / total) : 0;
      bar.style.width = pct + "%"; count.textContent = done + " of " + total + " done" + (done === total && total ? " · all finished 🎉" : "");
    }
    reset.onclick = () => { store.reset(lessonKey); wrap.replaceWith(render(lessonKey, ex)); };

    ex.exercises.forEach(e => {
      const card = el("div", "b-card px-card");
      card.append(el("h3", null, "Exercise " + e.id));
      card.append(el("p", "px-instr", e.instr || ""));
      const ctx = { lessonKey, e, card, refresh };
      if (e.type === "choose") e.items.forEach((it, i) => card.append(choose(ctx, it, i)));
      else if (e.type === "fill") e.items.forEach((it, i) => card.append(fill(ctx, it, i)));
      else if (e.type === "order") e.items.forEach((it, i) => card.append(order(ctx, it, i)));
      else if (e.type === "match") e.items.forEach((it, i) => card.append(match(ctx, it, i)));
      wrap.append(card);
    });
    refresh();
    return wrap;
  }
  function itemCount(e) { return e.items.length; }

  function frame(ctx, i, cls) {
    const b = window.CSB, el = b.el;
    const id = ctx.e.id + ":" + i, d = el("div", "px-item " + (cls || ""));
    const msg = el("div", "px-msg"); d.msg = msg;
    d.id = id; d.done = store.has(ctx.lessonKey, id);
    d.finish = full => {
      d.done = true; store.add(ctx.lessonKey, id); if (window.CSStreak) CSStreak.touch(); d.classList.add("ok"); ctx.refresh();
      msg.className = "px-msg yes"; msg.textContent = "✓ Right!";
      if (full && hasZh(full) && b.sayBtn) { const row = el("div", "px-full"); row.append(el("span", null, full)); row.append(b.sayBtn(btn => window.CSSay && CSSay(full, btn), "Listen")); d.append(row); }
    };
    d.wrong = hint => { msg.className = "px-msg no"; msg.textContent = "Not yet. " + (hint ? "Hint: " + hint : "Try again."); d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake"); };
    return d;
  }
  function stem(it) { return (it.q || "").replace(/_{2,}|＿+/g, "＿＿＿"); }

  function choose(ctx, it, i) {
    const el = window.CSB.el, d = frame(ctx, i, "px-choose");
    d.append(el("div", "px-q", stem(it)));
    const opts = el("div", "px-opts");
    shuffle(it.opts.map((t, k) => [t, k])).forEach(([t, k]) => {
      const x = el("button", "px-opt", t); x.dataset.k = k;
      x.onclick = () => {
        if (d.done) return;
        if (k === it.a) { x.classList.add("ok"); [...opts.children].forEach(o => o.disabled = true); d.finish(/＿＿＿/.test(stem(it)) ? stem(it).replace("＿＿＿", it.opts[it.a]) : ""); }
        else { x.classList.add("no"); x.disabled = true; d.wrong(it.hint); }
      };
      opts.append(x);
    });
    d.append(opts, d.msg);
    if (d.done) { opts.querySelector('[data-k="' + it.a + '"]').classList.add("ok"); [...opts.children].forEach(o => o.disabled = true); d.msg.className = "px-msg yes"; d.msg.textContent = "✓ Done"; d.classList.add("ok"); }
    return d;
  }

  function fill(ctx, it, i) {
    const el = window.CSB.el, d = frame(ctx, i, "px-fill");
    d.append(el("div", "px-q", stem(it)));
    const row = el("div", "px-row"), inp = el("input", "px-in"); inp.type = "text"; inp.placeholder = "Type your answer"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off");
    const go = el("button", "primarybtn px-go", "Check");
    const check = () => {
      if (d.done) return; const v = flat(inp.value); if (!v) return;
      if (it.a.some(a => flat(a) === v)) { inp.disabled = true; go.disabled = true; d.finish(/＿＿＿/.test(stem(it)) ? stem(it).replace("＿＿＿", inp.value.trim()) : ""); }
      else d.wrong(it.hint);
    };
    go.onclick = check; inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    row.append(inp, go); d.append(row, d.msg);
    if (d.done) { inp.disabled = true; go.disabled = true; inp.value = it.a[0]; d.msg.className = "px-msg yes"; d.msg.textContent = "✓ Done"; d.classList.add("ok"); }
    return d;
  }

  function order(ctx, it, i) {
    const el = window.CSB.el, d = frame(ctx, i, "px-order");
    const target = it.words.slice();
    let pool = shuffle(target.map((w, k) => ({ w, k }))); if (target.length > 1 && pool.every((p, k) => p.k === k)) pool = pool.reverse();
    const picked = [];
    const ans = el("div", "px-ans"), poolEl = el("div", "px-pool"), go = el("button", "primarybtn px-go", "Check");
    d.append(el("div", "px-q", "Put the words in order:"), ans, poolEl, go, d.msg);
    function draw() {
      ans.innerHTML = ""; poolEl.innerHTML = "";
      picked.forEach((p, n) => { const x = el("button", "px-chip on", p.w); x.onclick = () => { if (d.done) return; picked.splice(n, 1); pool.push(p); draw(); }; ans.append(x); });
      if (!picked.length) ans.append(el("span", "px-ph", "tap the words below"));
      pool.forEach((p, n) => { const x = el("button", "px-chip", p.w); x.onclick = () => { if (d.done) return; pool.splice(n, 1); picked.push(p); draw(); }; poolEl.append(x); });
    }
    go.onclick = () => {
      if (d.done) return;
      if (picked.length === target.length && picked.every((p, n) => p.w === target[n])) { go.disabled = true; [...ans.children, ...poolEl.children].forEach(c => c.disabled = true); d.finish(target.join("")); }
      else d.wrong(it.hint);
    };
    if (d.done) { picked.push(...pool.sort((a, b) => a.k - b.k)); pool = []; draw(); go.disabled = true; [...ans.children].forEach(c => c.disabled = true); d.msg.className = "px-msg yes"; d.msg.textContent = "✓ Done"; d.classList.add("ok"); }
    else draw();
    return d;
  }

  function match(ctx, it, i) {
    const el = window.CSB.el, d = frame(ctx, i, "px-match");
    const cols = el("div", "px-cols"), L = el("div", "px-col"), R = el("div", "px-col");
    const right = shuffle(it.right.map((t, k) => ({ t, k })));
    const solved = new Set(); let sel = null, wrongs = 0; const colour = n => "m" + (n % 6);
    const lb = it.left.map((t, k) => { const x = el("button", "px-m", t); x.onclick = () => { if (d.done || solved.has("L" + k)) return; lb.forEach(y => y.classList.remove("sel")); sel = k; x.classList.add("sel"); }; L.append(x); return x; });
    const rb = right.map(r => { const x = el("button", "px-m", r.t); x.onclick = () => {
      if (d.done || sel === null || solved.has("R" + r.k)) return;
      const ok = it.pairs.some(p => p[0] === sel && p[1] === r.k);
      if (ok) { const c = colour(solved.size / 2); lb[sel].classList.remove("sel"); lb[sel].classList.add("ok", c); x.classList.add("ok", c); solved.add("L" + sel); solved.add("R" + r.k); sel = null; d.msg.className = "px-msg yes"; d.msg.textContent = solved.size / 2 + " of " + it.pairs.length + " matched"; if (solved.size / 2 === it.pairs.length) d.finish(""); }
      else { wrongs++; x.classList.add("no"); setTimeout(() => x.classList.remove("no"), 500); d.wrong(wrongs >= 2 ? it.hint : ""); }
    }; R.append(x); return x; });
    cols.append(L, R); d.append(el("div", "px-q", "Tap one on the left, then its partner on the right:"), cols, d.msg);
    if (d.done) { it.pairs.forEach((p, n) => { lb[p[0]].classList.add("ok", colour(n)); rb[right.findIndex(r => r.k === p[1])].classList.add("ok", colour(n)); }); d.msg.className = "px-msg yes"; d.msg.textContent = "✓ Done"; d.classList.add("ok"); }
    return d;
  }

  window.CSPractice = { render, has: (set, n) => !!(window[set] && window[set][n] && window[set][n].exercises && window[set][n].exercises.length) };
})();
