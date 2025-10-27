"use strict";
(() => {
  // src/detectors/CookieDetector.ts
  function detectCookiesObstruction(checked) {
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

  // src/detectors/HighDemandDetector.ts
  var HighDemandDetector = class extends DarkPatternDetector {
    constructor() {
      super();
      this.createdDivsHighDemand = [];
      // Palavras-chave de urgência ligadas à visualização ou compra
      this.highDemandKeywordsAfter = [
        "pessoas compraram",
        "pessoas est\xE3o vendo",
        "est\xE3o vendo",
        "visualizando",
        "visualizam agora",
        "compraram",
        "compras",
        "vendidos",
        "adicionaram ao carrinho",
        "interessadas",
        "avaliando agora",
        "olhando este produto",
        "compras",
        "compras nas \xFAltimas",
        "compraram nas \xFAltimas",
        "reservaram",
        "vendo agora"
      ];
      // Palavras antes do número
      this.highDemandKeywordsBefore = [
        "visto por",
        "visualizado por",
        "comprado por",
        "adicionado por",
        "reservado por",
        "usado por",
        "mais de"
      ];
    }
    run(checked) {
      if (checked) {
        this.detect();
      } else {
        this.undetect();
      }
    }
    get hoverMessageContent() {
      return "<br>Poss\xEDvel Dark Pattern: Mensagens de alta demanda ou urg\xEAncia social.<br>Algumas lojas mostram frases como '30 pessoas est\xE3o vendo agora' ou '20 compras nas \xFAltimas 24h' para pressionar o usu\xE1rio a agir rapidamente, mesmo quando esses n\xFAmeros s\xE3o irrelevantes ou falsos.<br><br>";
    }
    get idMessage() {
      return "hoverMessage-darkPattern-demand";
    }
    get classMessage() {
      return "demand-message-dark-pattern";
    }
    // Detecta padrões como "20 pessoas estão vendo", "15 compras nas últimas horas", etc.
    matches(element) {
      if (!element.textContent) return false;
      const text = element.textContent.toLowerCase().trim();
      const numberAfterRegex = new RegExp(
        `\\b(\\d{1,4})\\b\\s*(${this.highDemandKeywordsAfter.join("|")})`,
        "i"
      );
      const numberBeforeRegex = new RegExp(
        `\\b(${this.highDemandKeywordsBefore.join("|")})\\s*\\b(\\d{1,4})\\b`,
        "i"
      );
      const temporalRegex = /\b(\d{1,4})\s*(minutos|minuto|hora|horas|dias|semanas)\b/i;
      return numberAfterRegex.test(text) || numberBeforeRegex.test(text) || temporalRegex.test(text) && text.includes("compr");
    }
    // Método principal
    detect() {
      console.log("\u{1F6A8} detectHighDemand rodando");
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
          this.createdDivsHighDemand.push(element);
        }
      });
      console.log("created divs:", this.createdDivsHighDemand);
      if (this.createdDivsHighDemand.length > 0) {
        console.log(`\u{1F6A8} Encontrados ${this.createdDivsHighDemand.length} poss\xEDveis elementos de alta demanda.`);
        this.createdDivsHighDemand.forEach((el) => {
          el.style.border = "2px solid orange";
          el.style.padding = "2px";
        });
      }
    }
    undetect() {
      if (this.createdDivsHighDemand.length === 0) return;
      this.createdDivsHighDemand.forEach((el) => {
        el.style.border = "0px";
        el.style.padding = "0px";
        const hoverEl = document.getElementById(this.idMessage);
        if (hoverEl && hoverEl.parentElement === el) {
          el.removeChild(hoverEl);
        }
      });
      this.createdDivsHighDemand = [];
      console.log("\u{1F6A8} Modo undetect: elementos de alta demanda foram limpos");
    }
  };

  // src/detectors/LowStockDetector.ts
  var LowStockDetector = class extends DarkPatternDetector {
    constructor() {
      super();
      this.createdDivsLowStock = [];
      // Palavras-chave comuns em mensagens de baixa disponibilidade
      this.lowStockKeywords = ["restantes", "no estoque", "\xE0 venda", "em estoque", "itens restantes", "dispon\xEDveis", "disponibilidade limitada", "estoque limitado", "quase esgotado", "\xFAltimas unidades", "\xFAltimos itens", "poucos itens", "poucas unidades", "s\xF3 restam", "s\xF3 resta", "somente", "apenas"];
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
  var DEFAULT_PREFS = {
    "fake-timer-checkbox": true,
    "low-stock-checkbox": true,
    "high-demand": false,
    "cookies-checkbox": true
  };
  function detectFakeCountdown(checked) {
  }
  function detectLowStock(checked) {
    const lowStockDetector = new LowStockDetector();
    lowStockDetector.run(checked);
  }
  function detectHighDemand(checked) {
    const highDemandDetector = new HighDemandDetector();
    highDemandDetector.run(checked);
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
        detectCookiesObstruction(active);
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
    const modal = new DarkPatternModal();
    const modais = [
      {
        id: "fake-timer-info",
        name: "Contagem regressiva falsa (<span style='font-style: italic;'>Fake Countdown Timer</span>)",
        description: `
                Cron\xF4metros falsos de promo\xE7\xF5es criam um senso de urg\xEAncia no consumidor, pressionando-o a comprar rapidamente.
                <br><br>
                Muitas vezes, esses cron\xF4metros s\xE3o reiniciados automaticamente ou n\xE3o t\xEAm rela\xE7\xE3o com uma promo\xE7\xE3o real.
                <br><br>
                Reflita se a promo\xE7\xE3o \xE9 realmente limitada ou se o tempo \xE9 apenas uma t\xE1tica de press\xE3o.
            `,
        image: "../examples/fake-countdown.png",
        sourceLink: "https://www.deceptive.design/types/fake-urgency",
        sourceTitle: "Deceptive Design - Fake Urgency"
      },
      {
        id: "low-stock-info",
        name: "Mensagens de estoque baixo (<span style='font-style: italic;'>Low Stock Messages</span>)",
        description: `
                Mensagens falsas de "estoque baixo" criam medo de perder a oferta, levando a compras impulsivas.
                <br><br>
                Em muitos casos, o n\xFAmero exibido n\xE3o reflete o estoque real, sendo manipulado para apressar o consumidor.
            `,
        image: "../examples/fake-low-stock.png",
        sourceLink: "https://www.deceptive.design/types/fake-scarcity",
        sourceTitle: "Deceptive Design - Fake Scarcity"
      },
      {
        id: "high-demand-info",
        name: "Mensagens falsas de alta demanda (<span style='font-style: italic;'>Fake High Demand Messages</span>)",
        description: `
                Mensagens que dizem \u201Cv\xE1rias pessoas est\xE3o visualizando este item agora\u201D ou \u201Calta procura\u201D podem ser artificiais.
                <br><br>
                Elas fazem o consumidor acreditar que h\xE1 competi\xE7\xE3o e urg\xEAncia, manipulando seu comportamento de compra.
            `,
        image: "../examples/fake-high-demand.png",
        sourceLink: "https://www.deceptive.design/types/fake-scarcity",
        sourceTitle: "Deceptive Design - Fake Scarcity"
      },
      {
        id: "cookies-info",
        name: "Obstru\xE7\xE3o (<span style='font-style: italic;'>Obstruction</span>)",
        description: `
                Padr\xE3o em que o site dificulta a\xE7\xF5es desejadas \u2014 como recusar cookies \u2014 tornando-as mais cansativas ou confusas.
                <br><br>
                O objetivo \xE9 for\xE7ar o usu\xE1rio a aceitar op\xE7\xF5es que beneficiam a empresa, n\xE3o ele.
            `,
        image: "../examples/cookies-info.png",
        sourceLink: "https://www.deceptive.design/types/obstruction",
        sourceTitle: "Deceptive Design - Obstruction"
      }
    ];
    modais.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) {
        el.addEventListener("click", () => modal.show(item));
      }
    });
  });
})();
