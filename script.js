const CHAVE_PIX_PADRAO = "09101511130";
const TITULAR_PADRAO = "Gabriel Chamorro";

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
    el.textContent = "Recebedor atual: " + atual.titular + " | Chave: " + atual.chave;
  }
}

function renderEntregas() {
  const lista = document.getElementById("listaEntregas");
  if (!lista) return;

  let entregas = [];
  try {
    entregas = JSON.parse(localStorage.getItem("entregas_campanha") || "[]");
  } catch (e) {
    entregas = [];
  }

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

document.addEventListener("DOMContentLoaded", function () {
  const pixBox = document.getElementById("pixBox");
  const btnMostrarPix = document.getElementById("btnMostrarPix");
  const btnGerarResumo = document.getElementById("btnGerarResumo");
  const btnCopiarChave = document.getElementById("btnCopiarChave");

  if (btnMostrarPix) {
    btnMostrarPix.addEventListener("click", function () {
      if (pixBox) pixBox.classList.toggle("active");
      atualizarInfoTitular();
    });
  }

  if (btnGerarResumo) {
    btnGerarResumo.addEventListener("click", function () {
      const valor = parseFloat(document.getElementById("valorPix").value);
      const atual = getPixAtivo();
      const out = document.getElementById("resultadoPix");

      if (!out) return;
      if (!valor || valor <= 0) {
        out.textContent = "Digite um valor valido (ex.: 5 ou 20).";
        return;
      }
      out.textContent =
        "Chave: " + atual.chave + " (" + atual.titular + ") - Valor: R$ " + valor.toFixed(2);
    });
  }

  if (btnCopiarChave) {
    btnCopiarChave.addEventListener("click", async function () {
      const atual = getPixAtivo();
      try {
        await navigator.clipboard.writeText(atual.chave);
        alert("Chave Pix copiada!");
      } catch (e) {
        alert("Chave Pix: " + atual.chave);
      }
    });
  }

  atualizarInfoTitular();
  renderEntregas();
});