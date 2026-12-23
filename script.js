(() => {
  const PIX_PADRAO = {
    chave: "EM_TESTE_NAO_DOAR",
    titular: "Garcom Virtual - Em Teste",
  };

  let valorSelecionado = 0;

  const qs = (sel) => document.querySelector(sel);

  const formatarMoeda = (valor) =>
    Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const setStatus = (el, texto, tipo = "") => {
    if (!el) return;
    el.textContent = texto;
    el.dataset.status = tipo;
  };

  const montarPayloadPix = (valor, chave, titular) => {
    const valorFmt = valor > 0 ? formatarMoeda(valor) : "Valor Livre";
   return "PIX (" + titular + ") | Chave: " + chave + " | Valor: " + valorFmt;
  };

  const copiarTextoFallback = (texto) => {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = texto;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  };

  const copiarTexto = async (texto) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (_) {
      // Fallback abaixo para contextos restritos
    }
    return copiarTextoFallback(texto);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const btnAbrirPix =
      qs("#btnMostrarPix") || qs("[data-action='abrir-pix']") || qs(".btn-pix");
    const painelPix =
      qs("#painelPix") || qs("#areaPix") || qs("[data-pix-panel]");
    const inputValor =
      qs("#valorDoacao") ||
      qs("#inputValorPix") ||
      qs("input[name='valor']");
    const btnConfirmarValor =
      qs("#btnGerarResumo") ||
      qs("#btnConfirmarValor") ||
      qs("[data-action='confirmar-valor']");
    const resumoEl =
      qs("#resumoDoacao") ||
      qs("#textoResumoPix") ||
      qs("[data-pix-resumo]");
    const chaveEl =
      qs("#chavePixTexto") || qs("#pixchave") || qs("[data-pix-chave]");
    const btnCopiar =
      qs("#btnCopiarChave") ||
      qs("#btnCopiarPix") ||
      qs("[data-action='copiar-pix']");
    const resultadoEl =
      qs("#resultadoCopia") || qs("#statusPix") || qs("[data-pix-status]");

    if (chaveEl) {
      chaveEl.textContent = PIX_PADRAO.chave;
    }

    document.querySelectorAll("[data-valor-pix]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = Number(btn.getAttribute("data-valor-pix"));
        if (!Number.isFinite(v) || v <= 0) return;
        valorSelecionado = v;
        if (inputValor) inputValor.value = String(v);
        setStatus(
          resumoEl,
          Valor selecionado: ${formatarMoeda(v)} - Titular: ${PIX_PADRAO.titular},
          "ok"
        );
      });
    });

    if (btnAbrirPix && painelPix) {
      btnAbrirPix.addEventListener("click", () => {
        const estaOculto =
          painelPix.hasAttribute("hidden") ||
          getComputedStyle(painelPix).display === "none";
        if (estaOculto) {
          painelPix.removeAttribute("hidden");
          painelPix.style.display = "";
        }
      });
    }

    if (btnConfirmarValor) {
      btnConfirmarValor.addEventListener("click", () => {
        const bruto = inputValor ? Number(inputValor.value) : valorSelecionado;
        valorSelecionado = Number.isFinite(bruto) && bruto > 0 ? bruto : 0;
        const payload = montarPayloadPix(
          valorSelecionado,
          PIX_PADRAO.chave,
          PIX_PADRAO.titular
        );
        setStatus(resumoEl, payload, "ok");
      });
    }

    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        const bruto = inputValor ? Number(inputValor.value) : valorSelecionado;
        valorSelecionado = Number.isFinite(bruto) && bruto > 0 ? bruto : 0;
        const textoParaCopiar =
          PIX_PADRAO.chave === "EM_TESTE_NAO_DOAR"
            ? montarPayloadPix(
                valorSelecionado,
                PIX_PADRAO.chave,
                PIX_PADRAO.titular
              )
            : PIX_PADRAO.chave;
        const ok = await copiarTexto(textoParaCopiar);
        setStatus(
          resultadoEl,
          ok
            ? "Chave/resumo copiado para a área de transferência."
            : "Não foi possível copiar automaticamente.",
          ok ? "ok" : "erro"
        );
      });
    }
  });
})();
