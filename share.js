// Network addresses + QR codes for sharing the player link. Used by the game server and the launcher.
const os = require('os');
const QRCode = require('qrcode');

// The laptop's network addresses, the most likely Wi-Fi/router one first: home routers hand out 192.168.x.x, so that
// comes before 10.x and 172.16-31.x (often VPNs or virtual adapters on Windows), and the rest (100.x VPNs and the like)
// comes last. 169.254.x.x means "no address from the router" and is left out.
const rank = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : 3);
function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.')) out.push(i.address);
  }
  return out.sort((a, b) => rank(a) - rank(b));
}

// game: 1..N for a specific game's player link, or null for the pick-a-game page
async function getShareInfo(port, game = null) {
  const qr = (url) => QRCode.toString(url, { type: 'svg', margin: 1, width: 320 });
  const items = await Promise.all(lanAddresses().map(async (ip) => {
    const join = `http://${ip}:${port}${game ? `/g/${game}/join` : '/join'}`;
    return { ip, label: ip, join, svg: await qr(join) };
  }));
  return items;
}

// links the admin can hand to another device: they carry the secret admin key
async function getAdminLinks(port, key) {
  return Promise.all(lanAddresses().map(async (ip) => {
    const url = `http://${ip}:${port}/admin?key=${key}`;
    return { ip, url, svg: await QRCode.toString(url, { type: 'svg', margin: 1, width: 320 }) };
  }));
}

module.exports = { lanAddresses, getShareInfo, getAdminLinks };
