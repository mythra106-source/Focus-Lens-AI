const find = (selector) => document.querySelector(selector);

const passage = find("textarea"),
  panels = [...document.querySelectorAll("article")],
  sampleViews = panels.map((p) => p.innerHTML);

const words = (s) => s.trim().split(/\s+/).filter(Boolean);

function render() {
  const s = passage.value.trim();
  if (s === passage.defaultValue)
    panels.forEach((p, i) => (p.innerHTML = sampleViews[i]));
  else {
    panels.forEach((p) => p.replaceChildren());
    const sentences = s.split(/\n+|(?<=[.!?।])\s+/u).filter(Boolean);
    const terms = (x) => x.toLowerCase().match(/\p{L}{5,}/gu) || [],
      wordCounts = new Map();
    for (const w of terms(s)) wordCounts.set(w, (wordCounts.get(w) || 0) + 1);
    const rank = sentences.map((x, i) => ({
      i,
      v:
        terms(x).reduce((a, w) => a + wordCounts.get(w) - 1, 0) /
          Math.sqrt(x.length) +
        (i === 0 ? 2 : 0),
    }));
    const selectedIndexes = new Set(
      rank
        .sort((a, b) => b.v - a.v)
        .slice(
          0,
          sentences.length < 3
            ? 2
            : Math.min(10, Math.ceil(sentences.length * 0.4)),
        )
        .map((a) => a.i),
    );
    const list = document.createElement("ul");
    panels[0].append(list);
    sentences.forEach((x, i) => {
      if (selectedIndexes.has(i)) {
        let li = document.createElement("li");
        li.textContent = x;
        list.append(li);
      }
      let p = document.createElement("p");
      p.textContent = x;
      panels[2].append(p);
      let line = document.createElement("p");
      panels[1].append(line);
      for (const w of x.split(/(\p{L}+)/u)) {
        if (!/^\p{Script=Latin}{4,}$/u.test(w)) {
          line.append(w);
          continue;
        }
        let target = line;
        if (
          /^(check|read|write|compare|review|submit|complete|avoid|remember|must|start|finish|prepare|take|choose|find|save|return|follow)$/i.test(
            w,
          )
        ) {
          target = document.createElement("mark");
          line.append(target);
        }
        let b = document.createElement("b");
        b.textContent = w.slice(0, Math.ceil(w.length / 2));
        target.append(b, w.slice(b.textContent.length));
      }
    });
    if (!s) panels.forEach((p) => (p.textContent = "Paste text to begin."));
  }
  const n = words(s).length,
    k = !n
      ? 0
      : find("#t").checked
        ? words([...find("ul").children].map((li) => li.textContent).join(" "))
            .length
        : n;
  const pct = n ? Math.round((k * 100) / n) : 0,
    duration = (a) => Math.ceil(a * 0.3) + " sec";
  find("#time").textContent = duration(n) + " → " + duration(k);
  find("#score").textContent = n
    ? pct + "/100 · " + (100 - pct) + "% fewer words"
    : "No text";
  document.querySelectorAll("meter").forEach((m) => {
    m.max = 100;
    m.value = pct;
  });
}
passage.oninput = render;
function refresh() {
  find("#face").options[0].textContent = find("#c").checked
    ? "OpenDyslexic (auto)"
    : "Lexend (auto)";
  for (const id of ["face", "size", "lh"])
    document.body.style.setProperty("--" + id, find("#" + id).value);
  render();
}
find("form").onchange = refresh;
find("form").onreset = () => setTimeout(refresh);
refresh();
