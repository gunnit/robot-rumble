'use strict';
{
const el = id => document.getElementById(id);
const lobby = el('online-lobby');
if (typeof lobby?.showModal === 'function') {
  const openButton = el('online-open'), leaveButton = el('online-leave');
  const remote = el('online-remote'), status = el('online-status');
  const choices = el('online-choices'), waiting = el('online-wait');
  const codeInput = el('online-join-code'), invite = el('online-invite');
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const endpoint = local ? 'ws://' + location.hostname + ':8124/v1' : 'wss://robot-rumble-rooms.onrender.com/v1';
  const actions = ['left', 'right', 'up', 'down', 'jump', 'fire', 'bomb'];
  const guestKeys = new Set();
  const sounds = ['shoot','hmg','laser','jump','hit','clank','boom','cannon','throw','hurt','die','pickup','freed','slash','win'];
  let role = '', code = '', connected = false, paired = false, ws, picture;
  let attempt = 0, retry, deadline, lastHeld = 0, lastInput = 0, lastGuestInput = 0, guestMusic = true;
  let soundEvents = [], lastAudio = 0, lastTrack;
  function show() { if (!lobby.open) lobby.showModal(); }
  function message(s) { status.textContent = s; }
  function busy(value) {
    el('online-create').disabled = value;
    el('online-join').disabled = value;
    codeInput.disabled = value;
  }
  function resetKeys() {
    guestKeys.clear(); lastHeld = 0;
    for (const k in keys) delete keys[k];
    for (const k in pressed) delete pressed[k];
    CoopGame.clearInput();
  }
  function send(data) {
    if (ws?.readyState !== WebSocket.OPEN) return false;
    if (data instanceof Blob && ws.bufferedAmount > 96 * 1024) return false;
    ws.send(data instanceof Blob ? data : JSON.stringify(data));
    return true;
  }
  function stopPicture() {
    if (picture) picture.close();
    picture = null; paired = false;
    remote.hidden = true; leaveButton.hidden = true;
    resetKeys(); soundEvents = []; lastTrack = undefined;
  }
  function leave() {
    attempt++; clearTimeout(retry); clearTimeout(deadline);
    if (ws) { ws.onclose = null; ws.close(); ws = null; }
    stopPicture();
    if (role === 'guest') Music.stop();
    CoopGame.stop();
    connected = false; role = ''; code = '';
    if (lobby.open) lobby.close();
    busy(false); choices.hidden = false; waiting.hidden = true;
    el('online-create').hidden = false;
    invite.value = ''; el('online-code').textContent = ''; el('online-copy').textContent = 'Copy link';
    if (location.hash.startsWith('#room=')) history.replaceState(null, '', location.pathname + location.search);
    if (document.activeElement?.blur) document.activeElement.blur();
  }
  function menu(note) {
    openButton.hidden = true; choices.hidden = false; waiting.hidden = true;
    message(note || 'Create a room, or enter the code from the other computer.');
    show();
  }
  function hostWait(note) {
    choices.hidden = true; waiting.hidden = false;
    el('online-code').textContent = code;
    const link = new URL(location.href);
    link.hash = 'room=' + code;
    invite.value = link.href;
    message(note); show();
  }
  function enter() {
    paired = true; busy(false);
    if (lobby.open) lobby.close();
    openButton.hidden = true; leaveButton.hidden = false;
    resetKeys();
    if (role === 'host' && !CoopGame.active) CoopGame.start();
    if (role === 'guest') {
      remote.getContext('2d').clearRect(0, 0, W, H);
      remote.hidden = false;
    }
    message('Both players connected.');
    document.activeElement?.blur?.();
    picture = roomPicture(send, remote, role === 'host');
  }
  // Forward the game's own synthesizer cues. The guest only plays known sounds and music.
  for (const name of sounds) {
    const original = Snd[name];
    Snd[name] = function (...args) {
      if (paired && role === 'host' && soundEvents.length < 16) soundEvents.push(name === 'boom' && args[0] ? 'bigBoom' : name);
      return original.apply(this, args);
    };
  }
  const trackNames = new Map(Object.entries(TRACKS).map(([name, track]) => [track, name]));
  function hostAudio(now) {
    if (now - lastAudio < 75) return;
    lastAudio = now;
    const track = Music.on && G.state !== 'pause' ? trackNames.get(Music.track) || '' : '';
    if (track !== lastTrack || soundEvents.length) {
      send({ type: 'audio', track, sounds: soundEvents });
      lastTrack = track; soundEvents = [];
    }
  }
  function playAudio(m) {
    const track = typeof m.track === 'string' && Object.hasOwn(TRACKS, m.track) ? m.track : '';
    if (track && Music.track !== TRACKS[track]) Music.play(track);
    if (!track) Music.stop();
    if (!Array.isArray(m.sounds)) return;
    for (const name of m.sounds.slice(0, 16)) {
      if (name === 'bigBoom') Snd.boom(true);
      else if (sounds.includes(name)) Snd[name]();
    }
  }
  function received(m) {
    switch (m.type) {
      case 'created':
        connected = true; code = m.code;
        hostWait('Waiting for Mathias. Open this invite link on the second computer, or enter the room code there.');
        break;
      case 'joined':
      case 'partner':
        connected = true; if (!paired) enter();
        break;
      case 'input':
        if (paired && role === 'host') {
          lastGuestInput = performance.now();
          CoopGame.setInput(m.held, m.tap);
        }
        break;
      case 'pause':
        if (role === 'host' && (G.state === 'play' || G.state === 'pause')) {
          G.state = G.state === 'play' ? 'pause' : 'play'; resetKeys();
        }
        break;
      case 'ack': picture?.ack(); break;
      case 'signal': picture?.signal(m.signal); break;
      case 'video-on': case 'video-off': if (role === 'host') picture?.useVideo(m.type === 'video-on'); break;
      case 'audio': if (role === 'guest') playAudio(m); break;
      case 'left':
        stopPicture();
        hostWait('Mathias disconnected. The mission is waiting. Rejoin using the same link or code to resume.');
        break;
      case 'ended':
        leave(); menu('Ines closed the room. You can start or join another one.'); break;
      case 'error': {
        const reason = { full: 'Both places in this room are taken.', missing: 'Room not found. Check the code and make sure Ines still has the room open.', busy: 'The room service is busy. Please try again.' }[m.reason];
        leave(); menu(reason || 'Unable to open the room. Please try again.'); break;
      }
    }
  }
  function connect(as, roomCode) {
    if (role) return;
    if (!window.WebSocket) { message('Online rooms need a browser with WebSocket support.'); return; }
    Snd.init(); role = as; busy(true);
    message('Connecting to the room service. The first room can take about a minute to wake up.');
    const id = ++attempt, started = Date.now();
    const failed = () => { leave(); menu('Could not reach the room service. Check your connection and try again.'); };
    deadline = setTimeout(() => { if (id === attempt && !connected) failed(); }, 115000);
    function dial() {
      if (attempt !== id) return;
      let socket;
      try { socket = new WebSocket(endpoint); } catch { failed(); return; }
      ws = socket;
      socket.onopen = () => send(as === 'host' ? { type: 'create' } : { type: 'join', code: roomCode });
      socket.onmessage = e => {
        if (attempt !== id || ws !== socket) return;
        if (typeof e.data === 'string') {
          try { received(JSON.parse(e.data)); } catch (error) { errorOnce(error); }
        } else if (paired && role === 'guest') picture?.receive(e.data);
        if (connected) clearTimeout(deadline);
      };
      socket.onclose = () => {
        if (attempt !== id) return;
        if (!connected && Date.now() - started < 108000) { retry = setTimeout(dial, 2800); return; }
        if (!connected) { failed(); return; }
        const wasGuest = role === 'guest';
        leave(); menu(wasGuest ? 'Connection lost. Enter the same room code to rejoin if Ines is still there.' : 'Connection lost. Create a new room to play together again.');
      };
    }
    dial();
  }
  function bits() {
    return actions.reduce((mask, action, i) => KEYMAP[action].some(k => guestKeys.has(k)) ? mask | (1 << i) : mask, 0);
  }
  window.OnlinePlay = {
    key(e, down) {
      if (lobby.open || e.target?.tagName === 'BUTTON') return true;
      if (!paired || role !== 'guest') return false;
      if (down && !e.repeat && KEYMAP.pause.includes(e.code)) send({ type: 'pause' });
      if (down && !e.repeat && KEYMAP.mute.includes(e.code)) guestMusic = !guestMusic;
      if (actions.some(a => KEYMAP[a].includes(e.code))) {
        e.preventDefault();
        if (down) guestKeys.add(e.code); else guestKeys.delete(e.code);
        const mask = bits();
        if (mask !== lastHeld) { send({ type: 'input', held: mask, tap: mask & ~lastHeld }); lastHeld = mask; }
      }
      return true;
    },
    blur() {
      if (!role) return false;
      resetKeys();
      if (role === 'guest' && paired) send({ type: 'input', held: 0, tap: 0 });
      return true;
    },
    beforeFrame(now) {
      openButton.hidden = G.state !== 'title' || lobby.open || !!role;
      if (lobby.open) return true;
      if (paired && role === 'host' && now - lastGuestInput > 2000) CoopGame.clearInput();
      if (role !== 'guest' || !paired) return false;
      picture?.frame(now);
      if (guestMusic) Music.update();
      // Refresh held keys across pause/resume and keep a quiet room alive.
      if (now - lastInput > 500) { send({ type: 'input', held: lastHeld, tap: 0 }); lastInput = now; }
      return true;
    },
    afterFrame(now) { if (paired && role === 'host') { picture?.frame(now); hostAudio(now); } }
  };
  for (const [i, name] of ['ines', 'mathias'].entries()) {
    const g = el(name + '-portrait').getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(HEROES[i].head.img, 1, 7, HEROES[i].head.w * 2, HEROES[i].head.h * 2);
  }
  openButton.onclick = () => {
    if (location.protocol === 'file:') { location.href = 'https://gunnit.github.io/robot-rumble/#online'; return; }
    menu();
  };
  leaveButton.onclick = leave;
  el('online-close').onclick = leave;
  lobby.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  el('online-create').onclick = () => connect('host');
  el('online-form').onsubmit = e => {
    e.preventDefault();
    const value = codeInput.value.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{8}$/.test(value)) { message('Enter the eight letters and numbers from Ines’s room.'); codeInput.focus(); return; }
    connect('guest', value);
  };
  el('online-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(invite.value); el('online-copy').textContent = 'Copied!'; }
    catch { invite.focus(); invite.select(); message('The invite link is selected. Copy it and open it on the second computer.'); }
  };
  addEventListener('pagehide', () => { if (ws) ws.close(); });
  const room = new URLSearchParams(location.hash.slice(1)).get('room');
  if (room && /^[A-HJ-NP-Z2-9]{8}$/i.test(room)) {
    codeInput.value = room.toUpperCase();
    el('online-create').hidden = true;
    menu('Ines invited you to Robot Jungle. Join as Mathias when you’re ready.');
    el('online-join').focus();
  } else if (location.hash === '#online') menu();
}
}
