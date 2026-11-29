# Lock Back (لوك باك)

A real-time, two-team number game for phones on a local Wi-Fi network, built with Node.js, Express and Socket.IO. Each player wears a printed 4-digit number. Type an enemy's number to **lock** them, type a locked teammate's number to **free** them, collect hidden **coins** for points and use **bombs** to lock several opponents at once. The team with more points wins the round. The interface is bilingual (Arabic / English). No internet connection is needed once installed.

One game runs by default, and the main links go straight to it. Set `GAMES=3` to run up to 9 games side by side on one laptop.

Step-by-step guide and poster maker (Arabic / English): https://maximusashraf.github.io/lock-back/  
Download the standalone program (no Node.js needed): https://github.com/MaximusAshraf/lock-back/releases/latest

## What you need

| Item | Details |
|---|---|
| Node.js | 18 or newer (22 recommended). Not needed if you use the standalone build |
| A laptop | Runs the server, the admin board and the big screen |
| Players' phones | Any modern phone browser. No camera or app needed |
| Network | One Wi-Fi network shared by the laptop and all phones (one 5 GHz router per game works best, laptop on a cable) |
| Printer | For the poster, the player numbers (`/numbers`) and the coins and bombs (`/coins`) |

No accounts, API keys or external services are used.

## Install and run

```bash
npm install
npm start          # launcher + game server, plain HTTP
```

On macOS you can double-click `Start Lock Back.command`, on Windows `Start Lock Back.bat`. Both install the dependencies on first run, start the game and open the admin board at `http://localhost:3080/admin`.

Environment variables: `GAMES` (number of parallel games, 1-9, default 1), `PORT` (default 3000), `HTTP_PORT` (default `PORT + 80`, so `3080`), `LAUNCHER_PORT` (default 3001), `HTTPS=1` (also serve HTTPS with a self-signed certificate, generated into `data/cert.json`).

`npm run server` starts the game server without the launcher.

### Standalone build (no Node.js needed)

```bash
npm run build      # uses @yao-pkg/pkg -> dist/ (macOS arm64/x64 and Windows x64)
```

The binaries and zips are not kept in git (`dist/`, `release/` are ignored). Extract the zip, double-click the program, and a `data/` folder appears next to it. See `guide/src/README.txt`.

## How to run an event

1. Start the game on the laptop. The terminal prints the join link and a QR code.
2. Open `http://localhost:3080/admin` (the admin board). Another device can open the admin with the secret link the server prints; the key changes on every start and can be reset from the board.
3. Print the poster (Wi-Fi QR + join QR) from the [poster page](https://maximusashraf.github.io/lock-back/poster.html).
4. Print the player numbers (**Print numbers** in the admin, one per page with a team-coloured band) and hand them out to wear on a T-shirt, vest or cap.
5. Print the coins and bombs (`/coins` in the admin) and hide them around the play area.
6. Players join the Wi-Fi, open the join link (or scan the QR), type the number they wear and their name, then tap **Ready**.
7. Start the round from the admin board. Project `http://localhost:3080/screen` for a big scoreboard.

Useful admin pages: `/g/<n>/admin` (one game), `/g/<n>/test` (all player, coin and bomb numbers), `/g/<n>/sim` (simulator that plays both teams to check changes).

Player numbers and printed coins are the same on every computer and **Reset never changes them** (they live in `data/*.json`), so printed sheets keep working. Reset removes every player; each one joins again with their number.

Players: a number belongs to one phone at a time; typing it on another phone moves it there. A player can press **Exit** (with a confirmation) and join again, and a phone that stays offline for 10 minutes is removed and must type its number again.

## How to play

- **Goal:** lock the other team and free your own. The team with more points wins the round.
- **Lock:** read the number an enemy is wearing and type it: they are locked, you get +1 point (their team -1). A player who is already locked can't be locked again.
- **Free:** type a locked teammate's number: you free them (+1 point). Locked players show their number so a teammate can free them.
- **Rules:** you can't type the same number twice in a row, and your own number does nothing. A locked player comes back by themself after a few seconds (the admin can limit how many times per round).
- **Coins:** printed coins are hidden around the venue, each with its own 4-digit number. Gold +5 points (30 s wait), silver +3 (20 s), bronze +1 (10 s). The wait is per player.
- **Bombs:** four hidden bombs, each with its own number. Typing one arms it against the other team (it costs your team's coins); after 25 s it explodes and locks 10% of their players. If a bomb is armed against you, find it and type its number in time to defuse it (+3).
- Tap **?** on the player screen any time to read the rules.

Illustrated guides for players and admins are in `guide/` (PNG and PDF, Arabic and English).

![Player guide](guide/lock-back-player-en.png)
![Admin guide](guide/lock-back-admin-en.png)

`router-plan/` has router placement diagrams for running several games at once.

## Project structure

```
server.js      Express + Socket.IO server, routes, admin links
launcher.js    Small supervisor with a start button and invite QR codes
room.js        Game rules and state (one room per game)
auth.js        Admin access: the laptop itself, or a secret key link
coins.js       bombs.js   Coin and bomb definitions loaded from data/
paths.js       Where saved files live (also for the standalone build)
share.js       LAN addresses and QR generation
public/        Web pages (join, admin, screens, simulator) and artwork
data/          Player numbers, coins, bombs (committed); cert.json is generated (git-ignored)
guide/         How-to-play guides and the scripts that build them
print/         Printable coin, bomb and player-number sheets
docs/          GitHub Pages site: illustrated guide and poster maker
router-plan/   Wi-Fi / router diagrams
```

License: MIT
