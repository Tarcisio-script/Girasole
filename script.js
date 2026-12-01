// Imagem padrão para produtos cadastrados pelo administrador
const FOTO_NOVO = 'imagem-novo.jpg';

// ------------------------------------------------------------
// 1) DADOS INICIAIS DOS PRODUTOS
// Cada produto é um array: [nome, preço, categoria, estoque, foto]
// ------------------------------------------------------------
const PRODUTOS_INICIAIS = [
  ['Buquê de Girassóis',         89.9,  'Flores e Buquês', 12, 'imagem1.jpg'],
  ['Buquê de Rosas Vermelhas',   119.9, 'Flores e Buquês', 8,  'imagem2.jpg'],
  ['Arranjo de Tulipas',         134.9, 'Flores e Buquês', 3,  'imagem3.jpg'],
  ['Jiboia em Vaso de Cerâmica', 59.9,  'Plantas em Vaso', 15, 'imagem4.jpg'],
  ['Mini Cacto',                 24.9,  'Plantas em Vaso', 30, 'imagem5.jpg'],
  ['Orquídea Phalaenopsis',      99.9,  'Plantas em Vaso', 6,  'imagem6.jpg']
];

// ------------------------------------------------------------
// 2) PERSISTÊNCIA DOS PRODUTOS (localStorage)
// Usa localStorage (e não sessionStorage) para que os dados sejam
// compartilhados entre abas e continuem salvos ao fechar o navegador.
// Formato: um produto por linha, campos separados por "|".
// ------------------------------------------------------------
function lerProdutos() {
  const texto = localStorage.getItem('produtos');
  if (texto === null) return PRODUTOS_INICIAIS.map(p => p.slice()); // cópia dos iniciais
  if (texto === '') return [];
  return texto.split('\n').map(linha => {
    const c = linha.split('|');
    return [c[0], Number(c[1]), c[2], Number(c[3]), c[4]];
  });
}

function salvarProdutos() {
  localStorage.setItem('produtos', produtos.map(p => p.join('|')).join('\n'));
}

let produtos = lerProdutos();

// ------------------------------------------------------------
// 3) PERSISTÊNCIA DO CARRINHO
// Cada item do carrinho é [nome, quantidade]
// ------------------------------------------------------------
function lerCarrinho() {
  const texto = localStorage.getItem('carrinho');
  if (!texto) return [];
  return texto.split('\n')
    .map(linha => {
      const c = linha.split('|');
      return [c[0], Number(c[1])];
    })
    // descarta itens de produtos que não existem mais
    .filter(([nome]) => produtos.some(p => p[0] === nome));
}

function salvarCarrinho() {
  localStorage.setItem('carrinho', carrinho.map(item => item.join('|')).join('\n'));
}

let carrinho = lerCarrinho();

// ------------------------------------------------------------
// 4) FUNÇÕES AUXILIARES
// ------------------------------------------------------------
function moeda(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ------------------------------------------------------------
// 5) PÁGINA DE PRODUTOS (vitrine)
// ------------------------------------------------------------
const areaProdutos = document.getElementById('lista_produtos');
const contador = document.getElementById('contador_carrinho');

const ICONE_CARRINHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6"/></svg>';

function textoEstoque(n) {
  if (n === 0) return 'Esgotado';
  if (n === 1) return 'Última unidade';
  if (n <= 3) return 'Últimas ' + n + ' unidades';
  return n + ' em estoque';
}

function cardProduto([nome, preco, , estoque, foto], i) {
  return `
        <div class="card">
          <div class="foto"><img src="${esc(foto)}"></div>
          <div class="info">
            <h3>${esc(nome)}</h3>
            <div class="linha-compra">
              <div class="dados">
                <p class="preco">${moeda(preco)}</p>
                <p class="estoque ${estoque <= 3 ? 'baixo' : ''}">${textoEstoque(estoque)}</p>
              </div>
              <button class="btn-carrinho" title="Adicionar ao carrinho" onclick="adicionarAoCarrinho(${i})" ${estoque === 0 ? 'disabled' : ''}>${ICONE_CARRINHO}</button>
            </div>
          </div>
        </div>`;
}

function desenharProdutos() {
  const categorias = [...new Set(produtos.map(p => p[2]))];
  areaProdutos.innerHTML = categorias.map(cat => `
    <section class="secao">
      <h2>${esc(cat)}</h2>
      <div class="grade">
        ${produtos.map((p, i) => p[2] === cat ? cardProduto(p, i) : '').join('')}
      </div>
    </section>`).join('');
}

function atualizarBotaoComprar() {
  if (contador) contador.textContent = carrinho.reduce((soma, item) => soma + item[1], 0);
}

function adicionarAoCarrinho(i) {
  const [nome, , , estoque] = produtos[i];
  const item = carrinho.find(x => x[0] === nome);
  const naCesta = item ? item[1] : 0;

  if (naCesta >= estoque) {
    alert('Não há mais unidades de "' + nome + '" em estoque.');
    return;
  }

  if (item) item[1]++;
  else carrinho.push([nome, 1]);

  salvarCarrinho();
  atualizarBotaoComprar();
}

if (areaProdutos) {
  desenharProdutos();
  atualizarBotaoComprar();
}

// ------------------------------------------------------------
// 6) PÁGINA DO CARRINHO
// ------------------------------------------------------------
const areaCarrinho = document.querySelector('.produtos_carrinho');
const selectPagamento = document.getElementById('forma-de-paga');
const btnConfirma = document.getElementById('confirma');

function desenharCarrinho() {
  if (carrinho.length === 0) {
    areaCarrinho.innerHTML = '<p class="vazio">Seu carrinho está vazio.</p>';
  } else {
    areaCarrinho.innerHTML = `
      <table class="tabela-carrinho">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Preço</th>
            <th>Quantidade</th>
            <th>Remover</th>
          </tr>
        </thead>
        <tbody>
          ${carrinho.map(([nome, qtd], i) => `
          <tr>
            <td>${esc(nome)}</td>
            <td>${moeda(produtos.find(p => p[0] === nome)[1])}</td>
            <td>${qtd}</td>
            <td><button class="btn btn-remover" onclick="removerDoCarrinho(${i})">Remover</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  }

  const total = carrinho.reduce((soma, [nome, qtd]) => soma + produtos.find(p => p[0] === nome)[1] * qtd, 0);
  document.getElementById('total-valor').textContent = moeda(total);
  atualizarBotaoConfirmar();
}

function atualizarBotaoConfirmar() {
  btnConfirma.disabled = carrinho.length === 0 || selectPagamento.value === '';
}

function removerDoCarrinho(i) {
  carrinho.splice(i, 1);
  salvarCarrinho();
  desenharCarrinho();
}

function confirmarCompra() {
  for (const [nome, qtd] of carrinho) {
    if (qtd > produtos.find(p => p[0] === nome)[3]) {
      alert('Estoque insuficiente para "' + nome + '".');
      return;
    }
  }

  carrinho.forEach(([nome, qtd]) => {
    produtos.find(p => p[0] === nome)[3] -= qtd;
  });

  carrinho = [];
  salvarProdutos();
  salvarCarrinho();
  selectPagamento.value = '';
  desenharCarrinho();
  alert('Compra confirmada! Obrigado.');
}

if (areaCarrinho) {
  selectPagamento.addEventListener('change', atualizarBotaoConfirmar);
  document.getElementById('form-compra').addEventListener('submit', event => {
    event.preventDefault();
    confirmarCompra();
  });
  desenharCarrinho();
}

// ------------------------------------------------------------
// 7) PÁGINA DA TABELA (administrador): cadastrar, editar e deletar
// ------------------------------------------------------------
const corpoTabela = document.querySelector('tbody');
const btnSalvar = document.getElementById('btn_salvar');
const campoNome = document.getElementById('nome_produto');
const campoPreco = document.getElementById('preco_produto');
const campoCategoria = document.getElementById('categoria');
const campoEstoque = document.getElementById('estoque_produto');
let editando = null;

function desenharTabela() {
  corpoTabela.innerHTML = produtos.map(([nome, preco, categoria, estoque], i) => `
    <tr>
      <td>${esc(nome)}</td>
      <td>${moeda(preco)}</td>
      <td>${esc(categoria)}</td>
      <td>${estoque}</td>
      <td class="acoes">
        <button class="btn btn-editar" onclick="editarProduto(${i})">Editar</button>
        <button class="btn btn-deletar" onclick="deletarProduto(${i})">Deletar</button>
      </td>
    </tr>`).join('');
}

function limparFormulario() {
  campoNome.value = '';
  campoPreco.value = '';
  campoCategoria.value = '';
  campoEstoque.value = '';
  editando = null;
  btnSalvar.textContent = 'Adicionar';
}

function salvarProduto() {
  const nome = campoNome.value.replace(/\|/g, '').trim();
  // aceita vírgula ou ponto como separador decimal
  const preco = parseFloat(String(campoPreco.value).replace(',', '.'));
  const categoria = campoCategoria.value;
  const estoque = parseInt(campoEstoque.value, 10);

  if (!nome || isNaN(preco) || !categoria || isNaN(estoque)) {
    alert('Preencha todos os campos.');
    return;
  }

  if (editando !== null) {
    produtos[editando] = [nome, preco, categoria, estoque, produtos[editando][4]];
  } else {
    produtos.push([nome, preco, categoria, estoque, FOTO_NOVO]);
  }

  salvarProdutos();
  limparFormulario();
  desenharTabela();
}

function editarProduto(i) {
  const [nome, preco, categoria, estoque] = produtos[i];
  campoNome.value = nome;
  campoPreco.value = preco;
  campoCategoria.value = categoria;
  campoEstoque.value = estoque;
  editando = i;
  btnSalvar.textContent = 'Salvar';
  campoNome.focus();
}

function deletarProduto(i) {
  if (!confirm('Deletar este produto?')) return;
  produtos.splice(i, 1);
  if (editando !== null) limparFormulario();
  salvarProdutos();
  desenharTabela();
}

if (btnSalvar) {
  btnSalvar.addEventListener('click', salvarProduto);
  desenharTabela();
}

// ------------------------------------------------------------
// 8) LOGIN / CADASTRO
// ------------------------------------------------------------
const bnt_login = document.getElementById('bnt_login');
const nome_login = document.getElementById('nome_login');
const email_login = document.getElementById('email_login');
const senha_login = document.getElementById('senha_login');
const telefone_login = document.getElementById('telefone_login');
const endereco_login = document.getElementById('endereco_login');
const numero_login = document.getElementById('numero_login');

function lerLogin() {
  const texto = localStorage.getItem('login');
  if (!texto) return [];
  return texto.split('|');
}

function salvarLogin() {
  localStorage.setItem('login', login.join('|'));
}

let login = lerLogin();

function confirma_login(event) {
  event.preventDefault();

  if (nome_login.value === "adm123" && senha_login.value === "6767") {
    login = [nome_login.value, senha_login.value];
    salvarLogin();
    window.location.href = "../tabela/tabela.html";
    return;
  }

  if (
    nome_login.value.trim() === "" ||
    email_login.value.trim() === "" ||
    senha_login.value.trim() === "" ||
    telefone_login.value.trim() === "" ||
    endereco_login.value.trim() === "" ||
    numero_login.value.trim() === ""
  ) {
    alert("Adicione todas as informações!");
    return;
  } else {
    login = [nome_login.value, email_login.value, senha_login.value, telefone_login.value, endereco_login.value, numero_login.value];
    salvarLogin();
    window.location.href = "../produtos/produtos.html";
  }
}

if (bnt_login) {
  bnt_login.addEventListener('click', confirma_login);
}

// ------------------------------------------------------------
// 9) BLOQUEIO DE ACESSO
// ------------------------------------------------------------
if (areaCarrinho) {
  if (!login[0] || !login[1]) {
    const tela = document.createElement('iframe');
    tela.src = '../bloqueio/acesso.html';
    tela.style.position = 'fixed';
    tela.style.top = '0';
    tela.style.left = '0';
    tela.style.width = '100%';
    tela.style.height = '100%';
    tela.style.border = 'none';
    tela.style.zIndex = '9999';
    tela.style.background = 'white';
    document.body.appendChild(tela);
  }
}
