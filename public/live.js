// One game (the default): every "Game N" label (class "gl") is hidden. With GAMES=3 they show again.
document.head.insertAdjacentHTML('beforeend', '<style>html.single .gl { display:none !important; }</style>');
fetch('/api/games').then((r) => r.json()).then((g) => { if (g.length < 2) document.documentElement.classList.add('single'); }).catch(() => {});

// Keeps a page in step with the server after it was in the background, went offline or was frozen.
// `resync(res)` receives the server's fresh state whenever a check succeeds.
function keepAlive(socket, resync) {
  let busy = false;
  function check() {
    if (document.hidden || busy) return;
    if (!socket.connected) { socket.connect(); return; }
    busy = true;
    // If the connection is silently dead (common after the OS froze the tab) the ack never comes: reconnect.
    socket.timeout(3000).emit('sync', null, (err, res) => {
      busy = false;
      if (err) { socket.disconnect(); socket.connect(); return; }
      resync(res);
    });
  }
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('focus', check);
  window.addEventListener('online', check);
  setInterval(check, 8000);
  return check;
}

// Reset confirmation shared by the admin pages: calls done() when the admin confirms (reset removes every player).
function askReset(done) {
  if (confirm(t('confirmReset'))) done();
}

// Share dialog: with several network addresses, show ONE QR and let the admin choose which address.
// The choice is remembered; by default a home-router style 192.168.x.x address is preferred.
function shareIndex(data) {
  let pref = ''; try { pref = localStorage.getItem('lb_shareIp') || ''; } catch {}
  let i = data.findIndex((s) => s.ip === pref);
  if (i < 0) i = data.findIndex((s) => s.ip.startsWith('192.168.'));
  return i < 0 ? 0 : i;
}
function shareChoose(ip) { try { localStorage.setItem('lb_shareIp', ip); } catch {} }
function shareTabs(data, idx, fn) {
  if (data.length < 2) return '';
  return `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:12px;direction:ltr">${data.map((s, i) =>
    `<button onclick="${fn}(${i})" style="padding:6px 12px;border:0;border-radius:99px;font-weight:700;cursor:pointer;font-family:ui-monospace,monospace;background:${i === idx ? '#22c55e' : '#34405a'};color:${i === idx ? '#04210f' : '#eef2f8'}">${s.ip}</button>`).join('')}</div>`;
}
