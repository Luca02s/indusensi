/* Acesso por perfil: grava o perfil no localStorage e abre o painel */
document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
  try { localStorage.setItem('is-perfil', b.dataset.p); } catch (e) {}
  location.href = 'app/visao-geral.html';
});
