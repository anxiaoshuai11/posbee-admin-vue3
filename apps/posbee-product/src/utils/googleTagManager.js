const MEASUREMENT_MAP = {
    'dev.zbs.': 'G-PTS038F8DD',
    'test.zbs.': 'G-DED0WF4123',
    'pre.zbs.': 'G-9FTFVYPFX0',
    'prod.zbs.': 'G-W411HRN6ZJ',
    'fronteats.com': 'G-W411HRN6ZJ'
};

window.dataLayer = window.dataLayer || [];
window.gtag = function () {
    dataLayer.push(arguments);
};
export function initGoogleTagManager() {
    const hostname = window.location.hostname;
    let MEASUREMENT_ID = Object.entries(MEASUREMENT_MAP).find(([key]) => hostname.includes(key))?.[1] || '';
    if (MEASUREMENT_ID) {
        window.localStorage.setItem('MEASUREMENT_ID', MEASUREMENT_ID);
        const script = document.createElement('script');
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
        document.head.appendChild(script);
    }
}
