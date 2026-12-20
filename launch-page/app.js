function updateProgress(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    document.getElementById('progressBar').style.width = scrolled + '%';
  }
  window.addEventListener('scroll', updateProgress);
  updateProgress();

  /* ---------- INTRO SPLASH ---------- */
  (function(){
    const intro = document.getElementById('intro');
    const log = document.getElementById('bootLog');
    const reveal = document.getElementById('brandReveal');
    const lines = [
      '$ initializing campusconnect.exe',
      '$ loading campus data ... <span class="ok">ok</span>',
      '$ connecting students ... <span class="ok">ok</span>'
    ];
    let delay = 150;
    lines.forEach((text, i) => {
      setTimeout(() => {
        const d = document.createElement('div');
        d.innerHTML = text;
        d.style.animationDelay = '0s';
        log.appendChild(d);
      }, delay + i * 420);
    });
    setTimeout(() => { reveal.classList.add('show'); }, delay + lines.length * 420 + 200);

    function finishIntro(){
      intro.classList.add('hide');
      document.body.classList.remove('intro-active');
    }
    const autoTimer = setTimeout(finishIntro, delay + lines.length * 420 + 1900);
    intro.addEventListener('click', () => { clearTimeout(autoTimer); finishIntro(); });
  })();
