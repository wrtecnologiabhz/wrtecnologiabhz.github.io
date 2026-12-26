// 1. Máscara automática de Telefone / WhatsApp
document.getElementById('whatsapp').addEventListener('input', function (e) {
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  const corte = d.length > 10 ? 7 : 6; // celular: 5+4; fixo: 4+4
  let v = d;
  if (d.length > 2) v = '(' + d.slice(0, 2) + ') ' + d.slice(2, corte);
  if (d.length > corte) v += '-' + d.slice(corte);
  e.target.value = v;
});

// 2. Máscara de CNPJ (aceita o formato alfanumérico; os 2 dígitos finais são numéricos)
document.getElementById('cnpj').addEventListener('input', function (e) {
  const c = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const d = c.slice(0, 12) + c.slice(12).replace(/\D/g, '').slice(0, 2);
  const seps = { 2: '.', 5: '.', 8: '/', 12: '-' };
  e.target.value = [...d].map((ch, i) => (seps[i] || '') + ch).join('');
});

// 3. Seleção automática do sistema ao clicar nos cards do catálogo
document.querySelectorAll('.btn-select-system').forEach(function (button) {
  button.addEventListener('click', function () {
    const sistemaEscolhido = this.getAttribute('data-sistema');
    const selectSistema = document.getElementById('sistema');
    const formCard = document.getElementById('formulario');

    selectSistema.value = sistemaEscolhido;
    formCard.scrollIntoView({ behavior: 'smooth' });

    formCard.classList.add('highlight-pulse');
    setTimeout(() => formCard.classList.remove('highlight-pulse'), 1500);
    document.getElementById('nome').focus({ preventScroll: true });
  });
});

// 4. Abas da Galeria (Alterna entre Sistema ERP para Gestão e WR ERP Confec)
document.querySelectorAll('.tab-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    this.classList.add('active');
    const targetId = 'tab-' + this.getAttribute('data-filter');
    document.getElementById(targetId).classList.add('active');
  });
});

// 5. Modal de detalhes dos módulos
const modal = document.getElementById('imageModal');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');

document.querySelectorAll('.gallery-item').forEach(function (item) {
  item.addEventListener('click', function () {
    modalTitle.textContent = this.getAttribute('data-title');
    modalDesc.textContent = this.getAttribute('data-desc');
    modal.classList.add('open');
  });
});

document.getElementById('closeModal')?.addEventListener('click', function () {
  modal.classList.remove('open');
});

document.getElementById('modalCta')?.addEventListener('click', function () {
  modal.classList.remove('open');
});

modal?.addEventListener('click', function (e) {
  if (e.target === modal) {
    modal.classList.remove('open');
  }
});

// 6. Envio formatado para o WhatsApp da WR Sistemas
document.getElementById('leadForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const seuWhatsApp = "5531985114250";

  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const empresa = document.getElementById('empresa').value.trim();
  const cnpj = document.getElementById('cnpj').value.trim() || "Não informado";
  const modelo = document.getElementById('modelo').value;
  const sistema = document.getElementById('sistema').value;
  const detalhes = document.getElementById('detalhes').value.trim() || "Nenhum detalhe adicional";

  const modulos = [...document.querySelectorAll('input[name="modulo"]:checked')].map(i => i.value).join(', ') || 'Nenhum selecionado';

  const versao = document.getElementById('versao').value;

  const textoMensagem =
    `Olá, WR Sistemas! Gostaria de contratar o *${sistema}*:\n\n` +
    `*Nome:* ${nome}\n` +
    `*Empresa:* ${empresa}\n` +
    `*CNPJ:* ${cnpj}\n` +
    `*E-mail:* ${email}\n` +
    `*WhatsApp:* ${whatsapp}\n` +
    `*Modelo:* ${modelo}\n` +
    `*Versão:* ${versao}\n` +
    `*Recursos:* ${modulos}\n` +
    `*Detalhes:* ${detalhes}`;

  if (e.submitter && e.submitter.value === 'email') {
    const seuEmail = "comercial@wrtecnologiabhz.com.br";
    const assunto = encodeURIComponent(`Proposta: ${sistema} - ${empresa}`);
    const corpo = encodeURIComponent(textoMensagem.replace(/\*/g, ''));
    escolherEmail(seuEmail, assunto, corpo);
    return;
  }

  const urlWhatsApp = `https://api.whatsapp.com/send?phone=${seuWhatsApp}&text=${encodeURIComponent(textoMensagem)}`;
  const janela = window.open(urlWhatsApp, '_blank');
  if (janela) janela.opener = null;
  else window.location.href = urlWhatsApp;
});

// 7. Ano dinâmico no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// 8. Abre o formulário em uma janela com os recursos escolhidos
const formDialog = document.getElementById('formDialog');
const cartao = document.getElementById('formulario');
const lugarOriginal = document.createComment('formulario');
const checks = document.querySelectorAll('input[name="modulo"]');

function mostrarEscolhidos() {
  const nomes = [...checks].filter(c => c.checked).map(c => c.value);
  const aviso = document.getElementById('escolhidos');
  aviso.textContent = 'Você escolheu: ' + nomes.join(', ');
  aviso.hidden = nomes.length === 0;
}

function abrirFormulario() {
  if (formDialog.open) return;
  mostrarEscolhidos();
  cartao.before(lugarOriginal);
  formDialog.appendChild(cartao);
  formDialog.showModal();
}

formDialog.addEventListener('close', () => lugarOriginal.replaceWith(cartao));
document.getElementById('closeForm').addEventListener('click', () => formDialog.close());
document.getElementById('leadForm').addEventListener('reset', () => setTimeout(mostrarEscolhidos));

checks.forEach(c => c.addEventListener('change', () => {
  mostrarEscolhidos();
  if (c.checked) abrirFormulario();
}));

document.querySelector('.modules-cta a').addEventListener('click', e => {
  e.preventDefault();
  abrirFormulario();
});

// 9. Escolha de onde abrir o e-mail
function escolherEmail(para, assunto, corpo) {
  const dados = `to=${encodeURIComponent(para)}&body=${corpo}`;
  const opcoes = [
    ['Gmail', `https://mail.google.com/mail/?view=cm&fs=1&${dados}&su=${assunto}`],
    ['Outlook / Hotmail', `https://outlook.live.com/mail/0/deeplink/compose?${dados}&subject=${assunto}`],
    ['Outlook do trabalho (Microsoft 365)', `https://outlook.office.com/mail/deeplink/compose?${dados}&subject=${assunto}`],
    ['Aplicativo de e-mail', `mailto:${para}?subject=${assunto}&body=${corpo}`]
  ];
  const janela = document.createElement('dialog');
  janela.className = 'email-dialog';
  janela.innerHTML = '<h3>Onde você usa seu e-mail?</h3>';
  opcoes.forEach(([nome, url]) => {
    const link = document.createElement('a');
    link.textContent = nome;
    link.href = url;
    if (url.startsWith('https')) { link.target = '_blank'; link.rel = 'noopener'; }
    link.addEventListener('click', () => setTimeout(() => janela.close()));
    janela.appendChild(link);
  });
  const cancelar = document.createElement('button');
  cancelar.type = 'button';
  cancelar.textContent = 'Cancelar';
  cancelar.addEventListener('click', () => janela.close());
  janela.appendChild(cancelar);
  janela.addEventListener('close', () => janela.remove());
  document.body.appendChild(janela);
  janela.showModal();
}
