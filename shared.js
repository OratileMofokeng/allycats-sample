/* AllyCats sample by ISO Agency: shared settings, demo data and the booking + live-queue engine.
   SAMPLE ONLY. Data lives in this browser (localStorage) so the website and the staff desk talk to
   each other on one device. A live build needs a server and database, staff logins, and the
   WhatsApp Business API for messages that send themselves. */
(function () {
  const AC = (window.AC = {});
  const LS = window.localStorage;
  const KEY = 'allycats-demo-v5';

  AC.SALON = {
    name: 'AllyCats Barber & Hair Studio',
    phone: '0829970033',
    phonePretty: '082 997 0033',
    email: 'info@allycatshairstudio.co.za',
    address: '31 Mahogany Street, Noordwyk, Midrand 1687',
    maps: 'https://www.google.com/maps/search/?api=1&query=AllyCats+Hair+Studio+31+Mahogany+Street+Noordwyk+Midrand',
    // Opens the Google reviews panel for their exact listing (CID 0x6928b6a868b5966b)
    reviews: 'https://www.google.com/search?q=Allycats+Hair+Studio+midrand+reviews&ludocid=7577507207478351467#lrd=0x1e956f1e9396854f:0x6928b6a868b5966b,1',
    insta: 'https://www.instagram.com/allycats_hair_studio/',
    tiktok: 'https://www.tiktok.com/@allycats.hair.stu',
  };
  AC.IMG = f => 'img/' + f.replace(/(-\d+x\d+)?\.png$/, '.jpg'); // bundled, compressed copies of their site photos

  /* Hours in minutes from midnight. Sunday closed, public holidays 7am to 1pm (from their website). */
  const H = (o, c) => [o * 60, c * 60];
  AC.HOURS = { 0: null, 1: H(7, 17), 2: H(7, 17), 3: H(7, 17), 4: H(7, 17), 5: H(7, 17), 6: H(7, 17) };
  AC.HOLIDAYS = {
    '2026-12-16': 'Day of Reconciliation', '2026-12-25': 'Christmas Day', '2026-12-26': 'Day of Goodwill',
    '2027-01-01': "New Year's Day", '2027-03-22': 'Human Rights Day (observed)', '2027-03-26': 'Good Friday',
    '2027-03-29': 'Family Day', '2027-04-27': 'Freedom Day',
  };

  /* Durations are sample estimates for Alicia to confirm. Prices deliberately left for her to fill in. */
  AC.SERVICES = [
    { id: 'cut', name: 'Haircut & styling', cat: 'hair', dur: 45, img: 'ddd.png', blurb: 'A proper chat, a precise cut and a finish you can recreate at home.' },
    { id: 'blow', name: 'Wash & blow-dry', cat: 'hair', dur: 45, img: 'web-new5.png', blurb: 'Volume and movement, styled the way you actually wear it.' },
    { id: 'colour', name: 'Full colour', cat: 'colour', dur: 120, img: 'web5-1.png', consult: true, blurb: 'Root-to-tip colour, agreed shade by shade before a drop goes on.' },
    { id: 'highlights', name: 'Full head highlights', cat: 'colour', dur: 240, img: 'dffdghg.png', consult: true, blurb: 'Light and dimension, planned around your reference photo.' },
    { id: 'treat', name: 'Hair treatment', cat: 'hair', dur: 45, img: 'sax-1.png', blurb: 'Nourish and rejuvenate. Healthy hair first, always.' },
    { id: 'pens', name: 'Pensioners special', cat: 'hair', dur: 45, img: 'dsfsdfsfsd.png', pens: true, blurb: 'Special rates on hair for pensioners. Same care, same chair.' },
    { id: 'barber', name: 'Barber cut', cat: 'barber', dur: 30, img: 'web-new4.png', blurb: 'Expert grooming for a polished look.' },
    { id: 'mani', name: 'Manicure', cat: 'beauty', dur: 45, img: 'ffdfd.png', blurb: 'Shaped, buffed and polished at the nail station.' },
    { id: 'pedi', name: 'Pedicure', cat: 'beauty', dur: 60, img: 'stations1.png', blurb: 'Feet up, coffee in hand.' },
    { id: 'wax', name: 'Waxing', cat: 'beauty', dur: 30, img: 'stations.png', blurb: 'Quick and private, in the waxing room.' },
    { id: 'makeup', name: 'Makeup', cat: 'beauty', dur: 60, img: 'stations1.png', blurb: 'For the big day, or just because.' },
  ];

  /* Team from their website. Who does which service is a sample guess for Alicia to correct. */
  AC.STAFF = [
    { id: 'alicia', name: 'Alicia Rorke', first: 'Alicia', role: 'Owner & stylist', skills: ['cut', 'blow', 'colour', 'highlights', 'treat', 'pens', 'barber'] },
    { id: 'azaria', name: 'Azaria Bolley', first: 'Azaria', role: 'Hair colour specialist', skills: ['colour', 'highlights', 'cut', 'blow', 'treat'] },
    { id: 'bernie', name: 'Bernie Page', first: 'Bernie', role: 'Senior operator', skills: ['cut', 'blow', 'treat', 'pens', 'barber'] },
    { id: 'norma', name: 'Norma', first: 'Norma', role: 'Junior operator', skills: ['blow', 'treat', 'pens'] },
    { id: 'karren', name: 'Karren Saungweme', first: 'Karren', role: 'Nails & makeup', skills: ['mani', 'pedi', 'wax', 'makeup'] },
  ];
  AC.BARISTA = { name: 'Masiza Siphathisiwa', role: 'Coffee barista' };

  AC.SHADES = {
    levels: [
      [2, 'Black-brown'], [3, 'Dark brown'], [4, 'Medium brown'], [5, 'Light brown'], [6, 'Dark blonde'],
      [7, 'Medium blonde'], [8, 'Light blonde'], [9, 'Very light blonde'], [10, 'Lightest blonde'],
    ],
    tones: [['ash', 'Ash (cool)'], ['natural', 'Natural'], ['golden', 'Golden (warm)'], ['copper', 'Copper / red']],
  };
  /* A believable swatch colour for level (2-10) and tone. */
  AC.shadeColor = (level, tone) => {
    const l = 10 + (level - 2) * 8.6; // lightness 10..79
    const map = { ash: [30, 12], natural: [28, 26], golden: [36, 48], copper: [16, 62] };
    const [h, s] = map[tone] || map.natural;
    return `hsl(${h} ${s - (level > 7 ? 8 : 0)}% ${l}%)`;
  };

  /* ---------- small helpers ---------- */
  const pad = n => String(n).padStart(2, '0');
  AC.pad = pad;
  AC.ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  AC.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  AC.dow = s => new Date(s + 'T00:00:00').getDay();
  AC.fmt = m => { m = Math.round(m); return `${Math.floor(m / 60)}:${pad(m % 60)}`; };
  AC.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  AC.svc = id => AC.SERVICES.find(s => s.id === id);
  AC.staff = id => AC.STAFF.find(s => s.id === id);
  AC.dur = ids => ids.reduce((a, i) => a + AC.svc(i).dur, 0);
  AC.names = ids => ids.map(i => AC.svc(i).name).join(' + ');
  AC.first = n => String(n || '').trim().split(/\s+/)[0];
  AC.normPhone = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('27')) d = '0' + d.slice(2); return d; };
  AC.validPhone = p => /^0\d{9}$/.test(AC.normPhone(p));
  AC.prettyPhone = p => { const d = AC.normPhone(p); return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : d; };
  AC.wa = (phone, text) => `https://wa.me/27${AC.normPhone(phone).slice(1)}?text=${encodeURIComponent(text)}`;
  AC.dayHours = date => (AC.HOLIDAYS[date] ? [420, 780] : AC.HOURS[AC.dow(date)]);
  AC.prettyDate = s => {
    const t = AC.ds(new Date());
    if (s === t) return 'Today';
    if (s === AC.ds(AC.addDays(new Date(), 1))) return 'Tomorrow';
    return new Date(s + 'T00:00:00').toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  AC.durText = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}`);
  function rng(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- clock: real time while the salon is open, otherwise a simulated mid-morning that keeps ticking ---------- */
  function rawClock(S) {
    const d = new Date(), date = AC.ds(d), h = AC.dayHours(date) || [420, 1020];
    const m = d.getHours() * 60 + d.getMinutes();
    if (m >= h[0] && m < h[1] - 30) return { date, min: m, sim: false };
    if (!S.sim || S.sim.date !== date) S.sim = { date, base: h[0] + 205, at: Date.now() };
    let sm = S.sim.base + (Date.now() - S.sim.at) / 60000;
    if (sm > h[1] - 60) { S.sim = { date, base: h[0] + 205, at: Date.now() }; sm = S.sim.base; }
    return { date, min: Math.floor(sm), sim: true };
  }
  AC.clock = () => rawClock(AC.S);

  /* ---------- state ---------- */
  AC.load = function () {
    // Reseed when the day changes, or when the clock flips between real salon hours and the simulated morning,
    // so in-chair times always match the clock the demo is showing.
    try { const s = JSON.parse(LS.getItem(KEY)); if (s && s.seedDate === AC.ds(new Date()) && s.seedSim === rawClock({ sim: null }).sim) return (AC.S = s); } catch (e) {}
    AC.S = seed(); AC.save(); return AC.S;
  };
  AC.save = () => { try { LS.setItem(KEY, JSON.stringify(AC.S)); } catch (e) { console.warn('Storage full', e); } };
  AC.reset = () => { LS.removeItem(KEY); AC.load(); };
  AC.onChange = fn => window.addEventListener('storage', e => { if (e.key === KEY) { AC.load(); fn(); } });
  AC.newRef = () => 'AC-' + AC.S.nextRef++;
  AC.log = text => { AC.S.log.unshift({ at: AC.clock().min, text }); AC.S.log = AC.S.log.slice(0, 40); };

  function seed() {
    const S = { seedDate: AC.ds(new Date()), bookings: [], requests: [], log: [], outbox: [], nextRef: 1201, auto: true, sim: null };
    const c = rawClock(S), today = c.date, now = c.min, r = rng(19 + new Date().getDate());
    S.seedSim = c.sim;
    const people = ['Lerato Mokoena', 'Thandi Nkosi', 'Michelle van der Merwe', 'Zanele Dube', 'Priya Naidoo', 'Annette Botha',
      'Nomsa Khumalo', 'Karabo Sithole', 'Elize Pretorius', 'Refilwe Mahlangu', 'Sibusiso Ndlovu', 'Ruth Jacobs', 'Joyce Mabena',
      'Chantel Fourie', 'Busi Zulu', 'Tanya Pillay', 'Palesa Molefe', 'Marlene Smit', 'Kgomotso Seleka', 'Ayanda Mthembu',
      'Fatima Essop', 'Liezl Venter', 'Naledi Tau', 'Grace Phiri', 'Sarah Jacobs', 'Dineo Maseko', 'Yolandi Kruger', 'Mpho Radebe'];
    let pi = 0;
    // Never put the same client in two chairs at once: skip any name already booked near this time on this day.
    const busyNames = {};
    const person = (date, t, d) => {
      const taken = busyNames[date] || (busyNames[date] = {});
      let n = people[pi % people.length];
      for (let k = 0; k < people.length; k++) {
        n = people[(pi + k) % people.length];
        if (!(taken[n] || []).some(([a, b]) => t < b + 30 && t + d + 30 > a)) { pi += k; break; }
      }
      pi++;
      (taken[n] || (taken[n] = [])).push([t, t + d]);
      const idx = people.indexOf(n);
      return { name: n, phone: '08255' + pad(10 + (idx * 7 % 89)) + pad(idx * 13 % 100) + (idx % 10) };
    };
    // Demo reference photos are the salon's own work, so the colour chat shows what a real upload looks like.
    const consult = (lvl, tone, note, photo) => ({ current: 'Natural medium brown (level 4)', level: lvl, tone, avoid: ['Too light', 'Brassy / orange'], photo, notes: note, lastColour: 'More than 6 months ago', patch: 'Yes, done before' });
    const plan = {
      alicia: ['cut', 'colour', 'pens', 'cut', 'blow', 'barber', 'cut'],
      azaria: ['highlights', 'colour', 'cut'],
      bernie: ['barber', 'cut', 'treat', 'pens', 'barber', 'cut', 'blow', 'cut'],
      norma: ['blow', 'treat', 'pens', 'blow', 'treat', 'blow', 'treat'],
      karren: ['mani', 'pedi', 'wax', 'mani', 'makeup', 'pedi'],
    };
    const late = { azaria: 25, bernie: 10 };
    const gaps = [0, 15, 0, 30, 15, 0, 15];
    const h = AC.dayHours(today) || [420, 1020];
    for (const st of AC.STAFF) {
      let t = h[0] + (st.id === 'norma' ? 30 : st.id === 'karren' ? 60 : 0);
      const seq = plan[st.id];
      for (let i = 0; i < 40; i++) {
        let sid = seq[i % seq.length];
        if (i >= seq.length && AC.svc(sid).dur > 120) sid = 'cut';
        const d = AC.svc(sid).dur; if (t + d > h[1]) break;
        const p = person(today, t, d);
        const b = { id: 'b' + S.nextRef, ref: 'AC-' + S.nextRef++, name: p.name, phone: p.phone, services: [sid], staff: st.id, date: today, start: t, dur: d, status: 'booked', source: r() < 0.25 ? 'whatsapp' : 'online', pensioner: sid === 'pens', notes: '', consult: null, notified: null, created: Date.now() };
        if (AC.svc(sid).consult) b.consult = consult(sid === 'highlights' ? 6 : 5, sid === 'highlights' ? 'ash' : 'natural', sid === 'highlights' ? 'Soft ash brown with fine highlights. Wants it to grow out gently.' : 'Cover greys, keep it close to her natural shade.', sid === 'highlights' ? 'img/dffdghg.jpg' : 'img/web5-1.jpg');
        if (t + d <= now) b.status = 'done';
        else if (t <= now) { b.status = 'inchair'; b.startedAt = t; b.estEnd = t + d + (late[st.id] || 0); }
        S.bookings.push(b);
        t += d + gaps[i % gaps.length];
      }
    }
    // One client already in the salon waiting for her slot
    const waiting = S.bookings.filter(b => b.status === 'booked' && b.start - now < 40 && b.start > now).sort((a, b) => a.start - b.start)[0];
    if (waiting) waiting.status = 'arrived';
    // Lighter book over the next two weeks so slots look real
    for (let off = 1; off < 15; off++) {
      const date = AC.ds(AC.addDays(new Date(), off)), hh = AC.dayHours(date); if (!hh) continue;
      for (const st of AC.STAFF) {
        let t = hh[0];
        while (t < hh[1] - 30) {
          if (r() < 0.32) { const sid = st.skills[Math.floor(r() * st.skills.length)], d = AC.svc(sid).dur; if (t + d > hh[1]) break; const p = person(date, t, d);
            S.bookings.push({ id: 'b' + S.nextRef, ref: 'AC-' + S.nextRef++, name: p.name, phone: p.phone, services: [sid], staff: st.id, date, start: t, dur: d, status: 'booked', source: 'online', pensioner: sid === 'pens', notes: '', consult: null, notified: null, created: Date.now() });
            t += d; } else t += 30;
        }
      }
    }
    // A request that came in on WhatsApp, waiting for the salon to place it
    const nd = nextOpen(1);
    S.requests.push({ id: 'r1', ref: 'AC-' + S.nextRef++, name: 'Gloria Nel', phone: '0825550142', services: ['pens', 'mani'], staff: 'any', date: nd, start: 9 * 60, dur: AC.dur(['pens', 'mani']), pensioner: true, notes: 'Prefers the morning if possible.', via: 'whatsapp', status: 'pending', created: Date.now() - 3600e3, consult: null });
    S.log.push({ at: now - 4, text: 'Lerato asked on WhatsApp about highlights next week' });
    return S;
  }
  function nextOpen(from) { for (let i = from; i < 30; i++) { const d = AC.ds(AC.addDays(new Date(), i)); if (AC.dayHours(d)) return d; } return AC.ds(new Date()); }
  AC.nextOpen = nextOpen;

  /* ---------- booking engine ---------- */
  AC.active = b => !['cancelled', 'noshow'].includes(b.status);
  AC.busy = (sid, date, ex) => AC.S.bookings.filter(b => b.staff === sid && b.date === date && AC.active(b) && b.id !== ex)
    .map(b => [b.start, b.status === 'inchair' ? Math.max(b.start + b.dur, b.estEnd || 0) : b.start + b.dur]);
  const fits = (ints, s, d) => ints.every(([a, b]) => s + d <= a || s >= b);
  AC.canDo = (st, ids) => ids.every(i => st.skills.includes(i));
  AC.groups = ids => {
    const hair = ids.filter(i => AC.svc(i).cat !== 'beauty'), beauty = ids.filter(i => AC.svc(i).cat === 'beauty');
    return [hair, beauty].filter(g => g.length);
  };
  /* Who can do the hair part (or the only part). */
  AC.eligible = ids => { const g = AC.groups(ids)[0] || []; return AC.STAFF.filter(s => AC.canDo(s, g)); };
  /* Open slots for a date. Mixed hair + nails books the hair first and the nail tech straight after. */
  AC.slots = (ids, pref, date) => {
    const hh = AC.dayHours(date); if (!hh || !ids.length) return [];
    const groups = AC.groups(ids), c = AC.clock();
    let from = hh[0]; if (date === c.date) from = Math.max(hh[0], Math.ceil((c.min + 30) / 15) * 15);
    const load = sid => AC.S.bookings.filter(b => b.staff === sid && b.date === date && AC.active(b)).length;
    const cands = groups.map((g, gi) => {
      let list = AC.STAFF.filter(s => AC.canDo(s, g));
      if (gi === 0 && pref && pref !== 'any') list = list.filter(s => s.id === pref);
      return list.sort((a, b) => load(a.id) - load(b.id));
    });
    if (cands.some(l => !l.length)) return [];
    const out = [];
    for (let t = from; t + AC.dur(ids) <= hh[1]; t += 15) {
      let at = t; const parts = [];
      for (let gi = 0; gi < groups.length; gi++) {
        const d = AC.dur(groups[gi]);
        const st = cands[gi].find(s => fits(AC.busy(s.id, date), at, d));
        if (!st) break;
        parts.push({ staff: st.id, start: at, dur: d, services: groups[gi] }); at += d;
      }
      if (parts.length === groups.length) out.push({ t, parts });
    }
    return out;
  };
  AC.book = function (o) {
    // o: {name, phone, services, parts, date, pensioner, notes, consult, source}
    const made = [];
    const group = o.parts.length > 1 ? 'g' + Date.now() : null;
    o.parts.forEach((p, i) => {
      const ref = AC.newRef();
      const b = { id: 'b' + ref.slice(3), ref, name: o.name, phone: AC.normPhone(o.phone), services: p.services, staff: p.staff, date: o.date, start: p.start, dur: p.dur, status: 'booked', source: o.source || 'online', pensioner: !!o.pensioner, notes: o.notes || '', consult: i === 0 ? o.consult || null : null, notified: null, group, created: Date.now() };
      AC.S.bookings.push(b); made.push(b);
    });
    AC.log(`New ${o.source === 'whatsapp' ? 'WhatsApp' : 'online'} booking: ${AC.first(o.name)}, ${AC.names(o.services)}, ${AC.prettyDate(o.date)} ${AC.fmt(o.parts[0].start)}`);
    AC.save(); return made;
  };

  /* ---------- live queue ---------- */
  AC.today = sid => { const c = AC.clock(); return AC.S.bookings.filter(b => b.staff === sid && b.date === c.date).sort((a, b) => a.start - b.start); };
  /* Projected start for everyone still to be seen by this person, given the stylist's own estimate for the client in the chair. */
  AC.project = sid => {
    const c = AC.clock();
    const list = AC.today(sid).filter(b => ['booked', 'arrived', 'inchair'].includes(b.status));
    const cur = list.find(b => b.status === 'inchair');
    let t = cur ? Math.max(cur.estEnd, c.min) : c.min;
    const up = [];
    for (const b of list) { if (b === cur) continue; const proj = Math.max(b.start, t); up.push({ b, proj, delay: Math.max(0, Math.round(proj - b.start)) }); t = proj + b.dur; }
    return { cur, left: cur ? Math.round(cur.estEnd - c.min) : 0, up, now: c.min };
  };
  AC.findRef = ref => { const R = String(ref || '').trim().toUpperCase().replace(/^AC-?/, 'AC-'); return AC.S.bookings.find(b => b.ref === R) || AC.S.requests.find(b => b.ref === R); };
  AC.track = ref => {
    const b = AC.findRef(ref); if (!b) return null;
    if (b.via) return { b, kind: 'request' };
    const c = AC.clock();
    if (b.date !== c.date) return { b, kind: 'future' };
    if (['done', 'cancelled', 'noshow'].includes(b.status)) return { b, kind: b.status };
    if (b.status === 'inchair') return { b, kind: 'inchair' };
    const p = AC.project(b.staff), row = p.up.find(x => x.b.id === b.id);
    return { b, kind: 'today', proj: row ? row.proj : b.start, delay: row ? row.delay : 0, ahead: p.cur ? 1 + p.up.indexOf(row) : p.up.indexOf(row), curLeft: p.left };
  };

  /* ---------- WhatsApp messages (plain, warm, no em dashes) ---------- */
  AC.msg = (kind, b, proj, delay) => {
    const n = AC.first(b.name), st = AC.staff(b.staff).first, booked = AC.fmt(b.start), at = AC.fmt(proj);
    if (b.status === 'arrived' && (kind === 'late' || kind === 'later'))
      return `Hi ${n}, thanks for waiting with us. ${st} is running about ${delay} min behind, so you'll be in the chair at about ${at}. Grab a coffee from Masiza in the meantime, and we'll shout if it changes.`;
    if (kind === 'ontime') return `Hi ${n}, it's AllyCats. ${st} is right on time, so we'll see you at ${booked}. Coffee's on when you get here.`;
    if (kind === 'late') return `Hi ${n}, it's AllyCats. ${st} is finishing up with the client before you and is running about ${delay} min behind. Your ${booked} is now looking like ${at}, so no need to rush over. We'll message again if anything changes.`;
    if (kind === 'later') return `Quick update from AllyCats: ${st} now expects to be ready for you at about ${at} (you were booked for ${booked}). Sorry for the shuffle ${n}, and thank you for your patience.`;
    if (kind === 'sooner') return `Good news ${n}, ${st} is moving faster than expected. We're now looking at about ${at} for you. No stress if you can't make it earlier, your ${booked} slot is still yours.`;
    if (kind === 'ready') return `Hi ${n}, ${st} is ready for you now. See you in a minute!`;
    return '';
  };
  /* Record a message as sent (the sample simulates the WhatsApp Business API). */
  AC.send = (b, kind, proj, delay, auto) => {
    const text = AC.msg(kind, b, proj, delay);
    b.notified = { delay, proj, at: AC.clock().min, kind };
    AC.S.outbox.unshift({ id: 'm' + Date.now() + Math.random().toString(36).slice(2, 5), bid: b.id, to: b.name, phone: b.phone, text, at: AC.clock().min, auto: !!auto });
    AC.S.outbox = AC.S.outbox.slice(0, 60);
    AC.log(`${auto ? 'Auto' : 'Sent'} WhatsApp to ${AC.first(b.name)}: ${kind === 'ontime' ? 'on time' : kind === 'ready' ? 'ready now' : 'new time ' + AC.fmt(proj)}`);
    AC.save(); return text;
  };
  /* Does the next client need a (new) message? */
  AC.needsMsg = (row) => {
    if (!row) return null;
    const n = row.b.notified;
    if (!n) return row.delay >= 10 ? 'late' : null;
    if (n.kind === 'ready') return null;
    if (row.delay - (n.delay || 0) >= 10) return 'later';
    if ((n.delay || 0) - row.delay >= 10) return 'sooner';
    return null;
  };

  /* ---------- calendar file ---------- */
  AC.ics = b => {
    const d = b.date.replace(/-/g, ''), t = m => pad(Math.floor(m / 60)) + pad(m % 60) + '00';
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AllyCats//Booking//EN', 'BEGIN:VEVENT',
      `UID:${b.ref}@allycats`, `DTSTART;TZID=Africa/Johannesburg:${d}T${t(b.start)}`, `DTEND;TZID=Africa/Johannesburg:${d}T${t(b.start + b.dur)}`,
      `SUMMARY:AllyCats: ${AC.names(b.services)}`, `LOCATION:${AC.SALON.address}`, `DESCRIPTION:Ref ${b.ref}. Call 082 997 0033 if anything changes.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
  };

  /* ---------- theme (remembered, shared by both pages) ---------- */
  AC.theme = {
    get: () => LS.getItem('allycats-theme') || 'light',
    apply(t) { document.documentElement.dataset.theme = t; LS.setItem('allycats-theme', t); },
  };
  document.documentElement.dataset.theme = AC.theme.get();

  AC.load();
})();
