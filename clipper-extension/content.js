// content.js - Now handles Fetching AND Applying

// --- 1. Utility Function to Normalize Store Name ---
const getNormalizedStore = (hostname) => {
    const parts = hostname.replace(/^www\./, '').split('.');
    const baseDomain = parts[0];
    
    if (baseDomain.includes('amazon')) return 'amazon';
    if (baseDomain.includes('walmart')) return 'walmart';
    return null;
};

// --- 2. Main Coupon Fetching Logic (Auto-run) ---
// content.js - runClipper with Robust Data Check

// --- 2. Main Coupon Fetching Logic (Auto-run) ---
const runClipper = async () => {
    const hostname = window.location.hostname;
    const store = getNormalizedStore(hostname);

    if (!store) return;

    const backendUrl = `http://localhost:8000/coupons?store=${store}`;

    
    try {
        const response = await fetch(backendUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const coupons = await response.json();
        
        if (Array.isArray(coupons) && coupons.length > 0) {
            
            // Send the results back to the popup.js
            chrome.runtime.sendMessage({
                type: "CLIPPED_COUPONS",
                store: store,
                coupons: coupons
            });
            console.log(`Clipper: Found and reported ${coupons.length} coupons.`);
            
        } else {
            // Log that no coupons were found (expected if the backend returns [])
            console.log("Clipper: Fetch succeeded, but no coupons were found or the data was malformed.");
        }
        
    } catch (error) {
        console.error("Clipper Error fetching coupons:", error);
    }
};

// --- 3. Coupon Application Logic (NEW/UPDATED) ---
const applyCouponCode = (code) => {
    
    // ** ROBUST SELECTORS FOR COMMON E-COMMERCE SITES (Amazon/Walmart/Generic) **
    const couponInputSelector = 
        'input[name="promotionCode"], input#gift-promo-code, input[type="text"][id*="code"], input[name*="couponCode"]'; 
        
    const applyButtonSelector = 
        'input[name="applyPromoCode"], input[value="Apply"], button:contains("Apply"), button[type="submit"][data-action*="coupon"]'; 

    // Find the elements on the current page
    const inputField = document.querySelector(couponInputSelector);
    const applyButton = document.querySelector(applyButtonSelector);

    if (inputField) {
        // 1. Set the value
        inputField.value = code;
        
        // 2. Dispatch change events to ensure site frameworks detect the input
        inputField.dispatchEvent(new Event('input', { bubbles: true }));
        inputField.dispatchEvent(new Event('change', { bubbles: true }));

        console.log(`Clipper: Input field filled with code: ${code}`);

        // 3. Click the apply button (if found)
        if (applyButton) {
            applyButton.click();
            console.log("Clipper: Apply button clicked!");
        } else {
            console.warn("Clipper: Apply button not found. You may need to click manually.");
        }
        return true; 
    } else {
        console.error("Clipper: Coupon input field not found on this page.");
        return false; 
    }
};


// --- 4. Handle Messages (GET_DOMAIN and APPLY_COUPON) ---
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    // Handler 1: Respond with the domain name
    if (msg.type === "GET_DOMAIN") {
        sendResponse({ domain: window.location.hostname });
        return true; 
    }
    
    // Handler 2: Apply the code requested by the popup
    if (msg.type === "APPLY_COUPON" && msg.code) {
        const success = applyCouponCode(msg.code);
        return true;
    }
});


// Execute the main logic when the content script loads
runClipper();