const $ = selector => document.querySelector(selector);
const dialog = $('dialog'), body = $('#dialog-body');
const money = cents => '$'+(cents/100).toFixed(2);
let mode='SMP', products=[], category='all', player='', cart={}, revision;
const valid = name => /^(?:[a-zA-Z0-9_]{3,16}|\.[a-zA-Z0-9_]{1,16})$/.test(name);
try {
  const saved=JSON.parse(localStorage.getItem('bb-preview'));
  if(valid(saved.player)) player=saved.player;
  cart=saved.cart || {};
} catch {}
function sync(){
  $('.account').textContent=player || 'Enter username';
  $('#basket-count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
  try { localStorage.setItem('bb-preview',JSON.stringify({player,cart})); } catch {}
}
function show(title,html){
  $('#dialog-title').textContent=title;
  body.innerHTML=html;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
$('.close').onclick=()=>dialog.close();
function username(after=()=>dialog.close()){
  show('Minecraft username','<form><label for="player">Your exact in-game name</label><input id="player" maxlength="17" autocomplete="off" placeholder="Steve or .Steve"><p class="hint">Bedrock players, include the leading dot. Saved only in this browser.</p><p class="error" role="alert"></p><button class="button primary">Save username</button></form>');
  const input=$('#player');
  input.value=player;
  input.focus();
  $('form').onsubmit=e=>{
    e.preventDefault();
    if(!valid(input.value.trim())) { $('.error').textContent='Use 3–16 letters, numbers or underscores for Java, or a dot followed by 1–16 for Bedrock.'; return; }
    player=input.value.trim(); sync(); after();
  };
  if(player) {
    const clear=document.createElement('button');
    clear.className='remove'; clear.textContent='Forget username';
    clear.onclick=()=>{player='';sync();dialog.close()};
    body.append(clear);
  }
}
function render(group){
  category=group;
  $('#products').dataset.view=group;
  $('#compare').hidden=mode!=='SMP';
  $('#shop-title').textContent=({all:'FEATURED PACKAGES',coins:'COINS',keys:'CRATE KEYS',ranks:'RANKS'})[group];
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  $('.catalog-label').textContent=mode+' COLLECTION';
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===group));
  $('#category-note').textContent=group==='ranks'?'Add a rank directly or use Coins in game. USD preview.':group==='coins'?'Bonus Coins included in the totals below. Preview only.':'Preview only · No payments or delivery.';
  if(mode==='SkyRealms' && group==='ranks'){
    $('#category-note').textContent='SkyRealms ranks have not been confirmed.';
    $('#products').innerHTML='<button class="button primary" data-filter="coins">Browse SkyRealms Coins</button>';
    return;
  }
  $('#products').innerHTML=products.filter(p=>p.mode===mode && (group==='all'?[21,5,8,23,121,123,105,106].includes(p.id):p.group===group)).map(p=>`
    <article class="product ${p.group} art-${p.art}" style="--order:${p.art??0}"><div class="product-art"><span class="product-tag">${p.mode+' · '+p.group.toUpperCase()}</span><span aria-hidden="true" class="sprite s${p.sprite}"></span></div>
    <div class="product-body"><h3>${p.name}</h3><p>${p.group==='ranks'?'SMP rank · '+p.coins.toLocaleString('en-US')+' Coins in game':p.group==='coins'?p.total.toLocaleString('en-US')+' Coins total':p.cents?'Open one '+p.name.split(' ')[0]+' crate on '+p.mode+'.':'Available in the SMP coin shop.'}</p>
    <div class="product-bottom">${p.cents?'<span class="price">'+money(p.cents)+'<small>USD</small></span><button data-add="'+p.id+'">Add to basket</button>':'<span class="rank-price">In-game only</span><button data-filter="coins">Browse coins</button>'}</div></div></article>`).join('');
}
function basket(review=false){
  const items=products.filter(p=>cart[p.id]);
  const total=items.reduce((sum,p)=>sum+p.cents*cart[p.id],0);
  show(review?'Checkout preview':'Your basket',items.length?`
    <p class="recipient">Player <button data-edit>${player||'Enter username'}</button></p>
    ${items.map(p=>`<div class="cart-row"><span aria-hidden="true" class="sprite s${p.sprite}"></span><div><h3>${p.name}</h3>
    <p>${p.mode}</p><div class="quantity"><button aria-label="Decrease ${p.name}" data-minus="${p.id}">−</button>${cart[p.id]}<button aria-label="Increase ${p.name}" data-add="${p.id}" ${p.group==='ranks'||cart[p.id]>=99?'disabled':''}>+</button><button class="remove" data-remove="${p.id}" style="width:auto">Remove</button></div></div><strong>${money(p.cents*cart[p.id])}</strong></div>`).join('')}
    <div class="cart-total">Total <span>${money(total)} USD</span></div>
    <p class="cart-note">Local preview only. No payment, order or delivery.</p>
    <button class="button primary checkout" ${review?'data-done':'data-review'}>${review?'Finish preview':'Preview checkout'}</button>`:'<div class="empty"><p>Your basket is empty.</p><button class="button primary" data-done>Browse store</button></div>');
}
document.addEventListener('click',async e=>{
  const target=e.target.closest('button,a');
  if(!target)return;
  const d=target.dataset;
  if(d.mode){mode=d.mode;render(category)}
  if(d.category||d.filter){render(d.category||d.filter)}
  if(d.action==='username')username();
  if(d.action==='basket')basket();
  if('edit' in d)username(()=>basket());
  if('review' in d)player?basket(true):username(()=>basket(true));
  if('done' in d){dialog.close();$('#shop').scrollIntoView()}
  const id=d.add||d.minus||d.remove;
  if(id){
    cart[id]=d.remove?0:Math.min(products.find(p=>p.id===Number(id)).group==='ranks'?1:99,(cart[id]||0)+(d.add?1:-1));
    if(!cart[id])delete cart[id];
    sync(); basket();
  }
  if(d.action==='copy'){
    const toast=$('#toast');
    try{await navigator.clipboard.writeText('play.bloc.kz');toast.textContent='Server address copied'}catch{toast.textContent='Server address — play.bloc.kz'}
    toast.className='visible';setTimeout(()=>toast.className='',2400);
  }
});
fetch('catalog.json').then(r=>r.json()).then(data=>{
  products=data;
  cart=Object.fromEntries(products.filter(p=>p.cents&&Number.isInteger(cart[p.id])&&cart[p.id]>0&&cart[p.id]<=99).map(p=>[p.id,cart[p.id]]));
  sync();render(category);
}).catch(()=>$('#products').textContent='Could not load products. Refresh to retry.');


(function initHomeEntrance() {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !Element.prototype.animate) return;

  const records = [];
  let observer;
  let epoch = 0;
  let statsCountEnd = 0;
  let ready = false;
  let stopped = false;
                                                                            
  const ease = 'cubic-bezier(.4, 0, .2, 1)';

  function add(selector, delay, duration, kind = 'soft', stagger = 0) {
    document.querySelectorAll(selector).forEach((element, index) => {
      const opacity = getComputedStyle(element).opacity;
      const frames = kind === 'graffiti'
        ? [{ clipPath: 'inset(-120% 150% -120% -100%)' }, { clipPath: 'inset(-120% 150% -120% -100%)' }]
        : [{ opacity: 0 }, { opacity }];
      const animation = element.animate(frames, {
        duration, easing: ease, fill: 'both'
      });
      animation.pause();
      animation.currentTime = 0;
      const record = { element, animation, delay: delay + index * stagger, kind, started: false };
      animation.onfinish = () => animation.cancel();
      records.push(record);
    });
  }

  function fadeGraffiti(record, delay) {
    brushFontsReady.then(() => {
      if (!stopped && record.element.isConnected) paintGraffiti(record, delay);
    }).catch(() => record.animation.cancel());
  }

  function paintGraffiti(record, delay) {
    const element = record.element;
    const text = element.textContent.trim();
    const style = getComputedStyle(element);
    const context = document.createElement('canvas').getContext('2d');
    if (!context) { record.animation.cancel(); return; }
    context.font = style.font;
    context.fontKerning = style.fontKerning;
    const spacing = parseFloat(style.letterSpacing) || 0;
    const width = element.clientWidth;
    const advance = n => context.measureText(text.slice(0, n)).width + spacing * n;
    const original = [...element.childNodes];
    const ink = element.querySelector('.home__fivem-ink');
    const base = document.createElement('span');
    base.textContent = text;
    base.style.opacity = '0';
    element.replaceChildren(base);
    const effects = [];
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      element.replaceChildren(...original);
      effects.forEach(effect => effect.cancel());
      record.finishGraffiti = null;
    };
    record.finishGraffiti = finish;
                                                                                 
    [...text].forEach((letter, index) => {
      const left = index ? advance(index) : -width;
      const right = index === text.length - 1 ? -width : width - advance(index + 1);
      const layer = document.createElement('span');
      if (ink) layer.append(ink.cloneNode(true));
      else layer.textContent = text;
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:absolute;inset:0;white-space:nowrap;pointer-events:none;';
      layer.style.clipPath = `inset(-200% ${right}px -200% ${left}px)`;
      element.append(layer);
      const effect = layer.animate([
        { opacity: 0 },
        { opacity: 1 }
      ], {
        duration: 820, delay: delay + index * 80,
        easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'
      });
      effects.push(effect);
    });
    record.animation.cancel();
    effects[effects.length - 1].onfinish = finish;
                                                                                
    window.addEventListener('resize', finish, { once: true });
    const cleanup = finish;
    record.finishGraffiti = () => {
      window.removeEventListener('resize', cleanup);
      finish();
    };
    effects[effects.length - 1].onfinish = record.finishGraffiti;
  }

  function count(record, delay) {
    const value = record.element.querySelector('dt');
    if (!value) return;
    const original = value.textContent;
    const match = original.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;
    const target = Number(match[1]);
    const decimals = (match[1].split('.')[1] || '').length;
    const suffix = match[2];
    const savedPosition = value.style.position;
                                                                         
    const base = document.createElement('span');
    base.textContent = original;
    base.style.opacity = '0';
    const overlay = document.createElement('span');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = 'position:absolute;inset:0;white-space:nowrap;';
    overlay.textContent = (0).toFixed(decimals) + suffix;
    value.style.position = 'relative';
    value.replaceChildren(base, overlay);
    let frame;
    const finish = () => {
      cancelAnimationFrame(frame);
      value.textContent = original;
      value.style.position = savedPosition;
      record.finishCount = null;
    };
    record.finishCount = finish;
    const start = performance.now() + delay;
                                                                                  
    if (start >= statsCountEnd) statsCountEnd = start + 2400;
    const end = statsCountEnd;
    const lastStep = Math.max(0, target - 10 ** -decimals);
    const tick = now => {
      if (now >= end) {
        finish();
        return;
      }
      const progress = Math.max(0, (now - start) / (end - start));
      const eased = 1 - Math.pow(1 - progress, 3);
      overlay.textContent = Math.min(target * eased, lastStep).toFixed(decimals) + suffix;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function reveal(record, immediate = false) {
    if (record.started || stopped) return;
    record.started = true;
    const delay = immediate ? 0 : Math.max(0, epoch + record.delay - performance.now());
    if (record.kind === 'graffiti') {
      fadeGraffiti(record, delay);
      observer?.unobserve(record.element);
      return;
    }
    record.animation.effect.updateTiming({ delay });
    if (record.element.matches('.home__stats > div')) count(record, delay + 180);
    record.animation.play();
    observer?.unobserve(record.element);
  }

  function stop() {
    stopped = true;
    observer?.disconnect();
    records.forEach(record => { record.animation.cancel(); record.finishCount?.(); record.finishGraffiti?.(); });
    document.removeEventListener('focusin', onFocus);
    motion.removeEventListener('change', onMotionChange);
    window.removeEventListener('pageshow', onPageShow);
  }

  function onFocus(event) {
    records.forEach(record => {
      if (record.element === event.target || record.element.contains(event.target)) {
                                                                     
        record.started = true;
        record.animation.cancel();
        observer?.unobserve(record.element);
      }
    });
  }
  function onMotionChange(event) { if (event.matches) stop(); }
  function onPageShow(event) { if (event.persisted) stop(); }

  try {
    add('.home__backdrop', 0, 1800);
    add('.home__background', 100, 1900);
    add('.home__frame', 350, 1800);
    add('.desktopLinksWrapTopNav > .linkItemTopNav > .linkAnchorTopNav', 100, 1200, 'soft', 55);
    add('.mobileTriggerWrapTopNav', 100, 1200);
                                                            
    add('.navMainTopNav .rightControlsTopNav > .btnAuthTopNav, .navMainTopNav .rightControlsTopNav > .nav-account__basket, .navMainTopNav .rightControlsTopNav > .nav-account .nav-account__identity, .navMainTopNav .rightControlsTopNav > .nav-account .nav-account__basket', 100, 1200);
    add('.canx-title', 200, 1700);
    add('.home__woman', 300, 1900);
    add('.home__soldier', 450, 1900);
    add('.home__stay', 650, 1600);
    add('.home__fivem', 750, 700, 'graffiti');
    add('.home__socials > a', 400, 1300, 'soft', 70);
    add('.home__description', 650, 1400);
    add('.home__actions > *', 800, 1400, 'soft', 80);
    add('.home__stats > div', 1000, 1400, 'soft', 120);

    document.addEventListener('focusin', onFocus);
    motion.addEventListener('change', onMotionChange);
    window.addEventListener('pageshow', onPageShow);

    async function start() {
      const images = [...document.querySelectorAll('.home__woman, .home__soldier')];
      const assets = images.map(image => image.decode?.().catch(() => {}));
      if (document.fonts) assets.push(document.fonts.ready);
                                                                   
      await Promise.race([
        Promise.allSettled(assets),
        new Promise(resolve => setTimeout(resolve, 1100))
      ]);
      if (stopped) return;
      epoch = performance.now();
      ready = true;
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const record = records.find(item => item.element === entry.target);
            if (record) reveal(record);
          });
        }, { threshold: .04 });
      }
      records.forEach(record => {
        const rect = record.element.getBoundingClientRect();
        if (rect.width && rect.height && rect.bottom > 0 && rect.top < window.innerHeight) {
          reveal(record);
        } else if (observer && rect.width && rect.height) {
          observer.observe(record.element);
        } else {
          record.animation.cancel();
        }
      });
    }
    start().catch(stop);
    setTimeout(() => { if (!ready) stop(); }, 2500);
  } catch {
    stop();
  }
})();

                                                                                  

if(location.hash==='#patron') location.replace('#patrons');
window.addEventListener('hashchange',()=>{
  if(location.hash==='#patron') location.replace('#patrons');
});
// Standard 64x64 skin UV layout. Model coordinates use one em per texture pixel.
const scene=$('.scene'), model=$('.model');
function cuboid(x,y,w,h,d,u,v,extra=0){
  const part=document.createElement('div');
  part.className='part';
  part.style.transform='translate3d('+x+'em,'+y+'em,0) scale3d('+[w,h,d].map(n=>1+extra/n).join(',')+')';
  model.append(part);
  function face(width,height,left,top,rotation,z,light){
    const side=document.createElement('div');
    side.className='face';
    side.style.cssText='width:'+width+'em;height:'+height+'em;margin:'+(-height/2)+'em 0 0 '+(-width/2)+'em;background-position:-'+left+'em -'+top+'em;transform:'+rotation+' translateZ('+z+'em);filter:brightness('+light+')';
    part.append(side);
  }
  face(w,h,u+d,v+d,'rotateY(0deg)',d/2,1);
  face(w,h,u+2*d+w,v+d,'rotateY(180deg)',d/2,.85);
  face(d,h,u,v+d,'rotateY(-90deg)',w/2,.8);
  face(d,h,u+d+w,v+d,'rotateY(90deg)',w/2,.91);
  face(w,d,u+d,v,'rotateX(90deg)',h/2,1.05);
  face(w,d,u+d+w,v,'rotateX(-90deg) scaleY(-1)',h/2,.7);
}
for(const [x,y,w,h,d,u,v,a,b] of [[0,-12,8,8,8,0,0,32,0],[0,-2,8,12,4,16,16,16,32],[-6,-2,4,12,4,40,16,40,32],[6,-2,4,12,4,32,48,48,48],[-2,10,4,12,4,0,16,0,32],[2,10,4,12,4,16,48,0,48]]){
  cuboid(x,y,w,h,d,u,v);cuboid(x,y,w,h,d,a,b,w===8&&h===8?1:.5);
}
let yaw=-27,pitch=-9,drag;
function turn(dx,dy){
  yaw+=dx;pitch=Math.max(-55,Math.min(55,pitch+dy));
  model.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
}
turn(0,0);
scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);drag=e};
scene.onpointermove=e=>{if(drag){turn((e.clientX-drag.clientX)*.8,(drag.clientY-e.clientY)*.45);drag=e}};
scene.onlostpointercapture=()=>drag=null;
scene.onkeydown=e=>{
  const delta={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];
  if(delta){e.preventDefault();turn(...delta)}
};

function communityPage(){
  const key=location.hash.slice(1);
  const separate=['features','voting'].includes(key);
  document.body.classList.toggle('community-page',separate);
  document.querySelectorAll('.destination').forEach(page=>page.hidden=separate?page.id!==key:page.id!=='voting');
  document.title=(separate?key[0].toUpperCase()+key.slice(1):'Server Store')+' | BlockBusterMC';
  document.querySelectorAll('.nav nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+key && separate));
  if(separate||!key)window.scrollTo({top:0,behavior:'instant'});
  else document.getElementById(key)?.scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',communityPage);
communityPage();
window.addEventListener('load',communityPage);
