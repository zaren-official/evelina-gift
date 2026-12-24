(() => {
  // The reader owns folding and scroll position. Only the first reveal follows the music.
  window.FinaleLetter = (dialog, redraw) => {
    const $ = sel => dialog.querySelector(sel);
    const area = $('.f-area'), sheet = $('#letter'), scroll = $('.f-scroll');
    const toggle = $('[data-fold]'), tuck = $('[data-tuck]');
    const paragraphs = [...scroll.querySelectorAll('p')];
    let choice = null, open = false, flight, wasIntro = false;
    const step = x => Math.min(1,Math.max(0,x));
    function set(value, user, still, reading = false) {
      if (open === value && !reading) return;
      open = value;
      flight?.cancel();
      area.hidden = false;
      area.inert = !open;
      dialog.classList.toggle('reading', value);
      toggle.setAttribute('aria-expanded', String(value));
      toggle.setAttribute('aria-label', value ? 'Свернуть письмо' : 'Раскрыть письмо');
      toggle.title = toggle.getAttribute('aria-label');
      if (user && !still && sheet.animate && !reading) {
        const a = toggle.getBoundingClientRect(), b = area.getBoundingClientRect();
        const x = a.left+a.width/2-b.left-b.width/2;
        const y = a.top+a.height/2-b.top-b.height/2;
        flight = sheet.animate([
          {transform:'translate('+x+'px,'+y+'px) rotate(9deg) scale(.068,.045)', opacity:0, borderRadius:'35%'},
          {transform:'translate('+x*.68+'px,'+y*.61+'px) rotate(5deg) scale(.42,.26)', opacity:.86,offset:.34},
          {transform:'none',opacity:1,borderRadius:'14px'}
        ],{direction:value?'normal':'reverse',duration:value?530:450,easing:'cubic-bezier(.22,.62,.26,1)'});
        flight.onfinish = () => { area.hidden = !open; };
      } else area.hidden = !value;
      if (user) (value ? scroll : toggle).focus({preventScroll:true});
    }
    function render(t, still, ended, error) {
      const auto = t >= 6.85 || still || error;
      const shown = choice ?? auto;
      const intro = choice === null && !still && !error && !ended && t < 10.7;
      if (intro || wasIntro) {
        const p = intro ? step((t-6.85)/1.13) : 1;
        area.style.opacity = p;
        area.style.translate = '0 '+(1-p)**2*27+'px';
        paragraphs.forEach((el,i) => {
          const k = intro ? step((t-7.5-i*.67)/1.12) : 1;
          el.style.opacity = k;
          el.style.transform = 'translateY('+((1-k)**2*10)+'px)';
        });
      }
      wasIntro = intro;
      set(shown,false,still);
    }
    function change(still,ended) {
      choice = !open;
      set(choice,true,still,ended);
      redraw();
    }
    function reset(clip = false) {
      choice = clip ? false : null;
      scroll.scrollTop = 0;
      flight?.cancel();
      set(false,false,true);
      area.hidden = true;
    }
    return {toggle, tuck, render, change, reset, get open(){return open}, get automatic(){return choice === null}};
  };
})();
