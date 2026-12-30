// Joins Index.html + Style.html + Script.html into public/index.html
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8');

// Makes google.script.run work on Vercel, so Script.html needs no changes.
const bridge = `<script>
(function () {
  let token = '';
  try { token = localStorage.getItem('fh_token') || ''; } catch (e) {}
  async function call(fn, args) {
    const r = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: fn, args: args, token: token })
    });
    const data = await r.json();
    if (data.error) throw new Error(data.error);
    const out = data.result;
    const session = out && (out.loginResult || out);
    if (session && session.token) {
      token = session.token;
      try { localStorage.setItem('fh_token', token); } catch (e) {}
    }
    return out;
  }
  window.google = { script: { run: {
    withSuccessHandler: ok => ({
      withFailureHandler: fail => new Proxy({}, {
        get: (_, fn) => (...args) => { call(fn, args).then(ok, fail); }
      })
    })
  } } };
})();
</script>`;

const head = '<title>Fest Programme Helper</title><meta name="viewport" content="width=device-width, initial-scale=1">';
const html = read('Index.html')
  .replace("<?!= include('Style'); ?>", () => head + read('Style.html'))
  .replace("<?!= include('Script'); ?>", () => bridge + read('Script.html'));

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/index.html', html);
