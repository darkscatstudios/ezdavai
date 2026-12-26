import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const distRoot = join(projectRoot, "dist");
const siteRoot = "https://darkscatstudios.github.io/ezdavai/";

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(projectRoot, relativePath), "utf8"));
}

const vocab = ["vocab.json", "vocab-a1-expansion.json", "vocab-a2-expansion.json"].flatMap((name) =>
  readJson(join("src", "data", name)),
);
const audioManifest = readJson(join("src", "data", "audio-manifest.json"));

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
}

function sortKey(text) {
  return normalize(text).replace(/[^a-zа-я0-9]+/g, " ").trim();
}

function initial(entry, direction) {
  return sortKey(direction === "es-ru" ? entry.es : entry.ru)[0] ?? "#";
}

function normalizeSpeech(text) {
  return text.normalize("NFD").replace(/\u0301/g, "").normalize("NFC").replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sortEntries(direction) {
  const language = direction === "es-ru" ? "es" : "ru";
  return [...vocab].sort((a, b) => {
    const primary = sortKey(direction === "es-ru" ? a.es : a.ru).localeCompare(
      sortKey(direction === "es-ru" ? b.es : b.ru),
      language,
    );
    if (primary !== 0) return primary;
    const secondary = direction === "es-ru" ? a.ru.localeCompare(b.ru, "ru") : a.es.localeCompare(b.es, "es", { sensitivity: "base" });
    return secondary || a.id.localeCompare(b.id);
  });
}

const styles = `
:root { --navy: #102b40; --paper: #f4eee2; --surface: #fffdf8; --ink: #18232d; --muted: #5f6b70; --line: rgba(24,35,45,.15); --red: #c14432; --red-soft: #f9e2dc; --gold: #f2c44f; --teal: #1c8b70; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html { scroll-behavior: smooth; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: Manrope, "Segoe UI", system-ui, sans-serif; line-height: 1.5; }
a { color: inherit; }
.site-head { max-width: 1120px; margin: 0 auto; padding: 22px 20px 8px; display: flex; align-items: center; justify-content: space-between; gap: 14px 22px; flex-wrap: wrap; }
.brand { text-decoration: none; font-size: 1.45rem; font-weight: 800; letter-spacing: -.04em; }
.brand span { margin-left: 8px; font-size: .62rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; color: var(--muted); }
.site-nav { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: .82rem; font-weight: 700; }
.site-nav a { padding: 8px 11px; border-radius: 999px; text-decoration: none; color: var(--muted); }
.site-nav a:hover { background: var(--surface); color: var(--ink); }
.site-nav a[aria-current="page"] { background: var(--navy); color: #fff; }
.site-nav .cta { background: var(--gold); color: var(--ink); }
main { max-width: 1120px; margin: 0 auto; padding: 34px 20px 64px; }
.eyebrow { margin: 0 0 10px; color: var(--red); font-size: .72rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 0; font-family: "Segoe UI", Georgia, serif; font-size: clamp(2.2rem, 6vw, 4.1rem); line-height: 1.04; letter-spacing: -.04em; }
.lead { max-width: 78ch; margin: 18px 0 0; color: var(--muted); font-size: 1.04rem; }
.toolbar { position: sticky; top: 0; z-index: 2; margin: 28px 0 22px; padding: 16px; border: 1.5px solid var(--line); border-radius: 22px; background: rgba(255,253,248,.95); backdrop-filter: blur(12px); }
.toolbar label { display: block; margin-bottom: 7px; font-size: .76rem; font-weight: 800; }
.toolbar input { width: 100%; min-height: 48px; padding: 10px 14px; border: 1.5px solid var(--line); border-radius: 13px; background: #fff; color: var(--ink); font: inherit; font-size: 1rem; }
.toolbar input:focus-visible, .letter:focus-visible, a:focus-visible { outline: 3px solid #176bdf; outline-offset: 2px; }
.letters { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.letter { min-width: 33px; height: 32px; padding: 0 8px; border: 1.5px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink); font: inherit; font-size: .73rem; font-weight: 800; cursor: pointer; }
.letter:hover { border-color: var(--muted); }
.letter[aria-pressed="true"] { border-color: var(--navy); background: var(--navy); color: #fff; }
.count { margin: 0 0 22px; color: var(--muted); font-size: .86rem; }
.count strong { color: var(--ink); }
.group { margin-top: 32px; scroll-margin-top: 210px; }
.group-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 11px; padding-bottom: 8px; border-bottom: 1.5px solid var(--line); }
.group-head h2 { margin: 0; color: var(--red); font-family: "Segoe UI", Georgia, serif; font-size: 1.7rem; line-height: 1; }
.group-head span { color: var(--muted); font-size: .73rem; font-weight: 700; }
.entries { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.entry { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 13px 14px; border: 1.5px solid var(--line); border-radius: 16px; background: var(--surface); }
.headword { margin: 0; font-size: 1.07rem; font-weight: 800; line-height: 1.3; overflow-wrap: anywhere; }
.translation { margin: 3px 0 0; color: var(--muted); font-size: .93rem; line-height: 1.4; overflow-wrap: anywhere; }
.topic { display: block; margin-top: 7px; color: var(--muted); font-size: .62rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
.listen { flex: none; display: inline-grid; place-items: center; width: 31px; height: 31px; border: 1.5px solid var(--line); border-radius: 11px; background: var(--surface); color: var(--red); text-decoration: none; font-size: 1rem; }
.listen:hover { border-color: var(--red); background: var(--red-soft); }
.note { max-width: 82ch; margin: 40px 0 0; padding: 20px; border-radius: 20px; background: var(--navy); color: #fff; }
.note h2 { margin-top: 0; font-family: "Segoe UI", Georgia, serif; }
.note a { color: var(--gold); }
footer { max-width: 1120px; margin: 0 auto; padding: 0 20px 46px; color: var(--muted); font-size: .78rem; }
.noscript { margin-top: 15px; color: var(--muted); font-size: .82rem; }
@media (max-width: 760px) { .entries { grid-template-columns: 1fr; } .site-head { padding-top: 15px; } main { padding-top: 22px; } .toolbar { position: static; } .group { scroll-margin-top: 20px; } }
@media print { .toolbar, .site-nav, .note { display: none; } body { background: #fff; } .entries { grid-template-columns: 1fr 1fr; } .entry { break-inside: avoid; } }
`;

const pages = [
  {
    direction: "es-ru",
    outFile: "diccionario/index.html",
    canonical: `${siteRoot}diccionario/`,
    title: "Diccionario español-ruso con acento y audio | ezdavai",
    description:
      "Diccionario español-ruso gratuito: 1300 palabras y expresiones del curso ezdavai traducidas al ruso, con acento, tema y audio.",
    h1: "Diccionario español–ruso",
    lead:
      "Las 1300 palabras y expresiones del curso ezdavai, del manual y las ampliaciones A1 y A2, traducidas al ruso. Busca por español o ruso, escucha, consulta el tema y pasa al entrenamiento cuando quieras.",
    searchLabel: "Buscar una palabra en español o ruso",
    placeholder: "Ej.: agua, casa, hola…",
    rootHref: "../",
    esHref: "./",
    ruHref: "ruso-espanol/",
    appHref: "../#/diccionario",
    language: "es",
  },
  {
    direction: "ru-es",
    outFile: "diccionario/ruso-espanol/index.html",
    canonical: `${siteRoot}diccionario/ruso-espanol/`,
    title: "Diccionario ruso-español con acento y audio | ezdavai",
    description:
      "Diccionario ruso-español gratuito: 1300 palabras rusas del curso ezdavai traducidas al español, con acento, tema y audio.",
    h1: "Русский–испанский словарь · Diccionario ruso–español",
    lead:
      "Las 1300 palabras rusas del curso ezdavai, del manual y las ampliaciones A1 y A2, con su traducción al español. Búsqueda por ruso o español, audio, tema y letra inicial.",
    searchLabel: "Buscar una palabra en ruso o español",
    placeholder: "Ej.: вода, дом, привет…",
    rootHref: "../../",
    esHref: "../",
    ruHref: "./",
    appHref: "../../#/diccionario",
    language: "ru",
  },
];

function structuredData(page) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteRoot}#website`,
        url: siteRoot,
        name: "ezdavai · Ruso desde cero",
        description: "Curso y diccionario de ruso desde cero hasta el nivel A2, en español.",
        inLanguage: ["es", "ru"],
      },
      {
        "@type": "CollectionPage",
        "@id": `${page.canonical}#page`,
        url: page.canonical,
        name: page.title,
        description: page.description,
        isPartOf: { "@id": `${siteRoot}#website` },
        about: { "@type": "Language", name: page.direction === "es-ru" ? "ruso" : "español" },
        inLanguage: "es",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${page.canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ezdavai", item: siteRoot },
          { "@type": "ListItem", position: 2, name: "Diccionario", item: `${siteRoot}diccionario/` },
          ...(page.direction === "ru-es"
            ? [{ "@type": "ListItem", position: 3, name: "Русский → Español", item: page.canonical }]
            : []),
        ],
      },
    ],
  };
}

function renderPage(page) {
  const entries = sortEntries(page.direction);
  const groups = new Map();
  for (const entry of entries) {
    const letter = initial(entry, page.direction);
    const bucket = groups.get(letter);
    if (bucket) bucket.push(entry);
    else groups.set(letter, [entry]);
  }
  const letters = Array.from(groups.keys()).sort((a, b) => a.localeCompare(b, page.language));

  const groupsHtml = Array.from(groups.entries())
    .map(([letter, items]) => {
      const entriesHtml = items
        .map((entry) => {
          const isSpanishHeadword = page.direction === "es-ru";
          const headword = isSpanishHeadword ? entry.es : entry.ru;
          const translation = isSpanishHeadword ? entry.ru : entry.es;
          const search = normalize(`${entry.ru} ${entry.es} ${entry.topic}`);
          const audio = audioManifest[normalizeSpeech(entry.ru)];
          const audioHtml = audio
            ? `<a class="listen" href="${escapeHtml(page.rootHref + audio)}" aria-label="Escuchar ${escapeHtml(entry.ru)}" title="Escuchar ruso">♪</a>`
            : "";
          return `<article class="entry" id="${escapeHtml(entry.id)}" data-letter="${escapeHtml(letter)}" data-search="${escapeHtml(search)}">
  <div class="entry-copy">
    <p class="headword" lang="${isSpanishHeadword ? "es" : "ru"}">${escapeHtml(headword)}</p>
    <p class="translation" lang="${isSpanishHeadword ? "ru" : "es"}">${escapeHtml(translation)}</p>
    <span class="topic">${escapeHtml(entry.topic)}</span>
  </div>
  ${audioHtml}
</article>`;
        })
        .join("\n");
      return `<section class="group" data-group="${escapeHtml(letter)}" aria-labelledby="letra-${escapeHtml(letter)}">
<div class="group-head"><h2 id="letra-${escapeHtml(letter)}">${escapeHtml(letter.toLocaleUpperCase(page.language))}</h2><span>${items.length} ${items.length === 1 ? "entrada" : "entradas"}</span></div>
<div class="entries">
${entriesHtml}
</div>
</section>`;
    })
    .join("\n");

  const letterButtons = [
    `<button class="letter" type="button" data-letter-filter="all" aria-pressed="true">Todas</button>`,
    ...letters.map(
      (letter) =>
        `<button class="letter" type="button" data-letter-filter="${escapeHtml(letter)}" aria-pressed="false" aria-label="Ver entradas que empiezan por ${escapeHtml(letter.toLocaleUpperCase(page.language))}">${escapeHtml(letter.toLocaleUpperCase(page.language))}</button>`,
    ),
  ].join("");

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="description" content="${escapeHtml(page.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.description)}">
<meta property="og:url" content="${escapeHtml(page.canonical)}">
<meta property="og:locale" content="es_ES">
<meta property="og:image" content="${siteRoot}og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(page.title)}">
<meta name="twitter:description" content="${escapeHtml(page.description)}">
<meta name="twitter:image" content="${siteRoot}og-image.png">
<link rel="canonical" href="${escapeHtml(page.canonical)}">
<title>${escapeHtml(page.title)}</title>
<style>${styles}</style>
<script type="application/ld+json">${JSON.stringify(structuredData(page)).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header class="site-head">
  <a class="brand" href="${page.rootHref}">ezdavai<span>Ruso desde cero</span></a>
  <nav class="site-nav" aria-label="Secciones">
    <a href="${page.rootHref}">Inicio</a>
    <a href="${page.esHref}"${page.direction === "es-ru" ? ' aria-current="page"' : ""}>Español → ruso</a>
    <a href="${page.ruHref}"${page.direction === "ru-es" ? ' aria-current="page"' : ""}>Русский → español</a>
    <a class="cta" href="${page.appHref}">Abrir en la app</a>
  </nav>
</header>
<main id="contenido">
  <p class="eyebrow">Diccionario bilingüe · ${entries.length} entradas</p>
  <h1>${escapeHtml(page.h1)}</h1>
  <p class="lead">${escapeHtml(page.lead)}</p>
  <div class="toolbar" role="search" aria-label="Buscar en el diccionario">
    <label for="q">${escapeHtml(page.searchLabel)}</label>
    <input id="q" type="search" placeholder="${escapeHtml(page.placeholder)}" autocomplete="off" spellcheck="false">
    <div class="letters" role="group" aria-label="Filtrar por letra inicial">${letterButtons}</div>
  </div>
  <p class="count" id="count" role="status" aria-live="polite"><strong>${entries.length}</strong> entradas</p>
  <div id="groups">
${groupsHtml}
  </div>
  <p class="noscript">Si tu navegador no ejecuta JavaScript, puedes explorar todas las entradas por orden alfabético; el buscador y los filtros de letra necesitan JavaScript.</p>
  <aside class="note">
    <h2>Practica estas palabras en ezdavai</h2>
    <p>El curso gratuito enlaza estas 1300 palabras con 48 semanas de micro-lecciones, repaso espaciado, ejercicios de audio y autoevaluaciones A1 y A2. Empieza por donde quieras.</p>
    <p><a href="${page.appHref}">Abrir el diccionario interactivo en la app →</a> · <a href="${page.rootHref}">Volver a la portada</a></p>
  </aside>
</main>
<footer>© 2026 Darks Cat Studios · ezdavai · Ruso desde cero · <a href="${page.rootHref}">Inicio</a></footer>
<script>
(function () {
  var input = document.getElementById("q");
  var count = document.getElementById("count");
  var letters = Array.prototype.slice.call(document.querySelectorAll("[data-letter-filter]"));
  var entries = Array.prototype.slice.call(document.querySelectorAll(".entry"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".group"));
  var activeLetter = "all";
  function normalize(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/ё/g, "е").replace(/\\s+/g, " ").trim();
  }
  function applyFilters() {
    var needle = normalize(input.value || "");
    var visible = 0;
    entries.forEach(function (entry) {
      var matchesLetter = activeLetter === "all" || entry.getAttribute("data-letter") === activeLetter;
      var matchesQuery = !needle || (entry.getAttribute("data-search") || "").indexOf(needle) !== -1;
      var show = matchesLetter && matchesQuery;
      entry.hidden = !show;
      if (show) visible += 1;
    });
    groups.forEach(function (group) {
      group.hidden = !group.querySelector(".entry:not([hidden])");
    });
    count.textContent = "";
    var strong = document.createElement("strong");
    strong.textContent = String(visible);
    count.appendChild(strong);
    count.appendChild(document.createTextNode(visible === 1 ? " entrada" : " entradas"));
    letters.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-letter-filter") === activeLetter ? "true" : "false");
    });
  }
  input.addEventListener("input", applyFilters);
  letters.forEach(function (button) {
    button.addEventListener("click", function () {
      activeLetter = button.getAttribute("data-letter-filter") || "all";
      applyFilters();
    });
  });
})();
</script>
</body>
</html>
`;

  const output = join(distRoot, page.outFile);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html, "utf8");
  console.log(`Diccionario SEO: ${page.outFile} (${entries.length} entradas)`);
}

renderPage(pages[0]);
renderPage(pages[1]);
writeFileSync(
  join(distRoot, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteRoot}</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
  <url>
    <loc>${siteRoot}diccionario/</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
  <url>
    <loc>${siteRoot}diccionario/ruso-espanol/</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
</urlset>
`,
  "utf8",
);
console.log("SEO: sitemap.xml (3 URL)");
