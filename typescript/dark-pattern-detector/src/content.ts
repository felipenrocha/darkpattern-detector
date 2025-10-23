import { detectCookiesObstruction } from "./cookieDetection";

import { LowStockDetector } from "./lowStockDetection";

const lowStockDetector = new LowStockDetector();


// ================= Tipos e defaults =================
type Prefs = {
    "fake-timer-checkbox"?: boolean;
    "low-stock-checkbox"?: boolean;
    "high-demand"?: boolean;
    "cookies-checkbox"?: boolean;
};

const DEFAULT_PREFS: Prefs = {
    "fake-timer-checkbox": true,
    "low-stock-checkbox": true,
    "high-demand": false,
    "cookies-checkbox": true,
};

// ================= Detectores =================
function detectFakeCountdown(checked: boolean) {
    // console.log(" detectFakeCountdown rodando (checked=", checked, ")");

}

function detectLowStock(checked: boolean) {
 
    console.log("Content.js pré run");
    lowStockDetector.run(checked); // chama detect() ou undetect() automaticamente
}

function detectHighDemand(checked: boolean) {
    // console.log(" detectHighDemand rodando (checked=", checked, ")");
}



// ================= Função auxiliar =================
// Executa apenas o detector do checkbox que mudou
function runDetectorById(id: string, active: boolean) {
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
            detectCookiesObstruction(); // já é interno
            break;
    }
}
// ================= Roda todos os detectores ativos =================
function runDetectors(prefs: Prefs) {
    const p = { ...DEFAULT_PREFS, ...prefs };
    Object.keys(p).forEach((id) => {
        const isChecked = !!p[id as keyof Prefs]; // pega o estado do checkbox
        runDetectorById(id, isChecked);           // passa checked diretamente
    });
}

// ================= Inicialização =================
function initAndRun() {
    chrome.storage.local.get(Object.keys(DEFAULT_PREFS), (items) => {
        runDetectors(items as Prefs); // já passa os estados corretos
    });
}

// ================= Observa mudanças de URL (SPA) =================
function observeNavigationChanges() {
    let lastUrl = location.href;
    const checkUrlChange = () => {
        const current = location.href;
        if (current !== lastUrl) {
            lastUrl = current;
            // console.log(" URL mudou — reaplicando detectores", current);
            initAndRun();
        }
    };

    const _push = history.pushState;
    history.pushState = function (data: any, unused: string, url?: string | URL | null) {
        const result = _push.call(this, data, unused, url);
        setTimeout(checkUrlChange, 50);
        return result;
    };

    const _replace = history.replaceState;
    history.replaceState = function (data: any, unused: string, url?: string | URL | null) {
        const result = _replace.call(this, data, unused, url);
        setTimeout(checkUrlChange, 50);
        return result;
    };

    window.addEventListener("popstate", () => {
        setTimeout(checkUrlChange, 50);
    });
}

// ================= Escuta mudanças checkbox popup =================
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    if (message.type === "TOGGLE_DETECTOR") {
        const { id, active } = message;
        // console.log(` Detector ${id} está agora ${active ? "ativo" : "inativo"}`);
        runDetectorById(id, active); // passa checked para o detector
    }
});

// ================= Inicialização principal =================
(function () {
    try {
        initAndRun();             // executa na primeira carga
        observeNavigationChanges(); // observa mudanças de URL
    } catch (err) {
        // console.error("Erro inicializando content script:", err);
    }
})();
