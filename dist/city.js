(() => {
  const radio = document.querySelector('#soundtrack');
  const score = document.querySelector('#score');
  const label = radio.querySelector('.sound-label');
  const storageKey = 'bala-city-radio';

  let musicEnabled = true;
  let waitingForGesture = false;

  function saveRadio() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({enabled: musicEnabled, time: score.currentTime}));
    } catch {}
  }
  function showPlayback() {
    radio.setAttribute('aria-pressed', String(!score.paused));
    radio.setAttribute('aria-label', (score.paused ? 'Play' : 'Pause') + ' City Circuit rap track');
    label.textContent = score.paused ? 'Play track' : 'City Circuit';
  }
  async function playRadio() {
    try {
      waitingForGesture = false;
      await score.play();
    } catch (error) {
      showPlayback();
      if (error.name === 'NotAllowedError' && musicEnabled) {
        waitingForGesture = true;
        label.textContent = 'Tap to play';
      }
    }
  }
  function playOnInteraction(event) {
    if (!waitingForGesture || !musicEnabled || !score.paused || radio.contains(event.target)) return;
    if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey)) return;
    playRadio();
  }
  function restoreRadio() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved) {
        // Older visits stored actual playback, including a silent first visit at time zero.
        musicEnabled = saved.enabled ?? (saved.playing || !saved.time);
        if (Number.isFinite(saved.time) && saved.time >= 0) score.currentTime = saved.time;
      }
    } catch {}
    if (musicEnabled) playRadio();
    else score.pause();
  }

  radio.hidden = false;
  score.volume = .52;
  score.addEventListener('play', showPlayback);
  score.addEventListener('pause', showPlayback);
  score.addEventListener('error', () => { label.textContent = 'Retry track'; });
  radio.addEventListener('click', () => {
    waitingForGesture = false;
    musicEnabled = score.paused;
    if (musicEnabled) playRadio();
    else score.pause();
    saveRadio();
  });
  document.addEventListener('click', playOnInteraction, true);
  document.addEventListener('keydown', playOnInteraction, true);
  window.addEventListener('pagehide', saveRadio);
  window.addEventListener('pageshow', event => { if (event.persisted) restoreRadio(); });
  restoreRadio();

  const screen = document.querySelector('.city-screen');
  if (!screen) return;
  const panels = [...screen.querySelectorAll('[data-panel]')];
  const stops = [...screen.querySelectorAll('.scene-stops a')];
  const names = {home:'Main menu', work:'Project files', skills:'Skill set', about:'About Bala'};
  const map = document.querySelector('#street-map').getContext('2d');
  const markerPositions = {home:[44,73], work:[83,57], skills:[135,66], about:[162,38]};
  function drawMap(scene) {
    map.fillStyle = '#222b2d';
    map.fillRect(0,0,208,112);
    map.save();
    map.translate(104,56);
    map.rotate(-.38);
    for (let x=-160;x<160;x+=25) {
      for (let y=-120;y<120;y+=18) {
        map.fillStyle = Math.abs(x+y)%3===0 ? '#3f4847' : '#35403f';
        map.fillRect(x+2,y+2,21,14);
      }
    }
    map.restore();
    const route = Object.values(markerPositions);
    map.lineJoin = 'round';
    map.strokeStyle = '#d89e62';
    map.lineWidth = 3;
    map.beginPath();
    route.forEach(([x,y],i) => i ? map.lineTo(x,y) : map.moveTo(x,y));
    map.stroke();
    for (const [x,y] of route) {
      map.fillStyle='#f1d1a7';
      map.fillRect(x-2,y-2,4,4);
    }
    const [x,y] = markerPositions[scene];
    map.beginPath(); map.arc(x,y,9,0,Math.PI*2); map.strokeStyle='#fff6df';map.lineWidth=2;map.stroke();
    map.beginPath(); map.arc(x,y,4,0,Math.PI*2); map.fillStyle='#ffc075';map.fill();
  }
  function selectRow(row) {
    for (const item of row.parentElement.querySelectorAll('.menu-row')) {
      item.classList.toggle('is-selected', item===row);
    }
  }
  for (const row of screen.querySelectorAll('.menu-row')) {
    row.addEventListener('focus', () => selectRow(row));
    row.addEventListener('pointerenter', () => selectRow(row));
  }
  function showScene(focusHeading) {
    const requested = location.hash.slice(1);
    const scene = Object.hasOwn(names,requested) ? requested : 'home';
    screen.dataset.scene = scene;
    for (const panel of panels) panel.hidden = panel.dataset.panel!==scene;
    for (const stop of stops) {
      if (stop.hash === '#'+scene) stop.setAttribute('aria-current','location');
      else stop.removeAttribute('aria-current');
    }
    document.querySelector('#location-name').textContent = names[scene];
    drawMap(scene);
    const current = panels.find(panel=>!panel.hidden);
    selectRow(current.querySelector('.menu-row'));
    if (focusHeading) {
      const target = current.querySelector('h1,h2');
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      screen.classList.remove('scene-change');
      void screen.offsetWidth;
      screen.classList.add('scene-change');
      window.scrollTo(0,0);
    }
  }
  window.addEventListener('hashchange', () => showScene(true));
  showScene(false);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const panel=panels.find(item=>!item.hidden);
    const active=document.activeElement;
    if (active!==document.body && !panel.contains(active)) return;
    if (screen.getBoundingClientRect().bottom < innerHeight*.5) return;
    const rows=[...panel.querySelectorAll('.menu-row')];
    const current=rows.findIndex(row=>row.classList.contains('is-selected'));
    if (event.key==='ArrowUp' || event.key==='ArrowDown') {
      event.preventDefault();
      const offset=event.key==='ArrowUp' ? -1 : 1;
      rows[(current+offset+rows.length)%rows.length].focus({preventScroll:true});
    } else if (event.key==='Escape' && screen.dataset.scene!=='home') {
      location.hash='home';
    } else if (event.key==='Enter' && !active.closest('a,button')) {
      event.preventDefault();
      rows[Math.max(0,current)].click();
    }
  });
})();
