(() => {
  'use strict';
  const art = {
    back:'M20 12H4m7-7-7 7 7 7',
    prev:'M5 5v14M19 5 8 12l11 7Z',
    next:'M19 5v14M5 5l11 7-11 7Z',
    close:'M5 5l14 14M19 5 5 19',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
    muted:'M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6',
    play:'M7 4L20 12 7 20Z',pause:'M8 5v14m8-14v14',
    replay:'M3 10a9 9 0 1 1 2.2 8M3 4v6h6',
    light:'M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6',
    dark:'M6 11l-4 2q7 1 8 9l2-5m3-5-4-3-1-5M19 2v6m-3-3h6M2 2l20 20',
    mail:'M3 5h18q1 0 1 2v11q0 1-1 1H3q-1 0-1-1V7q0-2 1-2Zm0 1 9 7 9-7M3 18l6-7m6 0 6 7',
    down:'M5 9l7 7 7-7'
  };
  function icon(el, id, label) {
    if(el.dataset.icon !== id) {
      el.dataset.icon = id;
      el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+art[id]+'"/></svg>';
    }
    if(label) el.setAttribute('aria-label',label);
    el.title = el.getAttribute('aria-label');
  }
  window.giftIcon = icon;
  const ramp = (t,a,b) => {
    const k = Math.max(0,Math.min(1,(t-a)/(b-a)));
    return k*k*(3-2*k);
  };

  window.createFinale = ({audio, format, reduced, effects, acquire, release, renderLyrics}) => {
    const dialog = document.querySelector('#finale');
    const card = document.querySelector('#postcard');
    const invite = card.querySelector('.f-invite'), opener = card.querySelector('[data-letter-open]');
    const box = invite.querySelector('.f-box'), float = invite.querySelector('.f-float');
    const envelope = window.FinaleEnvelope(invite.querySelector('.f-envelope'));
    const $ = sel => dialog.querySelector(sel);
    const stage = $('.f-stage'), world = $('.f-world'), glow = $('.f-light');
    const stars = $('.f-stars'), hero = $('.f-dedication'), hud = $('.f-hud');
    const play = $('[data-letter-play]'), sound = $('[data-sound]'), fx = $('[data-fx]');
    const close = $('[data-letter-close]'), again = $('[data-again]'), seek = $('.f-progress input');
    const info = $('.f-status'), last = $('.f-ending'), scroll = $('.f-scroll');
    const letter = window.FinaleLetter(dialog, refresh);
    const budget = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || navigator.connection?.saveData;
    const still = () => reduced.matches || document.body.classList.contains('effects-paused');
    let active = false, ended = false, failed = false, pausedForData = false;
    let stageHandle, particles, session = 0, raf = 0, record, low, previous, slow, nextFrame;
    let historyEntry = false, initialAngle, initialOffset;
    const clip = $('.f-film'), exit = $('.f-exit');
    icon(exit,'close');
    icon(close,'close'); icon(again,'replay'); icon(letter.toggle,'mail'); icon(letter.tuck,'down');
    envelope.render(-1,still());

    // A small fixed constellation behind the invitation. No frame loop while browsing.
    const sky = invite.querySelector('.f-sky');
    for(let i=1;i<=63;i++) {
      const mote = document.createElement('i');
      mote.style.cssText = 'left:'+(i*61.803%100)+'%;top:'+(i*i*31.41%100)+'%;--size:'+
        (i%7===0?8+i%6:1+i%3)+'px;--delay:-'+i*.67+'s';
      sky.append(mote);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e])=>card.classList.toggle('near',e.isIntersecting)).observe(card);
    } else card.classList.add('near');
    function tilt(e) {
      if(active || still()) return;
      const b=box.getBoundingClientRect();
      float.style.setProperty('--tilt-x', (4-8*(e.clientY-b.top)/b.height)+'deg');
      float.style.setProperty('--tilt-y', (10*(e.clientX-b.left)/b.width-5)+'deg');
    }
    box.addEventListener('pointermove',tilt);
    box.addEventListener('pointerdown',tilt);
    box.addEventListener('pointerleave',()=>{ if(!active) float.removeAttribute('style'); });

    function controls() {
      const paused = failed || audio.paused || audio.ended;
      icon(play,paused?'play':'pause',paused?'Воспроизвести песню':'Пауза');
      icon(sound,audio.muted?'muted':'sound',audio.muted?'Включить звук':'Выключить звук');
      icon(fx,still()?'dark':'light');
      fx.setAttribute('aria-pressed',String(!still()));
      fx.disabled = reduced.matches;
      play.disabled = !record?.src;
      sound.disabled = !record?.src;
      dialog.classList.toggle('still',still());
    }
    function opening(t, quiet) {
      const visible = letter.automatic && !quiet && t < 4.55;
      if (invite.hidden !== !visible) invite.hidden = !visible;
      if(visible) {
        const press = ramp(t,0,.19)-ramp(t,.19,.56);
        const zoom = ramp(t,2.1,4.52);
        const settle = 1-ramp(t,0,.58);
        envelope.render(t,false);
        invite.style.opacity = 1-ramp(t,3.28,4.55);
        invite.style.setProperty('--recede',1-ramp(t,0,.65));
        invite.style.setProperty('--shine',ramp(t,2.43,3.68));
        float.style.transform = 'translateY('+(initialOffset*settle+zoom*25)+'%) rotate('+(initialAngle*settle)+'deg) scale('+(1-.045*press+.65*zoom)+')';
      }
      const dedication = !quiet && t>=4 && t<7.5 && letter.automatic;
      hero.hidden = !dedication;
      if(dedication) {
        const rise = ramp(t,4,5.15);
        hero.style.opacity=rise*(1-ramp(t,6.42,7.45));
        hero.style.transform='translateY('+((1-rise)*12)+'px)';
        hero.style.setProperty('--ink-pct',(-16+133*ramp(t,4.29,5.95))+'%');
      }
    }
    function backdrop(t,quiet,score) {
      if(!quiet && letter.automatic && t < 2) { stars.hidden=true;return; }
      const sceneTime = low ? Math.floor(t*24)/24 : t;
      stageHandle?.render(sceneTime, quiet);
      stars.hidden = quiet;
      if(quiet) {
        glow.style.opacity = '0';
        stage.style.transform = 'none';
        return;
      }
      const {light,depth,warmth} = score;
      const fading = ramp(t,175.9,179.5);
      world.style.opacity = 1-.47*fading;
      glow.style.opacity = (.085+.26*light)*(1-fading);
      glow.style.setProperty('--warm',warmth);
      const drift = Math.sin(t*.59)*depth*.65;
      stage.style.transform = 'scale('+(1+.037*depth)+') translate('+drift+'%,'+(.35*depth*Math.cos(t*.32))+'%)';
      const h=dialog.clientHeight, b=world.getBoundingClientRect();
      // Follow the moving stage during a fold, including a fold halfway through the name.
      const tucked = Math.max(0, Math.min(1, (1-b.height/h)/.54));
      const top = h*((score.heart>=0 ? .502 : .49)*(1-tucked) + .199*tucked);
      const bottom = h*(.655 - .388*tucked);
      const width = Math.min(b.width*.86,h*.76);
      const center = b.x+b.width*.5;
      particles?.render(t,score,{x:center-width/2,y:top,width,height:Math.max(28,bottom-top),
        open:letter.open,low,jewelX:center,jewelY:b.y+b.height*.337});
    }
    function frame(now) {
      raf = 0;
      if(!active || ended || document.hidden) return;
      const running = !audio.paused && !pausedForData && !audio.ended && !audio.seeking && audio.readyState>=2;
      if(running) raf = requestAnimationFrame(frame);
      if(now && running) {
        if(previous && now-previous>29) ++slow;
        else slow=Math.max(0,slow-.2);
        previous=now;
        if(slow>18) low=true;
        if(low && now<nextFrame) return;
        nextFrame=now+(low?30:0);
      }
      const t=audio.currentTime || 0;
      const quiet=still() || failed;
      opening(t,quiet);
      letter.render(t,quiet,false,failed);
      clip.hidden = failed || !audio.paused || letter.open || t<4.55;
      backdrop(t,quiet,window.FinaleScore.at(t));
      renderLyrics(t,quiet);
      const d=audio.duration, known=Number.isFinite(d) && d>0;
      seek.disabled = failed || !known;
      if (known && +seek.max!==d) seek.max=d;
      seek.value=t;
      seek.style.setProperty('--played',(known?100*t/d:0)+'%');
      const elapsed=format(t),total=format(d);
      if(seek.previousElementSibling.textContent!==elapsed || seek.nextElementSibling.textContent!==total || !seek.hasAttribute('aria-valuetext')) {
        seek.previousElementSibling.textContent=elapsed;
        seek.nextElementSibling.textContent=total;
        seek.setAttribute('aria-valuetext',elapsed+' из '+total);
      }
    }
    function refresh() {
      cancelAnimationFrame(raf);
      frame();
    }
    function failure() {
      if(!active || ended) return;
      audio.pause();
      failed=true;
      info.textContent = record?.src ? 'Музыка недоступна. Нажми ▶ для повтора.' : 'Музыка недоступна';
      controls();
      refresh();
    }
    function requestPlay() {
      const ticket = ++session;
      if(!record?.src) return failure();
      if(failed || audio.error || !audio.getAttribute('src')) audio.src=record.src;
      failed = false;
      info.textContent='';
      audio.play().catch(err=>{
        if(ticket!==session || !active || err.name==='AbortError') return;
        if(err.name==='NotAllowedError') {
          failed=true;
          info.textContent='Нажми ▶, чтобы включить музыку';
          controls();refresh();
        } else failure();
      });
    }
    function start(clipOnly = false) {
      ended=failed=pausedForData=false;
      dialog.classList.remove('finished','reread');
      hud.hidden=last.inert=false;
      last.hidden=true;
      letter.reset(clipOnly);
      low=!!budget; previous=slow=nextFrame=0;
      if(audio.currentTime) audio.currentTime=0;
      requestPlay(); // Inside the initiating click, before WebGL and without awaiting media.
      close.focus({preventScroll:true});
      controls();
      refresh();
    }
    function show() {
      if(active) return;
      record=acquire();
      active=true;
      const bounds = float.getBoundingClientRect();
      const origin=box.getBoundingClientRect();
      initialOffset=(bounds.top+bounds.height/2-origin.top-origin.height/2)*100/origin.height;
      initialAngle=still()?0:-4;
      invite.inert=true;
      $('.f-intro').append(invite);
      dialog.showModal();
      document.documentElement.classList.add('f-lock');
      start();
      if(record?.cover) $('.f-track img').src=record.cover;
      particles=window.FinaleParticles(stars);
      stageHandle=window.GiftScenes?.mount(stage,record?.scene || 't15');
      refresh();
      try {
        history.pushState({giftFinale:true},'', '#postcard');
        historyEntry=true;
      } catch { historyEntry=false; }
    }
    function hide(home=false,fromHistory=false) {
      if(!active) return;
      active=false;
      ++session;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      cancelAnimationFrame(raf);
      stageHandle?.destroy();
      particles?.destroy();
      stageHandle=particles=null;
      letter.reset();
      release();
      dialog.close();
      dialog.classList.remove('finished','reread');
      document.documentElement.classList.remove('f-lock');
      card.append(invite);
      invite.hidden=invite.inert=false;
      invite.removeAttribute('style');
      float.removeAttribute('style');
      envelope.render(-1,still());
      const back = historyEntry && history.state?.giftFinale;
      historyEntry=false;
      function restore() {
        if(active) return;
        if(home) {
          history.replaceState(null,'',location.pathname+location.search);
          window.scrollTo({top:0,behavior:'instant'});
          document.querySelector('.intro .scroll-link').focus({preventScroll:true});
        } else {
          card.scrollIntoView({block:'start',behavior:'instant'});
          opener.focus({preventScroll:true});
        }
      }
      if(back && !fromHistory) {
        window.addEventListener('popstate',()=>requestAnimationFrame(restore),{once:true});
        history.back();
      } else restore();
    }
    function finish() {
      if(!active || !audio.ended || ended) return;
      refresh();
      ended=true;
      cancelAnimationFrame(raf);
      hud.hidden=true;
      last.hidden=false;
      stars.hidden=true;
      dialog.classList.add('finished');
      // Keep the reader in place until the recipient chooses to put the letter away.
      if (!letter.open || !scroll.contains(document.activeElement)) $('.f-last h2').focus({preventScroll:true});
    }
    function fold() {
      if(ended) {
        dialog.classList.remove('reread');
        last.inert=false;
        letter.change(still(),true);
        $('.f-last h2').focus({preventScroll:true});
      } else letter.change(still(),false);
    }
    function updateMotion() {
      if(!active) return;
      controls();
      refresh();
    }
    opener.addEventListener('click',show);
    close.onclick=()=>hide();
    dialog.oncancel=e=>{e.preventDefault();hide()};
    window.addEventListener('popstate',()=>{if(active) hide(false,true)});
    window.addEventListener('pagehide',()=>{if(active) hide(false,true)});
    again.onclick=$('[data-replay]').onclick=()=>start();
    clip.onclick=()=>start(true);
    exit.onclick=()=>hide();
    $('[data-home]').onclick=()=>hide(true);
    $('[data-read]').onclick=()=>{
      dialog.classList.add('reread');
      last.inert=true;
      if(!letter.open) letter.change(true,true);
      scroll.scrollTop=0;
      scroll.focus({preventScroll:true});
    };
    letter.toggle.onclick=letter.tuck.onclick=fold;
    play.onclick=()=>{if(failed || audio.paused) requestPlay();else audio.pause()};
    sound.onclick=()=>{audio.muted=!audio.muted;controls()};
    fx.onclick=()=>{effects.click();updateMotion()};
    seek.oninput=()=>{if(!seek.disabled){audio.currentTime=+seek.value; refresh()}};
    reduced.addEventListener('change',updateMotion);
    new ResizeObserver(()=>{if(active) refresh()}).observe(world);
    window.addEventListener('resize',()=>{if(active) refresh()});
    document.addEventListener('visibilitychange',()=>{if(active) refresh()});
    for(const ev of ['playing','waiting','pause','seeking','seeked','timeupdate','durationchange','loadedmetadata','error','ended']) {
      audio.addEventListener(ev,()=>{
        if(!active) return;
        if(ev==='error' && audio.error) return failure();
        if(ev==='ended') return finish();
        if(ev==='waiting') pausedForData=true;
        if(ev==='playing' || ev==='seeked') pausedForData=false;
        if(ev==='pause' || ev==='playing') controls();
        refresh();
      });
    }
    return {get active(){return active}};
  };
})();
