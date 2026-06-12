// Lightweight in-browser lesson editor + runner (fixed)
const LESSONS = {
  "responsive-web-design": {
    title: "Responsive Web Design",
    files: {
      "index.html": `<!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Welcome to Responsive Layout</h1>
    <p>Edit the code and press Run.</p>
  </header>
  <main>
    <div class="card">Card A</div>
    <div class="card">Card B</div>
    <div class="card">Card C</div>
  </main>
  <script src="script.js"></script>
</body>
</html>`,

      "style.css": `:root{--accent:#ff7a00}
*{box-sizing:border-box;font-family:Inter,system-ui,Segoe UI,Arial}
body{margin:0;background:#0b0b0b;color:#fff;display:flex;flex-direction:column;gap:24px;padding:32px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:linear-gradient(135deg,var(--accent),#ff9c2a);padding:24px;border-radius:12px;color:#111;font-weight:700;text-align:center}
@media (max-width:720px){main{grid-template-columns:repeat(1,1fr)}}`,

      "script.js": `console.log('Starter script running — edit me');`
    }
  },

  "server-side-apis": {
    title: "Server-side APIs (static demo)",
    files: {
      "index.html": `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body>
<h1>API Demo (client)</h1>
<button id="call">Call fake API</button>
<pre id="result"></pre>
<script src="script.js"></script>
</body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:24px;background:#fff;color:#111}pre{background:#f4f4f4;padding:12px;border-radius:8px}`,
      "script.js": `document.getElementById('call').addEventListener('click', async ()=>{
  // simulate fetching server data
  const data = {message:'Hello from the (simulated) API', time:new Date().toLocaleString()};
  document.getElementById('result').textContent = JSON.stringify(data, null, 2);
  console.log('API responded', data);
});`
    }
  },

  "data-analytics": {
    title: "Data Analytics (client visual)",
    files: {
      "index.html": `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><link rel="stylesheet" href="style.css"></head><body>
<h1>Simple Chart</h1>
<canvas id="chart" width="600" height="300"></canvas>
<script src="script.js"></script>
</body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px;background:#f8fafc;color:#111}`,
      "script.js": `const c=document.getElementById('chart');const ctx=c.getContext('2d');const vals=[10,24,18,36,28];ctx.fillStyle='#ff7a00';vals.forEach((v,i)=>ctx.fillRect(60*i+12,300-v*6,40,v*6));console.log('Chart drawn')`
    }
  },

  "portfolio-launch": {
    title: "Portfolio Launch",
    files: {
      "index.html": `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><link rel="stylesheet" href="style.css"></head><body><header><h1>My Portfolio</h1></header><section><p>Edit and preview a simple portfolio.</p></section><script src="script.js"></script></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:20px;background:#fff;color:#111}header{border-bottom:2px solid #eee;padding-bottom:12px;margin-bottom:16px}`,
      "script.js": `console.log('Portfolio preview ready')`
    }
  },

  "ui-interaction": {
    title: "UI & Interaction",
    files: {
      "index.html": `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><link rel="stylesheet" href="style.css"></head><body><button id="toggle">Toggle</button><div id="panel" class="hidden">Hello — toggled content</div><script src="script.js"></script></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:24px}#panel.hidden{display:none}#panel{margin-top:12px;padding:12px;background:#fffbeb;border-radius:8px}`,
      "script.js": `document.getElementById('toggle').addEventListener('click',()=>document.getElementById('panel').classList.toggle('hidden'))`
    }
  },

  "cloud-devops": {
    title: "Cloud & DevOps (static demo)",
    files: {
      "index.html": `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body><h1>Deployment Demo</h1><p>Simulated CI output below</p><pre id="log"></pre><script src="script.js"></script></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px;background:#0b1220;color:#fff}pre{background:#071024;padding:12px;border-radius:8px}`,
      "script.js": `const l=document.getElementById('log');let i=0;const steps=['Cloning repo','Installing dependencies','Running tests','Deploying'];const t=setInterval(()=>{if(i<steps.length){l.textContent+=steps[i]+'\\n';i++;}else{clearInterval(t);}},700);`
    }
  }
};

let currentLesson = null;
let currentFile = "index.html";
let editorFiles = {};

function createEditorElements() {
  return {
    panel: document.getElementById("editor-panel"),
    lessonTitle: document.getElementById("editor-lesson-title"),
    runBtn: document.getElementById("editor-run"),
    resetBtn: document.getElementById("editor-reset"),
    downloadBtn: document.getElementById("editor-download"),
    closeBtn: document.getElementById("editor-close"),
    textarea: document.getElementById("editor-textarea"),
    fileTabs: Array.from(document.querySelectorAll(".file-tab")),
    iframe: document.getElementById("preview-frame"),
    autoRun: document.getElementById("auto-run"),
    consoleWrap: document.getElementById("preview-console"),
    consoleOut: document.getElementById("console-output")
  };
}

function initEditor() {
  // ensure DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEditor);
    return;
  }

  const els = createEditorElements();
  if (!els.panel) return; // editor not on page

  // attach lesson open buttons
  document.querySelectorAll(".open-lesson").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".course-card");
      const id = card?.dataset.lesson;
      if (!id || !LESSONS[id]) return;
      openLesson(id, els);
    });
  });

  els.fileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchFile(tab.dataset.file, els);
    });
  });

  els.runBtn?.addEventListener("click", () => runPreview(els));
  els.resetBtn?.addEventListener("click", () => {
    if (!currentLesson) return;
    editorFiles = JSON.parse(JSON.stringify(LESSONS[currentLesson].files));
    switchFile(currentFile, els);
    runPreview(els);
  });

  els.downloadBtn?.addEventListener("click", () => downloadZip(editorFiles, currentLesson));
  els.closeBtn?.addEventListener("click", () => closeEditor(els));

  els.autoRun?.addEventListener("change", () => {
    if (els.autoRun.checked) runPreview(els);
  });

  window.addEventListener("message", (ev) => {
    if (ev?.data?.devriseConsole) {
      appendConsole(String(ev.data.devriseConsole), els);
    }
  });
}

function openLesson(id, els) {
  currentLesson = id;
  editorFiles = JSON.parse(JSON.stringify(LESSONS[id].files));
  currentFile = "index.html";
  els.lessonTitle.textContent = LESSONS[id].title;
  els.panel.classList.remove("hidden");
  els.panel.setAttribute("aria-hidden", "false");
  switchFile(currentFile, els);
  updateActiveTab(currentFile);
  runPreview(els);
}

function switchFile(file, els) {
  currentFile = file;
  updateActiveTab(file);
  const code = editorFiles[file] ?? "";
  els.textarea.value = code;
  els.textarea.oninput = () => {
    editorFiles[currentFile] = els.textarea.value;
    if (els.autoRun?.checked) runPreview(els);
  };
}

function updateActiveTab(file) {
  document.querySelectorAll(".file-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.file === file);
  });
}

function runPreview(els) {
  const html = buildPreviewHtml(editorFiles);
  els.iframe.srcdoc = html;
  els.consoleWrap.classList.remove("hidden");
  els.consoleOut.innerHTML = "";
}

function buildPreviewHtml(files) {
  const html = files["index.html"] ?? "<body></body>";
  const style = files["style.css"] ?? "";
  const script = files["script.js"] ?? "";
  let doc = html;
  if (doc.includes("</head>")) {
    doc = doc.replace("</head>", `<style>${style}</style></head>`);
  } else {
    doc = `<head><style>${style}</style></head>${doc}`;
  }
  const consoleProxy = `
<script>
(function(){
  const orig = console.log;
  function send(v){ try{ parent.postMessage({devriseConsole:String(v)}, "*"); }catch(e){} }
  console.log = function(...args){ orig.apply(console,args); send(args.map(a=>typeof a==='object'?JSON.stringify(a):String(a)).join(' ')); };
  window.addEventListener('error', (ev)=>{ send('Error: '+ev.message+' at '+ev.filename+':'+ev.lineno); });
})();
</script>`;
  if (doc.includes("</body>")) {
    doc = doc.replace("</body>", `<script>${script}</script>${consoleProxy}</body>`);
  } else {
    doc += `<script>${script}</script>${consoleProxy}`;
  }
  return doc;
}

function appendConsole(text, els) {
  if (!els || !els.consoleOut) return;
  const el = document.createElement("div");
  el.textContent = text;
  els.consoleOut.appendChild(el);
  els.consoleOut.scrollTop = els.consoleOut.scrollHeight;
}

function closeEditor(els) {
  els.panel.classList.add("hidden");
  els.panel.setAttribute("aria-hidden", "true");
  els.iframe.srcdoc = "";
  currentLesson = null;
}

function downloadZip(files, lessonId) {
  const blobContent = Object.entries(files).map(([name, content]) => `----- ${name} -----\n${content}\n\n`).join("");
  const blob = new Blob([blobContent], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${lessonId || "lesson"}-files.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export { initEditor };