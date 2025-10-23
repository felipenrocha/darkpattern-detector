"use strict";
// src/popup.ts
document.addEventListener("DOMContentLoaded", () => {
    const checkboxIds = [
        "fake-timer-checkbox",
        "low-stock-checkbox",
        "high-demand",
        "cookies-checkbox",
    ];
    // Inicializa os checkboxes com os valores salvos no storage
    chrome.storage.local.get(checkboxIds, (items) => {
        checkboxIds.forEach((id) => {
            const el = document.getElementById(id);
            if (!el)
                return;
            // Se não existir no storage, mantém o default do HTML
            if (items[id] !== undefined)
                el.checked = Boolean(items[id]);
        });
    });
    // Adiciona listener para cada checkbox
    checkboxIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el)
            return;
        el.addEventListener("change", () => {
            const isChecked = el.checked;
            // Salva o estado no chrome.storage.local
            const payload = {};
            payload[id] = isChecked;
            chrome.storage.local.set(payload, () => {
                console.log(`[popup] ${id} => ${isChecked}`);
            });
            // Opcional: envia mensagem para content script executar/pausar detectores
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                var _a;
                if (!((_a = tabs[0]) === null || _a === void 0 ? void 0 : _a.id))
                    return;
                chrome.tabs.sendMessage(tabs[0].id, { type: "TOGGLE_DETECTOR", id, active: isChecked });
            });
        });
    });
});
