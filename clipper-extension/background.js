let couponsByTab = {};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "CLIPPED_COUPONS") {
        if (sender.tab && sender.tab.id != null) {
            couponsByTab[sender.tab.id] = {
                store: msg.store,
                coupons: msg.coupons
            };
        }
    }

    if (msg.type === "GET_LAST_COUPONS") {
        const tabId = msg.tabId;
        if (tabId != null) {
            sendResponse(couponsByTab[tabId] || {});
        } else {
            sendResponse({});
        }
    }

    return true;
});
