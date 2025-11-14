document.addEventListener('DOMContentLoaded', () => {
    const siteInfoDiv = document.getElementById('site-info');
    const statusDiv = document.getElementById('status');
    const couponList = document.getElementById('coupon-list');

    // Start with empty tabCoupons
    let tabCoupons = { store: '', coupons: [] };

    // --- 1. Get current domain from content script ---
    const getDomain = () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const activeTab = tabs[0];
            if (!activeTab || !activeTab.id) {
                statusDiv.textContent = "Error: Cannot determine the active tab.";
                return;
            }

            chrome.tabs.sendMessage(activeTab.id, { type: "GET_DOMAIN" }, (response) => {
                if (chrome.runtime.lastError) {
                    console.error("Popup Communication Error:", chrome.runtime.lastError.message);
                    statusDiv.textContent = "Clipper error: Try refreshing the page.";
                    statusDiv.style.color = '#e74c3c';
                    return;
                }

                const domain = response?.domain || "unknown";
                siteInfoDiv.textContent = `Current Site: ${domain}`;
            });
        });
    };

    // --- 2. Get coupons from background script ---
    const getCoupons = () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const activeTab = tabs[0];
            if (!activeTab || !activeTab.id) return;

            chrome.runtime.sendMessage(
                { type: "GET_LAST_COUPONS", tabId: activeTab.id },
                (response) => {
                    couponList.innerHTML = '';
                    console.log("Coupons received in popup:", response);

                    // Update tabCoupons safely
                    tabCoupons = response || { store: '', coupons: [] };

                    if (tabCoupons.coupons.length === 0) {
                        statusDiv.textContent = "No coupons found for this site yet.";
                        statusDiv.style.color = '#e67e22';
                        return;
                    }

                    const { store, coupons } = tabCoupons;

                    statusDiv.textContent = `Found ${coupons.length} COUPON(S) for ${store}!`;
                    statusDiv.style.color = '#27ae60';

                    coupons.forEach(coupon => {
                        const li = document.createElement('li');
                        li.innerHTML = `
                            <span>${coupon}</span>
                            <button data-code="${coupon}" class="apply-btn">Apply</button>
                        `;
                        couponList.appendChild(li);
                    });

                    // Apply button click listener
                    document.querySelectorAll('.apply-btn').forEach(button => {
                        button.addEventListener('click', (e) => {
                            const code = e.target.getAttribute('data-code');
                            chrome.tabs.sendMessage(activeTab.id, { type: "APPLY_COUPON", code });
                            statusDiv.textContent = `Attempting to apply: ${code}...`;
                        });
                    });
                }
            );
        });
    };

    // --- 3. Start ---
    getDomain();
    getCoupons();
});
