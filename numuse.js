/* Maths and Money pages for the Learn tab (uses helpers exported by basics.js as window.CSB) */
(function () {
  "use strict";
  const B = () => window.CSB;
  const say = (zh, btn) => (window.CSSay ? CSSay(zh, btn) : null);

  // extra pinyin for characters used on these pages
  const EXTRA = { "加": "jiā", "减": "jiǎn", "乘": "chéng", "以": "yǐ", "除": "chú", "等": "děng", "于": "yú", "得": "dé", "余": "yú", "负": "fù", "点": "diǎn", "分": "fēn", "之": "zhī", "百": "bǎi", "倍": "bèi", "半": "bàn", "几": "jǐ", "是": "shì", "块": "kuài", "毛": "máo", "元": "yuán", "角": "jiǎo", "钱": "qián", "对": "duì", "错": "cuò", "不": "bù", "能": "néng", "做": "zuò", "数": "shù", "的": "de", "和": "hé", "有": "yǒu", "多": "duō", "少": "shǎo", "达": "dá", "拉": "lā", "西": "xī", "布": "bù", "图": "tú" };
  function prep() { const b = B(); Object.keys(EXTRA).forEach(k => { if (!b.NPY[k]) b.NPY[k] = EXTRA[k]; }); }
  let PYW = null;
  function words() { if (PYW) return PYW; PYW = {}; CUR.forEach(c => { PYW[c[2]] = c[3].replace(/’/g, "'"); if (c[6]) PYW[c[6][0]] = c[6][1]; }); Object.assign(PYW, { "块": "kuài", "毛": "máo", "分": "fēn", "元": "yuán", "钱": "qián", "达拉西": "dálāxī", "多少": "duōshao", "微信": "wēixìn", "支付": "zhīfù", "现金": "xiànjīn", "刷卡": "shuākǎ", "零钱": "língqián", "便宜": "piányi", "一点儿": "yìdiǎnr", "美元": "měiyuán", "转账": "zhuǎnzhàng", "汇率": "huìlǜ", "存钱": "cúnqián", "取钱": "qǔqián", "整数部分": "zhěngshù bùfen", "计算器": "jìsuànqì", "括号": "kuòhào", "答案": "dá'àn", "平方": "píngfāng", "乘以": "chéngyǐ", "除以": "chúyǐ", "等于": "děngyú", "大于": "dàyú", "小于": "xiǎoyú", "百分之": "bǎifēnzhī", "分之": "fēnzhī", "一半": "yíbàn", "两倍": "liǎng bèi", "三倍": "sān bèi", "扫你": "sǎo nǐ", "还是": "háishi", "太贵了": "tài guì le", "便宜点": "piányi diǎn", "换钱": "huànqián", "没有": "méiyǒu" }); return PYW; }
  // pinyin that knows currency names and whole words, falls back to single characters
  function py(s) {
    const W = words(), keys = Object.keys(W).sort((a, b) => b.length - a.length), out = []; let i = 0;
    while (i < s.length) {
      const k = keys.find(k => s.startsWith(k, i));
      if (k) { out.push(W[k]); i += k.length; continue; }
      out.push(B().pyOf(s.slice(i, i + 2)).split(" ").slice(0, s.slice(i, i + 1) === "一" ? 1 : 1).join(" ")); i++;
    }
    return out.join(" ");
  }

  // ---------- shared bits ----------
  function line(zh, pyin, en, extra) {
    const b = B(), r = b.el("div", "u-line"), t = b.el("div", "u-txt");
    t.append(b.el("div", "u-zh", zh), b.el("div", "u-py", pyin), b.el("div", "u-en", en));
    r.append(t, b.sayBtn(btn => say(zh, btn), "Listen: " + en));
    if (extra) extra(r);
    return r;
  }
  function card(title, intro) {
    const c = B().el("div", "b-card"); if (title) c.append(B().el("h3", null, title));
    if (intro) { const p = B().el("p"); p.innerHTML = intro; c.append(p); }
    return c;
  }
  function table(head, rows, cls) {
    const t = B().el("table", cls || "nu-tab"), th = B().el("tr");
    head.forEach(h => th.append(B().el("th", null, h))); t.append(th);
    rows.forEach(r => { const tr = B().el("tr"); r.forEach((v, i) => { const td = B().el("td"); if (v instanceof Node) td.append(v); else td.textContent = v; tr.append(td); }); t.append(tr); });
    const w = B().el("div", "nu-wrap"); w.append(t); return w;
  }
  const speak = zh => B().sayBtn(btn => say(zh, btn), "Listen: " + zh);
  const zhNum = s => { const p = B().parseNum(s); return p && !p.tooBig ? B().fullZh(p) : ""; };

  /* =================== MATHS =================== */
  function mathPage() {
    prep();
    const b = B(), p = b.$("bpane"); p.append(b.header("Maths in Chinese", "算"));
    p.append(b.el("p", "hint", "Chinese maths is just numbers + a few little words. Tap any speaker to hear it. Words marked ★ go beyond your HSK 1 book – they are for understanding, not for assignments."));

    // 1 the words
    const c1 = card("1 · The five words you need", "Every sum is built the same way: <b>number + word + number + 等于 + answer</b>.");
    const W = [["＋", "加", "jiā", "plus / add", "三加五等于八"], ["－", "减", "jiǎn", "minus / take away", "十减四等于六"], ["×", "乘以", "chéngyǐ", "times / multiplied by", "三乘以四等于十二"], ["÷", "除以", "chúyǐ", "divided by", "十二除以三等于四"], ["＝", "等于", "děngyú", "equals (also: 是)", "二加二等于四"]];
    c1.append(table(["Sign", "Chinese", "Pinyin", "Meaning", "Example"], W.map(([s, z, pn, en, ex]) => [s, z, pn, en, (() => { const d = b.el("div", "nu-ex"); d.append(b.el("span", null, ex), speak(ex)); return d; })()])));
    const more = [["大于", "dàyú", "is greater than  ( > )"], ["小于", "xiǎoyú", "is less than  ( < )"], ["不等于", "bù děngyú", "is not equal to  ( ≠ )"], ["余", "yú", "remainder (what is left over)"], ["负", "fù", "negative (负三 = −3)"], ["平方", "píngfāng", "squared (三的平方 = 3²)"]];
    c1.append(b.el("h4", null, "Also useful ★"));
    more.forEach(([z, pn, en]) => c1.append(line(z, pn, en)));
    p.append(c1);

    // 2 the four operations
    const c2 = card("2 · The four operations", "Read the sums aloud – then say them without looking.");
    [["三加五等于八。", "+"], ["十减四等于六。", "−"], ["三乘以四等于十二。", "×"], ["十二除以三等于四。", "÷"], ["一百加两百等于三百。", "+"], ["一千减五百等于五百。", "−"]].forEach(([zh]) => {
      const en = { "三加五等于八。": "3 + 5 = 8", "十减四等于六。": "10 − 4 = 6", "三乘以四等于十二。": "3 × 4 = 12", "十二除以三等于四。": "12 ÷ 3 = 4", "一百加两百等于三百。": "100 + 200 = 300", "一千减五百等于五百。": "1000 − 500 = 500" }[zh];
      c2.append(line(zh, py(zh.replace("。", "")), en));
    });
    const tip = b.el("div", "nu-tip"); tip.innerHTML = "<b>Tip:</b> 二 or 两? In a plain sum say <b>二</b> (二加二). Before a measure word or a unit like 百 千 万 亿, say <b>两</b> (两百, 两千, 两个).";
    c2.append(tip); p.append(c2);

    // 3 times table
    const c3 = card("3 · The times table: 九九乘法表", "Chinese children chant it. The rule: if the answer is <b>one digit</b>, say <b>得</b> + answer (<b>二三得六</b>). If it has two digits, just say the answer (<b>三四十二</b>). Always start with the <b>smaller</b> number. Tap any chip.");
    const g = b.el("div", "nu-mt");
    for (let a = 1; a <= 9; a++) for (let c = a; c <= 9; c++) {
      const pr = a * c; let s = b.DIG[a] + b.DIG[c] + (pr < 10 ? "得" + b.DIG[pr] : (pr === 10 ? "一十" : b.toZh(pr)));
      const ch = b.el("button", "nu-chip"); ch.innerHTML = "<small>" + a + "×" + c + "</small><b></b>"; ch.querySelector("b").textContent = s;
      ch.title = py(s); ch.onclick = () => { ch.classList.add("on"); say(s, ch); setTimeout(() => ch.classList.remove("on"), 900); };
      g.append(ch);
    }
    c3.append(g);
    const all = b.el("button", "ghost", "▶ Chant the whole table (slowly)");
    let stop = false;
    all.onclick = async () => {
      if (all.dataset.on) { stop = true; return; }
      all.dataset.on = "1"; stop = false; all.textContent = "■ Stop";
      const chips = g.querySelectorAll(".nu-chip");
      for (const ch of chips) { if (stop || !all.isConnected) break; ch.classList.add("on"); ch.scrollIntoView({ block: "nearest", behavior: "smooth" }); const t0 = Date.now(); await say(ch.querySelector("b").textContent, ch); await new Promise(r => setTimeout(r, Math.max(500, 1500 - (Date.now() - t0)))); ch.classList.remove("on"); }
      all.dataset.on = ""; all.textContent = "▶ Chant the whole table (slowly)";
    };
    c3.append(all); p.append(c3);

    // 4 fractions etc.
    const c4 = card("4 · Fractions, percent, decimals, “times”", "Chinese says the <b>bottom first</b>: ½ is “of two parts, one part” = <b>二分之一</b>.");
    [["二分之一", "1/2 – a half  (also 一半 yíbàn)"], ["三分之二", "2/3 – two thirds"], ["四分之三", "3/4 – three quarters"], ["百分之五十", "50 %  (百分之 = “per hundred”)"], ["百分之一百", "100 %"], ["零点五", "0.5  (点 = decimal point; 零 before it)"], ["三点一四", "3.14  (digits after 点 are read one by one)"], ["一半", "half"], ["两倍", "twice as much (×2) ★"], ["三倍", "three times as much (×3) ★"]].forEach(([zh, en]) => c4.append(line(zh, py(zh), en)));
    p.append(c4);

    // 5 say a sum
    const c5 = card("5 · Say any sum", "Type two numbers (any size, decimals and negatives work), pick a sign, and see how to say the whole sum.");
    const row = b.el("div", "nu-row");
    const a = b.el("input"), op = b.el("select"), c = b.el("input");
    [a, c].forEach(i => { i.type = "text"; i.inputMode = "decimal"; i.autocomplete = "off"; });
    a.value = "12"; c.value = "3"; a.setAttribute("aria-label", "First number"); c.setAttribute("aria-label", "Second number");
    [["+", "＋  plus"], ["-", "－  minus"], ["*", "×  times"], ["/", "÷  divided by"]].forEach(([v, t]) => { const o = b.el("option", null, t); o.value = v; op.append(o); });
    op.value = "*"; row.append(a, op, c); c5.append(row);
    const out = b.el("div", "nu-out"); c5.append(out);
    const WORD = { "+": "加", "-": "减", "*": "乘以", "/": "除以" };
    function calc() {
      out.innerHTML = "";
      const pa = b.parseNum(a.value), pc = b.parseNum(c.value);
      if (!pa || !pc || pa.tooBig || pc.tooBig) { out.append(b.el("p", "hint", pa && pa.tooBig || pc && pc.tooBig ? "That number is too big (60 digits is the limit)." : "Type two numbers, for example 12 and 3.")); return; }
      const sc = Math.max(pa.dec.length, pc.dec.length, 0);
      if (sc > 6) { out.append(b.el("p", "hint", "Use up to 6 decimal places.")); return; }
      const toBig = pp => (pp.neg ? -1n : 1n) * BigInt(pp.int + pp.dec.padEnd(sc, "0"));   // scaled integer
      const A = toBig(pa), Cc = toBig(pc), S = 10n ** BigInt(sc);
      let res = "", extra = "", exactFlag = true;
      const fmt = (n, scale) => { // n scaled by 10^scale → string
        const neg = n < 0n; if (neg) n = -n; let s = n.toString().padStart(scale + 1, "0");
        let ip = s.slice(0, s.length - scale), fp = scale ? s.slice(-scale).replace(/0+$/, "") : "";
        return (neg && (ip !== "0" || fp) ? "-" : "") + ip + (fp ? "." + fp : "");
      };
      if (op.value === "+") res = fmt(A + Cc, sc);
      else if (op.value === "-") res = fmt(A - Cc, sc);
      else if (op.value === "*") res = fmt(A * Cc, sc * 2);
      else {
        if (Cc === 0n) { out.append(b.el("p", "nu-warn", "零不能做除数。 (Líng bù néng zuò chúshù.) – you can't divide by zero.")); say("零不能做除数", null); return; }
        const num = A * 10n ** 8n / Cc, exact = (A * 10n ** 8n) % Cc === 0n, rem = A % Cc; exactFlag = exact;
        const q = fmt(num, 8);
        res = exact ? q : q.replace(/(\.\d{1,6})\d*$/, "$1");
        if (sc === 0 && rem !== 0n) { const qi = A / Cc; extra = "整数部分：" + zhNum(qi.toString()) + "，余 " + zhNum(rem.toString()) + "  –  whole part " + qi + ", remainder " + rem; }
        else if (!exact) extra = "Not exact – rounded to 6 decimal places.";
      }
      const zA = zhNum(fmt(A, sc)), zC = zhNum(fmt(Cc, sc)), zR = zhNum(res);
      const s = zA + WORD[op.value] + zC + (op.value === "/" && extra && !exactFlag ? "约等于" : "等于") + zR;
      const sym = { "+": "+", "-": "−", "*": "×", "/": "÷" }[op.value];
      const box = b.el("div", "u-line"), t = b.el("div", "u-txt");
      t.append(b.el("div", "u-zh", s), b.el("div", "u-py", py(s)), b.el("div", "u-en", fmt(A, sc) + " " + sym + " " + fmt(Cc, sc) + " = " + res + (exactFlag ? "" : " (rounded)")));
      box.append(t, b.sayBtn(btn => say(s, btn), "Listen"));
      out.append(box);
      if (extra) out.append(b.el("p", "hint", extra));
    }
    [a, c].forEach(i => i.addEventListener("input", calc)); op.addEventListener("change", calc);
    const ex = b.el("div", "nu-exs");
    [["12", "+", "30"], ["100", "-", "37"], ["25", "*", "4"], ["100", "/", "8"], ["7", "/", "2"], ["-5", "+", "3"], ["0.5", "*", "8"], ["123456789", "*", "1000"]].forEach(([x, o, y]) => { const e = b.el("button", "nu-ch", x + " " + ({ "+": "+", "-": "−", "*": "×", "/": "÷" }[o]) + " " + y); e.onclick = () => { a.value = x; op.value = o; c.value = y; calc(); }; ex.append(e); });
    c5.append(ex); calc(); p.append(c5);

    // 6 order of operations / words
    const c6 = card("6 · Maths talk", "Words you hear when people calculate.");
    [["先算乘除，后算加减。", "First do × and ÷, then + and −. ★"], ["括号里的先算。", "Do the brackets first. ★"], ["一共多少？", "How many altogether?"], ["还剩多少？", "How many are left? ★"], ["答案是对的。", "The answer is correct. ★"], ["我算错了。", "I calculated wrongly. ★"], ["用计算器算一下。", "Work it out on a calculator. ★"], ["三的平方是九。", "3 squared is 9. ★"]].forEach(([zh, en]) => c6.append(line(zh, py(zh.replace(/[，。？]/g, " ")).replace(/\s+/g, " ").trim(), en)));
    p.append(c6);

    // 7 quiz
    const c7 = card("7 · Quick quiz", "A sum appears in Chinese. Work it out and type the answer in numbers.");
    const qbox = b.el("div", "nu-q"), score = b.el("div", "nu-score");
    let right = 0, tot = 0, cur = null;
    function next() {
      qbox.innerHTML = "";
      const ops = ["+", "-", "*", "/"], o = ops[Math.floor(Math.random() * 4)];
      let x, y, ans;
      if (o === "+") { x = 1 + Math.floor(Math.random() * 60); y = 1 + Math.floor(Math.random() * 40); ans = x + y; }
      else if (o === "-") { x = 10 + Math.floor(Math.random() * 90); y = 1 + Math.floor(Math.random() * (x - 1)); ans = x - y; }
      else if (o === "*") { x = 2 + Math.floor(Math.random() * 8); y = 2 + Math.floor(Math.random() * 8); ans = x * y; }
      else { y = 2 + Math.floor(Math.random() * 8); ans = 2 + Math.floor(Math.random() * 8); x = y * ans; }
      cur = { x, y, o, ans };
      const q = b.toZh(x) + WORD[o] + b.toZh(y) + "等于多少？";
      const l = line(q, py(q.replace("？", "")).replace("多 少", "duōshao"), "What does it equal?");
      qbox.append(l);
      const inp = b.el("input"); inp.type = "text"; inp.inputMode = "numeric"; inp.placeholder = "Your answer"; inp.autocomplete = "off";
      const go = b.el("button", "primarybtn", "Check"), fb = b.el("div", "nu-fb");
      const done = () => { const n = b.el("button", "ghost", "Next sum ›"); n.onclick = next; fb.append(n); };
      go.onclick = () => {
        if (!inp.value.trim() || go.dataset.d) return; go.dataset.d = "1"; tot++;
        const ok = Number(inp.value.trim()) === ans, s = b.toZh(x) + WORD[o] + b.toZh(y) + "等于" + b.toZh(ans);
        if (ok) right++;
        fb.innerHTML = ""; fb.append(b.el("div", ok ? "nu-ok" : "nu-no", (ok ? "✓ Correct! " : "✗ The answer is " + ans + ". ") + s));
        say(s, null); score.textContent = "Score: " + right + " / " + tot; done();
      };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") go.click(); });
      const r = b.el("div", "nu-row"); r.append(inp, go); qbox.append(r, fb);
    }
    c7.append(qbox, score); next(); p.append(c7);
  }

  /* =================== MONEY =================== */
  // [code, symbol(s), Chinese, pinyin, English, country, minor unit [zh, py] or null, example]
  const CUR = [
    ["GMD", "D", "达拉西", "dálāxī", "Dalasi", "The Gambia", ["布图", "bùtú"], "D400"],
    ["CNY", "¥ ￥ RMB", "人民币", "rénmínbì", "Renminbi (yuan)", "China", null, "¥13.14"],
    ["USD", "$ US$", "美元", "měiyuán", "US dollar", "USA", ["美分", "měifēn"], "$50"],
    ["EUR", "€", "欧元", "ōuyuán", "Euro", "Europe", ["欧分", "ōufēn"], "€20"],
    ["GBP", "£", "英镑", "yīngbàng", "British pound", "UK", ["便士", "biànshì"], "£5"],
    ["XOF", "CFA FCFA", "西非法郎", "xīfēi fǎláng", "West African CFA franc", "Senegal and 7 other countries", null, "5000 CFA"],
    ["NGN", "₦", "奈拉", "nàilā", "Naira", "Nigeria", null, "₦2000"],
    ["GHS", "₵ GH₵", "塞地", "sàidì", "Cedi", "Ghana", null, "₵100"],
    ["ZAR", "R", "兰特", "lántè", "Rand", "South Africa", null, "R250"],
    ["KES", "KSh", "肯尼亚先令", "Kěnníyà xiānlìng", "Kenyan shilling", "Kenya", null, "KSh500"],
    ["MAD", "MAD", "摩洛哥迪拉姆", "Móluògē dílāmǔ", "Moroccan dirham", "Morocco", null, "200 MAD"],
    ["EGP", "E£ EGP", "埃及镑", "Āijí bàng", "Egyptian pound", "Egypt", null, "100 EGP"],
    ["AED", "AED", "迪拉姆", "dílāmǔ", "UAE dirham", "United Arab Emirates", null, "300 AED"],
    ["SAR", "SAR SR", "里亚尔", "lǐyà’ěr", "Saudi riyal", "Saudi Arabia", null, "100 SAR"],
    ["INR", "₹", "卢比", "lúbǐ", "Indian rupee", "India", null, "₹500"],
    ["JPY", "円 JPY", "日元", "rìyuán", "Japanese yen", "Japan", null, "1000 JPY"],
    ["KRW", "₩", "韩元", "hányuán", "Korean won", "South Korea", null, "₩10000"],
    ["HKD", "HK$", "港币", "gǎngbì", "Hong Kong dollar", "Hong Kong", null, "HK$100"],
    ["CAD", "C$ CA$", "加元", "jiāyuán", "Canadian dollar", "Canada", null, "C$30"],
    ["AUD", "A$ AU$", "澳元", "àoyuán", "Australian dollar", "Australia", null, "A$40"],
    ["CHF", "CHF", "瑞士法郎", "Ruìshì fǎláng", "Swiss franc", "Switzerland", null, "20 CHF"],
    ["RUB", "₽", "卢布", "lùbù", "Rouble", "Russia", null, "₽500"],
    ["TRY", "₺", "里拉", "lǐlā", "Turkish lira", "Türkiye", null, "₺200"],
    ["BRL", "R$", "雷亚尔", "léiyà’ěr", "Brazilian real", "Brazil", null, "R$50"],
    ["SGD", "S$", "新加坡元", "Xīnjiāpō yuán", "Singapore dollar", "Singapore", null, "S$25"],
    ["MYR", "RM", "林吉特", "línjítè", "Malaysian ringgit", "Malaysia", null, "RM30"],
    ["THB", "฿", "泰铢", "tàizhū", "Thai baht", "Thailand", null, "฿300"],
    ["IDR", "Rp", "印尼盾", "Yìnní dùn", "Rupiah", "Indonesia", null, "Rp50000"],
    ["PKR", "PKR", "巴基斯坦卢比", "Bājīsītǎn lúbǐ", "Pakistani rupee", "Pakistan", null, "500 PKR"],
    ["BDT", "৳", "塔卡", "tǎkǎ", "Taka", "Bangladesh", null, "৳200"],
    ["MXN", "MX$", "墨西哥比索", "Mòxīgē bǐsuǒ", "Mexican peso", "Mexico", null, "MX$100"]
  ];
  // symbol → currency lookup (longest first)
  const SYM = []; CUR.forEach(c => { c[1].split(" ").forEach(s => SYM.push([s.toLowerCase(), c])); SYM.push([c[0].toLowerCase(), c]); });
  SYM.sort((a, b) => b[0].length - a[0].length);
  function findCur(str) {
    const t = str.toLowerCase().replace(/\s+/g, "");
    for (const [s, c] of SYM) { if (t.startsWith(s) || t.endsWith(s)) { const rest = t.startsWith(s) ? t.slice(s.length) : t.slice(0, t.length - s.length); if (/^[\d,.\-]+$/.test(rest)) return [c, rest]; } }
    if (/^[\d,.\-]+$/.test(t)) return [null, t];
    return [null, null];
  }
  const liang = s => s.replace(/^二百/, "两百").replace(/^二千/, "两千");

  function moneyPage() {
    prep();
    const b = B(), p = b.$("bpane"); p.append(b.header("Money in Chinese", "钱"));
    p.append(b.el("p", "hint", "Tap any speaker to listen. Words marked ★ go beyond your HSK 1 book – they are for real life, not for assignments."));

    // 1 the money words
    const c1 = card("1 · Chinese money", "Chinese money (人民币 rénmínbì, “the people’s money”) has three units – and each has a <b>written</b> and a <b>spoken</b> name:");
    c1.append(table(["Unit", "Spoken", "Written", "Value"], [["Yuan", "块 kuài", "元 yuán", "1 yuan"], ["Jiao (a tenth)", "毛 máo", "角 jiǎo", "0.1 yuan = 10 fen"], ["Fen (a hundredth)", "分 fēn", "分 fēn", "0.01 yuan"]]));
    [["三块五", "3.5 yuan  –  the last unit is dropped (三块五毛 → 三块五)"], ["十二块八毛", "12.80 yuan"], ["五毛", "0.5 yuan – fifty fen"], ["两块", "2 yuan – say 两, not 二, before 块"], ["一百块", "100 yuan"]].forEach(([zh, en]) => c1.append(line(zh, py(zh), en)));
    const t1 = b.el("div", "nu-tip"); t1.innerHTML = "<b>Spoken vs written:</b> in conversation people say 块 and 毛. On notes, prices and in formal writing you see 元 and 角. Both mean the same.";
    c1.append(t1); p.append(c1);

    // 2 the general rule
    const c2 = card("2 · The golden rule for ANY currency", "<b>Number + currency name</b> – and nothing in between. No measure word (个) is needed.");
    const rule = b.el("div", "nu-rule"); rule.innerHTML = "<span>数字 number</span><i>+</i><span>货币 currency</span>";
    c2.append(rule);
    [["D200", "两百达拉西", "liǎng bǎi dálāxī – 200 dalasi"], ["D400", "四百达拉西", "sì bǎi dálāxī – 400 dalasi"], ["D1,500", "一千五百达拉西", "yì qiān wǔ bǎi dálāxī – 1,500 dalasi  (short: 一千五)"], ["D10,000", "一万达拉西", "yí wàn dálāxī – 10,000 dalasi"], ["$50", "五十美元", "wǔshí měiyuán – 50 US dollars"], ["€20", "二十欧元", "èrshí ōuyuán – 20 euros"], ["£5", "五英镑", "wǔ yīngbàng – 5 pounds"], ["¥13.14", "十三块一毛四", "shísān kuài yī máo sì – 13.14 yuan"]].forEach(([sym, zh, en]) => {
      const r = line(zh, py(zh), en.replace(/^[^–]*– /, "")); const lab = b.el("span", "nu-sym", sym); r.insertBefore(lab, r.firstChild); c2.append(r);
    });
    const t2 = b.el("div", "nu-tip"); t2.innerHTML = "<b>Say 两百, not 二百:</b> with money, 200 is said <b>两百</b> and 2,000 is <b>两千</b>. And be careful – <b>二百五</b> (250) is slang for “a fool”. Say <b>两百五十</b>!";
    c2.append(t2); p.append(c2);

    // 3 shorthand
    const c3 = card("3 · Shortcuts: how people really say prices", "In daily talk, the <b>last unit is dropped</b>:");
    [["一百二", "120  (一百二十)"], ["两百五十", "250  (never 二百五!)"], ["三百八", "380  (三百八十)"], ["一千二", "1,200  (一千二百)"], ["两万五", "25,000  (两万五千)"], ["十块八", "10.80 yuan"]].forEach(([zh, en]) => c3.append(line(zh, py(zh), en)));
    p.append(c3);

    // 4 say the price
    const c4 = card("4 · Say any price", "Type an amount with its symbol or code – D400, $50, €20, ¥13.14, 200 GMD, 5000 CFA… – and hear how to say it.");
    const row = b.el("div", "nu-row"), inp = b.el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.value = "D400"; inp.setAttribute("aria-label", "Amount with currency");
    row.append(inp); c4.append(row);
    const out = b.el("div", "nu-out"); c4.append(out);
    function price() {
      out.innerHTML = ""; const v = inp.value.trim(); if (!v) return;
      const [cur, num] = findCur(v);
      if (!num) { out.append(b.el("p", "hint", "I don't know that symbol yet. Try D, $, €, £, ¥, ₦, CFA … or a code such as GMD, USD, EUR.")); return; }
      const pn = b.parseNum(num); if (!pn || pn.tooBig) { out.append(b.el("p", "hint", "Type a number, for example D400 or $12.50.")); return; }
      let zh, note = "";
      if (cur && cur[0] === "CNY") { zh = b.moneyZh(pn.dec.length <= 2 ? pn.int + (pn.dec ? "." + pn.dec : "") : ""); if (!zh) zh = zhNum(num) + "元"; zh = liang(zh); }
      else {
        const name = cur ? cur[2] : "";
        if (pn.dec && cur && cur[6] && pn.dec.length <= 2) {
          const mi = parseInt(pn.dec.padEnd(2, "0"), 10);
          zh = (+pn.int ? liang(b.toZh(BigInt(pn.int))) + name : "") + (mi ? b.toZh(mi) + cur[6][0] : "");
        } else zh = liang(zhNum((pn.neg ? "-" : "") + pn.int + (pn.dec ? "." + pn.dec : ""))) + name;
        if (!cur) note = "No currency given – I just said the number. Add a symbol such as D, $ or €.";
      }
      const info = cur ? cur[2] + " – " + cur[4] + " (" + cur[5] + ")" : "";
      const r = b.el("div", "u-line"), t = b.el("div", "u-txt");
      t.append(b.el("div", "u-zh", zh), b.el("div", "u-py", py(zh)), b.el("div", "u-en", v + (info ? "  ·  " + info : "")));
      r.append(t, b.sayBtn(btn => say(zh, btn), "Listen")); out.append(r);
      if (note) out.append(b.el("p", "hint", note));
      // short form
      const short = shortForm(zh); if (short) out.append(b.el("p", "hint", "Everyday short form: " + short));
    }
    function shortForm(zh) { if (/^两百五十/.test(zh)) return ""; const m = /^(.*[百千万])([一二三四五六七八九])十(.+)$/.exec(zh); return m ? m[1] + m[2] + m[3] : ""; }
    inp.addEventListener("input", price);
    const ex = b.el("div", "nu-exs"); ["D200", "D400", "D2,500", "$50", "€20", "£5", "¥13.14", "₦2000", "5000 CFA", "D12.50", "$7.99"].forEach(e => { const bt = b.el("button", "nu-ch", e); bt.onclick = () => { inp.value = e; price(); }; ex.append(bt); });
    c4.append(ex); price(); p.append(c4);

    // 5 currencies
    const c5 = card("5 · Currencies of the world", "Chinese names for " + CUR.length + " currencies. Tap a row to hear it – tap “try” to price it above.");
    CUR.forEach(c => {
      const r = b.el("div", "u-line nu-cur"), t = b.el("div", "u-txt");
      t.append(b.el("div", "u-zh", c[2]), b.el("div", "u-py", c[3]), b.el("div", "u-en", c[4] + " · " + c[5] + " · " + c[0] + "  " + c[1].split(" ")[0]));
      const tr = b.el("button", "nu-ch", "try " + c[7]); tr.onclick = e => { e.stopPropagation(); inp.value = c[7]; price(); inp.scrollIntoView({ block: "center", behavior: "smooth" }); };
      r.append(t, tr, b.sayBtn(btn => say(c[2], btn), "Listen: " + c[2])); c5.append(r);
    });
    const t5 = b.el("div", "nu-tip"); t5.innerHTML = "<b>Pattern:</b> most dollars are <b>元</b> (美元, 加元, 澳元, 港币), most pounds are <b>镑</b> (英镑, 埃及镑) and francs are <b>法郎</b>. Others are sound-copies of the foreign name (奈拉 = naira, 兰特 = rand).";
    c5.append(t5); p.append(c5);

    // 6 shopping & paying
    const c6 = card("6 · Shopping and paying", "The phrases you need at a market, shop or online store.");
    [["这个多少钱？", "How much is this?"], ["一共多少钱？", "How much altogether?"], ["太贵了！", "Too expensive! ★"], ["便宜一点儿吧。", "Make it a little cheaper. ★"], ["能便宜点吗？", "Can you make it cheaper? ★"], ["我只有两百达拉西。", "I only have D200."], ["可以用微信支付吗？", "Can I pay with WeChat Pay? ★"], ["我扫你，还是你扫我？", "Do I scan you, or do you scan me? (QR codes) ★"], ["现金还是刷卡？", "Cash or card? ★"], ["有零钱吗？", "Do you have small change? ★"], ["找你五块。", "Here is 5 yuan change for you. ★"], ["我想换钱。", "I want to change money. ★"], ["今天的汇率是多少？", "What is today’s exchange rate? ★"], ["一美元换多少达拉西？", "How many dalasi for one dollar? ★"], ["我要存钱。", "I want to save money (deposit). ★"], ["我要取钱。", "I want to withdraw money. ★"], ["我给你转账。", "I’ll transfer it to you. ★"]].forEach(([zh, en]) => c6.append(line(zh, py(zh.replace(/[，。？！]/g, " ")).replace(/\s+/g, " ").trim(), en)));
    p.append(c6);

    // 7 dialogue
    const c7 = card("7 · At the market (in dalasi)", "A small bargaining conversation. Tap ▶ to hear the whole dialogue.");
    const D = [["A", "这个多少钱？", "How much is this?"], ["B", "四百达拉西。", "D400."], ["A", "太贵了！便宜一点儿吧，两百五十，行吗？", "Too expensive! Make it cheaper – D250, OK?"], ["B", "三百，不能再便宜了。", "D300 – I can’t go any lower."], ["A", "好，三百。我用微信支付。", "OK, D300. I’ll pay by WeChat."], ["B", "好的，谢谢！", "Fine, thank you!"]];
    D.forEach(([who, zh, en]) => { const r = line(zh, py(zh.replace(/[，。？！]/g, " ")).replace(/\s+/g, " ").trim(), en); const w = b.el("span", "nu-who " + who, who); r.insertBefore(w, r.firstChild); c7.append(r); });
    const ply = b.el("button", "ghost", "▶ Play the dialogue"); let on = false;
    ply.onclick = async () => {
      if (on) { on = false; return; } on = true; ply.textContent = "■ Stop";
      const rows = c7.querySelectorAll(".u-line");
      for (let i = 0; i < D.length && on && ply.isConnected; i++) { rows[i].classList.add("hl"); const t0 = Date.now(); await say(D[i][1], rows[i].querySelector(".say")); await new Promise(r => setTimeout(r, Math.max(700, 500 + D[i][1].length * 330 - (Date.now() - t0)))); rows[i].classList.remove("hl"); }
      on = false; ply.textContent = "▶ Play the dialogue";
    };
    c7.append(ply); p.append(c7);

    // 8 red envelopes link
    const c8 = card("8 · 红包 – gift money", "<b>红包</b> (hóngbāo, red envelope) is money given at the New Year and weddings. The amount matters: <b>168</b> sounds like “prosper all the way”, <b>520</b> like “I love you”, while amounts with a <b>4</b> are avoided.");
    const lk = b.el("button", "b-link"); lk.innerHTML = "<span>🧧</span><span><b></b><br></span><span>›</span>"; lk.children[1].firstChild.textContent = "Lucky numbers"; lk.children[1].append("Which numbers bring luck – and which to avoid");
    lk.onclick = () => window.CSBasics && CSBasics.go("lucky"); c8.append(lk); p.append(c8);
  }

  window.CSNumUse = { math: mathPage, money: moneyPage };
})();
