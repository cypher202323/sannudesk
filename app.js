// Sannu Desk – demo chat + pilot waitlist
(function () {
  const chat = document.getElementById('chat');
  const form = document.getElementById('composer');
  const input = document.getElementById('input');
  const history = []; // {role:'user'|'model', text}
  let busy = false;

  function add(text, who) {
    const d = document.createElement('div');
    d.className = 'msg ' + who;
    d.textContent = text;
    chat.appendChild(d);
    chat.scrollTop = chat.scrollHeight;
    return d;
  }

  // ---------- offline (scripted) replies, used if the AI isn't set up ----------
  const HA = /\b(sannu|ina|gobe|nawa|don allah|kudi|likita|asibiti|yaushe|lokaci|wurin|yake|kuna|yau|safe|yamma|na gode|eh|a'a|ranar)\b/i;
  const PG = /\b(una|dey|abeg|wetin|na wetin|how far|wan|fit|oga|sabi|wahala)\b/i;
  let pendingSlots = false;

  function lang(t) { return HA.test(t) ? 'ha' : PG.test(t) ? 'pg' : 'en'; }

  function scripted(t) {
    const l = lang(t); const s = t.toLowerCase();
    const pick = (en, ha, pg) => (l === 'ha' ? ha : l === 'pg' ? pg : en);

    if (pendingSlots && /(9|10|11|2|4|tara|goma)/.test(s)) {
      pendingSlots = false;
      const k = /10/.test(s) || /goma/.test(s) ? 1 : /\b2\b/.test(s) ? 2 : /\b4\b/.test(s) ? 3 : 0;
      const T = {
        en: ['9:00am', '10:30am', '2:00pm', '4:00pm'],
        ha: ['9:00 na safe', '10:30 na safe', '2:00 na rana', '4:00 na yamma'],
        pg: ['9am', '10:30am', '2pm', '4pm']
      };
      return pick(
        `Done ✅ You’re booked for tomorrow at ${T.en[k]}. We’ll send you a reminder an hour before. Please come with any previous test results.`,
        `An gama ✅ An yi maka rajista gobe da ${T.ha[k]}. Za mu tunatar da kai awa ɗaya kafin lokacin. Don Allah ka zo da sakamakon gwaje-gwajen da ka yi a baya.`,
        `E don set ✅ We don book you for tomorrow ${T.pg[k]}. We go remind you one hour before. Abeg come with any old test result.`
      );
    }
    if (/(book|appointment|see (a|the) doctor|likita|ganin|rajista|gobe|tomorrow|wan see)/.test(s)) {
      pendingSlots = true;
      return pick(
        'Sure! Tomorrow we have: 9:00 a.m., 10:30 a.m., 2:00 p.m. or 4:00 p.m. Which time suits you?',
        'To! Gobe muna da lokaci: 9:00 na safe, 10:30 na safe, 2:00 na rana ko 4:00 na yamma. Wanne ya fi maka?',
        'No wahala! Tomorrow we get: 9:00am, 10:30am, 2:00pm or 4:00pm. Which one you want?'
      );
    }
    if (/(price|cost|how much|nawa|kudi|charge)/.test(s)) {
      return pick(
        'Our prices:\n• General consultation: ₦5,000\n• Malaria test: ₦2,500\n• Full blood count: ₦4,000\n• Antenatal visit: ₦6,000\nWould you like to book an appointment?',
        'Farashinmu:\n• Ganin likita: ₦5,000\n• Gwajin zazzabin cizon sauro: ₦2,500\n• Gwajin jini (FBC): ₦4,000\n• Ziyarar mata masu ciki: ₦6,000\nKana son yin rajista?',
        'Our price:\n• To see doctor: ₦5,000\n• Malaria test: ₦2,500\n• Full blood count: ₦4,000\n• Antenatal: ₦6,000\nYou wan book?'
      );
    }
    if (/(open|close|hour|time|sunday|lahadi|yaushe|bude|rufe|lokaci)/.test(s)) {
      return pick(
        'We’re open Monday–Saturday, 8:00 a.m. to 8:00 p.m., and Sunday 12:00 to 6:00 p.m. Emergencies are seen any time.',
        'Muna buɗe Litinin zuwa Asabar, 8:00 na safe zuwa 8:00 na dare, da Lahadi 12:00 zuwa 6:00 na yamma. Ana karɓar gaggawa a kowane lokaci.',
        'We dey open Monday to Saturday, 8am to 8pm, and Sunday 12 to 6pm. Emergency, anytime.'
      );
    }
    if (/(where|location|address|wurin|ina ne|direction|located)/.test(s)) {
      return pick(
        'We’re at No. 12 Example Road, Kano (demo address). Would you like the map pin on WhatsApp?',
        'Muna a No. 12 Example Road, Kano (adireshin misali). Kana son mu turo maka taswira?',
        'We dey for No. 12 Example Road, Kano (demo address). You want make we send map?'
      );
    }
    if (/(pain|sick|fever|bleed|medicine|drug|zazzabi|ciwo|magani|jini)/.test(s)) {
      return pick(
        'I’m sorry you’re not feeling well. I can’t give medical advice, but I can book you to see a doctor or connect you to our nurse now. Which would you prefer?',
        'Allah ya sauwaƙe. Ba zan iya ba da shawarar likita ba, amma zan iya yi maka rajista don ganin likita ko in haɗa ka da ma’aikaciyar jinya yanzu. Wanne kake so?',
        'Sorry o. I no fit give medical advice, but I fit book you to see doctor or connect you to our nurse now. Which one you want?'
      );
    }
    if (/(thank|na gode|nagode|tanx|thanks)/.test(s)) {
      return pick('You’re welcome! 🙏', 'Babu komai! Allah ya ƙara lafiya 🙏', 'No wahala! 🙏');
    }
    if (/(hello|hi|good morning|sannu|salam|how far|ina kwana|ina wuni)/.test(s)) {
      return pick(
        'Hello! You can ask about our prices, opening hours or location, or book an appointment.',
        'Sannu da zuwa! Kana iya tambaya game da farashi, lokacin buɗewa, wurinmu, ko yin rajista.',
        'How far! You fit ask about price, time we dey open, where we dey, or book appointment.'
      );
    }
    return pick(
      'Let me pass that to our staff. Someone will reply shortly. Meanwhile, you can ask about prices, opening hours, or book an appointment.',
      'Bari in tura wannan ga ma’aikatanmu, za su amsa nan ba da jimawa ba. Kafin nan, kana iya tambaya game da farashi, lokaci, ko yin rajista.',
      'Make I pass am to our staff, dem go reply you soon. Meanwhile, you fit ask about price, time, or book appointment.'
    );
  }

  // ---------- send ----------
  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true;
    add(text, 'me');
    history.push({ role: 'user', text });
    const typing = add('typing…', 'bot typing');

    let reply = null;
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: history.slice(-12) })
      });
      if (r.ok) { const j = await r.json(); reply = j.reply || null; }
    } catch (e) { /* fall back */ }

    if (!reply) {
      await new Promise(res => setTimeout(res, 650));
      reply = scripted(text);
    }
    typing.remove();
    add(reply, 'bot');
    history.push({ role: 'model', text: reply });
    busy = false;
  }

  form.addEventListener('submit', e => { e.preventDefault(); const t = input.value; input.value = ''; send(t); });
  document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    send(c.dataset.q);
    if (window.innerWidth < 860) document.querySelector('.phone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  // ---------- waitlist ----------
  const wl = document.getElementById('wl');
  const msg = document.getElementById('wlmsg');
  wl.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(wl).entries());
    msg.textContent = 'Sending…';
    try {
      const r = await fetch('/api/waitlist', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error();
      msg.textContent = 'Na gode! We’ll reach out on WhatsApp soon.';
      wl.reset();
    } catch (err) {
      // Waitlist database not set up yet: open an email with the details instead
      const body = `Name: ${data.name}\nBusiness: ${data.business}\nType: ${data.type}\nWhatsApp: ${data.phone}`;
      window.location.href = 'mailto:imam@payfinch.com.ng?subject=' + encodeURIComponent('Sannu Desk pilot request') + '&body=' + encodeURIComponent(body);
      msg.textContent = 'Opening your email app to send the request…';
    }
  });
})();
