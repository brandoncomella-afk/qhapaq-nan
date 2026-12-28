// Online rooms over WebRTC (PeerJS and its free public matchmaking server). One player hosts; the host's
// browser runs the rules and sends each guest only what that guest may see.
(function (g) {
  const PRE = 'roadsofempire-v1-', SRC = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
  // Pages inside Claude block WebRTC, so online play is offered only on an ordinary website.
  const available = !!g.RTCPeerConnection && !g.claude && !/claude/.test(location.hostname) && location.protocol !== 'file:';
  const load = () => g.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = () => no(new Error('The online service could not be loaded.')); document.head.append(s); });
  const ABC = 'BCDFGHJKLMNPQRSTVWXZ';
  const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), n => ABC[n % ABC.length]).join('');
  const nice = e => ({ 'peer-unavailable': 'No room with that code is open.', 'unavailable-id': 'That room is still closing. Try again in a minute.', network: 'The connection to the online service dropped.' }[e.type] || 'Could not connect. A school or office network may block online play.');

  async function host(code, on, empire) {
    await load(); code = code || newCode();
    const conns = new Map(); // token -> connection
    const peer = new Peer(PRE + code);
    await new Promise((ok, no) => { peer.once('open', ok); peer.once('error', e => no(new Error(nice(e)))); });
    peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => peer.destroyed || peer.reconnect(), 2000); });
    peer.on('error', () => {});
    peer.on('connection', c => {
      let token = null;
      c.on('data', m => {
        if (!m || typeof m !== 'object') return;
        if (m.t === 'join' && !token) {
          const tk = String(m.token || '').slice(0, 40), name = String(m.name || '').trim().slice(0, 14) || 'Guest';
          if (!tk) return; if (m.e !== empire) { c.send({ t: 'other', e: empire }); setTimeout(() => c.close(), 500); return; } // the guest switches empire and joins again
          const no = on.join(tk, name);
          if (no) { c.send({ t: 'no', m: no }); setTimeout(() => c.close(), 500); return; }
          token = tk; conns.set(tk, c); on.joined(tk);
        } else if (m.t === 'act' && token) on.act(token, m.a);
      });
      const gone = () => { if (token && conns.get(token) === c) { conns.delete(token); on.left(token); } };
      c.on('close', gone); c.on('error', gone);
      c.on('iceStateChanged', s => { if (s === 'disconnected' || s === 'failed') setTimeout(() => { const k = c.peerConnection; if (!k || /disconnected|failed|closed/.test(k.iceConnectionState)) gone(); }, 5000); });
    });
    return { code, send: (tk, m) => { const c = conns.get(tk); if (c && c.open) c.send(m); }, close: () => peer.destroy() };
  }
  async function join(code, name, token, on, empire) {
    await load(); let peer, conn, stop = false, tries = 0;
    const open = () => new Promise((ok, no) => {
      peer = new Peer();
      const t = setTimeout(() => no(new Error('The room did not answer.')), 15000);
      peer.on('error', e => { clearTimeout(t); no(new Error(nice(e))); });
      peer.on('open', () => {
        conn = peer.connect(PRE + code, { reliable: true });
        conn.on('open', () => { clearTimeout(t); tries = 0; conn.send({ t: 'join', name, token, e: empire }); ok(); });
        conn.on('data', m => { if (m && (m.t === 'no' || m.t === 'other')) stop = true; on.msg(m); });
        conn.on('close', lost);
      });
    });
    const lost = () => { if (stop) return; on.lost(true); peer.destroy(); setTimeout(again, 2500); };
    const again = () => { if (stop) return; if (++tries > 25) return on.lost(false); open().then(() => on.back()).catch(() => { peer.destroy(); setTimeout(again, 3000); }); };
    await open().catch(e => { peer && peer.destroy(); throw e; });
    return { send: m => conn && conn.open && conn.send(m), close: () => { stop = true; peer.destroy(); } };
  }
  g.NET = { available, host, join };
})(window);
