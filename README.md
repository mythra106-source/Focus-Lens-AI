# FocusLens AI 2.0

Open FocusLens.html in a browser. It runs offline. FocusLens-CSS.html is the earlier CSS-only sample demo.

## Chrome extension
After extracting the project, open chrome://extensions, enable Developer mode, choose Load unpacked and select the extension folder containing manifest.json. Pin FocusLens and click it on an article. Switch modes or press Escape to return. Right-click selected text to read only that selection. Chrome may block access to protected pages. The standalone reader accepts pasted text.

## Editing
Open src/index.html for the editable website. Edit reader.css and reader.js for the reading desk, page-src.js and page.css for the webpage overlay, and worker-src.js and manifest.json for Chrome integration. The assets folder contains the original SVG icon, PNG sizes, fonts and their licenses.

Run `node build.cjs` from this folder to regenerate the extension, extension ZIP and standalone website. Rebuilding requires Node.js and the zip command on macOS or Linux. No build step or server is needed to use the included files. Reload the extension in Chrome after rebuilding.

TL;DR selects sentences locally using repeated words. Check the original for context. The reading score estimates text length only. No AI service is connected.
