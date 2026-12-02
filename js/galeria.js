/* Galeria dinâmica (produto.html): filtro por categoria, miniaturas e lightbox acessível (Esc fecha). */
(function () {
  const gal = document.getElementById('galeria'), lb = document.getElementById('lb');
  if (!gal || !lb || typeof TELAS === 'undefined') return;
  const cats = ['Todas', ...new Set(TELAS.map(t => t.cat))];
  const filtros = document.getElementById('filtros'), cont = document.getElementById('cont-g'), cx = lb.querySelector('.cx');
  let cat = 'Todas', lista = TELAS, aberto = 0, origem = null;
  // Na miniatura o botão já tem nome: o SVG vira decorativo para não ler duas vezes
  const semAlt = s => s.replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"');

  filtros.innerHTML = cats.map(c => `<button class="btn sec" data-c="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
  function desenha() {
    lista = cat === 'Todas' ? TELAS : TELAS.filter(t => t.cat === cat);
    filtros.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cat));
    gal.innerHTML = lista.map((t, i) => `<button data-i="${i}" aria-label="Ampliar: ${t.titulo}">${semAlt(t.svg)}<strong>${t.titulo}</strong><br><span class="leg">${t.cat}</span></button>`).join('');
    cont.textContent = `${lista.length} ${lista.length === 1 ? 'tela' : 'telas'}${cat === 'Todas' ? '' : ' em ' + cat}.`;
  }
  filtros.onclick = e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; desenha(); } };

  function mostrar(n) {
    aberto = (n + lista.length) % lista.length;
    const t = lista[aberto];
    cx.innerHTML = `<figure><h3 id="lt">${t.titulo}</h3>${t.svg}<figcaption>${t.desc} (${aberto + 1} de ${lista.length}) · dados de exemplo</figcaption></figure>`;
  }
  gal.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    origem = b; mostrar(+b.dataset.i); lb.showModal();
  };
  lb.querySelector('.ctrl').onclick = e => {
    const n = e.target.closest('[data-n]'); if (!n) return;
    if (n.dataset.n === 'fechar') lb.close();
    else mostrar(aberto + (n.dataset.n === 'prox' ? 1 : -1));
  };
  lb.addEventListener('keydown', e => {                         // Esc já fecha pelo <dialog>; setas navegam
    if (e.key === 'ArrowRight') mostrar(aberto + 1);
    if (e.key === 'ArrowLeft') mostrar(aberto - 1);
  });
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); }); // clique no fundo fecha
  lb.addEventListener('close', () => { if (origem && document.contains(origem)) origem.focus(); });
  desenha();
})();
