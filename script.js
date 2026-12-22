(async function () {
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let c;
  try { c = await (await fetch('content.json')).json(); } catch (e) { return; }

  $('tagline').textContent = c.tagline;
  document.querySelectorAll('.play-btn').forEach((play) => {
    if (c.playStore.url) { play.href = c.playStore.url; }
    else { play.textContent = c.playStore.label; play.classList.add('soon'); play.removeAttribute('href'); }
  });
  $('intro-title').textContent = c.intro.title;
  c.intro.paragraphs.forEach((t) => $('intro').append(make('p', '', esc(t))));
  $('cta-title').textContent = c.cta.title;
  $('cta-text').textContent = c.cta.text;
  c.screenshots.forEach((s) => { const i = make('img'); i.src = s.src; i.alt = s.alt; i.loading = 'lazy'; $('shots').append(i); });
  c.features.forEach((f) => $('features').append(make('div', 'card', `<h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>`)));
  c.more.forEach((f) => $('more').append(make('div', 'card empty', `<p>${esc(f.title)}</p>`)));

  const modal = $('modal'), form = $('form'), email = $('email');
  const open = () => { modal.hidden = false; email.focus(); };
  const close = () => { modal.hidden = true; };
  document.querySelectorAll('.ios-btn').forEach((b) => b.addEventListener('click', open));
  $('m-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) { $('error').hidden = false; return; }
    $('error').hidden = true;
    if (!$('website').value) { // hidden field filled = bot: skip sending, still look done
      const body = new URLSearchParams({ [c.waitlist.entryId]: value });
      try { await fetch(c.waitlist.formAction, { method: 'POST', mode: 'no-cors', body }); } catch (err) { /* reply is unreadable anyway */ }
    }
    form.hidden = true; $('thanks').hidden = false;
  });
})();
