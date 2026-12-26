async function icon() {
  const bitmap = await createImageBitmap(
    new Blob([Uint8Array.from(atob("ICONDATA"), (c) => c.charCodeAt(0))], {
      type: "image/png",
    }),
  );
  const canvas = new OffscreenCanvas(48, 48),
    ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  await chrome.action.setIcon({ imageData: ctx.getImageData(0, 0, 48, 48) });
}
icon();
chrome.runtime.onInstalled.addListener(() =>
  chrome.contextMenus.create({
    id: "read",
    title: "Read selection with FocusLens",
    contexts: ["selection"],
  }),
);
async function openReader(tab, selection = "") {
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["page.js"],
    });
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (text) => globalThis.focusLensOpen(text),
      args: [selection],
    });
    if (!result.result) throw Error("No readable text");
  } catch {
    await chrome.tabs.create({ url: "reader.html" });
  }
}
chrome.action.onClicked.addListener((tab) => openReader(tab));
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "read") openReader(tab, info.selectionText);
});
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.id === chrome.runtime.id && msg.type === "licenses")
    chrome.tabs.create({ url: "reader.html#credits" });
});
