/* Carrossel acessível das telas do produto (index.html).
   Setas, indicadores, autoplay que pode ser pausado e navegação por teclado (← →). */
(function () {
  const raiz = document.getElementById('carrossel');
  if (!raiz || typeof TELAS === 'undefined') return;
  const itens = ['visao', 'equip', 'alertas', 'relat'].map(id => TELAS.find(t => t.id === id));
  const box = document.getElementById('slides'), pts = raiz.querySelector('.pts'), btnAuto = document.getElementById('auto');
  // Slides (figure) e indicadores (botões)
  box.innerHTML = itens.map((t, i) => `<figure class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${itens.length}" hidden>${t.svg}<figcaption><strong>${t.titulo}</strong>: ${t.desc}</figcaption></figure>`).join('');
  pts.innerHTML = itens.map((t, i) => `<button class="pt" data-i="${i}" aria-label="Ir para a tela ${i + 1}: ${t.titulo}"></button>`).join('');
  const slides = [...box.children], dots = [...pts.children];
  let atual = 0, timer = null;
  // Quem prefere menos movimento começa com a rotação pausada
  let rodando = !matchMedia('(prefers-reduced-motion: reduce)').matches, suspenso = false;

  function mostrar(n) {
    atual = (n + itens.length) % itens.length;
    slides.forEach((s, i) => { s.hidden = i !== atual; });
    dots.forEach((d, i) => { d.setAttribute('aria-current', i === atual); });
  }
  function agenda() {
    clearInterval(timer);
    if (rodando && !suspenso) timer = setInterval(() => mostrar(atual + 1), 5000);
    box.setAttribute('aria-live', rodando && !suspenso ? 'off' : 'polite'); // anuncia a troca só quando não é automática
    btnAuto.textContent = rodando ? 'Pausar rotação' : 'Retomar rotação';
  }
  raiz.querySelector('[data-c=ant]').onclick = () => { mostrar(atual - 1); agenda(); };
  raiz.querySelector('[data-c=prox]').onclick = () => { mostrar(atual + 1); agenda(); };
  pts.onclick = e => { const b = e.target.closest('.pt'); if (b) { mostrar(+b.dataset.i); agenda(); } };
  btnAuto.onclick = () => { rodando = !rodando; agenda(); };
  // Teclado: setas com o carrossel em foco
  raiz.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(atual + 1); agenda(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(atual - 1); agenda(); }
  });
  // Pausa temporária com mouse ou foco dentro do carrossel
  const susp = v => () => { suspenso = v; agenda(); };
  raiz.addEventListener('mouseenter', susp(true)); raiz.addEventListener('mouseleave', susp(false));
  raiz.addEventListener('focusin', susp(true)); raiz.addEventListener('focusout', susp(false));
  mostrar(0); agenda();
})();
