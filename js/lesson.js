// Simple lesson runner used by lesson.html
const LESSONS = {
  "responsive-web-design": {
    title: "Responsive Web Design",
    files: {
      "index.html": `<!doctype html>
<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body>
<header><h1>Responsive Layout</h1><p>Edit and Run.</p></header>
<main><div class="card">A</div><div class="card">B</div><div class="card">C</div></main>
</body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:24px;background:#0b0b0b;color:#fff}main{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.card{background:#ff7a00;padding:20px;border-radius:10px;color:#111;font-weight:700}@media(max-width:720px){main{grid-template-columns:1fr}}`,
      "script.js": `console.log('Starter script running');`
    }
  },
  "server-side-apis": {
    title: "Server-side APIs",
    files: {
      "index.html": `<!doctype html><html><body><h1>API Demo</h1><button id="call">Call</button><pre id="r"></pre></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px}`,
      "script.js": `document.getElementById('call').addEventListener('click',()=>{const d={message:'Hello'};document.getElementById('r').textContent=JSON.stringify(d,0,2);console.log('fake api',d)})`
    }
  },
  "data-analytics": {
    title: "Data Analytics",
    files: {
      "index.html": `<!doctype html><html><body><h1>Chart</h1><canvas id="c" width="600" height="200"></canvas></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px}`,
      "script.js": `const c=document.getElementById('c');const ctx=c.getContext('2d');[10,24,18,36,28].forEach((v,i)=>{ctx.fillStyle='#ff7a00';ctx.fillRect(50*i+10,200-v*4,30,v*4)});console.log('chart drawn')`
    }
  },
  "portfolio-launch": {
    title: "Portfolio Launch",
    files: {
      "index.html": `<!doctype html><html><body><h1>Portfolio</h1><p>Edit and preview.</p></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px}`,
      "script.js": `console.log('portfolio ready')`
    }
  },
  "ui-interaction": {
    title: "UI & Interaction",
    files: {
      "index.html": `<!doctype html><html><body><button id="t">Toggle</button><div id="p">Hidden</div></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px}#p{margin-top:12px;padding:12px;background:#fffbeb;border-radius:8px}`,
      "script.js": `document.getElementById('t').addEventListener('click',()=>{const p=document.getElementById('p');p.style.display=(p.style.display==='none'?'block':'none')})`
    }
  },
  "cloud-devops": {
    title: "Cloud & DevOps",
    files: {
      "index.html": `<!doctype html><html><body><h1>Deployment</h1><pre id="log"></pre></body></html>`,
      "style.css": `body{font-family:Inter,system-ui;padding:18px;background:#071024;color:#fff}pre{background:#021026;padding:10px;border-radius:8px}`,
      "script.js": `const l=document.getElementById('log');let i=0;const s=['Cloning','Installing','Testing','Deploying'];const t=setInterval(()=>{if(i<s.length){l.textContent+=s[i]+'\\n';i++}else{clearInterval(t)}},600)`
    }
  }
};

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

const lessonId = qs('lesson') || 'responsive-web-design';
const lesson = LESSONS[lessonId];

const els = {
  title: document.getElementById('lesson-title'),
  sub: document.getElementById('lesson-sub'),
  tabs: document.getElementById('file-tabs'),
  textarea: document.getElementById('code-area'),
  runBtn: document.getElementById('run-btn'),
  resetBtn: document.getElementById('reset-btn'),
  downloadBtn: document.getElementById('download-btn'),
  iframe: document.getElementById('preview'),
  autorun: document.getElementById('autorun'),
  consoleWrap: document.getElementById('console'),
  consoleOut: document.getElementById('console-output')
};

let files = {};
let currentFile = 'index.html';

function init() {
  if (!lesson) {
    els.title.textContent = 'Lesson not found';
    els.sub.textContent = lessonId;
    return;
  }
  files = JSON.parse(JSON.stringify(lesson.files));
  els.title.textContent = lesson.title;
  els.sub.textContent = lessonId;
  buildTabs();
  switchFile('index.html');
  attach();
  run();
  window.addEventListener('message', handleMessage);
}

function buildTabs() {
  els.tabs.innerHTML = '';
  Object.keys(files).forEach((fname) => {
    const btn = document.createElement('button');
    btn.className = 'file-tab' + (fname === 'index.html' ? ' active' : '');
    btn.dataset.file = fname;
    btn.textContent = fname;
    btn.addEventListener('click', () => switchFile(fname));
    els.tabs.appendChild(btn);
  });
}

function switchFile(fname) {
  currentFile = fname;
  document.querySelectorAll('.file-tab').forEach(t => t.classList.toggle('active', t.dataset.file === fname));
  els.textarea.value = files[fname] || '';
  els.textarea.focus();
}

function attach() {
  els.textarea.addEventListener('input', () => {
    files[currentFile] = els.textarea.value;
    if (els.autorun.checked) run();
  });
  els.runBtn.addEventListener('click', run);
  els.resetBtn.addEventListener('click', () => {
    files = JSON.parse(JSON.stringify(lesson.files));
    switchFile(currentFile);
    run();
  });
  els.downloadBtn.addEventListener('click', downloadAll);
}

function run() {
  const html = buildPreviewHtml(files);
  els.iframe.srcdoc = html;
  els.consoleWrap.classList.remove('hidden');
  els.consoleOut.innerHTML = '';
}

function buildPreviewHtml(files) {
  let doc = files['index.html'] || '<body></body>';
  const style = files['style.css'] || '';
  const script = files['script.js'] || '';
  if (doc.includes('</head>')) {
    doc = doc.replace('</head>', `<style>${style}</style></head>`);
  } else {
    doc = `<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>${style}</style></head>${doc}`;
  }
  const proxy = `<script>
(function(){
  const orig=console.log;
  function toStr(a){try{return typeof a==='object'?JSON.stringify(a):String(a)}catch(e){return String(a)}}
  console.log=function(...args){orig.apply(console,args);parent.postMessage({__devrise_console:args.map(toStr).join(' ')}, '*')};
  window.addEventListener('error', e=>{parent.postMessage({__devrise_console:'Error: '+e.message+' at '+e.filename+':'+e.lineno}, '*')});
})();
</script>`;
  if (doc.includes('</body>')) {
    doc = doc.replace('</body>', `<script>${script}</script>${proxy}</body>`);
  } else {
    doc += `<script>${script}</script>${proxy}`;
  }
  return doc;
}

function handleMessage(ev) {
  if (!ev?.data?.__devrise_console) return;
  const d = String(ev.data.__devrise_console);
  const el = document.createElement('div');
  el.textContent = d;
  els.consoleOut.appendChild(el);
  els.consoleOut.scrollTop = els.consoleOut.scrollHeight;
}

function downloadAll() {
  const blob = new Blob([Object.entries(files).map(([n,c])=>`----- ${n} -----\n${c}\n\n`).join('')], {type:'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${lessonId}-files.txt`; a.click(); URL.revokeObjectURL(a.href);
}

init();