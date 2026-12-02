/* Contador "Proposta" do header. A seleção fica no localStorage ('is-proposta') e é montada
   pelo configurador (js/planos.js). Carregado em todas as páginas públicas. */
(function () {
  function atualiza() {
    let itens = [];
    try { itens = JSON.parse(localStorage.getItem('is-proposta')) || []; } catch (e) {}
    const n = Array.isArray(itens) ? itens.length : 0;
    const cont = document.getElementById('cont'), cart = document.getElementById('cart');
    if (cont) cont.textContent = n;
    if (cart) cart.setAttribute('aria-label', `Proposta: ${n} ${n === 1 ? 'item' : 'itens'}`);
  }
  document.addEventListener('proposta', e => { // disparado pelo configurador (vale mesmo sem localStorage)
    const cont = document.getElementById('cont'), cart = document.getElementById('cart'), n = e.detail;
    if (cont) cont.textContent = n;
    if (cart) cart.setAttribute('aria-label', `Proposta: ${n} ${n === 1 ? 'item' : 'itens'}`);
  });
  addEventListener('storage', atualiza); // alteração feita em outra aba
  atualiza();
})();
