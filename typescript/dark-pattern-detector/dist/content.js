"use strict";
(() => {
  // src/cookieDetection.ts
  function detectCookiesObstruction() {
    console.log("detectCookiesObstruction rodando");
  }

  // src/DarkPatternDetector.ts
  var DarkPatternDetector = class {
    // exemplo de variável comum
    constructor() {
      this.shopPageBool = true;
    }
    // Métodos auxiliares comuns, ex:
    addStyleElement(el, content, id, className) {
    }
    removeStyleElement(el, className, id) {
    }
  };

  // src/lowStockDetection.ts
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
      console.log("RUNNNNNNNNNNNNNNNNNNNNNNNNN");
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
        el.style.border = "10px solid red";
        el.style.padding = "10px";
        const hoverEl = document.getElementById(this.idMessage);
        if (hoverEl && hoverEl.parentElement === el) {
          el.removeChild(hoverEl);
        }
      });
      this.createdDivsLowStock = [];
      console.log("\u{1F9E9} Modo undetect: todos os elementos foram limpos");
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
})();
