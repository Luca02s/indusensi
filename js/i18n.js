/* Alternância PT/EN dos textos principais da página inicial (elementos com data-i) */
(function () {
  const EN = { h1a: 'Your industry cannot stop.', h1b: 'Your maintenance cannot wait.', sub: 'Monitor critical equipment, identify abnormalities and gain more control over industrial maintenance with InduSense.',
    b1: 'Request a proposal', b2: 'Explore the solution', para: 'For industrial managers, maintenance teams and companies with critical equipment.', sol: 'What you keep track of', cta: 'Bring monitoring to your operation', prob: 'The maintenance challenge', como: 'How it works', sens: 'Sensors on the motor pump', tel: 'Explore the platform', quem: 'Who InduSense is for', faq: 'Frequently asked questions' };
  const els = [...document.querySelectorAll('[data-i]')];
  if (!els.length) return;
  els.forEach(e => e.dataset.pt = e.textContent);
  let en = false; try { en = localStorage.getItem('is-lang') === 'en'; } catch (e) {}
  const btn = document.createElement('button'); btn.id = 'btn-lang'; btn.className = 'btn sec';
  const aplicar = () => {
    els.forEach(e => { e.textContent = en ? EN[e.dataset.i] : e.dataset.pt; e.lang = en ? 'en' : 'pt-BR'; });
    btn.textContent = en ? 'PT' : 'EN'; btn.lang = en ? 'pt-BR' : 'en';
    btn.setAttribute('aria-label', en ? 'Mudar para português' : 'Switch to English');
    try { localStorage.setItem('is-lang', en ? 'en' : 'pt'); } catch (e) {}
  };
  btn.onclick = () => { en = !en; aplicar(); };
  document.getElementById('btn-ac').after(btn);
  aplicar();
})();
