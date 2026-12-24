(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const welcome = $('[data-welcome]');
  const main = $('[data-main]');
  const player = $('[data-player]');
  const list = $('[data-track-list]');
  const sceneRoot = $('[data-scene]');
  const playerLyrics = $('[data-lyrics]');
  let lyricRoot = playerLyrics;
  const status = $('[data-status]');
  const playButton = $('[data-play]');
  const muteButton = $('[data-mute]');
  const seek = $('[data-seek]');
  const timeLabel = $('[data-time]');
  const durationLabel = $('[data-duration]');
  const search = $('#search');
  const effects = $('[data-effects-toggle]');
  const intro = $('[data-scroll-layer="intro"]');
  const checkFit = () => intro.classList.toggle('fits', intro.offsetHeight <= window.innerHeight);
  if ('ResizeObserver' in window) new ResizeObserver(checkFit).observe(intro);
  window.addEventListener('resize', checkFit);
  effects.addEventListener('click', () => {
    const paused = document.body.classList.toggle('effects-paused');
    effects.setAttribute('aria-pressed', String(paused));
    effects.textContent = paused ? 'Вернуть эффекты' : 'Пауза эффектов';
    if (!player.hidden) refreshFrame();
  });
  const audio = new Audio();
  const hasFinale = !!document.querySelector("#finale");
  let letterTrack = window.giftLetterTrack;
  const appBase = new URL('.', document.currentScript.src);
  let playableTracks;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  audio.preload = 'metadata';
  audio.volume = .7;
  const previewToggle = $('[data-preview-toggle]');
  let previewTime = 0;
  let previousFrame = null;
  let previewPaused = false;
  let track = null;
  let stage = null;
  let frame = 0;
  const lyricLine = document.createElement('span');
  lyricLine.className = 'lyrics__line';
  const spokenLine = document.createElement('span');
  spokenLine.className = 'sr-only';
  let cues = [];
  let currentLine = null;
  let returnFocus = null;
  let priorScroll = 0;
  let entered = false;
  let playToken = 0;
  let pushed = false;

  function format(seconds) {
    if (!Number.isFinite(seconds)) return '—:—';
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function storedPosition(id) {
    try { return Number(sessionStorage.getItem('gift-track-' + id)) || 0; } catch (_) { return 0; }
  }
  function savePosition() {
    if (player.hidden || !track?.src) return;
    try { sessionStorage.setItem('gift-track-' + track.id, String(audio.currentTime || 0)); } catch (_) {}
  }
  function loadTimings() {
    // Classic script rather than fetch: local previews and the main file:// entry share this data.
    const script = document.createElement('script');
    script.src = new URL('songs/lyrics-sync.js', appBase).href;
    script.onload = script.onerror = () => {
      const synced = window.giftTracks.map(item => {
        const sync = script.playerData?.[item.id];
        if (!sync) return item;
        const asset = path => new URL(path, appBase).href;
        // Never apply another recording's timing to an override in a track preview.
        if (item.src && ![sync.src, sync.playerSrc].some(src =>
          src && asset(src) === new URL(item.src, document.baseURI).href)) return item;
        return {...item, src:item.src || asset(sync.src), scene:item.scene || sync.scene,
          cover:!item.src && sync.cover ? asset(sync.cover) : item.cover,
          lyrics:sync.lyrics, syncDuration:sync.duration};
      });
      // Only the gift has an exclusive finale. Standalone previews keep their track.
      playableTracks = hasFinale ? synced.filter(item => item.id !== letterTrack?.id) : synced;
      if (hasFinale && letterTrack) {
        letterTrack = synced.find(item => item.id === letterTrack.id) || letterTrack;
        if (finale.active) bindLetterLyrics();
      }
      script.remove();
      drawList();
      if (hasFinale && location.hash === '#postcard' && entered && !finale.active) {
        $('#postcard').scrollIntoView({behavior:'instant'});
      }
      const id = routeId();
      if (entered && id !== null && player.hidden && !finale?.active) openTrack(id);
    };
    document.head.append(script);
  }
  function drawList() {
    if (!playableTracks) return;
    const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
    const query = normalize(search.value).trim();
    list.replaceChildren();
    const items = playableTracks.filter(item => normalize(item.title + ' ' + item.artist).includes(query));
    $('[data-search-empty]').hidden = items.length > 0;
    for (const item of items) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card';
      button.dataset.trackId = item.id;
      button.style.setProperty('--card-color', item.color || '#795e7a');
      button.setAttribute('aria-label', item.title + ', ' + item.artist);
      const cover = document.createElement('span');
      cover.className = 'cover';
      if (item.cover) cover.style.backgroundImage = 'url("' + item.cover.replace(/["\\]/g, '') + '")';
      else {
        const decoration = document.createElement('span');
        decoration.setAttribute('aria-hidden', 'true');
        decoration.textContent = '♫';
        cover.append(decoration);
      }
      const title = document.createElement('b');
      title.textContent = item.title;
      const artist = document.createElement('small');
      artist.textContent = item.artist;
      button.append(cover, title, artist);
      if (!item.src) {
        const note = document.createElement('span');
        note.className = 'card__state';
        note.textContent = item.scene ? 'Сцена без звука' : 'Скоро появится';
        button.append(note);
      }
      list.append(button);
    }
  }
  // pace scales motion durations only. Accents refer to existing word or line starts (seconds).
  // Future tracks inherit the defaults and can override any field in track.lyricMotion.
  const lyricDefaults = {pace:1, rise:5, color:'#ffc4dc', accents:[]};
  const lyricProfiles = {
    t01: {pace:1.04, rise:5, color:'#ffce9d', accents:[27.32, 90.1, 110.04, 113.96, 184.26]},
    t02: {pace:.96,  rise:4, color:'#bdeaff', accents:[11.06, 26.22, 30.7, 94.92, 99.02, 103.08, 106.99]},
    t04: {pace:1.07, rise:5, color:'#ffb4a1', accents:[5.45, 53.39, 57.09, 98.98]},
    t05: {pace:.78,  rise:4, color:'#ffdd97', accents:[13.83, 35.9, 68.86, 71.69]},
    t06: {pace:1.12, rise:6, color:'#ff99c2', accents:[3.1, 6.32, 9.57, 36.36, 41.09, 53.61, 59.92, 62.91]},
    t08: {pace:.95,  rise:4, color:'#ff9c87', accents:[23.44, 35.92, 44.85, 53.67, 61.75, 75.22]},
    t09: {pace:.89,  rise:4, color:'#ffd79f', accents:[23.02, 84.92, 125.81, 127.76]},
    t10: {pace:1.02, rise:5, color:'#aff1db', accents:[10.94, 56.12, 88.1]},
    t11: {pace:1.28, rise:6, color:'#ffdbb6', accents:[16.38, 71.46, 94.98, 150.45]},
    t12: {pace:.88,  rise:4, color:'#ffc1cc', accents:[32.14, 37.14, 59.72, 82.19]},
    t13: {pace:1.13, rise:6, color:'#c4ebff', accents:[29.03, 32.01, 60.57, 74.3, 100.6]},
    t14: {pace:.81,  rise:4, color:'#ffb5ce', accents:[40.31, 55.06, 60.57, 89.77]},
    t15: {pace:.98,  rise:5, color:'#c3a6ff', accents:[14.73, 34.34, 50.29, 89.77, 91.8, 100.64, 148.75]}
  };
  const clamp = x => Math.max(0, Math.min(1, x));
  const easeOut = x => 1 - (1 - clamp(x)) ** 3;
  const graphemes = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ru', {granularity:'grapheme'}) : null;
  function smooth(progress) {
    const x = clamp(progress);
    return x * x * (3 - 2 * x);
  }

  function prepareLyrics() {
    const lines = track?.src ? track.lyrics?.lines : null;
    setLyricLine(null);
    cues = [];
    lyricRoot.classList.toggle('lyrics--empty', !lines?.length);
    if (!lines?.length) {
      lyricRoot.textContent = 'Текст песни появится позже';
      return;
    }
    const {pace, rise, color, accents} = {...lyricDefaults, ...lyricProfiles[track.id], ...track.lyricMotion};
    lyricRoot.style.setProperty('--lyric-accent', color);
    lyricRoot.replaceChildren(lyricLine, spokenLine);
    const joined = (a, b) => a && b && b.start - a.end < .16;
    cues = lines.map((line, i) => {
      const length = line.end - line.start;
      const next = lines[i + 1];
      const join = joined(line, next);
      // A partial alignment must not hide words. Preserve source order for overlapping vocals.
      const timings = Array.isArray(line.words) ? line.words : [];
      const transcript = timings.map(w => w?.text).join(' ');
      const text = line.text || transcript;
      const timed = timings.length && text.trim().replace(/\s+/g, ' ') === transcript &&
        timings.every(w => w?.text && Number.isFinite(w.start) && Number.isFinite(w.end) &&
          w.end > w.start && w.start >= line.start && w.start < line.end);
      const together = !timed || !!line.together;
      const marked = accents.includes(line.start) || accents.includes(line.referenceStart);
      const words = timed ? timings.map((w, index) => {
        const duration = w.end - w.start;
        const accent = !w.review && (w.accent || accents.includes(w.start) || (marked && index === 0));
        const hold = w.review ? 0 : smooth((duration - .35) / .75);
        return {
          start:w.start, end:w.end, text:w.text, duration, accent, hold,
          review:w.review, visibleFromStart:together && !w.aside, aside:w.aside,
          attack:Math.min(duration * .56, pace * (.14 + .085 * hold)),
          release:Math.min(duration * .28, pace * (.09 + .1 * hold)),
          rise:rise * (.48 + .52 * smooth(duration / .44)),
          // Limit the horizontal expansion of long words to a fraction of a space.
          scale:Math.min(.24 / Math.max(1, w.text.length), .013 + .019 * hold + (accent ? .014 : 0))
        };
      }) : null;
      const lastStart = together ? line.start : Math.max(...timings.map(w => w.start));
      return {
        start:line.start, end:line.end, until:join ? next.start : line.end,
        text, words, rise, together, accent:marked,
        enter:Math.min(.195 * pace, length * .17),
        leave:Math.min(.225 * pace, length * .19, (line.end - lastStart) * .32),
        joinedIn:!!joined(lines[i - 1], line), joinedOut:!!join
      };
    });
  }

  function setLyricLine(cue) {
    if (cue === currentLine) return;
    if (currentLine?.words) {
      for (const word of currentLine.words) word.el = word.letters = null;
    }
    currentLine = cue;
    lyricLine.replaceChildren();
    lyricLine.removeAttribute('style');
    spokenLine.textContent = '';
    if (!cue) return;
    const {text, words} = cue;
    cue.settled = false;
    // Keep a single readable sentence, independent of the animated visual layer.
    lyricLine.setAttribute('aria-hidden', String(!!words));
    lyricLine.style.setProperty('--type-scale', text.length > 49 ? '.88' : text.length > 30 ? '1' :
      text.length > 14 ? '1.1' : '1.28');
    if (!words) {
      lyricLine.textContent = text;
      return;
    }
    spokenLine.textContent = text;
    // Let short refrains form a compact, balanced composition even on wide screens.
    lyricLine.style.maxWidth = text.length <= 30 ? '10.6em' : '15em';
    let group = lyricLine;
    words.forEach((word, i) => {
      if (i) group.append(' ');
      // Short prepositions stay with their noun without sharing its vocal timing.
      if (group === lyricLine && words[i + 1] && !words[i + 1].aside &&
          /^(в|к|с|у|о|на|от|по|из|за|не)$/i.test(word.text)) {
        group = document.createElement('span');
        group.className = 'lyrics__pair';
        lyricLine.append(group);
      }
      const el = document.createElement('span');
      if (word.aside) el.dataset.aside = '';
      word.el = el;
      word.state = '';
      el.className = 'word';
      if (word.hold > .1 && graphemes) {
        word.letters = Array.from(graphemes.segment(word.text), ({segment}) => {
          const letter = document.createElement('span');
          letter.textContent = segment;
          el.append(letter);
          return letter;
        });
      } else el.textContent = word.text;
      group.append(el);
      if (group.childElementCount === 2) group = lyricLine;
    });
  }

  // Soften the glyphs themselves, without rasterizing the entire line into a blur layer.
  function focusText(el, softness) {
    if (softness > .03) {
      el.style.setProperty('--soft', (softness * 94).toFixed(1) + '%');
    } else if (el.style.getPropertyValue('--soft')) el.style.removeProperty('--soft');
  }

  // A single warm reflection crosses a held vowel, independent of the display frame rate.
  function sweep(letters, progress) {
    const center = 1.48 * progress - .24;
    for (let i = 0; i < letters.length; i++) {
      const distance = Math.abs((i + .5) / letters.length - center);
      const amount = smooth(1 - distance / .24);
      const style = letters[i].style;
      if (amount > 0) style.setProperty('--light', (amount * 96).toFixed(1) + '%');
      else if (style.length) style.removeProperty('--light');
    }
  }

  function renderWord(word, time, still, joinedStart) {
    const {el, start, end, duration, hold, accent} = word;
    const active = time >= start && time < end;
    const state = still ? (active && !word.review ? 'active' : 'static') :
      time < start && !word.visibleFromStart ? 'pending' :
      active && !word.review ? 'singing' :
      active && !word.visibleFromStart ? 'soft' : 'spoken';
    if (state !== word.state) {
      word.state = state;
      el.className = 'word ' + (state === 'singing' ? 'active' : state);
      el.removeAttribute('style');
      if (word.letters && state !== 'singing') sweep(word.letters, 1);
    }
    // Uncertain but acoustically supported onsets only fade in. No emphasis or sweep.
    if (state === 'soft') {
      const floor = joinedStart ? .61 : .12;
      el.style.opacity = (floor + (.9 - floor) * easeOut((time - start) / word.attack)).toFixed(3);
      return;
    }
    if (state !== 'singing') return;

    const age = time - start;
    const attack = easeOut(age / word.attack);
    const enter = word.visibleFromStart ? 1 : attack;
    const release = smooth((end - time) / word.release);
    const progress = age / duration;
    // The vowel grows into the note, then settles back onto the shared baseline.
    const swell = Math.sin(Math.PI * progress) * hold;
    const lift = attack * release * (.6 + (accent ? .9 : .4) * swell);
    const scale = 1 + word.scale * lift - .025 * (1 - enter);
    const y = word.rise * (1 - enter) - lift * (accent ? 1.8 : 1.2);
    el.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
    const strength = word.visibleFromStart ? attack * release : release;
    const opacity = 1 - (joinedStart ? .28 : .85) * (1 - enter) - .1 * (1 - strength);
    el.style.opacity = opacity.toFixed(3);
    focusText(el, (joinedStart ? .55 : 1) * (1 - enter));
    el.style.setProperty('--tone', (strength * (accent ? 100 : 87)).toFixed(1) + '%');
    if (word.letters) sweep(word.letters, progress);
  }

  function renderLyrics(time, still) {
    if (!cues.length) return;
    const cue = currentLine && time >= currentLine.start && time < currentLine.until
      ? currentLine : cues.find(item => time >= item.start && time < item.until);
    // Allow MP3 decoder padding, but never run the edit's cues against a full-length recording.
    const mismatch = track.syncDuration && Number.isFinite(audio.duration) &&
      Math.abs(audio.duration - track.syncDuration) > .25;
    if (!cue || mismatch || audio.ended || audio.error) return setLyricLine(null);
    setLyricLine(cue);
    const {words, start, end, joinedIn, joinedOut, together} = cue;
    if (words) {
      for (const word of words) renderWord(word, time, still, joinedIn && word.start === start);
    }
    // No repeated style writes on the stationary part of a phrase.
    const settled = still || ((!together || time >= start + cue.enter * 3) && time < end - cue.leave);
    if (cue.settled && settled) return;
    cue.settled = settled;
    const enter = still || !together ? 1 : easeOut((time - start) / cue.enter);
    const leave = still ? 1 : smooth((end - time) / cue.leave);
    const out = 1 - leave;
    const style = lyricLine.style;
    // A soft focus change at adjoining lines. Never composite two different phrases.
    const opacity = 1 - (joinedIn ? .39 : 1) * (1 - enter) - (joinedOut ? .39 : 1) * out;
    style.opacity = opacity.toFixed(3);
    const y = cue.rise * (1 - enter) - 2 * out;
    style.transform = y ? 'translate3d(0,' + y.toFixed(2) + 'px,0)' : 'none';
    focusText(lyricLine, (joinedIn ? .55 : 1) * (1 - enter) + (joinedOut ? .45 : 1) * out);
    if (together) {
      const glow = still ? 0 : (cue.accent ? .6 : .18) * (1 - easeOut((time - start) / (cue.enter * 3)));
      style.setProperty('--tone', (glow * 100).toFixed(1) + '%');
    }
  }
  function render() {
    frame = 0;
    const time = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const preview = !track?.src && !!stage;
    const still = reduced.matches || document.body.classList.contains('effects-paused');
    const animatePreview = preview && !still && !previewPaused && !document.hidden;
    const now = performance.now();
    if (animatePreview && previousFrame !== null) previewTime += (now - previousFrame) / 1000;
    previousFrame = animatePreview ? now : null;
    previewToggle.hidden = !preview || still;
    stage?.render(preview ? previewTime : time, still);
    renderLyrics(time, still);
    const duration = audio.duration;
    const known = Number.isFinite(duration) && duration > 0;
    const max = known ? String(duration) : '1';
    if (seek.max !== max) seek.max = max;
    seek.value = time;
    seek.style.setProperty('--played', (known ? time/duration*100 : 0)+'%');
    const disabled = !track?.src || !known;
    if (seek.disabled !== disabled) seek.disabled = disabled;
    const elapsed = format(time), total = format(duration);
    if (elapsed !== timeLabel.textContent || total !== durationLabel.textContent || !seek.hasAttribute('aria-valuetext')) {
      timeLabel.textContent = elapsed;
      durationLabel.textContent = total;
      seek.setAttribute('aria-valuetext', elapsed + ' из ' + total);
    }
    const playing = track?.src && !audio.paused && !audio.ended && audio.readyState >= 3;
    if (animatePreview || (playing && !document.hidden)) frame = requestAnimationFrame(render);
  }
  function refreshFrame() {
    if (player.hidden) return;
    cancelAnimationFrame(frame);
    render();
  }
  function updateButtons() {
    const available = !!track?.src;
    playButton.disabled = !available;
    muteButton.disabled = !available;
    $('[data-restart]').disabled = !available;
    giftIcon(playButton,audio.paused?'play':'pause',!audio.paused ? 'Пауза' : 'Воспроизвести песню');
    giftIcon(muteButton,audio.muted?'muted':'sound',audio.muted ? 'Включить звук' : 'Выключить звук');
  }
  function attemptPlay() {
    if (!track?.src) return;
    if (audio.ended) audio.currentTime = 0;
    const token = playToken;
    const promise = audio.play();
    if (promise) promise.catch(() => {
      if (token === playToken && !audio.error) {
        status.textContent = 'Нажми ▶, чтобы включить песню';
        updateButtons();
      }
    });
  }
  function routeId() {
    const match = location.hash.match(/^#\/track\/([^/]+)$/);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch (_) { return ''; }
  }
  function openTrack(id, shouldPlay = false, pushRoute = false) {
    if (!playableTracks || finale?.active) return;
    if (hasFinale && id === letterTrack?.id) {
      if (!player.hidden) closePlayer();
      history.replaceState(null, '', '#postcard');
      $('#postcard').scrollIntoView({behavior:'instant'});
      return;
    }
    ++playToken;
    savePosition();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    stage?.destroy();
    stage = null;
    track = playableTracks.find(item => item.id === id) || null;
    previewTime = 0;
    previousFrame = null;
    previewPaused = false;
    previewToggle.textContent = "Остановить движение";
    player.classList.toggle('scene-preview', !track?.src && !!track?.scene);
    prepareLyrics();
    if (player.hidden) {
      returnFocus = document.activeElement;
      priorScroll = scrollY;
      player.hidden = false;
      main.inert = true;
      document.body.style.overflow = 'hidden';
    }
    if (pushRoute) {
      history.pushState({giftTrack:id}, '', '#/track/' + encodeURIComponent(id));
      pushed = true;
    }
    const cover = $('[data-cover]');
    cover.hidden = !track?.cover;
    if (track?.cover) cover.src = track.cover;
    $('[data-title]').textContent = track?.title || 'Песня не найдена';
    $('[data-artist]').textContent = track?.artist || 'Вернись к списку и выбери песню';
    document.title = track ? track.title + ' — Эвелине' : 'Песня для Эвелины';
    if (track?.src) {
      audio.src = track.src;
      const position = storedPosition(track.id);
      if (position) audio.currentTime = position;
      status.textContent = 'Нажми ▶, чтобы включить песню';
      if (shouldPlay) attemptPlay();
    } else {
      status.textContent = track ? 'Эта песня скоро появится' : 'Вернись к песням';
    }
    if (track?.scene) {
      stage = GiftScenes.mount(sceneRoot, track.scene);
      if (!track.src) {
        lyricRoot.replaceChildren();
        status.textContent = 'Предпросмотр сцены без звука';
      } else if (!cues.length) {
        // A scene can supply fallback lines during prepare, even while paused.
        const mounted = stage;
        mounted.ready.then(() => {
          if (stage !== mounted || !track.lyrics?.lines?.length) return;
          prepareLyrics();
          refreshFrame();
        });
      }
    }
    updateButtons();
    refreshFrame();
    $('[data-back]').focus({preventScroll:true});
  }
  function closePlayer() {
    ++playToken;
    savePosition();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    cancelAnimationFrame(frame);
    stage?.destroy();
    stage = null;
    track = null;
    cues = [];
    setLyricLine(null);
    player.hidden = true;
    main.inert = false;
    document.body.style.overflow = '';
    document.title = 'С днём рождения, Эвелина!';
    // Let history finish restoring the #music fragment before restoring the card.
    requestAnimationFrame(() => {
      if (!player.hidden) return;
      window.scrollTo({top:priorScroll, behavior:'instant'});
      if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    });
  }
  $('[data-continue]').addEventListener('click', () => {
    entered = true;
    welcome.hidden = true;
    main.hidden = false;
    checkFit();
    const id = routeId();
    if (id !== null) openTrack(id);
    else {
      window.scrollTo({top:0, behavior:'instant'});
      if (!reduced.matches && main.animate) {
        const reveal = main.animate([{opacity:.32}, {opacity:1}], {duration:420, easing:'ease-out'});
        const stop = () => reveal.cancel();
        effects.addEventListener('click', stop);
        reduced.addEventListener('change', stop);
        reveal.onfinish = reveal.oncancel = () => {
          effects.removeEventListener('click', stop);
          reduced.removeEventListener('change', stop);
        };
      }
    }
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-track-id]');
    if (button) openTrack(button.dataset.trackId, true, true);
  });
  search.addEventListener('input', drawList);
  $('[data-back]').addEventListener('click', () => {
    if (pushed && history.state?.giftTrack) history.back();
    else { history.replaceState(null, '', '#music'); closePlayer(); }
  });
  window.addEventListener('popstate', () => {
    if (!entered) return;
    const id = routeId();
    if (id !== null) openTrack(id);
    else if (!player.hidden) { pushed = false; closePlayer(); }
  });
  previewToggle.addEventListener('click', () => {
    previewPaused = !previewPaused;
    previewToggle.textContent = previewPaused ? 'Продолжить движение' : 'Остановить движение';
    refreshFrame();
  });
  for (const key of ['back','prev','next','restart']) {
    giftIcon($('[data-'+key+']'),key==='restart'?'replay':key);
  }
  for (const [key,step] of [['prev',-1],['next',1]]) {
    $('[data-'+key+']').onclick = event => {
      const count = playableTracks.length;
      const id = playableTracks[(playableTracks.indexOf(track)+step+count)%count].id;
      history.replaceState({giftTrack:id}, '', '#/track/'+id);
      openTrack(id,true);
      event.currentTarget.focus({preventScroll:true});
    };
  }
  playButton.addEventListener('click', () => audio.paused ? attemptPlay() : audio.pause());
  $('[data-restart]').addEventListener('click', () => { audio.currentTime = 0; attemptPlay(); refreshFrame(); });
  muteButton.addEventListener('click', () => { audio.muted = !audio.muted; updateButtons(); });
  seek.addEventListener('input', () => { audio.currentTime = Number(seek.value); refreshFrame(); });
  for (const name of ['loadedmetadata','durationchange','seeked','seeking','timeupdate']) audio.addEventListener(name, refreshFrame);
  audio.addEventListener('playing', () => { if (player.hidden) return; status.textContent = ''; updateButtons(); refreshFrame(); });
  audio.addEventListener('waiting', () => { if (player.hidden) return; status.textContent = 'Загрузка…'; refreshFrame(); });
  audio.addEventListener('pause', () => { if (player.hidden || !audio.paused || audio.ended) return; savePosition(); if (track?.src) status.textContent = 'На паузе'; updateButtons(); refreshFrame(); });
  audio.addEventListener('ended', () => { if (player.hidden) return; status.textContent = 'Песня закончилась'; updateButtons(); refreshFrame(); });
  audio.addEventListener('error', () => { if (player.hidden) return; if (track?.src) status.textContent = 'Не удалось загрузить песню'; updateButtons(); refreshFrame(); });
  reduced.addEventListener('change', refreshFrame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { audio.pause(); }
    refreshFrame();
  });
  // The dialog and catalog are mutually exclusive owners of the same Audio and lyric nodes.
  function bindLetterLyrics() {
    track = letterTrack;
    lyricRoot = $('[data-letter-lyrics]');
    prepareLyrics();
    if (!cues.length) lyricRoot.replaceChildren();
  }
  const finale = hasFinale && window.createFinale({
    audio, format, reduced, renderLyrics, effects,
    acquire() {
      ++playToken;
      cancelAnimationFrame(frame);
      bindLetterLyrics();
      return letterTrack;
    },
    release() {
      track = null;
      cues = [];
      setLyricLine(null);
      lyricRoot = playerLyrics;
    }
  });
  if (hasFinale && location.hash === '#postcard') {
    entered = true;
    welcome.hidden = true;
    main.hidden = false;
    checkFit();
  }
  window.addEventListener('pagehide', savePosition);
  loadTimings();
})();
