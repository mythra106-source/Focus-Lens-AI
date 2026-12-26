(() => {
  function extract() {
    const skip =
      "nav,footer,aside,script,style,noscript,form,button,input,textarea,select,dialog,[hidden],[aria-hidden=true],[contenteditable=true],[role=navigation],[role=banner],[role=contentinfo],[role=dialog],[role=menu],body>header";
    const roots = [
      ...document.querySelectorAll("main,article,[role=main]"),
    ].filter((el) => !el.closest(skip) && el.getClientRects().length);
    const best = roots
      .map((el) => ({ el, length: el.innerText.trim().length }))
      .sort((a, b) => b.length - a.length)[0];
    const root = best?.length ? best.el : document.body;
    const lines = [];
    function walk(node) {
      if (node.nodeType === 3) {
        lines.push(node.data.replace(/\s+/g, " "));
        return;
      }
      if (node.nodeType !== 1 || node.matches(skip)) return;
      const style = getComputedStyle(node);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.contentVisibility === "hidden" ||
        style.opacity === "0"
      )
        return;
      const block =
        node.tagName === "BR" ||
        !["inline", "contents", "inline-block"].includes(style.display);
      if (block) lines.push("\n");
      for (const child of node.childNodes) walk(child);
      if (block) lines.push("\n");
    }
    walk(root);
    return lines
      .join("")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .join("\n");
  }
  globalThis.focusLensOpen = (selection) => {
    if (globalThis.focusLensClose) {
      globalThis.focusLensClose();
      if (!selection) return true;
    }
    const source = selection || extract();
    if (!source) return false;
    const host = document.createElement("div");
    host.style.cssText = "all:initial!important;display:block!important";
    const root = host.attachShadow({ mode: "closed" });
    const make = (parent, tag, text, attrs = {}) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.append(el);
      return el;
    };
    make(root, "style", STYLE_DATA);
    const fonts = ["Lexend", "OpenDyslexic"].map((name, i) => {
      const font = new FontFace(
        "FocusLens" + name,
        Uint8Array.from(atob(FONT_DATA[i]), (c) => c.charCodeAt(0)),
        i ? {} : { weight: "100 900" },
      );
      document.fonts.add(font);
      font.load();
      return font;
    });
    const d = make(root, "dialog", "", {
      "aria-label": "FocusLens reading view",
    });
    const top = make(d, "header"),
      bar = make(top, "div");
    make(bar, "strong", "FocusLens");
    const close = make(bar, "button", "Back to page ×");
    const main = make(d, "main");
    make(
      main,
      "h1",
      selection ? "Selected text" : document.title || "Reading view",
    );
    const modes = make(top, "nav", "", { "aria-label": "Reading mode" });
    const help = make(top, "p");
    const tools = make(top, "div");
    const stats = make(tools, "small", "", { "aria-live": "polite" });
    let size = 20;
    for (const [label, delta] of [
      ["A−", -2],
      ["A+", 2],
    ]) {
      const b = make(tools, "button", label, {
        "aria-label": delta < 0 ? "Decrease font size" : "Increase font size",
      });
      b.onclick = () => {
        size = Math.min(36, Math.max(16, size + delta));
        article.style.fontSize = size + "px";
      };
    }
    const article = make(main, "article");
    const sentences = source.split(/\n+|(?<=[.!?।])\s+/u).filter(Boolean);
    const terms = (x) => x.toLowerCase().match(/\p{L}{5,}/gu) || [],
      freq = new Map();
    for (const w of terms(source)) freq.set(w, (freq.get(w) || 0) + 1);
    const ranked = sentences.map((x, i) => ({
      i,
      v:
        terms(x).reduce((a, w) => a + freq.get(w) - 1, 0) /
          Math.sqrt(x.length) +
        (i === 0 ? 2 : 0),
    }));
    const chosen = ranked
      .sort((a, b) => b.v - a.v)
      .slice(0, Math.min(10, Math.ceil(sentences.length * 0.4)))
      .sort((a, b) => a.i - b.i);
    const names = ["TL;DR", "ADHD Focus", "Dyslexia Comfort"];
    const descriptions = [
      "Key sentences from the page. Check the full text for context.",
      "Bold beginnings and highlighted action words help you track each line.",
      "OpenDyslexic with wider spacing and a warm paper background.",
    ];
    const buttons = names.map((name, i) => {
      const b = make(modes, "button", name);
      b.onclick = () => show(i);
      return b;
    });
    function show(i) {
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(i === j)),
      );
      help.textContent = descriptions[i];
      d.className = ["short", "focus", "comfort"][i];
      article.replaceChildren();
      if (!i) {
        const ul = make(article, "ul");
        for (const { i: j } of chosen) make(ul, "li", sentences[j]);
      } else
        for (const x of sentences) {
          const line = make(article, "p");
          if (i === 2) {
            line.textContent = x;
            continue;
          }
          for (const w of x.split(/(\p{L}+)/u)) {
            if (!/^\p{Script=Latin}{4,}$/u.test(w)) {
              line.append(w);
              continue;
            }
            const target =
              /^(check|read|write|compare|review|submit|complete|avoid|remember|must|start|finish|prepare|take|choose|find|save|return|follow)$/i.test(
                w,
              )
                ? make(line, "mark")
                : line;
            const n = Math.ceil(w.length / 2);
            make(target, "b", w.slice(0, n));
            target.append(w.slice(n));
          }
        }
      const count = (i ? source : chosen.map((x) => sentences[x.i]).join(" "))
        .trim()
        .split(/\s+/).length;
      stats.textContent =
        count + " words · " + Math.ceil(count / 200) + " min read";
      main.scrollTop = 0;
    }
    const credits = make(
      main,
      "footer",
      "Lexend · The Lexend Project Authors  /  OpenDyslexic · Abbie Gonzalez — SIL Open Font License 1.1",
    );
    const link = make(credits, "button", "Full font licenses");
    link.onclick = () => chrome.runtime.sendMessage({ type: "licenses" });
    const exit = () => {
      d.close();
      host.remove();
      fonts.forEach((f) => document.fonts.delete(f));
      delete globalThis.focusLensClose;
    };
    close.onclick = exit;
    d.oncancel = (e) => {
      e.preventDefault();
      exit();
    };
    globalThis.focusLensClose = exit;
    document.documentElement.append(host);
    show(0);
    d.showModal();
    return true;
  };
})();
