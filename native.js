// Android app only; does nothing in the normal web version
(() => {
  const A = window.Android; if (!A) return;
  let rec = null; const said = {}; let n = 0;
  window.SpeechRecognition = class {
    start() { rec = this; A.listen(this.lang || 'en-US'); }
    stop() { A.stopListening(); }
    abort() { A.cancelListening(); }
  };
  window.nativeSpeech = (type, text) => {
    const r = rec; if (!r) return;
    if (type === 'partial' || type === 'final') r.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: type === 'final' })] });
    else if (type === 'error') r.onerror?.({ error: text });
    else { rec = null; r.onend?.(); }
  };
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [], cancel: () => A.stopSpeaking(),
    speak(u) { said[++n] = u; A.speak(String(n), u.text, u.lang, u.volume ?? 1); }
  } });
  window.nativeTts = (id, type) => { const u = said[id]; if (!u) return; if (type === 'start') u.onstart?.(); else { delete said[id]; u.onend?.(); } };

  const fn = (name, description, props = {}, required = Object.keys(props)) => ({ name, description,
    parameters: { type: 'OBJECT', properties: Object.fromEntries(Object.entries(props).map(([k, t]) => [k, { type: t }])), ...(required.length && { required }) } });
  window.PHONE_TOOLS = [{ functionDeclarations: [
    fn('open_app', 'Open an installed app. Give its English name.', { name: 'STRING' }),
    fn('open_settings', 'Open a settings page: main, wifi, bluetooth, display, sound, apps, location or battery', { page: 'STRING' }),
    fn('set_alarm', '24-hour time', { hour: 'INTEGER', minute: 'INTEGER', label: 'STRING' }, ['hour', 'minute']),
    fn('set_timer', 'Countdown timer', { seconds: 'INTEGER' }),
    fn('message', 'Prepare a WhatsApp or SMS draft. The user presses send. number may be empty to pick a contact.', { via: 'STRING', text: 'STRING', number: 'STRING' }, ['via', 'text']),
    fn('call', 'Open the dialer. number may be empty to pick a contact.', { number: 'STRING' }, []),
    fn('search', 'Search on youtube or the web', { site: 'STRING', query: 'STRING' })
  ] }];
  const waiting = {};
  window.nativeResult = (id, text) => { waiting[id]?.(text); delete waiting[id]; };
  window.runPhone = c => new Promise(done => { const id = String(++n); waiting[id] = done; A.action(id, c.name, JSON.stringify(c.args || {})); });
})();
