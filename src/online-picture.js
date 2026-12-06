'use strict';
// A direct video track gives the second computer the host's exact pixel scene.
// While it connects (or if a router blocks it), small pictures travel through the room.
function roomPicture(send, remoteCanvas, isHost, options = {}) {
  const view = remoteCanvas.getContext('2d');
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  let pc, stream, closed = false, direct = false, candidates = [];
  let encoding = false, unacked = 0, lastPicture = -Infinity, lastVideo = -1, lastGood = 0;
  let sequence = 0, painted = 0, firstFrame = true, controls;
  function paint(source) {
    view.drawImage(source, 0, 0, W, H);
    if (firstFrame) {
      firstFrame = false;
      options.onFirstFrame?.();
    }
  }
  function bindControls(channel) {
    if (closed || channel.label !== 'robot-input' || controls) { channel.close(); return; }
    controls = channel;
    channel.onclose = () => { if (controls === channel) controls = null; };
    if (isHost) channel.onmessage = event => {
      if (closed || typeof event.data !== 'string' || event.data.length > 200) return;
      let input;
      try { input = JSON.parse(event.data); } catch { return; }
      if (input?.type === 'input') options.onInput(input);
    };
  }
  function directView(on) {
    if (direct === on) return;
    direct = on;
    send({ type: on ? 'video-on' : 'video-off' });
  }
  async function setup() {
    if (!window.RTCPeerConnection || (isHost && !cvs.captureStream)) return;
    try {
      pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      if (options.directInput) {
        if (isHost) {
          try { bindControls(pc.createDataChannel('robot-input', { ordered: true })); }
          catch { /* WebSocket controls remain available. */ }
        } else pc.ondatachannel = e => bindControls(e.channel);
      }
      pc.onicecandidate = e => { if (!closed && e.candidate) send({ type: 'signal', signal: { candidate: e.candidate.toJSON() } }); };
      pc.ontrack = e => {
        if (closed) return;
        if ('jitterBufferTarget' in e.receiver) {
          try { e.receiver.jitterBufferTarget = 0; } catch { /* Browser-specific playout bounds. */ }
        }
        video.srcObject = new MediaStream([e.track]);
        video.play().catch(() => {});
      };
      if (isHost) {
        stream = cvs.captureStream(30);
        const track = stream.getVideoTracks()[0];
        track.contentHint = 'detail';
        pc.addTrack(track, stream);
        await pc.setLocalDescription(await pc.createOffer());
        if (!closed) send({ type: 'signal', signal: { description: pc.localDescription } });
      }
    } catch { /* The relay is already showing the mission. */ }
  }
  async function signal(s) {
    if (!pc || !s || closed) return;
    try {
      if (s.description && s.description.type === (isHost ? 'answer' : 'offer')) {
        await pc.setRemoteDescription(s.description);
        if (closed) return;
        for (const candidate of candidates) await pc.addIceCandidate(candidate);
        candidates = [];
        if (!isHost) {
          await pc.setLocalDescription(await pc.createAnswer());
          if (!closed) send({ type: 'signal', signal: { description: pc.localDescription } });
        }
      } else if (s.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(s.candidate);
        else if (candidates.length < 48) candidates.push(s.candidate);
      }
    } catch { /* Incompatible peers continue on the picture relay. */ }
  }
  function frame(now) {
    if (!isHost) {
      const current = video.getVideoPlaybackQuality?.().totalVideoFrames || video.currentTime;
      if (video.readyState >= 2 && video.videoWidth && lastVideo !== current && !video.srcObject?.getVideoTracks()[0]?.muted) {
        paint(video);
        lastVideo = current;
        lastGood = now;
        directView(true);
      } else if (now - lastGood > 1100 || pc?.connectionState === 'failed' || pc?.connectionState === 'disconnected') directView(false);
      return;
    }
    if (direct || encoding || unacked >= 4 || now - lastPicture < 1000 / 16) return;
    lastPicture = now;
    encoding = true;
    cvs.toBlob(blob => {
      encoding = false;
      if (!closed && !direct && blob && blob.size <= 48 * 1024 && send(blob)) unacked++;
    }, 'image/webp', 0.68);
  }
  async function receive(blob) {
    const id = ++sequence;
    let bmp, url;
    try {
      if (window.createImageBitmap) bmp = await createImageBitmap(blob);
      else {
        url = URL.createObjectURL(blob);
        bmp = new Image(); bmp.src = url;
        await bmp.decode();
      }
      if (!closed && !direct && id > painted) {
        paint(bmp);
        painted = id;
      }
    } catch { /* A newer frame will replace this one. */ }
    finally {
      if (bmp?.close) bmp.close();
      if (url) URL.revokeObjectURL(url);
      if (!closed) send({ type: 'ack' });
    }
  }
  setup();
  return {
    frame, receive, signal,
    sendInput(input) {
      if (controls?.readyState !== 'open' || controls.bufferedAmount > 8192) return;
      try { controls.send(JSON.stringify(input)); } catch { /* The same input also goes to the relay. */ }
    },
    ack() { unacked = Math.max(0, unacked - 1); },
    useVideo(on) { direct = on; },
    close() {
      closed = true;
      if (pc) pc.close();
      if (stream) stream.getTracks().forEach(track => track.stop());
      video.pause(); video.srcObject = null;
    }
  };
}
