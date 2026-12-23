(() => {
  "use strict";

  const PIX_PADRAO = {
    chave: "EM_TESTE_NAO_DOAR",
    titular: "GARBAR AUXILIO COMUNITARIO"
  };

  let valorSelecionado = 0;

  const qs = (selector) => document.querySelector(selector);

  const formatarMoeda = (valor) => {
    const numero = Number(valor);
    if (!Number.isFinite(numero) || numero <= 0) return "R$ 0,00";
    return numero.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  };

  const setStatus = (el, mensagem, tipo = "info") => {
    if (!el) return;
    el.textContent = mensagem;
    el.dataset.status = tipo;
  };

  const copiarTexto = async (texto) => {
    if (!texto) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (_) {
      // Fallback abaixo para navegadores/contextos restritos
    }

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

  const montarPayloadPix = (valor, chave, titular) => {
    const valorFmt = valor > 0 ? formatarMoeda(valor) : "Valor livre";
    return `PIX (${titular}) | Chave: ${chave} | Valor: ${valorFmt}`;
  };

  document.addEventListener("DOMContentLoaded", () => {
    const btnAbrirPix =
      qs("#btnMostrarPix") || qs("[data-action='abrir-pix']") || qs(".btn-pix");
    const painelPix =
      qs("#painelPix") || qs("#areaPix") || qs("[data-pix-panel]");
    const inputValor =
      qs("#valorDoacao") || qs("#inputValorPix") || qs("input[name='valor']");
    const btnConfirmarValor =
      qs("#btnGerarResumo") ||
      qs("#btnConfirmarValor") ||
      qs("[data-action='confirmar-valor']");
    const resumoEl =
      qs("#resumoDoacao") || qs("#textoResumoPix") || qs("[data-pix-resumo]");
    const chaveEl =
      qs("#chavePixTexto") || qs("#pixChave") || qs("[data-pix-chave]");
    const btnCopiar =
      qs("#btnCopiarChave") ||
      qs("#btnCopiarPix") ||
      qs("[data-action='copiar-pix']");
    const resultadoEl =
      qs("#resultadoCopia") ||
      qs("#statusPix") ||
      qs("[data-pix-status]");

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
          setStatus(
            resultadoEl,
            Modo de teste ativo (${PIX_PADRAO.chave}). Confirme o valor antes de copiar.,
            "info"
          );
        } else {
          painelPix.setAttribute("hidden", "");
        }
      });
    }

    if (btnConfirmarValor) {
      btnConfirmarValor.addEventListener("click", () => {
        const bruto = inputValor ? Number(String(inputValor.value).replace(",", ".")) : valorSelecionado;
        if (!Number.isFinite(bruto) || bruto <= 0) {
          setStatus(resultadoEl, "Informe um valor maior que R$ 0,00.", "erro");
          return;
        }
        valorSelecionado = bruto;
        setStatus(
          resumoEl,
          Resumo: ${formatarMoeda(valorSelecionado)} para ${PIX_PADRAO.titular} (${PIX_PADRAO.chave}).,
          "ok"
        );
        setStatus(resultadoEl, "Valor confirmado. Agora você pode copiar a chave.", "ok");
      });
    }

    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        const chave = PIX_PADRAO.chave;
        const payload = montarPayloadPix(
          valorSelecionado,
          chave,
          PIX_PADRAO.titular
        );
        const ok = await copiarTexto(chave);

        setStatus(
          resultadoEl,
          ok
            ? Chave copiada: ${chave} (${PIX_PADRAO.titular})
            : Não foi possível copiar automaticamente. Chave: ${chave},
          ok ? "ok" : "aviso"
        );

        if (resumoEl && valorSelecionado > 0) {
          resumoEl.textContent = payload;
        }
      });
    }
  });
})();