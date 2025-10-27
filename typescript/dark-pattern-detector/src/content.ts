import { detectCookiesObstruction } from "./detectors/CookieDetector";
import { HighDemandDetector } from "./detectors/HighDemandDetector";

import { LowStockDetector } from "./detectors/LowStockDetector";
import { DarkPatternModal } from "./ui/DarkPatternModal";

import { GeminiService } from "./services/GeminiService";

const API_KEY = "SUA_API_KEY_AQUI"; 
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent";

// 1. Crie uma instância única do serviço
const geminiService = new GeminiService(API_KEY, API_URL);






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
    const lowStockDetector = new LowStockDetector();
    lowStockDetector.run(checked); // chama detect() ou undetect() automaticamente
}

function detectHighDemand(checked: boolean) {
    const highDemandDetector = new HighDemandDetector();
    highDemandDetector.run(checked); // chama detect() ou undetect() automaticamente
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
            detectCookiesObstruction(active); // já é interno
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

// ================= Info modais =================
document.addEventListener('DOMContentLoaded', () => {
    const modal = new DarkPatternModal();

    const modais = [
        {
            id: 'fake-timer-info',
            name: "Contagem regressiva falsa (<span style='font-style: italic;'>Fake Countdown Timer</span>)",
            description: `
                Cronômetros falsos de promoções criam um senso de urgência no consumidor, pressionando-o a comprar rapidamente.
                <br><br>
                Muitas vezes, esses cronômetros são reiniciados automaticamente ou não têm relação com uma promoção real.
                <br><br>
                Reflita se a promoção é realmente limitada ou se o tempo é apenas uma tática de pressão.
            `,
            image: "../examples/fake-countdown.png",
            sourceLink: "https://www.deceptive.design/types/fake-urgency",
            sourceTitle: "Deceptive Design - Fake Urgency"
        },
        {
            id: 'low-stock-info',
            name: "Mensagens de estoque baixo (<span style='font-style: italic;'>Low Stock Messages</span>)",
            description: `
                Mensagens falsas de "estoque baixo" criam medo de perder a oferta, levando a compras impulsivas.
                <br><br>
                Em muitos casos, o número exibido não reflete o estoque real, sendo manipulado para apressar o consumidor.
            `,
            image: "../examples/fake-low-stock.png",
            sourceLink: "https://www.deceptive.design/types/fake-scarcity",
            sourceTitle: "Deceptive Design - Fake Scarcity"
        },
        {
            id: 'high-demand-info',
            name: "Mensagens falsas de alta demanda (<span style='font-style: italic;'>Fake High Demand Messages</span>)",
            description: `
                Mensagens que dizem “várias pessoas estão visualizando este item agora” ou “alta procura” podem ser artificiais.
                <br><br>
                Elas fazem o consumidor acreditar que há competição e urgência, manipulando seu comportamento de compra.
            `,
            image: "../examples/fake-high-demand.png",
            sourceLink: "https://www.deceptive.design/types/fake-scarcity",
            sourceTitle: "Deceptive Design - Fake Scarcity"
        },
        {
            id: 'cookies-info',
            name: "Obstrução (<span style='font-style: italic;'>Obstruction</span>)",
            description: `
                Padrão em que o site dificulta ações desejadas — como recusar cookies — tornando-as mais cansativas ou confusas.
                <br><br>
                O objetivo é forçar o usuário a aceitar opções que beneficiam a empresa, não ele.
            `,
            image: "../examples/cookies-info.png",
            sourceLink: "https://www.deceptive.design/types/obstruction",
            sourceTitle: "Deceptive Design - Obstruction"
        }
    ];

    modais.forEach(item => {
        const el = document.getElementById(item.id);
        if (el) {
            el.addEventListener('click', () => modal.show(item));
        }
    });
});
