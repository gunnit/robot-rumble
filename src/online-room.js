'use strict';
{
const el = id => document.getElementById(id);
const lobby = el('online-lobby');
if (typeof lobby?.showModal === 'function') {
  const openButton = el('online-open'), leaveButton = el('online-leave');
  const remote = el('online-remote'), status = el('online-status');
  const choices = el('online-choices'), waiting = el('online-wait');
  const codeInput = el('online-join-code'), invite = el('online-invite');
  const bar = el('online-bar'), identity = el('online-identity'), guide = el('online-guide'), loading = el('online-loading');
  const rejoin = el('online-rejoin'), changeRoom = el('online-change');
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const endpoint = local ? 'ws://' + location.hostname + ':8124/v1' : 'wss://robot-rumble-rooms.onrender.com/v1';
  const actions = ['left', 'right', 'up', 'down', 'jump', 'fire', 'bomb'];
  const guestKeys = new Set();
  const sounds = ['shoot','hmg','laser','jump','hit','clank','boom','cannon','throw','hurt','die','pickup','freed','slash','win'];
  let role = '', code = '', connected = false, paired = false, ws, picture;
  let attempt = 0, retry, deadline, wakeHint, lastHeld = 0, lastInput = 0, lastGuestInput = 0;
  let retryCode = '', guideUntil = 0, bannerPainted = false;
  let soundEvents = [], lastAudio = 0, lastTrack, lastState, guestState = '';
  let inputEpoch = 0, sentSeq = 0, appliedSeq = 0;
  const pendingInputs = new Map();
  function show(view) {
    lobby.dataset.view = view;
    choices.hidden = view === 'wait' || view === 'rejoin';
    waiting.hidden = view !== 'wait';
    el('online-return').hidden = view !== 'rejoin';
    codeInput.required = view === 'menu';
    el('online-ines-role').textContent = view === 'wait' ? 'Your hero' : 'Room host';
    el('online-mathias-role').textContent = view === 'wait' ? 'Waiting to join' : view === 'menu' ? 'Joining player' : 'Your hero';
    el('online-close').setAttribute('aria-label', view === 'wait' ? 'Close room' : 'Back to title');
    if (!lobby.open) lobby.showModal();
  }
  function message(s) { status.textContent = s; }
  function busy(value) {
    lobby.dataset.busy = String(value);
    el('online-create').disabled = value;
    el('online-join').disabled = value;
    codeInput.disabled = value;
    rejoin.disabled = changeRoom.disabled = value;
    if (!value) clearTimeout(wakeHint);
  }
  function formatCode(value) { return value.slice(0, 4) + '–' + value.slice(4); }
  function parseCode(raw) {
    const value = raw.toUpperCase().replace(/[\s\u002d\u2010-\u2015]+/g, '');
    return /^[A-HJ-NP-Z2-9]{8}$/.test(value) ? value : '';
  }
  function rememberInvite(value) {
    history.replaceState(null, '', location.pathname + location.search + '#room=' + value);
  }
  function firstGuestPicture() {
    loading.hidden = true;
    guideUntil = performance.now() + 7000;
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
  function sendInput(held, tap) {
    const input = { type: 'input', held, tap };
    if (inputEpoch) {
      input.epoch = inputEpoch;
      input.seq = ++sentSeq;
      picture?.sendInput(input);
    }
    send(input);
  }
  function receiveInput(input) {
    if (!paired || role !== 'host' || !Number.isInteger(input.held) || !Number.isInteger(input.tap)) return;
    if (!inputEpoch) {
      lastGuestInput = performance.now();
      CoopGame.setInput(input.held, input.tap);
      return;
    }
    if (input.epoch !== inputEpoch || !Number.isSafeInteger(input.seq) ||
        input.seq <= appliedSeq || input.seq > appliedSeq + 128) return;
    // The first direct packet can overtake a jump sent just before the channel opened.
    // Wait for that missing edge on the ordered relay, then apply both in sequence.
    pendingInputs.set(input.seq, input);
    while (pendingInputs.has(appliedSeq + 1)) {
      const next = pendingInputs.get(++appliedSeq);
      pendingInputs.delete(appliedSeq);
      lastGuestInput = performance.now();
      CoopGame.setInput(next.held, next.tap);
    }
  }
  function stopPicture() {
    if (picture) picture.close();
    picture = null; paired = false;
    remote.hidden = bar.hidden = leaveButton.hidden = loading.hidden = true;
    resetKeys(); soundEvents = []; lastTrack = lastState = undefined; guestState = '';
    inputEpoch = sentSeq = appliedSeq = 0; pendingInputs.clear();
  }
  function leave() {
    attempt++; clearTimeout(retry); clearTimeout(deadline);
    if (ws) { ws.onclose = null; ws.close(); ws = null; }
    stopPicture();
    if (role === 'guest') Music.stop();
    CoopGame.stop();
    connected = false; role = ''; code = ''; retryCode = '';
    if (lobby.open) lobby.close();
    busy(false);
    invite.hidden = true; invite.value = '';
    el('online-code').textContent = '';
    el('online-copy').textContent = 'Copy invite link';
    el('online-copy-code').textContent = 'Copy code';
    if (location.hash.startsWith('#room=')) history.replaceState(null, '', location.pathname + location.search);
    if (document.activeElement?.blur) document.activeElement.blur();
  }
  function menu(note, view = 'menu') {
    openButton.hidden = true;
    message(note || 'Start in Robot Jungle, then play Vigo Hills together in the same room.');
    show(view);
  }
  function offerRejoin(value, note) {
    leave();
    retryCode = value; codeInput.value = value;
    rememberInvite(value);
    menu(note, 'rejoin'); rejoin.focus();
  }
  function hostWait(note) {
    busy(false);
    el('online-code').textContent = formatCode(code);
    const link = new URL(location.href);
    link.hash = 'room=' + code;
    invite.value = link.href;
    message(note); show('wait');
    el('online-copy').focus();
  }
  function enter(epoch) {
    inputEpoch = Number.isSafeInteger(epoch) && epoch > 0 ? epoch : 0;
    sentSeq = appliedSeq = 0; pendingInputs.clear();
    paired = true; busy(false);
    if (lobby.open) lobby.close();
    openButton.hidden = true; bar.hidden = leaveButton.hidden = false;
    resetKeys();
    const guest = role === 'guest';
    identity.textContent = guest ? 'You are Mathias' : 'You are Ines';
    identity.classList.toggle('guest', guest);
    guideUntil = performance.now() + 7000; guide.hidden = false;
    if (role === 'host' && !CoopGame.active) CoopGame.start();
    if (guest) {
      rememberInvite(code); loading.hidden = false;
      remote.getContext('2d').clearRect(0, 0, W, H);
      remote.hidden = false;
    }
    message('Both players connected.');
    document.activeElement?.blur?.();
    picture = roomPicture(send, remote, role === 'host', {
      directInput: !!inputEpoch,
      onInput: receiveInput,
      onFirstFrame: firstGuestPicture
    });
  }
  // Jungle uses named cues. Vigo also builds warnings, animal calls and tractor sounds
  // from the synth directly. Its music is played locally on both computers.
  for (const name of sounds) {
    const original = Snd[name];
    Snd[name] = function (...args) {
      if (paired && role === 'host' && G.level === 0 && soundEvents.length < 16) soundEvents.push(name === 'boom' && args[0] ? 'bigBoom' : name);
      return original.apply(this, args);
    };
  }
  const tone = Snd.tone, noise = Snd.noise;
  const recordVoice = bus => !bus && paired && role === 'host' && G.level === 1 && soundEvents.length < 32;
  const round = n => Math.round(n * 1000) / 1000;
  Snd.tone = function (wave, from, to, duration, volume, delay = 0, bus) {
    if (recordVoice(bus)) soundEvents.push([wave, ...[from, to, duration, volume, delay].map(round)]);
    return tone.call(this, wave, from, to, duration, volume, delay, bus);
  };
  Snd.noise = function (duration, volume, frequency, delay = 0, bus) {
    if (recordVoice(bus)) soundEvents.push(['noise', ...[duration, volume, frequency, delay].map(round)]);
    return noise.call(this, duration, volume, frequency, delay, bus);
  };
  function playVoice([wave, ...values]) {
    if (values.some(n => !Number.isFinite(n))) return;
    const hz = n => n >= 1 && n <= 24000;
    const envelope = (d, v, t) => d > 0 && d <= 3 && v > 0 && v <= 1 && t >= 0 && t <= 3;
    if (wave === 'noise' && values.length === 4) {
      const [d, v, f, t] = values;
      if (hz(f) && envelope(d, v, t)) Snd.noise(d, v, f, t);
    } else if (values.length === 5 && ['sine', 'square', 'triangle', 'sawtooth'].includes(wave)) {
      const [from, to, d, v, t] = values;
      if (hz(from) && hz(to) && envelope(d, v, t)) Snd.tone(wave, from, to, d, v, t);
    }
  }
  const trackNames = new Map(Object.entries(TRACKS).map(([name, track]) => [track, name]));
  function hostAudio(now) {
    if (G.state === lastState && now - lastAudio < 75) return;
    lastAudio = now;
    const track = G.state !== 'pause' ? trackNames.get(Music.track) || '' : '';
    if (G.state !== lastState || track !== lastTrack || soundEvents.length) {
      // The room relay allows 512 bytes per cue packet. Six compact synth voices fit
      // with the current track and state, even in a busy fight.
      for (let i = 0; i < Math.max(1, soundEvents.length); i += 6) {
        send({ type: 'audio', track, sounds: soundEvents.slice(i, i + 6), state: G.state });
      }
      lastTrack = track; lastState = G.state; soundEvents = [];
    }
  }
  function playAudio(m) {
    if (m.state !== guestState && ['play', 'pause', 'win', 'over'].includes(m.state)) {
      guestState = m.state;
      if (guestState !== 'play') { guestKeys.clear(); lastHeld = 0; sendInput(0, 0); }
    }
    const track = typeof m.track === 'string' && Object.hasOwn(TRACKS, m.track) ? m.track : '';
    if (track && Music.track !== TRACKS[track]) Music.play(track);
    if (!track) Music.stop();
    if (!Array.isArray(m.sounds)) return;
    for (const name of m.sounds.slice(0, 16)) {
      if (Array.isArray(name)) playVoice(name);
      else if (name === 'bigBoom') Snd.boom(true);
      else if (sounds.includes(name)) Snd[name]();
    }
  }
  function received(m) {
    switch (m.type) {
      case 'created':
        connected = true; code = m.code;
        hostWait('Open the invite link on the second computer, or join there with this room code.');
        break;
      case 'joined':
      case 'partner':
        connected = true; if (!paired) enter(m.epoch);
        break;
      case 'input': receiveInput(m); break;
      case 'resume':
        if (role === 'host' && G.state === 'pause') { G.state = 'play'; resetKeys(); }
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
        hostWait('Mathias disconnected. Your mission is waiting here. Use the same invite to play on.');
        break;
      case 'ended':
        leave(); menu('Ines closed the room. You can start or join another one.'); break;
      case 'error': {
        const reason = { full: 'Both places in this room are taken.', missing: 'Room not found. Check the code and make sure Ines still has the room open.', busy: 'The room service is busy. Please try again.' }[m.reason];
        if (retryCode && m.reason === 'full') offerRejoin(retryCode, 'The previous connection is still closing or another player has joined. Try again in a moment.');
        else { leave(); menu(reason || 'Unable to open the room. Please try again.'); }
        break;
      }
    }
  }
  function connect(as, roomCode) {
    if (role) return;
    if (!window.WebSocket) { message('Online rooms need a browser with WebSocket support.'); return; }
    Snd.init(); role = as; code = roomCode || ''; busy(true);
    message(as === 'host' ? 'Opening your room…' : 'Looking for Ines’s room…');
    wakeHint = setTimeout(() => message('Waking up the room service. This can take about a minute.'), 5500);
    const id = ++attempt, started = Date.now();
    const failed = () => {
      const note = 'Could not reach the room service. Check your connection and try again.';
      if (as === 'guest') offerRejoin(roomCode, note);
      else { leave(); menu(note); }
    };
    deadline = setTimeout(() => { if (id === attempt && !connected) failed(); }, 115000);
    function dial() {
      if (attempt !== id) return;
      let socket;
      try { socket = new WebSocket(endpoint); } catch { failed(); return; }
      ws = socket;
      socket.onopen = () => {
        if (attempt === id && ws === socket) send(as === 'host' ? { type: 'create', inputV: 1 } : { type: 'join', code: roomCode, inputV: 1 });
      };
      socket.onmessage = e => {
        if (attempt !== id || ws !== socket) return;
        if (typeof e.data === 'string') {
          try { received(JSON.parse(e.data)); } catch (error) { errorOnce(error); }
        } else if (paired && role === 'guest') picture?.receive(e.data);
        if (connected) clearTimeout(deadline);
      };
      socket.onclose = () => {
        if (attempt !== id || ws !== socket) return;
        if (!connected && Date.now() - started < 108000) { retry = setTimeout(dial, 2800); return; }
        if (!connected) { failed(); return; }
        if (role === 'guest') offerRejoin(roomCode, 'You lost the connection. Rejoin Ines to pick up where you left off.');
        else { leave(); menu('Connection lost. Create a new room to play together again.'); }
      };
    }
    dial();
  }
  function bits() {
    return actions.reduce((mask, action, i) => KEYMAP[action].some(k => guestKeys.has(k)) ? mask | (1 << i) : mask, 0);
  }
  window.OnlinePlay = {
    get guestState() { return guestState; },
    key(e, down) {
      if (lobby.open || e.target?.tagName === 'BUTTON') return true;
      if (!paired || role !== 'guest') return false;
      if (down && !e.repeat && KEYMAP.pause.includes(e.code)) send({ type: 'pause' });
      if (down && !e.repeat && e.code === 'Enter' && guestState === 'pause') send({ type: 'resume' });
      if (down && !e.repeat && KEYMAP.mute.includes(e.code)) Music.on = !Music.on;
      if (actions.some(a => KEYMAP[a].includes(e.code))) {
        e.preventDefault();
        if (guestState && guestState !== 'play') return true;
        if (down) guestKeys.add(e.code); else guestKeys.delete(e.code);
        const mask = bits();
        if (mask !== lastHeld) { sendInput(mask, mask & ~lastHeld); lastHeld = mask; }
      }
      return true;
    },
    blur() {
      if (!role) return false;
      resetKeys();
      if (role === 'guest' && paired) sendInput(0, 0);
      return true;
    },
    beforeFrame(now) {
      openButton.hidden = G.state !== 'title' || lobby.open || !!role;
      if (lobby.open) {
        if (!bannerPainted) {
          const art = el('online-art').getContext('2d');
          art.save(); art.translate(0, -72); L1ART.jungle.bg(art, 348); art.restore();
          bannerPainted = true;
          if (G.state === 'title') draw();
        }
        return true;
      }
      if (paired) guide.hidden = now > guideUntil;
      if (paired && role === 'host' && now - lastGuestInput > 2000) CoopGame.clearInput();
      if (role !== 'guest' || !paired) return false;
      picture?.frame(now);
      Music.update();
      // Refresh held keys across pause/resume and keep a quiet room alive.
      if (now - lastInput > 500) { sendInput(lastHeld, 0); lastInput = now; }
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
  rejoin.onclick = () => connect('guest', retryCode);
  changeRoom.onclick = () => { leave(); codeInput.value = ''; menu(); codeInput.focus(); };
  el('online-form').onsubmit = e => {
    e.preventDefault();
    const value = parseCode(codeInput.value);
    if (!value) { message('Use the eight letters and numbers from Ines’s room code.'); codeInput.focus(); return; }
    connect('guest', value);
  };
  async function copyRoom(link) {
    const value = link ? invite.value : code;
    const button = el(link ? 'online-copy' : 'online-copy-code');
    try { await navigator.clipboard.writeText(value); button.textContent = link ? 'Link copied!' : 'Code copied!'; }
    catch {
      if (link) { invite.hidden = false; invite.focus(); invite.select(); }
      else {
        const range = document.createRange();
        range.selectNodeContents(el('online-code'));
        const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      }
      message('Selected. Press Ctrl+C or Command+C to copy.');
    }
  }
  el('online-copy').onclick = () => copyRoom(true);
  el('online-copy-code').onclick = () => copyRoom(false);
  addEventListener('pagehide', () => { if (ws) ws.close(); });
  function openFromAddress() {
    if (role) return;
    const room = parseCode(new URLSearchParams(location.hash.slice(1)).get('room') || '');
    if (room) {
      codeInput.value = room;
      menu('Ines invited you to play. Join when you’re ready.', 'invite');
      el('online-join').focus();
    } else if (location.hash === '#online') menu();
  }
  addEventListener('hashchange', openFromAddress);
  openFromAddress();
}
}
