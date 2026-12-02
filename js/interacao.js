/* Interações compartilhadas: accordion/FAQ, abas, header com .rolou, seções com .visivel (IntersectionObserver),
   botão "voltar ao topo", avisos discretos (aviso) e botões com carregamento (espera). */
(function () {
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Aviso discreto: window.aviso('Texto'). Some sozinho em 4 s; fica em uma região aria-live.
  const caixa = document.createElement('div');
  caixa.className = 'avisos'; caixa.setAttribute('role', 'status'); caixa.setAttribute('aria-live', 'polite');
  document.body.append(caixa);
  window.aviso = t => { const a = document.createElement('div'); a.className = 'aviso'; a.textContent = t; caixa.append(a); setTimeout(() => a.remove(), 4000); };
  // Botão com carregamento: marca aria-busy, espera ms e executa fn (simula a chamada ao servidor)
  window.espera = (btn, fn, ms = 450) => { if (btn) btn.setAttribute('aria-busy', 'true'); setTimeout(() => { if (btn && btn.isConnected) btn.removeAttribute('aria-busy'); fn(); }, calmo() ? 0 : ms); };

  // Accordion: botão alterna aria-expanded, painel (hidden) e a classe .aberto no item
  document.querySelectorAll('.acc').forEach(acc => acc.addEventListener('click', e => {
    const b = e.target.closest('button[aria-expanded]');
    if (!b) return;
    const abre = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', abre);
    document.getElementById(b.getAttribute('aria-controls')).hidden = !abre;
    b.closest('li').classList.toggle('aberto', abre);
  }));
  // Abas: classe .ativo na aba escolhida, painéis alternados, setas/Home/End no teclado
  document.querySelectorAll('[role=tablist]').forEach(l => {
    const abas = [...l.querySelectorAll('[role=tab]')];
    const ativa = t => abas.forEach(x => {
      const on = x === t;
      x.classList.toggle('ativo', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    abas.forEach((t, i) => {
      t.onclick = () => ativa(t);
      t.onkeydown = e => {
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault();
        const n = abas[(k + abas.length) % abas.length]; ativa(n); n.focus();
      };
    });
  });
  // Rolagem: borda reforçada no header (.rolou) e botão de voltar ao topo
  const topo = document.querySelector('.topo, .top');
  const voltar = document.createElement('button');
  voltar.className = 'btn voltar'; voltar.hidden = true; voltar.setAttribute('aria-label', 'Voltar ao topo'); voltar.innerHTML = IC('cima');
  voltar.onclick = () => { scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' }); };
  document.body.append(voltar);
  const rolar = () => { if (topo) topo.classList.toggle('rolou', scrollY > 10); voltar.hidden = scrollY < 400; };
  addEventListener('scroll', rolar, { passive: true }); rolar();
  // Seções entram com fade + 8px ao aparecer (.visivel). A classe .revela só existe com JS: sem JS o conteúdo fica visível.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visivel'); io.unobserve(x.target); } }), { threshold: 0.1 });
    document.querySelectorAll('main section.sec').forEach(s => { s.classList.add('revela'); io.observe(s); });
  }
})();
