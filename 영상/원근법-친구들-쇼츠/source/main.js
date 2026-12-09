await Promise.all([document.fonts.load('78px GG'), document.fonts.load('84px GG'), document.fonts.load('70px GG')]);
const F = await (await import('./film.js')).build();
const ctx = document.getElementById('c').getContext('2d');
window.DUR = F.dur; window.EV = F.ev; window.SUBS = F.subs; window.TEXTS = F.TEXTS;
window.render = t => F.render(ctx, t);
window.READY = true;
