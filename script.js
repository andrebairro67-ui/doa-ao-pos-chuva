const PIX_PADRAO = {
  chave: "EM_TESTE_NAO_DOAR",
  titular: "Teste de layout (aguardando chave)"
};

const STORAGE_ENTREGAS_KEY = "garbar_entregas_v1";

const ENTREGAS_INICIAIS = [
  {
    foto: "imagens/casa-alagada-1.jpg",
    data: "Registro inicial",
    descricao: "Levantamento de áreas atingidas em Coronel Sapucaia e região."
  }
];

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function copiarTextoFallback(texto) {
  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let copiou = false;
  try {
    copiou = document.execCommand("copy");
  } catch {
    copiou = false;
  }
  document.body.removeChild(area);
  return copiou;
}

async function copiarChavePix() {
  const resultadoEl = document.getElementById("resultadoPix");
  const chave = PIX_PADRAO.chave;

  let ok = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(chave);
      ok = true;
    } catch {
      ok = copiarTextoFallback(chave);
    }
  } else {
    ok = copiarTextoFallback(chave);
  }

  if (resultadoEl) {
    resultadoEl.textContent = ok
      ? Chave copiada: ${chave} (${PIX_PADRAO.titular})
      : Não foi possível copiar automaticamente. Chave: ${chave};
  }
}

function confirmarValorPix() {
  const inputValor = document.getElementById("valorPix");
  const resultadoEl = document.getElementById("resultadoPix");
  if (!inputValor || !resultadoEl) return;

  const valor = Number(inputValor.value);
  if (!Number.isFinite(valor) || valor < 1) {
    resultadoEl.textContent = "Informe um valor a partir de R$ 1,00 para confirmar.";
    inputValor.focus();
    return;
  }

  resultadoEl.textContent =
    `Valor confirmado: ${formatarMoeda(valor)} • Chave Pix: ${PIX_PADRAO.chave} • ` +
    Recebedor: ${PIX_PADRAO.titular};
}

function mostrarCaixaPix() {
  const pixBox = document.getElementById("pixBox");
  const infoTitular = document.getElementById("infoTitular");
  if (pixBox) pixBox.hidden = false;
  if (infoTitular) {
    infoTitular.textContent = Recebedor configurado: ${PIX_PADRAO.titular} — Chave: ${PIX_PADRAO.chave};
  }
  pixBox?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function carregarEntregas() {
  try {
    const raw = localStorage.getItem(STORAGE_ENTREGAS_KEY);
    if (!raw) return ENTREGAS_INICIAIS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : ENTREGAS_INICIAIS;
  } catch {
    return ENTREGAS_INICIAIS;
  }
}

function renderizarEntregas() {
  const container = document.getElementById("listaEntregas");
  if (!container) return;

  const entregas = carregarEntregas();
  container.innerHTML = "";

  for (const item of entregas) {
    const figure = document.createElement("figure");
    figure.className = "foto-dramatica";

    const img = document.createElement("img");
    img.src = item.foto;
    img.alt = item.descricao || "Registro de entrega";

    const caption = document.createElement("figcaption");
    caption.textContent = ${item.data ? `${item.data} — ` : ""}${item.descricao || ""};

    figure.append(img, caption);
    container.appendChild(figure);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const infoTitular = document.getElementById("infoTitular");
  if (infoTitular) {
    infoTitular.textContent = Recebedor configurado: ${PIX_PADRAO.titular} — Chave: ${PIX_PADRAO.chave};
  }

  document.getElementById("btnMostrarPix")?.addEventListener("click", mostrarCaixaPix);
  document.getElementById("btnGerarResumo")?.addEventListener("click", confirmarValorPix);
  document.getElementById("btnCopiarChave")?.addEventListener("click", copiarChavePix);

  renderizarEntregas();
});