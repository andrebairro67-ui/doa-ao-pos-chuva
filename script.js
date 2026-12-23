const CHAVE_PIX_PADRAO = "SUA_CHAVE_PIX_AQUI";
const TITULAR_PADRAO = "Responsavel pela campanha";
const PIN_ADMIN = "1234";

const menuDropdown = document.getElementById("menuDropdown");
const pixBox = document.getElementById("pixBox");

function getPixAtivo() {
  return {
    chave: localStorage.getItem("pix_chave_ativa") || CHAVE_PIX_PADRAO,
    titular: localStorage.getItem("pix_titular_ativo") || TITULAR_PADRAO
  };
}

function atualizarInfoTitular() {
  const atual = getPixAtivo();
  document.getElementById("infoTitular").textContent =
    "Recebedor atual: " + atual.titular + " | Chave: " + atual.chave;
}

function abrirModal(id) {
  menuDropdown.classList.remove("open");
  document.getElementById(id).classList.add("open");
}

function fecharModal(id) {
  document.getElementById(id).classList.remove("open");
}

function renderEntregas() {
  const lista = document.getElementById("listaEntregas");
  const entregas = JSON.parse(localStorage.getItem("entregas_campanha") || "[]");

  if (!entregas.length) {
    lista.innerHTML = '<p class="muted">Nenhuma entrega registrada neste navegador ainda.</p>';
    return;
  }

  lista.innerHTML = entregas.map(function (item) {
    return (
      '<figure class="foto-dramatica">' +
      '<img src="' + item.foto + '" alt="' + item.legenda + '" />' +
      "<figcaption>" +
      '<span class="data-badge">Data: ' + item.data + "</span><br />" +
      item.legenda +
      "</figcaption>" +
      "</figure>"
    );
  }).join("");
}

async function comprimirImagem(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();

  const maxW = 900;
  const escala = Math.min(1, maxW / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);

  return canvas.toDataURL("image/jpeg", 0.72);
}

document.getElementById("btnMenu").addEventListener("click", function (e) {
  e.stopPropagation();
  menuDropdown.classList.toggle("open");
});

document.addEventListener("click", function () {
  menuDropdown.classList.remove("open");
});

document.getElementById("btnMostrarPix").addEventListener("click", function () {
  pixBox.classList.toggle("active");
  atualizarInfoTitular();
});

document.getElementById("btnGerarResumo").addEventListener("click", function () {
  const valor = parseFloat(document.getElementById("valorPix").value);
  const atual = getPixAtivo();
  const out = document.getElementById("resultadoPix");

  if (!valor || valor <= 0) {
    out.textContent = "Digite um valor valido (ex.: 5 ou 20).";
    return;
  }
  out.textContent =
    "Chave: " + atual.chave + " (" + atual.titular + ") - Valor: R$ " + valor.toFixed(2);
});

document.getElementById("btnCopiarChave").addEventListener("click", async function () {
  const atual = getPixAtivo();
  try {
    await navigator.clipboard.writeText(atual.chave);
    alert("Chave Pix copiada!");
  } catch (e) {
    alert("Chave Pix: " + atual.chave);
  }
});

document.getElementById("btnAbrirPixModal").addEventListener("click", function () {
  const atual = getPixAtivo();
  document.getElementById("pinPix").value = "";
  document.getElementById("novaChavePix").value =
    atual.chave === CHAVE_PIX_PADRAO ? "" : atual.chave;
  document.getElementById("novoTitular").value = atual.titular;
  abrirModal("pixModal");
});

document.getElementById("btnSalvarPix").addEventListener("click", function () {
  const pin = document.getElementById("pinPix").value.trim();
  const chave = document.getElementById("novaChavePix").value.trim();
  const titular = document.getElementById("novoTitular").value.trim() || "Recebedor reserva";

  if (pin !== PIN_ADMIN) return alert("PIN incorreto.");
  if (!chave) return alert("Informe a nova chave Pix.");

  localStorage.setItem("pix_chave_ativa", chave);
  localStorage.setItem("pix_titular_ativo", titular);
  atualizarInfoTitular();
  fecharModal("pixModal");
  alert("Chave Pix atualizada neste navegador.");
});

document.getElementById("btnRestaurarPix").addEventListener("click", function () {
  menuDropdown.classList.remove("open");
  localStorage.removeItem("pix_chave_ativa");
  localStorage.removeItem("pix_titular_ativo");
  atualizarInfoTitular();
  alert("Chave Pix padrao restaurada.");
});

document.getElementById("btnAbrirEntregaModal").addEventListener("click", function () {
  document.getElementById("pinEntrega").value = "";
  document.getElementById("dataEntrega").value = new Date().toISOString().slice(0, 10);
  document.getElementById("legendaEntrega").value = "";
  document.getElementById("fotoEntrega").value = "";
  abrirModal("entregaModal");
});

document.getElementById("btnSalvarEntrega").addEventListener("click", async function () {
  const pin = document.getElementById("pinEntrega").value.trim();
  const file = document.getElementById("fotoEntrega").files[0];
  const data = document.getElementById("dataEntrega").value;
  const legenda = document.getElementById("legendaEntrega").value.trim() || "Entrega realizada";

  if (pin !== PIN_ADMIN) return alert("PIN incorreto.");
  if (!file) return alert("Escolha uma foto.");

  const foto = await comprimirImagem(file);
  const entregas = JSON.parse(localStorage.getItem("entregas_campanha") || "[]");
  entregas.unshift({ foto: foto, data: data || "Hoje", legenda: legenda });
  localStorage.setItem("entregas_campanha", JSON.stringify(entregas));

  renderEntregas();
  fecharModal("entregaModal");
  alert("Entrega registrada no painel.");
});

document.getElementById("btnLimparEntregas").addEventListener("click", function () {
  menuDropdown.classList.remove("open");
  localStorage.removeItem("entregas_campanha");
  renderEntregas();
});

document.querySelectorAll(".fechar-modal").forEach(function (btn) {
  btn.addEventListener("click", function () {
    fecharModal(btn.dataset.modal);
  });
});

atualizarInfoTitular();
renderEntregas();