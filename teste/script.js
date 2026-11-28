const select_carrinho = document.getElementById('select_carrinho');

// ============================================================
// Produtos: usado por tabela.html (admin) e produtos.html (loja)
// Os dados ficam no sessionStorage: duram até fechar a aba do navegador.
// ============================================================

// foto usada nos produtos criados pela tabela (troque pelo nome da sua foto)
const FOTO_NOVO = 'imagem-novo.jpg';

const PRODUTOS_INICIAIS = [
  { id: 1, nome: 'Buquê de Girassóis',        preco: 89.9,  categoria: 'Flores e Buquês', estoque: 12, foto: 'imagem1.jpg' },
  { id: 2, nome: 'Buquê de Rosas Vermelhas',  preco: 119.9, categoria: 'Flores e Buquês', estoque: 8,  foto: 'imagem2.jpg' },
  { id: 3, nome: 'Arranjo de Tulipas',        preco: 134.9, categoria: 'Flores e Buquês', estoque: 3,  foto: 'imagem3.jpg' },
  { id: 4, nome: 'Jiboia em Vaso de Cerâmica', preco: 59.9, categoria: 'Plantas em Vaso', estoque: 15, foto: 'imagem4.jpg' },
  { id: 5, nome: 'Mini Cacto',                preco: 24.9,  categoria: 'Plantas em Vaso', estoque: 30, foto: 'imagem5.jpg' },
  { id: 6, nome: 'Orquídea Phalaenopsis',     preco: 99.9,  categoria: 'Plantas em Vaso', estoque: 6,  foto: 'imagem6.jpg' }
];

let produtos = JSON.parse(sessionStorage.getItem('produtos') || 'null') || PRODUTOS_INICIAIS;

function salvarProdutos() {
  sessionStorage.setItem('produtos', JSON.stringify(produtos));
}

function moeda(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------------- produtos.html ----------------
const areaProdutos = document.getElementById('lista_produtos');

function textoEstoque(n) {
  if (n === 0) return 'Esgotado';
  if (n === 1) return 'Última unidade';
  if (n <= 3) return 'Últimas ' + n + ' unidades';
  return n + ' em estoque';
}

function desenharProdutos() {
  const categorias = [...new Set(produtos.map(p => p.categoria))];
  areaProdutos.innerHTML = categorias.map(cat => `
    <section class="secao">
      <h2>${esc(cat)}</h2>
      <div class="grade">
        ${produtos.filter(p => p.categoria === cat).map(p => `
        <div class="card">
          <div class="foto"><img src="${esc(p.foto)}"></div>
          <div class="info">
            <h3>${esc(p.nome)}</h3>
            <p class="preco">${moeda(p.preco)}</p>
            <p class="estoque ${p.estoque <= 3 ? 'baixo' : ''}">${textoEstoque(p.estoque)}</p>
          </div>
        </div>`).join('')}
      </div>
    </section>`).join('');
}

if (areaProdutos) desenharProdutos();

// ---------------- tabela.html ----------------
const corpoTabela = document.querySelector('tbody');
const btnSalvar = document.getElementById('btn_salvar');
const campoNome = document.getElementById('nome_produto');
const campoPreco = document.getElementById('preço_produto');
const campoCategoria = document.getElementById('categoria');
const campoEstoque = document.getElementById('nome');
let editandoId = null;

function desenharTabela() {
  corpoTabela.innerHTML = produtos.map(p => `
    <tr>
      <td>${esc(p.nome)}</td>
      <td>${moeda(p.preco)}</td>
      <td>${esc(p.categoria)}</td>
      <td>${p.estoque}</td>
      <td class="acoes">
        <button class="btn btn-editar" onclick="editarProduto(${p.id})">Editar</button>
        <button class="btn btn-deletar" onclick="deletarProduto(${p.id})">Deletar</button>
      </td>
    </tr>`).join('');
}

function limparFormulario() {
  campoNome.value = '';
  campoPreco.value = '';
  campoCategoria.value = '';
  campoEstoque.value = '';
  editandoId = null;
  btnSalvar.textContent = 'Adicionar';
}

function salvarProduto() {
  const nome = campoNome.value.trim();
  const preco = parseFloat(campoPreco.value);
  const categoria = campoCategoria.value;
  const estoque = parseInt(campoEstoque.value);

  if (!nome || isNaN(preco) || !categoria || isNaN(estoque)) {
    alert('Preencha todos os campos.');
    return;
  }

  if (editandoId) {
    const p = produtos.find(x => x.id === editandoId);
    Object.assign(p, { nome, preco, categoria, estoque });
  } else {
    produtos.push({ id: Date.now(), nome, preco, categoria, estoque, foto: FOTO_NOVO });
  }

  salvarProdutos();
  limparFormulario();
  desenharTabela();
}

function editarProduto(id) {
  const p = produtos.find(x => x.id === id);
  campoNome.value = p.nome;
  campoPreco.value = p.preco;
  campoCategoria.value = p.categoria;
  campoEstoque.value = p.estoque;
  editandoId = id;
  btnSalvar.textContent = 'Salvar';
  campoNome.focus();
}

function deletarProduto(id) {
  if (!confirm('Deletar este produto?')) return;
  produtos = produtos.filter(x => x.id !== id);
  if (editandoId === id) limparFormulario();
  salvarProdutos();
  desenharTabela();
}

if (btnSalvar) {
  btnSalvar.addEventListener('click', salvarProduto);
  desenharTabela();
}
