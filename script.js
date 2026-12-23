const CHAVE_PIX_PADRAO = "09101511130";
const TITULAR_PADRAO = "Gabriel Chamorro";

const pixBox = document.getElementById("pixBox");

function getPixAtivo() {
  return {
    chave: CHAVE_PIX_PADRAO,
    titular: TITULAR_PADRAO
  };
}

function atualizarInfoTitular() {
  const atual = getPixAtivo();
  const el = document.getElementById("infoTitular");
  if (el) {
    el.textContent = Recebedor atual: ${atual.titular} • Chave: ${atual.chave};
  }
}

function renderEntregas() {
  const lista = document.getElementById("listaEntregas");
  if (!lista) return;
  const entregas = JSON.parse(localStorage.getItem("entregas_campanha") || "[]");

  if (!entregas.length) {
    lista.innerHTML = <p class="muted">Nenhuma entrega registrada neste navegador ainda.</p>;
    return;
  }

  lista.innerHTML = entregas.map((item) => `
    <figure class="foto-dramatica">
      <img src="${item.foto}" alt="${item.legenda}" />
      <figcaption>
        <span class="data-badge">Data: ${item.data}</span><br />
        ${item.legenda}
      </figcaption>
    </figure>
  `).join("");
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

// Botão principal Pix
document.getElementById("btnMostrarPix")?.addEventListener("click", () => {
  pixBox?.classList.toggle("active");
  atualizarInfoTitular();
});

// Resumo do Pix
document.getElementById("btnGerarResumo")?.addEventListener("click", () => {
  const valor = parseFloat(document.getElementById("valorPix").value);
  const atual = getPixAtivo();
  const out = document.getElementById("resultadoPix");

  if (!valor || valor <= 0) {
    out.textContent = "Digite um valor válido (ex.: 5 ou 20).";
    return;
  }
  out.textContent = Chave: ${atual.chave} (${atual.titular}) — Valor: R$ ${valor.toFixed(2)};
});

// Copiar chave
document.getElementById("btnCopiarChave")?.addEventListener("click", async () => {
  const atual = getPixAtivo();
  try {
    await navigator.clipboard.writeText(atual.chave);
    alert("Chave Pix copiada!");
  } catch {
    alert("Chave Pix: " + atual.chave);
  }
});

atualizarInfoTitular();
renderEntregas();