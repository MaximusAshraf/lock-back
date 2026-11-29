// Builds the two guide pages (player + admin) as HTML for one language, next to the screenshots in ./img.
//   node guide/src/build.js        -> guide-en.html and guide-ar.html (then render.js makes the PNGs and PDFs)
const fs = require('fs');
const path = require('path');

const T = {
  en: {
    dir: 'ltr', admin: 'Lock Back — Admin guide', adminSub: 'Run the game from one board on the laptop', adminOpen: 'Opens by itself · http://localhost:3080/admin',
    p_title: 'Lock Back — How to play', p_sub: 'Lock the other team. Free your own team.', before: 'Before the round',
    s1: 'Join the game’s Wi-Fi (first QR on the poster)', s2: 'Open the game link (second QR on the poster)', s3: 'Type the <b>4-digit number you wear</b> (it decides your team) and your name', s4: 'Tap <b>Ready</b> and wait for the start',
    c1: 'Type your number and tap Ready', c2: 'Round on: coins and locks show up as messages', c3: 'A bomb is armed against your team!', c4: 'Locked: wait, or a teammate frees you', c5: 'Round result',
    score: '⭐ Score points', score1: 'Read an <b>enemy’s</b> number and type it → they are <b>locked</b>. <b>+1 point</b> (their team −1)', score2: '<b>Locked teammate’s</b> number → you <b>free</b> them. <b>+1 point</b>',
    watch: '⚠️ Watch out', w1: 'An enemy who is <b>already locked</b> can’t be locked again — nothing happens.', w2: 'You can’t enter the <b>same number twice in a row</b>.', w3: 'Your own number does nothing.', w4: 'When you are locked your screen turns red. You <b>come back by yourself</b> after a few seconds, or sooner if a teammate types your number.', w5: '<b>Phone trouble?</b> Press <b>Exit</b> at the top and type your number again. A phone that stays offline for 10 minutes leaves the game and types its number again too.',
    coinsT: '🪙 Coins', k1: 'Printed coins are hidden around. Each has its <b>own 4-digit number</b>: type it like a player number.', k2: '<b>Gold +5</b> points (wait 30 s) · <b>Silver +3</b> (20 s) · <b>Bronze +1</b> (10 s).', k3: 'The wait is <b>per player</b>: you can take the same coin again only after it.', k4: 'Your team’s coins (gold = 5, silver = 3) are its <b>bomb balance</b>.',
    bombsT: '💣 Bombs', b1: 'Four bombs are hidden too, each with its own number. Type it to <b>arm it against the other team</b> — it costs coins (shown on your screen).', b2: 'After <b>25 s</b> it explodes and <b>locks 10%</b> of their players.', b3: 'A bomb against <b>your</b> team? A red alarm shows its picture: find it and type its number in time to <b>defuse</b> it (+3). One player is enough.',
    endT: '🏆 End of the round', e1: 'The team with <b>more points wins the round</b>.', e2: 'Scores start again at 0 next round.', e3: 'Round wins are counted until the admin resets the game.', helpTip: 'Tap <b>?</b> at the top of your screen any time to read these instructions.',
    a1: 'Start a round', a1a: 'Press <b>Start 1 min</b>, <b>2 min</b> or <b>3 min</b>, or type minutes and press <b>Start custom</b>.', a1b: 'A 3-2-1 countdown, then the round runs. The timer is at the top.', a1c: '<b>End round</b> stops it early. The team with more points wins the round.', a1d: '<b>Big screen</b> opens a scoreboard for a projector or TV.',
    a2: 'Bring the players in', a2a: '📱 <b>Share / QR</b> shows a big QR code and the join link (http — no browser warning). Put the same link on the poster.', a2b: '🔢 <b>Show numbers</b> fills the screen with all numbers: <b>online</b> · <b>offline</b> · <b>free</b>.', a2c: 'Each player wears a printed number. A number belongs to one phone at a time: typing it on another phone moves it there.',
    a3: 'Watch and manage the game', a3a: 'Scores and 🏆 round wins for both teams.', a3b: 'Players: <b>green</b> = online, <b>red</b> = offline. A <b>locked</b> player glows red with a countdown.', a3c: '<b>± buttons</b> change a team’s points. ✕ removes a player.', a3d: '<b>Activity</b> lists who locked or freed whom.', a3e: '<b>Game rules</b>: bombs on or off, bomb time (25 s), return time (7 s) and unlimited returns (on by default) or a limit per round.', a3f: '<b>Testing tools</b> (bots, “same number twice”) are for practice only.',
    a4: 'Print and hide', a4a: 'Print the <b>player numbers</b>, <b>coins</b> and <b>bombs</b> from the guide website (any number per sheet), or with <b>Print numbers</b> / <b>Print coins</b> on the board. Hide the coins and bombs around the play area.',
    a4b: 'Player, coin and bomb numbers are the same on every computer and never change, so printed sheets keep working.', a4c: 'A bomb costs about <b>1.2 coins per player</b> of the arming team, <b>one player</b> of the target team can defuse it, and it locks about <b>10%</b> of the target team. Countdown <b>25 s</b>, then the bomb rests 10 s.',
    a4d: 'The big screen shows every armed bomb with its timer and a 💥 when it explodes.',
    a5: 'Between groups of players', r1: 'Reset game', r1t: 'Removes all players and sets scores and wins to 0. Numbers stay the same.', r2: 'Hand out numbers', r2t: 'Collect the printed numbers and give them to the next group.', r3: 'Players join', r3t: 'Each one types the number they wear.', r4: 'Start', r4t: 'Press Start 1 / 2 / 3 min.',
    t1: '💡 Laptop plugged in, no sleep — closing the black window stops the game', t2: '💡 Use the router’s main Wi-Fi, not the Guest network', t3: '💡 Turn off “AP / client isolation” on the router', t4: '💡 Phones: tap “stay connected” if Wi-Fi has no internet', t5: '💡 Reserve a fixed IP for the laptop so the poster link keeps working',
  },
  ar: {
    dir: 'rtl', admin: 'لوك باك — دليل المشرف', adminSub: 'أدِر اللعبة من لوحة واحدة على اللابتوب', adminOpen: 'تفتح وحدها · http://localhost:3080/admin',
    p_title: 'لوك باك — طريقة اللعب', p_sub: 'اقفل الفريق الآخر. وحرّر فريقك.', before: 'قبل الجولة',
    s1: 'اتصل بواي فاي اللعبة (أول QR على البوستر)', s2: 'افتح لينك اللعبة (تاني QR على البوستر)', s3: 'اكتب <b>الرقم اللي لابسه</b> (هو اللي بيحدد فريقك) واسمك', s4: 'اضغط <b>Ready</b> واستنى البداية',
    c1: 'اكتب رقمك واضغط Ready', c2: 'الجولة شغالة: العملات والقفل بتظهر كرسائل', c3: 'قنبلة متفعّلة على فريقك!', c4: 'مقفول: استنى، أو زميلك يحررك', c5: 'نتيجة الجولة',
    score: '⭐ اجمع نقط', score1: 'اقرأ رقم <b>خصمك</b> واكتبه ← <b>بيتقفل</b>. <b>+1 نقطة</b> (وفريقه −1)', score2: 'رقم <b>زميلك المقفول</b> ← <b>بتحرره</b>. <b>+1 نقطة</b>',
    watch: '⚠️ خلي بالك', w1: 'الخصم <b>المقفول أصلًا</b> مايتقفلش تاني — مفيش حاجة بتحصل.', w2: 'ماينفعش تكتب <b>نفس الرقم مرتين ورا بعض</b>.', w3: 'لو كتبت رقمك انت مفيش حاجة بتحصل.', w4: 'لما تتقفل الشاشة بتبقى حمرا. <b>بترجع لوحدك</b> بعد كام ثانية، أو أسرع لو زميلك كتب رقمك.', w5: '<b>مشكلة في الموبايل؟</b> اضغط <b>خروج</b> فوق واكتب رقمك تاني. والموبايل اللي يفضل أوفلاين 10 دقايق بيخرج ويكتب رقمه تاني برضه.',
    coinsT: '🪙 العملات', k1: 'عملات مطبوعة متخبية في المكان. كل عملة ليها <b>رقم من 4 أرقام</b>: اكتبه زي رقم اللاعب.', k2: '<b>الدهبي +5</b> نقط (انتظار 30 ث) · <b>الفضي +3</b> (20 ث) · <b>البرونزي +1</b> (10 ث).', k3: 'الانتظار <b>لكل لاعب</b>: ماتقدرش تاخد نفس العملة تاني غير لما يخلص.', k4: 'عملات فريقك (الدهبي = 5 والفضي = 3) هي <b>رصيد القنابل</b>.',
    bombsT: '💣 القنابل', b1: 'فيه 4 قنابل متخبية كمان، كل واحدة ليها رقم. اكتبه عشان <b>تفعّلها على الفريق التاني</b> — وبتتدفع من عملات فريقك (بتظهر على شاشتك).', b2: 'بعد <b>25 ثانية</b> بتنفجر و<b>بتقفل 10%</b> من لاعيبتهم.', b3: 'قنبلة على <b>فريقك</b>؟ إنذار أحمر بصورتها: دوّروا عليها واكتبوا رقمها قبل ما تنفجر عشان <b>تفكّوها</b> (+3). لاعب واحد كفاية.',
    endT: '🏆 آخر الجولة', e1: 'الفريق اللي معاه <b>نقط أكتر بيكسب الجولة</b>.', e2: 'النقط بتبدأ من 0 في الجولة اللي بعدها.', e3: 'الجولات اللي كل فريق كسبها بتتعد لحد ما الأدمن يعمل إعادة ضبط.', helpTip: 'اضغط <b>?</b> فوق في شاشتك في أي وقت عشان تقرا التعليمات دي.',
    a1: 'ابدأ جولة', a1a: 'اضغط <b>ابدأ دقيقة</b> أو <b>دقيقتان</b> أو <b>3 دقائق</b>، أو اكتب عدد الدقايق واضغط <b>ابدأ بمدة مخصصة</b>.', a1b: 'عد تنازلي 3-2-1 وبعدها الجولة بتبدأ. الوقت ظاهر فوق.', a1c: '<b>إنهاء الجولة</b> بيوقفها بدري. الفريق اللي معاه نقط أكتر بيكسب.', a1d: '<b>الشاشة الكبيرة</b> بتفتح لوحة نتيجة للبروجكتور أو التلفزيون.',
    a2: 'دخّل اللاعبين', a2a: '📱 <b>مشاركة / QR</b> بيعرض QR كبير ولينك الدخول (http — من غير تحذير في المتصفح). حط نفس اللينك على البوستر.', a2b: '🔢 <b>عرض الأرقام</b> بيملا الشاشة بكل الأرقام: <b>متصل</b> · <b>غير متصل</b> · <b>فاضي</b>.', a2c: 'كل لاعب لابس رقم مطبوع. الرقم بيبقى على موبايل واحد بس: لو اتكتب على موبايل تاني بيروح عليه.',
    a3: 'تابع وأدِر اللعبة', a3a: 'النقط و🏆 الجولات اللي كل فريق كسبها.', a3b: 'اللاعبين: <b>أخضر</b> = متصل، <b>أحمر</b> = غير متصل. اللاعب <b>المقفول</b> بيبان أحمر مع عدّاد.', a3c: 'أزرار <b>±</b> بتغيّر نقط الفريق. ✕ بتشيل لاعب.', a3d: '<b>النشاط</b> بيعرض مين قفل مين ومين حرر مين.', a3e: '<b>قواعد اللعبة</b>: القنابل شغالة أو لأ، وقت الانفجار (25 ث)، وقت الرجوع (7 ث)، والرجوع غير محدود (الافتراضي) أو بعدد مرات.', a3f: '<b>أدوات الاختبار</b> (البوتات و«نفس الرقم مرتين») للتجربة بس.',
    a4: 'اطبع وخبّي', a4a: 'اطبع <b>أرقام اللاعبين</b> و<b>العملات</b> و<b>القنابل</b> من موقع الشرح (أي عدد في الورقة)، أو من <b>طباعة الأرقام</b> / <b>طباعة العملات</b> في اللوحة. وخبّي العملات والقنابل في مكان اللعب.',
    a4b: 'أرقام اللاعبين والعملات والقنابل ثابتة على كل الأجهزة ومابتتغيرش، فالورق المطبوع بيفضل شغال.', a4c: 'القنبلة بتكلّف حوالي <b>1.2 عملة لكل لاعب</b> في الفريق اللي بيفعّلها، و<b>لاعب واحد</b> من الفريق التاني يقدر يفكّها، وبتقفل حوالي <b>10%</b> منه. العد <b>25 ثانية</b> وبعدها القنبلة بترتاح 10 ثواني.',
    a4d: 'الشاشة الكبيرة بتعرض كل قنبلة متفعّلة بالوقت بتاعها، وبيظهر 💥 لما تنفجر.',
    a5: 'بين كل مجموعة والتانية', r1: 'إعادة ضبط اللعبة', r1t: 'بتطلّع كل اللاعبين وبتصفّر النقط والجولات. الأرقام زي ما هي.', r2: 'وزّع الأرقام', r2t: 'لم الأرقام المطبوعة واديها للمجموعة اللي بعدها.', r3: 'اللاعبين يدخلوا', r3t: 'كل واحد يكتب الرقم اللي لابسه.', r4: 'ابدأ', r4t: 'اضغط ابدأ دقيقة / دقيقتان / 3 دقائق.',
    t1: '💡 اللابتوب في الشاحن ومايناموش — قفل الشاشة السودا بيوقف اللعبة', t2: '💡 استخدم الواي فاي الأساسي للراوتر، مش شبكة الضيوف (Guest)', t3: '💡 اقفل «AP / client isolation» في الراوتر', t4: '💡 الموبايلات: اضغط «ابقَ متصلاً» لو الواي فاي مفيهوش إنترنت', t5: '💡 احجز IP ثابت للابتوب عشان لينك البوستر يفضل شغال',
  },
};

const CSS = `
*{box-sizing:border-box} body{margin:0;background:#0b0f17;color:#eef2f8;font-family:-apple-system,"SF Pro Text","Segoe UI","Geeza Pro","Arial",sans-serif;line-height:1.45}
.sheet{width:1000px;padding:34px 30px 38px;background:radial-gradient(120% 40% at 50% 0%,#1a2540 0%,#0b0f17 70%)}
h1{margin:0;font-size:46px;font-weight:900} .sub{color:#8b97ab;font-size:22px;margin:4px 0 0} .top{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:18px}
.url{font:600 18px ui-monospace,Menlo,monospace;background:#161d2b;border-radius:10px;padding:10px 16px;direction:ltr;color:#cbd5e1}
h2.cap{margin:16px 0 10px;color:#8b97ab;font-size:26px}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.step{background:#161d2b;border-radius:16px;padding:14px;display:flex;gap:10px;align-items:flex-start;font-size:18px}
.num{flex:none;width:34px;height:34px;border-radius:50%;background:#2563eb;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center}
.num.g{background:#16a34a}
.phones{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:18px 0}
.ph{text-align:center;font-size:16px;font-weight:700} .ph .num{margin:0 auto 8px} .ph img{width:100%;border-radius:20px;border:3px solid #1d2a44;display:block;margin-bottom:8px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px} .cards.two{grid-template-columns:repeat(2,1fr)}
.card{background:#161d2b;border-radius:18px;border-top:6px solid var(--c,#22c55e);padding:14px 18px 16px}
.card h3{margin:0 0 6px;font-size:26px} .card ul{margin:0;padding-inline-start:20px;font-size:17.5px} .card li{margin:6px 0}
.box{background:#161d2b;border-radius:20px;padding:20px 22px;margin-top:16px}
.box h2{margin:0 0 12px;font-size:30px;display:flex;align-items:center;gap:12px}
.cols{display:grid;grid-template-columns:1.25fr 1fr;gap:20px;align-items:start} .cols.rev{grid-template-columns:1fr 1.25fr}
.box ul{margin:0;padding-inline-start:22px;font-size:19px} .box li{margin:8px 0}
.shot{width:100%;border-radius:12px;border:1px solid #27324a;display:block} .row{display:flex;gap:12px;align-items:flex-start}
.tips{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px} .tip{background:#161d2b;border-radius:99px;padding:10px 18px;font-size:17px}
.mini4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.mini{background:#0e1420;border-radius:14px;padding:14px;text-align:center}.mini b{display:block;font-size:21px;margin-bottom:6px}.mini span{font-size:16px;color:#aab4c6}
.pics{display:flex;gap:14px;justify-content:center;margin-top:12px}.pics img{height:78px;width:auto}
.help{margin-top:14px;background:#1b2740;border-radius:14px;padding:12px 18px;font-size:19px;text-align:center}
.on{color:#4ade80;font-weight:800}.off{color:#f87171;font-weight:800}.fr{color:#fff;font-weight:800}
@page{margin:0}`;

function build(lang) {
  const t = T[lang], img = (n) => `img/${lang}-${n}.png`;
  const player = `<section class="sheet" id="player">
  <h1>🔒 ${t.p_title}</h1><p class="sub">${t.p_sub}</p>
  <h2 class="cap">${t.before}</h2>
  <div class="steps">${[t.s1, t.s2, t.s3, t.s4].map((s, i) => `<div class="step"><span class="num">${i + 1}</span><span>${s}</span></div>`).join('')}</div>
  <div class="phones">${['p-join', 'p-run', 'p-bomb', 'p-lock', 'p-result'].map((n, i) => `<div class="ph"><span class="num g">${i + 1}</span><img src="${img(n)}" alt=""><span>${[t.c1, t.c2, t.c3, t.c4, t.c5][i]}</span></div>`).join('')}</div>
  <div class="cards">
    <div class="card" style="--c:#22c55e"><h3>${t.score}</h3><ul><li>${t.score1}</li><li>${t.score2}</li></ul></div>
    <div class="card" style="--c:#ef4444"><h3>${t.watch}</h3><ul><li>${t.w1}</li><li>${t.w2}</li><li>${t.w3}</li><li>${t.w4}</li><li>${t.w5}</li></ul></div>
    <div class="card" style="--c:#f59e0b"><h3>${t.endT}</h3><ul><li>${t.e1}</li><li>${t.e2}</li><li>${t.e3}</li></ul></div>
  </div>
  <div class="cards two">
    <div class="card" style="--c:#facc15"><h3>${t.coinsT}</h3><ul><li>${t.k1}</li><li>${t.k2}</li><li>${t.k3}</li><li>${t.k4}</li></ul><div class="pics">${['gold','silver','bronze'].map((k)=>`<img src="../../public/coins/${k}.png" alt="">`).join('')}</div></div>
    <div class="card" style="--c:#fb923c"><h3>${t.bombsT}</h3><ul><li>${t.b1}</li><li>${t.b2}</li><li>${t.b3}</li></ul><div class="pics">${['classic','dynamite','grenade','mine'].map((k)=>`<img src="../../public/bombs/${k}.png" alt="">`).join('')}</div></div>
  </div>
  <div class="help">❓ ${t.helpTip}</div>
</section>`;
  const admin = `<section class="sheet" id="admin">
  <div class="top"><div><h1>🔒 ${t.admin}</h1><p class="sub">${t.adminSub}</p></div><div class="url">${t.adminOpen}</div></div>
  <div class="box"><h2><span class="num g">1</span>${t.a1}</h2><div class="cols"><img class="shot" src="${img('top')}" alt=""><ul><li>${t.a1a}</li><li>${t.a1b}</li><li>${t.a1c}</li><li>${t.a1d}</li></ul></div></div>
  <div class="box"><h2><span class="num g">2</span>${t.a2}</h2><div class="cols rev"><ul><li>${t.a2a}</li><li>${t.a2b}</li><li>${t.a2c}</li></ul><div class="row"><img class="shot" style="width:42%" src="${img('share')}" alt=""><img class="shot" style="width:58%" src="${img('nums')}" alt=""></div></div></div>
  <div class="box"><h2><span class="num g">3</span>${t.a3}</h2><div class="cols"><img class="shot" src="${img('board')}" alt=""><ul><li>${t.a3a}</li><li>${t.a3b}</li><li>${t.a3c}</li><li>${t.a3d}</li><li>${t.a3e}</li><li>${t.a3f}</li></ul></div></div>
  <div class="box"><h2><span class="num g">4</span>${t.a4}</h2>
    <img class="shot" src="${img('coins')}" alt=""><img class="shot" style="margin:10px auto 0;width:auto;max-width:100%;max-height:300px" src="${img('bombs')}" alt="">
    <div class="cols" style="margin-top:14px"><ul><li>${t.a4a}</li><li>${t.a4b}</li><li>${t.a4c}</li><li>${t.a4d}</li></ul><img class="shot" src="${img('screen')}" alt=""></div></div>
  <div class="box"><h2><span class="num g">5</span>${t.a5}</h2><div class="mini4">${[['↺', t.r1, t.r1t], ['🔢', t.r2, t.r2t], ['⏱', t.r3, t.r3t], ['🏆', t.r4, t.r4t]].map(([i, a, b]) => `<div class="mini"><div style="font-size:30px">${i}</div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <div class="tips">${[t.t1, t.t2, t.t3, t.t4, t.t5].map((x) => `<span class="tip">${x}</span>`).join('')}</div></div>
</section>`;
  return `<!doctype html><html lang="${lang}" dir="${t.dir}"><head><meta charset="utf-8"><title>Lock Back guide</title><style>${CSS}</style></head><body>${player}${admin}</body></html>`;
}
for (const l of ['en', 'ar']) fs.writeFileSync(path.join(__dirname, `guide-${l}.html`), build(l));
console.log('built');
