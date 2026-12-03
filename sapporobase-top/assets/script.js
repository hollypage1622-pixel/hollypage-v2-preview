// JSが有効なことを示す（スクロール出現アニメーション用）
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;

  /* ---------- ローディング画面 ---------- */
  const finishLoading = () => {
    body.classList.remove('is-loading');
    body.classList.add('is-loaded');
  };
  if (document.getElementById('loader')) {
    // 最低1.5秒表示 → 読み込み完了後に消える（最大4秒で強制解除）
    const minTime = new Promise(r => setTimeout(r, 1500));
    const loaded = new Promise(r => window.addEventListener('load', r));
    const timeout = new Promise(r => setTimeout(r, 4000));
    Promise.race([Promise.all([minTime, loaded]), timeout]).then(finishLoading);
  } else {
    finishLoading();
  }

  /* ---------- モバイルメニュー ---------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const toggleIcon = mobileToggle ? mobileToggle.querySelector('i') : null;

  const closeMenu = () => {
    navMenu.classList.remove('active');
    if (toggleIcon) { toggleIcon.classList.remove('fa-xmark'); toggleIcon.classList.add('fa-bars'); }
  };

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = navMenu.classList.toggle('active');
      if (toggleIcon) {
        toggleIcon.classList.toggle('fa-bars', !open);
        toggleIcon.classList.toggle('fa-xmark', open);
      }
    });
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !mobileToggle.contains(e.target)) closeMenu();
    });
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  }

  /* ---------- ヒーロースライドショー ---------- */
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dots button');
  if (slides.length > 1) {
    let current = 0;
    let timer;
    const show = (i) => {
      slides[current].classList.remove('is-active');
      dots[current] && dots[current].classList.remove('is-active');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      dots[current] && dots[current].classList.add('is-active');
    };
    const start = () => { timer = setInterval(() => show(current + 1), 6000); };
    dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(timer); show(i); start(); }));
    start();
  }

  /* ---------- スクロールで出現 ---------- */
  const reveals = document.querySelectorAll('.reveal');
  // 同じ親の中で順番にずらして表示（スタッガー）
  reveals.forEach(el => {
    const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
    const idx = siblings.indexOf(el);
    if (siblings.length > 1) el.style.transitionDelay = `${Math.min(idx, 8) * 0.08}s`;
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-inview'));
  }

  /* ---------- スクロール連動（ヘッダー・パララックス・トップへ） ---------- */
  const header = document.getElementById('header') || document.querySelector('.header');
  const pageTop = document.getElementById('pageTop');
  const parallaxBgs = document.querySelectorAll('.parallax-bg');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 50);
    if (pageTop) pageTop.classList.toggle('is-show', y > 500);

    parallaxBgs.forEach(bg => {
      const rect = bg.parentElement.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        bg.style.transform = `translateY(${progress * -80}px)`;
      }
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- お問い合わせ方法の切り替え（LINE / メール） ---------- */
  const methodRadios = document.querySelectorAll('input[name="method"]');
  const panelLine = document.getElementById('panelLine');
  const panelMail = document.getElementById('panelMail');
  const switchMethod = (val) => {
    if (!panelLine || !panelMail) return;
    panelLine.hidden = val !== 'line';
    panelMail.hidden = val !== 'mail';
  };
  methodRadios.forEach(r => r.addEventListener('change', () => switchMethod(r.value)));
  document.querySelectorAll('.to-line').forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    const lineRadio = document.querySelector('input[name="method"][value="line"]');
    if (lineRadio) { lineRadio.checked = true; switchMethod('line'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }));

  /* ---------- 問い合わせフォーム（デモ） ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('お問い合わせありがとうございます。送信が完了いたしました。（デモ動作）');
      contactForm.reset();
    });
  }
});
