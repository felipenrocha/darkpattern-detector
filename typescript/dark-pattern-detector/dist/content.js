"use strict";
(() => {
  // src/detectors/CookieDetector.ts
  function detectCookiesObstruction() {
    console.log("detectCookiesObstruction rodando");
  }

  // src/detectors/DarkPatternDetector.ts
  var DarkPatternDetector = class {
    constructor() {
      this.shopPageBool = true;
      this.createdDivs = [];
    }
    /**
     * Adiciona uma borda e uma mensagem hover sobre o elemento detectado.
     */
    addStyleElement(el, content, id, className) {
      if (el.classList.contains(className)) return;
      el.classList.add(className);
      el.style.position = "relative";
      el.style.border = "2px solid red";
      el.style.borderRadius = "4px";
      el.style.padding = "2px";
      const hoverMessage = document.createElement("div");
      hoverMessage.id = id;
      hoverMessage.innerHTML = content;
      hoverMessage.style.position = "absolute";
      hoverMessage.style.background = "rgba(0, 0, 0, 0.8)";
      hoverMessage.style.color = "white";
      hoverMessage.style.padding = "8px";
      hoverMessage.style.borderRadius = "6px";
      hoverMessage.style.fontSize = "12px";
      hoverMessage.style.bottom = "100%";
      hoverMessage.style.left = "0";
      hoverMessage.style.zIndex = "9999";
      hoverMessage.style.display = "none";
      hoverMessage.style.width = "240px";
      el.addEventListener("mouseenter", () => {
        hoverMessage.style.display = "block";
      });
      el.addEventListener("mouseleave", () => {
        hoverMessage.style.display = "none";
      });
      el.appendChild(hoverMessage);
    }
    /**
     * Remove bordas, estilos e mensagens hover do elemento.
     */
    removeStyleElement(el, className, id) {
      el.classList.remove(className);
      el.style.border = "";
      el.style.padding = "";
      el.style.borderRadius = "";
      const hoverMessage = el.querySelector(`#${id}`);
      if (hoverMessage) {
        hoverMessage.remove();
      }
    }
    /**
     * Função comum para rolar até o primeiro elemento detectado.
     */
    scrollToFirstDetected() {
      if (this.createdDivs.length > 0) {
        const el = this.createdDivs[0];
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.animate(
          [{ boxShadow: "0 0 10px 2px red" }, { boxShadow: "none" }],
          { duration: 1500 }
        );
      } else {
        alert("Nenhum poss\xEDvel Dark Pattern encontrado nesta categoria.");
      }
    }
    /**
     * Limpa todos os estilos aplicados.
     */
    clearAllStyles(className, id) {
      this.createdDivs.forEach((el) => {
        this.removeStyleElement(el, className, id);
      });
      this.createdDivs = [];
    }
  };

  // src/detectors/LowStockDetector.ts
  var LowStockDetector = class extends DarkPatternDetector {
    constructor() {
      super();
      this.createdDivsLowStock = [];
      // Palavras-chave comuns em mensagens de baixa disponibilidade
      this.lowStockKeywords = ["restantes", "no estoque", "\xE0 venda", "em estoque"];
      this.preNumberKeywords = [
        "resta",
        "restam",
        "apenas",
        "somente",
        "\xFAltimas",
        "faltam",
        "resta s\xF3",
        "restam s\xF3"
      ];
    }
    run(checked) {
      if (checked) {
        this.detect();
      } else {
        this.undetect();
      }
    }
    // Hover message
    get hoverMessageContent() {
      return "<br>Poss\xEDvel Dark Pattern: Mensagens falsas de estoque baixo.<br>Algumas lojas exibem alertas de estoque limitado para pressionar o usu\xE1rio a comprar rapidamente.<br><br>";
    }
    get idMessage() {
      return "hoverMessage-darkPattern-stock";
    }
    get classMessage() {
      return "stock-message-dark-pattern";
    }
    // Verifica se o texto do elemento indica baixo estoque
    matches(element) {
      if (!element.textContent) return false;
      const text = element.textContent.toLowerCase();
      const preNumberRegex = new RegExp(`\\b(${this.preNumberKeywords.join("|")})\\s*\\b(\\d+)\\b`, "i");
      const postNumberRegex = new RegExp(`\\b(\\d+)\\b\\s*(${this.lowStockKeywords.join("|")})`, "i");
      return preNumberRegex.test(text) || postNumberRegex.test(text);
    }
    // Método principal chamado pelo checkbox
    detect() {
      console.log("\u{1F9E9} detectLowStock rodando");
      const elements = document.querySelectorAll("*");
      elements.forEach((el) => {
        const element = el;
        if (["BODY", "HTML", "HEAD", "SCRIPT"].includes(element.tagName)) return;
        if (this.matches(element) && element.children.length === 0) {
          this.addStyleElement(
            element,
            this.hoverMessageContent,
            this.idMessage,
            this.classMessage
          );
          this.createdDivsLowStock.push(element);
        }
      });
      if (this.createdDivsLowStock.length > 0) {
        console.log(`\u{1F9E9} Encontrados ${this.createdDivsLowStock.length} poss\xEDveis elementos de estoque baixo`);
        this.createdDivsLowStock.forEach((el) => {
          el.style.border = "2px solid red";
          el.style.padding = "2px";
        });
      }
    }
    // Método para desfazer a detecção (remover bordas e hover messages)
    undetect() {
      if (this.createdDivsLowStock.length === 0) return;
      this.createdDivsLowStock.forEach((el) => {
        el.style.border = "0px solid red";
        el.style.padding = "0px";
        const hoverEl = document.getElementById(this.idMessage);
        if (hoverEl && hoverEl.parentElement === el) {
          el.removeChild(hoverEl);
        }
      });
      this.createdDivsLowStock = [];
      console.log("\u{1F9E9} Modo undetect: todos os elementos foram limpos");
    }
  };

  // src/ui/DarkPatternModal.ts
  var DarkPatternModal = class {
    constructor(modalId = "darkpattern-modal") {
      let modal = document.getElementById(modalId);
      let titleEl = document.getElementById("darkpattern-title");
      let textEl = document.getElementById("darkpattern-text");
      let imageEl = document.getElementById("darkpattern-image");
      let sourceEl = document.getElementById("darkpattern-source");
      let closeBtn = document.getElementById("darkpattern-close");
      if (!modal || !closeBtn) {
        console.log("modal:", modal);
        console.log("closeBtn", closeBtn);
        throw new Error("Required modal elements not found");
      }
      this.modal = modal;
      this.titleEl = titleEl;
      this.textEl = textEl;
      this.imageEl = imageEl;
      this.sourceEl = sourceEl;
      this.closeBtn = closeBtn;
      this.closeBtn.onclick = () => this.hide();
      this.modal.onclick = (event) => {
        if (event.target === this.modal) this.hide();
      };
    }
    show({
      name,
      description,
      image,
      sourceLink,
      sourceTitle
    }) {
      if (this.titleEl && this.textEl && this.imageEl && this.sourceEl && this.modal) {
        this.titleEl.innerHTML = name;
        this.textEl.innerHTML = description;
        this.imageEl.src = image;
        this.imageEl.alt = `Exemplo de ${name}`;
        this.sourceEl.innerHTML = `
                Fonte: 
                <a href="https://translate.google.com/translate?hl=pt&sl=en&u=${sourceLink}" 
                   target="_blank" rel="noopener noreferrer">
                   ${sourceTitle}
                </a>
            `;
        this.modal.style.display = "flex";
      }
    }
    hide() {
      if (this.modal) {
        this.modal.style.display = "none";
      }
    }
  };

  // src/content.ts
  var lowStockDetector = new LowStockDetector();
  var DEFAULT_PREFS = {
    "fake-timer-checkbox": true,
    "low-stock-checkbox": true,
    "high-demand": false,
    "cookies-checkbox": true
  };
  function detectFakeCountdown(checked) {
  }
  function detectLowStock(checked) {
    console.log("Content.js pr\xE9 run");
    lowStockDetector.run(checked);
  }
  function detectHighDemand(checked) {
  }
  function runDetectorById(id, active) {
    switch (id) {
      case "fake-timer-checkbox":
        detectFakeCountdown(active);
        break;
      case "low-stock-checkbox":
        detectLowStock(active);
        break;
      case "high-demand":
        detectHighDemand(active);
        break;
      case "cookies-checkbox":
        detectCookiesObstruction();
        break;
    }
  }
  function runDetectors(prefs) {
    const p = { ...DEFAULT_PREFS, ...prefs };
    Object.keys(p).forEach((id) => {
      const isChecked = !!p[id];
      runDetectorById(id, isChecked);
    });
  }
  function initAndRun() {
    chrome.storage.local.get(Object.keys(DEFAULT_PREFS), (items) => {
      runDetectors(items);
    });
  }
  function observeNavigationChanges() {
    let lastUrl = location.href;
    const checkUrlChange = () => {
      const current = location.href;
      if (current !== lastUrl) {
        lastUrl = current;
        initAndRun();
      }
    };
    const _push = history.pushState;
    history.pushState = function(data, unused, url) {
      const result = _push.call(this, data, unused, url);
      setTimeout(checkUrlChange, 50);
      return result;
    };
    const _replace = history.replaceState;
    history.replaceState = function(data, unused, url) {
      const result = _replace.call(this, data, unused, url);
      setTimeout(checkUrlChange, 50);
      return result;
    };
    window.addEventListener("popstate", () => {
      setTimeout(checkUrlChange, 50);
    });
  }
  chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    if (message.type === "TOGGLE_DETECTOR") {
      const { id, active } = message;
      runDetectorById(id, active);
    }
  });
  (function() {
    try {
      initAndRun();
      observeNavigationChanges();
    } catch (err) {
    }
  })();
  document.addEventListener("DOMContentLoaded", () => {
    const darkPatternModal = new DarkPatternModal();
    const infoIconLowStock = document.getElementById("low-stock-info");
    infoIconLowStock?.addEventListener("click", () => {
      darkPatternModal.show({
        name: "Mensagens de estoque baixo (<span style='font-style: italic;'>Low Stock Messages</span>)",
        description: `
                Mensagens falsas de "estoque baixo" s\xE3o um tipo de dark pattern da categoria escassez,
                usadas para criar um senso de urg\xEAncia e o medo de perder uma oferta,
                atrav\xE9s da apresenta\xE7\xE3o de uma falsa mensagem sobre a quantidade de itens restantes no estoque.
                <br><br>
                Muitas vezes, o n\xFAmero de produtos restantes no estoque n\xE3o corresponde ao valor real e \xE9 escolhido de forma arbitr\xE1ria.
                <br><br>
                Certifique-se de que realmente deseja comprar o item e n\xE3o se deixe pressionar pela quantidade limitada de estoque.
            `,
        image: "../examples/fake-low-stock.png",
        sourceLink: "https://www.deceptive.design/types/fake-scarcity",
        sourceTitle: "Deceptive Design - Fake scarcity"
      });
    });
  });
})();
