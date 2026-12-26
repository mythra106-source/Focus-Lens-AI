const fs = require("node:fs"),
  { execFileSync } = require("node:child_process");
process.chdir(__dirname);
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const encode = (f) => fs.readFileSync("assets/" + f).toString("base64");
const write = (name, data) => fs.writeFileSync("extension/" + name, data);
fs.mkdirSync("extension", { recursive: true });
write("manifest.json", read("manifest.json"));
write(
  "worker.js",
  read("worker-src.js").replace("ICONDATA", encode("icon48.png")),
);
write(
  "page.js",
  read("page-src.js")
    .replace("STYLE_DATA", () => JSON.stringify(read("page.css")))
    .replace(
      "FONT_DATA",
      JSON.stringify([encode("Lexend.ttf"), encode("OpenDyslexic.otf")]),
    ),
);
let html = read("index.html").replace(
  '<link rel="stylesheet" href="reader.css" />',
  () =>
    "<style>\n" +
    read("reader.css")
      .trim()
      .split("\n")
      .map((line) => "      " + line)
      .join("\n") +
    "\n    </style>",
);
for (const [file, type] of [
  ["Lexend.ttf", "font/ttf"],
  ["OpenDyslexic.otf", "font/otf"],
  ["icon128.png", "image/png"],
])
  html = html.replaceAll(
    "../assets/" + file,
    "data:" + type + ";base64," + encode(file),
  );
write("reader.js", read("reader.js"));
write(
  "reader.html",
  html
    .replace(
      /<a download="FocusLens-Chrome.zip".*?<\/a>/s,
      "<small>Offline reader</small>",
    )
    .replace(
      "Paste a passage, then choose how to read it. Hover over a paragraph to keep your place.",
      "If Chrome blocks page access or no readable text was found, paste your text below.",
    ),
);
const archive = "FocusLens-Chrome.zip";
execFileSync(
  "zip",
  [
    "-q",
    "-j",
    "-" + 8,
    "../" + archive,
    "page.js",
    "worker.js",
    "manifest.json",
    "reader.html",
    "reader.js",
  ],
  { cwd: "extension" },
);
fs.writeFileSync(
  "FocusLens.html",
  html
    .replace(
      "../" + archive,
      "data:application/zip;base64," +
        fs.readFileSync(archive).toString("base64"),
    )
    .replace(
      '<script src="reader.js"></script>',
      () =>
        "<script>\n" +
        read("reader.js")
          .trim()
          .split("\n")
          .map((line) => "      " + line)
          .join("\n") +
        "\n    </script>",
    ),
);
