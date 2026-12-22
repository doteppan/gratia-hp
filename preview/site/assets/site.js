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
  var slides = [].slice.call(document.querySelectorAll('.slide')), dots = [].slice.call(document.querySelectorAll('.pager button')), num = document.querySelector('.pager .num');
  if (slides.length > 1) {
    var cur = 0, DUR = 6000, timer = null;
    function go(n){
      cur = (n + slides.length) % slides.length;
      slides.forEach(function(s, i){ s.classList.toggle('on', i === cur); });
      dots.forEach(function(d, i){ d.classList.remove('on'); void d.offsetWidth; if (i === cur) d.classList.add('on'); d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
      if (num) num.textContent = '0' + (cur + 1) + ' / 0' + slides.length;
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function(){ go(cur + 1); }, DUR);
    }
    dots.forEach(function(d, i){ d.style.setProperty('--dur', DUR + 'ms'); d.addEventListener('click', function(){ go(i); }); });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) clearTimeout(timer); else go(cur); });
    go(0);
  }
})();
