(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px', threshold:.12});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('show'); }); }

  var header = document.querySelector('.header'), dock = document.getElementById('dock'), bar = document.querySelector('.bar'), totop = document.querySelector('.totop');
  var px = [].slice.call(document.querySelectorAll('[data-px]')), cta = document.getElementById('contact'), tick = false;
  function onScroll(){
    var y = window.scrollY, vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
    header.classList.toggle('on', y > 10);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
    if (totop) totop.classList.toggle('on', y > 900);
    var c = cta ? cta.getBoundingClientRect() : null;
    if (dock) dock.classList.toggle('on', y > 400 && !(c && c.top < vh && c.bottom > 0));
    if (!reduce) px.forEach(function(img){
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height/2 - vh/2) / vh;
      img.style.transform = 'translate3d(0,' + (p * -44).toFixed(1) + 'px,0)';
    });
    tick = false;
  }
  window.addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(onScroll); } }, {passive:true});
  onScroll();
  if (totop) totop.addEventListener('click', function(){ window.scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); });

  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  function setMenu(open){ nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く'); }
  btn.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') setMenu(false); });

  // トップの写真の切り替え
  var slides = [].slice.call(document.querySelectorAll('.slide')), dots = [].slice.call(document.querySelectorAll('.pager button:not(.pp)')), num = document.querySelector('.pager .num');
  if (slides.length > 1) {
    var cur = 0, DUR = 6000, timer = null, paused = false, pp = document.querySelector('.pager .pp');
    function go(n){
      cur = (n + slides.length) % slides.length;
      slides.forEach(function(s, i){ s.classList.toggle('on', i === cur); });
      dots.forEach(function(d, i){ d.classList.remove('on'); void d.offsetWidth; if (i === cur) d.classList.add('on'); d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
      if (num) num.textContent = '0' + (cur + 1) + ' / 0' + slides.length;
      clearTimeout(timer);
      if (!reduce && !paused) timer = setTimeout(function(){ go(cur + 1); }, DUR);
    }
    dots.forEach(function(d, i){ d.style.setProperty('--dur', DUR + 'ms'); d.addEventListener('click', function(){ go(i); }); });
    if (pp) pp.addEventListener('click', function(){ paused = !paused; pp.textContent = paused ? '▶' : '❚❚'; pp.setAttribute('aria-label', paused ? '写真の切り替えを再開する' : '写真の切り替えを止める'); document.querySelector('.hero').classList.toggle('paused', paused); go(cur); });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) clearTimeout(timer); else go(cur); });
    go(0);
  }
})();

// ===== 2026-12-23 追加: 画面幅に合わせた拡大・奥行き・マウスへの反応 =====
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var html = document.documentElement, Z = 1;
  // 1440pxより広い画面では、全体を画面幅に合わせて拡大する(最大1.6倍)
  function fit(){ var w = window.innerWidth; Z = w > 1440 ? Math.min(w / 1440, 1.6) : 1; html.style.zoom = Z === 1 ? '' : Z; html.style.setProperty('--z', Z); }
  fit(); window.addEventListener('resize', fit);
  if (reduce) return;

  // スクロールに合わせて: 背景が奥から近づく / 文字が横から流れてくる / 大きな文字の帯が流れる
  var deep = [].slice.call(document.querySelectorAll('[data-deep]')), sx = [].slice.call(document.querySelectorAll('[data-sx]')), mq = [].slice.call(document.querySelectorAll('[data-mq]')), tick = false;
  function prog(el, span){ var r = el.getBoundingClientRect(), vh = window.innerHeight; return Math.max(0, Math.min(1, (vh - r.top) / (vh * span))); }
  function frame(){
    deep.forEach(function(el){ var p = prog(el, .8), e = 1 - Math.pow(1 - p, 3); el.style.setProperty('--ci', ((1 - e) * 9).toFixed(2) + '%'); el.style.setProperty('--cj', ((1 - e) * 7).toFixed(2) + '%'); el.style.setProperty('--ps', (1.22 - .22 * e).toFixed(3)); });
    sx.forEach(function(el){ var host = el.closest('section') || el.parentNode, p = prog(host, .7), e = 1 - Math.pow(1 - p, 3); el.style.transform = 'translate3d(' + ((1 - e) * parseFloat(el.getAttribute('data-sx')) * 160).toFixed(1) + 'px,0,0)'; el.style.opacity = Math.min(1, p * 1.5).toFixed(2); });
    mq.forEach(function(el){ var r = el.parentNode.getBoundingClientRect(); if (r.bottom < -200 || r.top > window.innerHeight + 200) return; el.style.transform = 'translate3d(' + ((r.top - window.innerHeight) * .45).toFixed(1) + 'px,0,0)'; });
    tick = false;
  }
  window.addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(frame); } }, {passive:true});
  window.addEventListener('resize', frame); frame();

  if (!fine) return;
  // トップ: マウスの位置で写真と文字が少しずれて動く(奥行き)
  var hero = document.querySelector('.hero');
  if (hero) {
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    function loop(){ cx += (tx - cx) * .07; cy += (ty - cy) * .07; hero.style.setProperty('--mx', cx.toFixed(3)); hero.style.setProperty('--my', cy.toFixed(3)); if (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = false; }
    function kick(){ if (!run){ run = true; requestAnimationFrame(loop); } }
    hero.addEventListener('mousemove', function(e){ var r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; kick(); });
    hero.addEventListener('mouseleave', function(){ tx = ty = 0; kick(); });
  }
  // 写真: マウスの位置に合わせて傾く(立体)+光の反射
  [].forEach.call(document.querySelectorAll('.item .zoom,.scene .zoom,.others .zoom'), function(el){
    el.addEventListener('mousemove', function(e){ var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg) scale(1.02)';
      el.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%'); el.style.setProperty('--gy', ((y + .5) * 100).toFixed(1) + '%'); });
    el.addEventListener('mouseleave', function(){ el.style.transform = ''; });
  });
  // 一覧の行やパネル: マウスの位置が淡く光る
  document.addEventListener('mousemove', function(e){ var t = e.target.closest && e.target.closest('.feat li,.worry li,.panel,.areas>div,.menu li,.tbl>div'); if (!t) return; var r = t.getBoundingClientRect(); t.style.setProperty('--sx', (e.clientX - r.left).toFixed(0) + 'px'); t.style.setProperty('--sy', (e.clientY - r.top).toFixed(0) + 'px'); }, {passive:true});
  // ボタン: マウスに少し引き寄せられる
  [].forEach.call(document.querySelectorAll('.btn,.more i'), function(el){
    el.addEventListener('mousemove', function(e){ var r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .16).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)'; });
    el.addEventListener('mouseleave', function(){ el.style.transform = ''; });
  });
  // マウスポインタに付いてくる輪(リンクの上で大きくなる。コース写真の上では「見る」)
  var cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i><b></b>'; document.body.appendChild(cur);
  var dot = cur.firstChild, ring = cur.lastChild, mx = 0, my = 0, rx = 0, ry = 0, on = false;
  function cl(){ rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = 'translate3d(' + (rx / Z).toFixed(1) + 'px,' + (ry / Z).toFixed(1) + 'px,0)'; if (Math.abs(mx - rx) > .3 || Math.abs(my - ry) > .3) requestAnimationFrame(cl); else on = false; }
  document.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; dot.style.transform = 'translate3d(' + (mx / Z).toFixed(1) + 'px,' + (my / Z).toFixed(1) + 'px,0)'; cur.classList.add('live'); if (!on){ on = true; requestAnimationFrame(cl); } }, {passive:true});
  document.addEventListener('mouseover', function(e){ var t = e.target.closest && e.target.closest('a,button,summary'); var big = t && t.matches('.item,.others a'); cur.classList.toggle('on', !!t && !big); cur.classList.toggle('big', !!big); ring.textContent = big ? '見る' : ''; });
  document.documentElement.addEventListener('mouseleave', function(){ cur.classList.remove('live'); });
})();
