/* Acessibilidade: alto contraste (classe .alto-contraste no <html>) e tamanho da fonte, salvos no localStorage */
(function () {
  const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const h = document.documentElement;
  let t = +(ler('is-fonte') || 100), c = ler('is-alto-contraste') === '1';
  const aplicar = () => {
    h.style.fontSize = t + '%';
    h.classList.toggle('alto-contraste', c);
    const b = document.getElementById('btn-ac');
    if (b) b.setAttribute('aria-pressed', c);
    try { localStorage.setItem('is-fonte', t); localStorage.setItem('is-alto-contraste', c ? 1 : 0); } catch (e) {}
  };
  aplicar(); // aplica a escolha salva antes de desenhar a página
  document.addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div');
    d.className = 'a11y-bar'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Tamanho da fonte');
    d.innerHTML = '<button class="a11y" data-a="mais" aria-label="Aumentar fonte">A+</button><button class="a11y" data-a="menos" aria-label="Diminuir fonte">A−</button>';
    d.onclick = e => {
      const a = e.target.dataset.a;
      if (a === 'mais') t = Math.min(150, t + 10);
      if (a === 'menos') t = Math.max(80, t - 10);
      aplicar();
    };
    document.body.append(d);
    const b = document.getElementById('btn-ac'); // botão no header (criado em menu.js)
    if (b) b.onclick = () => { c = !c; aplicar(); };
    aplicar();
  });
})();
