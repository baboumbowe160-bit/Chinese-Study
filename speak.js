/* Pronunciation check: listens with the phone's speech recogniser (Chinese) and compares what it heard with the target word. */
(function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const V = "aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
  const SYL = new RegExp("(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?[" + V + "]+(?:ng(?![" + V + "])|n(?![" + V + "])|r(?![" + V + "]))?", "gi");
  const base = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const clean = s => (s || "").replace(/[\s，。！？、,.!?'’；;：:…\-—"“”()（）]/g, "");
  function syls(py) { return (py || "").replace(/['’]/g, " ").split(/\s+/).flatMap(p => p.match(SYL) || []); }

  let map = null;
  function charMap() {
    if (map) return map; map = {};
    const add = (zh, py) => {
      const c = Array.from(clean(zh)), s = syls(py);
      if (!c.length || c.length !== s.length || /[A-Za-z0-9]/.test(zh)) return;
      c.forEach((ch, i) => { (map[ch] = map[ch] || new Set()).add(s[i]); });
    };
    (window.SETS || []).forEach(set => set[3].forEach(w => add(w[0], w[1])));
    if (window.HSK2) Object.values(HSK2).forEach(l => (l.words || []).forEach(w => add(w[0] || w.zh, w[1] || w.py)));
    return map;
  }

  // compare what was heard (several guesses) with the target word
  function judge(alts, zh, py) {
    const target = clean(zh), tSyl = syls(py), m = charMap();
    if (!alts.length) return { kind: "none" };
    for (const a of alts) { if (clean(a) === target) return { kind: "ok", heard: a }; }
    // homophone: every heard character can be read as the target syllable
    for (const a of alts) {
      const c = Array.from(clean(a));
      if (c.length === tSyl.length && c.every((ch, i) => m[ch] && m[ch].has(tSyl[i]))) return { kind: "ok", heard: a };
    }
    // right sounds, wrong tone?
    for (const a of alts) {
      const c = Array.from(clean(a));
      if (c.length === tSyl.length && c.every((ch, i) => m[ch] && [...m[ch]].some(s => base(s) === base(tSyl[i])))) {
        const bad = c.map((ch, i) => [...m[ch]].some(s => s === tSyl[i]) ? -1 : i).filter(i => i >= 0);
        return { kind: "tone", heard: a, at: bad };
      }
    }
    return { kind: "off", heard: alts[0] };
  }

  function listen(cb) {
    const r = new SR(); r.lang = "zh-CN"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; const res = e.results[0], alts = []; for (let i = 0; i < res.length; i++) alts.push(res[i].transcript); cb(null, alts); };
    r.onerror = e => { if (!got) { got = true; cb(e.error || "error", []); } };
    r.onend = () => { if (!got) cb("no-speech", []); };
    try { r.start(); } catch (e) { cb("error", []); }
    return r;
  }

  const MSG = {
    "not-allowed": "The microphone is blocked. Allow it for this app in your browser settings, then try again.",
    "service-not-allowed": "The microphone is blocked. Allow it for this app in your browser settings, then try again.",
    "network": "Listening needs the internet. Connect and try again.",
    "no-speech": "I didn't hear anything. Tap the mic and speak a little louder.",
    "audio-capture": "I can't find a microphone on this device."
  };

  // widget: [🎤 Say it] button + feedback line. onResult(ok) is optional.
  function widget(zh, py, onResult, small) {
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const wrap = el("div", "sp-wrap" + (small ? " sp-small" : "")), btn = el("button", "sp-btn", small ? "🎤" : "🎤 Say it"), out = el("div", "sp-out");
    btn.type = "button"; btn.setAttribute("aria-label", "Say " + zh);
    wrap.append(btn, out);
    if (!SR) { btn.onclick = () => { out.className = "sp-out no"; out.textContent = "This browser can't listen. Open the app in Chrome on your phone."; }; return wrap; }
    btn.onclick = () => {
      if (btn.classList.contains("on")) return;
      btn.classList.add("on"); out.className = "sp-out"; out.textContent = "Listening… say it now";
      listen((err, alts) => {
        btn.classList.remove("on");
        if (err) { out.className = "sp-out no"; out.textContent = MSG[err] || "Something went wrong. Try again."; return; }
        const j = judge(alts, zh, py);
        if (j.kind === "ok") { out.className = "sp-out yes"; out.textContent = "✓ Well said! I heard " + j.heard; if (window.CSStreak && !small) { try { CSStreak.touch(); } catch (e) {} } onResult && onResult(true); }
        else if (j.kind === "tone") { out.className = "sp-out mid"; out.textContent = "Close! The sounds are right but check the tone" + (j.at.length === 1 ? " of syllable " + (j.at[0] + 1) : "") + ". I heard " + j.heard; onResult && onResult(false); }
        else if (j.kind === "off") { out.className = "sp-out no"; out.textContent = "I heard “" + j.heard + "”. Listen again and try once more."; onResult && onResult(false); }
        else { out.className = "sp-out no"; out.textContent = "I didn't catch that. Try again."; onResult && onResult(false); }
      });
    };
    return wrap;
  }

  window.CSSpeak = { widget, judge, supported: !!SR };
})();
