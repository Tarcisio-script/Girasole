// ============================================================
// SCRIPT ÚNICO DA LOJA (produtos, carrinho, tabela admin e login)
// O mesmo arquivo é usado em várias páginas HTML. Por isso quase
// todo bloco começa com um "if (elemento)": o código só roda na
// página onde aquele elemento existe.
// ============================================================

// Referência a um elemento da página (não é usada em nenhum outro lugar do código)
const select_carrinho = document.getElementById('select_carrinho');


// Imagem padrão para produtos cadastrados pelo administrador
const FOTO_NOVO = 'imagem-novo.jpg';

// ------------------------------------------------------------
// 1) DADOS INICIAIS DOS PRODUTOS
// Cada produto é um array: [nome, preço, categoria, estoque, foto]
// Índices:                   0     1       2          3        4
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
// 2) PERSISTÊNCIA DOS PRODUTOS (sessionStorage)
// O sessionStorage só guarda texto. Então os produtos são
// convertidos em texto: um produto por linha ("\n") e os campos
// separados por "|". Exemplo: "Mini Cacto|24.9|Plantas em Vaso|30|imagem5.jpg"
// Os dados duram enquanto a aba do navegador estiver aberta.
// ------------------------------------------------------------

// Lê os produtos salvos e devolve a lista de arrays
function lerProdutos() {
  const texto = sessionStorage.getItem('produtos');
  if (texto === null) return PRODUTOS_INICIAIS; // nunca salvou nada: usa os iniciais
  if (texto === '') return [];                  // salvou vazio (admin apagou tudo)
  return texto.split('\n').map(linha => {       // separa em linhas...
    const c = linha.split('|');                 // ...e cada linha em campos
    // Number() converte preço e estoque de texto de volta para número
    return [c[0], Number(c[1]), c[2], Number(c[3]), c[4]];
  });
}

// Transforma a lista de produtos em texto e salva
function salvarProdutos() {
  sessionStorage.setItem('produtos', produtos.map(p => p.join('|')).join('\n'));
}

// Lista de produtos usada pelo resto do código (carregada ao abrir a página)
let produtos = lerProdutos();

// ------------------------------------------------------------
// 3) PERSISTÊNCIA DO CARRINHO
// Cada item do carrinho é [nome, quantidade]
// ------------------------------------------------------------
function lerCarrinho() {
  const texto = sessionStorage.getItem('carrinho');
  if (!texto) return []; // sem carrinho salvo: começa vazio
  return texto.split('\n')
    .map(linha => {
      const c = linha.split('|');
      return [c[0], Number(c[1])];
    })
    // Descarta itens de produtos que não existem mais
    // (por exemplo, se o admin deletou o produto)
    .filter(([nome]) => produtos.some(p => p[0] === nome));
}

function salvarCarrinho() {
  sessionStorage.setItem('carrinho', carrinho.map(item => item.join('|')).join('\n'));
}

let carrinho = lerCarrinho();

// ------------------------------------------------------------
// 4) FUNÇÕES AUXILIARES
// ------------------------------------------------------------

// Formata um número como moeda brasileira: 89.9 -> "R$ 89,90"
function moeda(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}

// Escapa caracteres especiais do HTML (& < > " ').
// Evita que um nome como "<script>" seja interpretado como código
// ao ser inserido na página (proteção contra XSS).
function esc(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ------------------------------------------------------------
// 5) PÁGINA DE PRODUTOS (vitrine)
// ------------------------------------------------------------
const areaProdutos = document.getElementById('lista_produtos'); // onde os cards aparecem
const contador = document.getElementById('contador_carrinho');  // número no ícone do carrinho

// Ícone de carrinho em SVG (guardado como texto para usar nos botões)
const ICONE_CARRINHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6"/></svg>';

// Devolve o texto de estoque conforme a quantidade
function textoEstoque(n) {
  if (n === 0) return 'Esgotado';
  if (n === 1) return 'Última unidade';
  if (n <= 3) return 'Últimas ' + n + ' unidades';
  return n + ' em estoque';
}

// Monta o HTML de um card de produto.
// O parâmetro usa desestruturação: pega nome, preço, estoque e foto do array
// (a vírgula vazia ", ," pula a categoria, que não é usada aqui).
// "i" é a posição do produto na lista; é usado no onclick do botão.
function cardProduto([nome, preco, , estoque, foto], i) {
  return `
        <div class="card">
          <div class="foto"><img src="${esc(foto)}"></div>
          <div class="info">
            <h3>${esc(nome)}</h3>
            <div class="linha-compra">
              <div class="dados">
                <p class="preco">${moeda(preco)}</p>
                <!-- classe "baixo" destaca estoque de 3 unidades ou menos -->
                <p class="estoque ${estoque <= 3 ? 'baixo' : ''}">${textoEstoque(estoque)}</p>
              </div>
              <!-- botão fica desabilitado se o produto estiver esgotado -->
              <button class="btn-carrinho" title="Adicionar ao carrinho" onclick="adicionarAoCarrinho(${i})" ${estoque === 0 ? 'disabled' : ''}>${ICONE_CARRINHO}</button>
            </div>
          </div>
        </div>`;
}

// Desenha a vitrine agrupada por categoria
function desenharProdutos() {
  // Set remove categorias repetidas; o "..." transforma o Set em array
  const categorias = [...new Set(produtos.map(p => p[2]))];
  areaProdutos.innerHTML = categorias.map(cat => `
    <section class="secao">
      <h2>${esc(cat)}</h2>
      <div class="grade">
        ${produtos.map((p, i) => p[2] === cat ? cardProduto(p, i) : '').join('')}
      </div>
    </section>`).join('');
}

// Atualiza o número no ícone do carrinho (soma das quantidades de todos os itens)
function atualizarBotaoComprar() {
  if (contador) contador.textContent = carrinho.reduce((soma, item) => soma + item[1], 0);
}

// Chamada pelo botão do card. "i" é o índice do produto na lista.
function adicionarAoCarrinho(i) {
  const [nome, , , estoque] = produtos[i];
  const item = carrinho.find(x => x[0] === nome); // já está no carrinho?
  const naCesta = item ? item[1] : 0;             // quantidade atual no carrinho

  // Não deixa colocar mais unidades do que existem em estoque
  if (naCesta >= estoque) {
    alert('Não há mais unidades de "' + nome + '" em estoque.');
    return;
  }

  if (item) item[1]++;            // já existe: aumenta a quantidade
  else carrinho.push([nome, 1]);  // não existe: adiciona com quantidade 1

  salvarCarrinho();
  atualizarBotaoComprar();
}

// Só desenha a vitrine se a página tiver a área de produtos
if (areaProdutos) {
  desenharProdutos();
  atualizarBotaoComprar();
}

// ------------------------------------------------------------
// 6) PÁGINA DO CARRINHO
// ------------------------------------------------------------
const areaCarrinho = document.querySelector('.produtos_carrinho'); // onde a tabela aparece
const selectPagamento = document.getElementById('forma-de-paga');  // select da forma de pagamento
const btnConfirma = document.getElementById('confirma');           // botão de confirmar compra

// Desenha a tabela do carrinho e atualiza o total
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
            <!-- busca o preço do produto pelo nome -->
            <td>${moeda(produtos.find(p => p[0] === nome)[1])}</td>
            <td>${qtd}</td>
            <td><button class="btn btn-remover" onclick="removerDoCarrinho(${i})">Remover</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  }

  // Total = soma de (preço × quantidade) de cada item
  const total = carrinho.reduce((soma, [nome, qtd]) => soma + produtos.find(p => p[0] === nome)[1] * qtd, 0);
  document.getElementById('total-valor').textContent = moeda(total);
  atualizarBotaoConfirmar();
}

// O botão "confirmar" só fica ativo com carrinho não vazio E forma de pagamento escolhida
function atualizarBotaoConfirmar() {
  btnConfirma.disabled = carrinho.length === 0 || selectPagamento.value === '';
}

// Remove o item na posição i do carrinho
function removerDoCarrinho(i) {
  carrinho.splice(i, 1); // splice apaga 1 elemento a partir da posição i
  salvarCarrinho();
  desenharCarrinho();
}

// Finaliza a compra
function confirmarCompra() {
  // 1) Confere se o estoque ainda comporta cada item
  for (const [nome, qtd] of carrinho) {
    if (qtd > produtos.find(p => p[0] === nome)[3]) {
      alert('Estoque insuficiente para "' + nome + '".');
      return; // interrompe a compra
    }
  }

  // 2) Desconta do estoque a quantidade comprada
  carrinho.forEach(([nome, qtd]) => {
    produtos.find(p => p[0] === nome)[3] -= qtd;
  });

  // 3) Esvazia o carrinho, salva tudo e reinicia a tela
  carrinho = [];
  salvarProdutos();
  salvarCarrinho();
  selectPagamento.value = '';
  desenharCarrinho();
  alert('Compra confirmada! Obrigado.');
}

// Só configura a página do carrinho se ela existir
if (areaCarrinho) {
  // Ao trocar a forma de pagamento, reavalia se o botão pode ser ativado
  selectPagamento.addEventListener('change', atualizarBotaoConfirmar);
  // Intercepta o envio do formulário (evita recarregar a página) e confirma a compra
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
const campoPreco = document.getElementById('preço_produto');
const campoCategoria = document.getElementById('categoria');
const campoEstoque = document.getElementById('nome'); // (o id "nome" é do campo de estoque)
// "editando" guarda o índice do produto em edição; null = modo de adicionar
let editando = null;

// Desenha as linhas da tabela de produtos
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

// Limpa o formulário e volta para o modo "Adicionar"
function limparFormulario() {
  campoNome.value = '';
  campoPreco.value = '';
  campoCategoria.value = '';
  campoEstoque.value = '';
  editando = null;
  btnSalvar.textContent = 'Adicionar';
}

// Salva um produto novo ou as alterações de um produto existente
function salvarProduto() {
  // Remove "|" do nome (esse caractere é o separador usado ao salvar) e espaços nas pontas
  const nome = campoNome.value.replace(/\|/g, '').trim();
  const preco = parseFloat(campoPreco.value);
  const categoria = campoCategoria.value;
  const estoque = parseInt(campoEstoque.value);

  // Validação: todos os campos são obrigatórios
  if (!nome || isNaN(preco) || !categoria || isNaN(estoque)) {
    alert('Preencha todos os campos.');
    return;
  }

  if (editando !== null) {
    // Modo edição: substitui o produto, mantendo a foto antiga (índice 4)
    produtos[editando] = [nome, preco, categoria, estoque, produtos[editando][4]];
  } else {
    // Modo adição: cria o produto com a foto padrão
    produtos.push([nome, preco, categoria, estoque, FOTO_NOVO]);
  }

  salvarProdutos();
  limparFormulario();
  desenharTabela();
}

// Preenche o formulário com os dados do produto para editar
function editarProduto(i) {
  const [nome, preco, categoria, estoque] = produtos[i];
  campoNome.value = nome;
  campoPreco.value = preco;
  campoCategoria.value = categoria;
  campoEstoque.value = estoque;
  editando = i;                      // marca qual produto está sendo editado
  btnSalvar.textContent = 'Salvar';  // botão muda de "Adicionar" para "Salvar"
  campoNome.focus();
}

// Remove um produto após confirmação
function deletarProduto(i) {
  if (!confirm('Deletar este produto?')) return; // usuário cancelou
  produtos.splice(i, 1);
  if (editando !== null) limparFormulario(); // evita editar um índice que mudou/sumiu
  salvarProdutos();
  desenharTabela();
}

// Só ativa esta parte na página que tem o botão de salvar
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

// Lê os dados do usuário logado (campos separados por "|")
function lerLogin() {
  const texto = sessionStorage.getItem('login');
  if (!texto) return [];
  return texto.split('|');
}

function salvarLogin() {
  sessionStorage.setItem('login', login.join('|'));
}

let login = lerLogin();

// Executada ao clicar no botão de login
function confirma_login(event) {
  event.preventDefault(); // impede o envio normal do formulário

  // Caso especial: credenciais fixas do administrador -> vai para a tabela de produtos
  if (nome_login.value === "adm123" && senha_login.value === "6767") {
    login = [nome_login.value, senha_login.value];
    salvarLogin();
    window.location.href = "../tabela/tabela.html";
    return;
  }

  // Cliente comum: todos os campos precisam estar preenchidos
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
    // Salva os dados e envia o cliente para a página de produtos
    login = [nome_login.value, email_login.value, senha_login.value, telefone_login.value, endereco_login.value, numero_login.value];
    salvarLogin();
    window.location.href = "../produtos/produtos.html";
  }
}

// Só liga o evento na página de login
if (bnt_login) {
  bnt_login.addEventListener('click', confirma_login);
}

// ------------------------------------------------------------
// 9) BLOQUEIO DE ACESSO
// Nas páginas de produtos e carrinho, se o usuário não fez login,
// cobre a tela inteira com um iframe da página "acesso.html".
// ------------------------------------------------------------
if (areaProdutos || areaCarrinho) {
  if (!login[0] || !login[1]) { // sem nome ou sem e-mail/senha = não logado
    const tela = document.createElement('iframe');
    tela.src = '../bloqueio/acesso.html';
    // Estilos para o iframe ocupar a tela toda, por cima de tudo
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
