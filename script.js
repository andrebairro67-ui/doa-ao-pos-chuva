const API_BASE = "http://localhost:3000"; // Troque pela URL do backend quando publicar

const menuDropdown = document.getElementById("menuDropdown");
const pixBox = document.getElementById("pixBox");

let estadoAtual = {
  pix: { chave: "Carregando...", titular: "" },
  entregas: []
};

function escaparTexto(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function atualizarInfoTitular() {
  document.getElementById("infoTitular").textContent =
    "Recebedor atual: " + estadoAtual.pix.titular + " | Chave: " + estadoAtual.pix.chave;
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
  const entregas = estadoAtual.entregas || [];

  if (!entregas.length) {
    lista.innerHTML = '<p class="muted">Nenhuma entrega registrada ainda.</p>';
    return;
  }

  lista.innerHTML = entregas.map(function (item) {
    return (
      '<figure class="foto-dramatica">' +
      '<img src="' + escaparTexto(item.foto) + '" alt="' + escaparTexto(item.legenda) + '" />' +
      "<figcaption>" +
      '<span class="data-badge">Data: ' + escaparTexto(item.data) + "</span><br />" +
      escaparTexto(item.legenda) +
      "</figcaption>" +
      "</figure>"
    );
  }).join("");
}

async function carregarEstado() {
  try {
    const res = await fetch(API_BASE + "/api/estado");
    if (!res.ok) throw new Error("Falha ao carregar estado");
    estadoAtual = await res.json();
    atualizarInfoTitular();
    renderEntregas();
  } catch (e) {
    document.getElementById("infoTitular").textContent =
      "Servidor offline. Ligue o backend para carregar e atualizar o Pix.";
  }
}

async function chamarApiProtegida(caminho, metodo, senha, corpo) {
  const headers = { Authorization: "Bearer " + senha };
  const opcoes = { method: metodo, headers: headers };

  if (corpo !== undefined) {
    headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(corpo);
  }

  const res = await fetch(API_BASE + caminho, opcoes);
  let dados = {};
  try { dados = await res.json(); } catch (e) {}

  if (res.status === 401) {
    throw new Error("Senha incorreta. Nenhuma alteração foi feita.");
  }
  if (!res.ok) {
    throw new Error(dados.erro || "Erro ao comunicar com o servidor.");
  }
  return dados;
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

function pedirSenha(mensagem) {
  const senha = prompt(mensagem || "Digite a senha de administrador:");
  return senha ? senha.trim() : "";
}

const videoExplicacao = document.getElementById("videoExplicacao");
const btnAtivarSom = document.getElementById("btnAtivarSom");
if (videoExplicacao && btnAtivarSom) {
  btnAtivarSom.addEventListener("click", async function () {
    videoExplicacao.muted = false;
    videoExplicacao.volume = 1;
    videoExplicacao.currentTime = 0;
    try {
      await videoExplicacao.play();
      btnAtivarSom.textContent = "Som ligado";
    } catch (e) {
      alert("Toque no play do vídeo para ativar o áudio.");
    }
  });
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
  const out = document.getElementById("resultadoPix");

  if (!valor || valor <= 0) {
    out.textContent = "Digite um valor valido (ex.: 5 ou 20).";
    return;
  }
  out.textContent =
    "Chave: " + estadoAtual.pix.chave + " (" + estadoAtual.pix.titular + ") - Valor: R$ " + valor.toFixed(2);
});

document.getElementById("btnCopiarChave").addEventListener("click", async function () {
  try {
    await navigator.clipboard.writeText(estadoAtual.pix.chave);
    alert("Chave Pix copiada!");
  } catch (e) {
    alert("Chave Pix: " + estadoAtual.pix.chave);
  }
});

document.getElementById("btnAbrirPixModal").addEventListener("click", function () {
  document.getElementById("senhaPix").value = "";
  document.getElementById("novaChavePix").value = "";
  document.getElementById("novoTitular").value = estadoAtual.pix.titular || "";
  abrirModal("pixModal");
});

document.getElementById("btnSalvarPix").addEventListener("click", async function () {
  const senha = document.getElementById("senhaPix").value.trim();
  const chave = document.getElementById("novaChavePix").value.trim();
  const titular = document.getElementById("novoTitular").value.trim() || "Recebedor reserva";

  if (!senha) return alert("Digite sua senha de administrador.");
  if (!chave) return alert("Informe a nova chave Pix.");

  try {
    await chamarApiProtegida("/api/pix", "POST", senha, { chave: chave, titular: titular });
    fecharModal("pixModal");
    await carregarEstado();
    alert("Chave Pix atualizada com sucesso!");
  } catch (e) {
    alert(e.message);
  }
});

document.getElementById("btnRestaurarPix").addEventListener("click", async function () {
  menuDropdown.classList.remove("open");
  const senha = pedirSenha("Senha para restaurar a chave Pix padrão:");
  if (!senha) return;

  try {
    await chamarApiProtegida("/api/pix/restaurar", "POST", senha);
    await carregarEstado();
    alert("Chave Pix padrão restaurada.");
  } catch (e) {
    alert(e.message);
  }
});

document.getElementById("btnAbrirEntregaModal").addEventListener("click", function () {
  document.getElementById("senhaEntrega").value = "";
  document.getElementById("dataEntrega").value = new Date().toISOString().slice(0, 10);
  document.getElementById("legendaEntrega").value = "";
  document.getElementById("fotoEntrega").value = "";
  abrirModal("entregaModal");
});

document.getElementById("btnSalvarEntrega").addEventListener("click", async function () {
  const senha = document.getElementById("senhaEntrega").value.trim();
  const file = document.getElementById("fotoEntrega").files[0];
  const data = document.getElementById("dataEntrega").value;
  const legenda = document.getElementById("legendaEntrega").value.trim() || "Entrega realizada";

  if (!senha) return alert("Digite sua senha de administrador.");
  if (!file) return alert("Escolha uma foto.");

  try {
    const foto = await comprimirImagem(file);
    await chamarApiProtegida("/api/entregas", "POST", senha, {
      foto: foto,
      data: data || "Hoje",
      legenda: legenda
    });
    fecharModal("entregaModal");
    await carregarEstado();
    alert("Entrega registrada no painel.");
  } catch (e) {
    alert(e.message);
  }
});

document.getElementById("btnLimparEntregas").addEventListener("click", async function () {
  menuDropdown.classList.remove("open");
  const senha = pedirSenha("Senha para limpar todas as entregas:");
  if (!senha) return;

  try {
    await chamarApiProtegida("/api/entregas", "DELETE", senha);
    await carregarEstado();
    alert("Entregas removidas.");
  } catch (e) {
    alert(e.message);
  }
});

document.querySelectorAll(".fechar-modal").forEach(function (btn) {
  btn.addEventListener("click", function () {
    fecharModal(btn.dataset.modal);
  });
});

carregarEstado();