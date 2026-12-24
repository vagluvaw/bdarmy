import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const out = path.join(root, 'www');
fs.mkdirSync(out, { recursive: true });
const src = path.join(root, 'game.html');
if (!fs.existsSync(src)) { console.error('game.html missing! Create it from the game code.'); process.exit(1); }
let html = fs.readFileSync(src, 'utf8');
const head = '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0b0f14"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="apple-touch-icon" href="icons/icon-192.png"><link rel="icon" href="icons/icon-192.png">';
html = html.replace('</head>', head + '</head>');
const inject = `
<style>
#fsFab{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;width:46px;height:46px;border-radius:12px;border:2px solid #ffd21f;background:rgba(13,17,22,.92);color:#ffd21f;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 18px rgba(255,210,31,.45)}
#fsFab svg{width:22px;height:22px;fill:currentColor}
#fsFab:active{transform:scale(.9)}
body.fs-on #fsFab{opacity:.4}
@media(max-height:500px){
  #scr-menu .menubody{padding-top:54px;padding-bottom:26px;justify-content:flex-start}
  .logo{margin-bottom:10px}
  .logotxt .l1{font-size:26px}.logotxt .l2{font-size:30px}.logotxt .l3{font-size:10px}
  .logosun{width:78px;height:78px;top:-16px;left:52px}
  .logosoldier{width:60px;height:84px;top:-24px;left:78px}
  .mbtns{gap:7px}.mbtn{padding:8px 16px;font-size:16px}
  .menuhint{display:none}.tagline{bottom:6px;font-size:12px}
}
</style>
<div id="fsFab" title="Fullscreen"><svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/></svg></div>
<script>
(function(){
  var fab=document.getElementById('fsFab'),app=document.getElementById('app')||document.documentElement;
  function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
  function sync(){document.body.classList.toggle('fs-on',isFs());}
  function enter(){
    var req=app.requestFullscreen||app.webkitRequestFullscreen;
    if(req){try{var p=req.call(app,{navigationUI:'hide'});if(p&&p.then)p.then(function(){try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(function(){});}catch(e){}}).catch(function(){});}catch(e){}}
    else{window.scrollTo(0,1);alert('Fullscreen API নেই। Chrome menu → Install app / Add to Home screen করে খুলুন।');}
  }
  function exit(){var ex=document.exitFullscreen||document.webkitExitFullscreen;if(ex)ex.call(document);}
  fab.addEventListener('click',function(){isFs()?exit():enter();});
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('webkitfullscreenchange',sync);
  document.addEventListener('pointerdown',function(e){
    var t=e.target.closest&&e.target.closest('#btn-newplay,.mplay,#btn-next,#btn-retry');
    if(t&&('ontouchstart' in window)&&!isFs())enter();
  },true);
})();
<\/script>
<script>
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
<\/script>
`;
html = html.replace('</body>', inject + '</body>');
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['manifest.webmanifest', 'sw.js', 'icon.svg']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
try {
  const sharp = (await import('sharp')).default;
  const svg = fs.readFileSync(path.join(root, 'icon.svg'));
  for (const s of [192, 512]) await sharp(svg).resize(s, s).png().toFile(path.join(out, 'icons', 'icon-' + s + '.png'));
  console.log('icons OK');
} catch (e) {
  fs.copyFileSync(path.join(root, 'icon.svg'), path.join(out, 'icons/icon-192.png'));
  fs.copyFileSync(path.join(root, 'icon.svg'), path.join(out, 'icons/icon-512.png'));
  console.log('sharp missing, SVG fallback copied');
}
console.log('www ready');
