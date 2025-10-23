"use strict";
chrome.action.onClicked.addListener((tab) => {
    if (tab.id) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => alert("Hello World from TypeScript!"),
        });
    }
});
