/**
 * Google Ads - 仅加载 Google 代码并 config(TAG_ID)
 * 对应官方文档：https://support.google.com/google-ads/answer/7548399
 */

/** 需要加载 Google Ads 的门店：mid -> TAG_ID（即 conversionId，如 AW-17914500581） */
export const GOOGLE_ADS_MERCHANT_CONFIG = {
    346455: 'AW-17914500581',
    964990: 'AW-17796326299',
    637389: 'AW-17832315881'
};

const loadedIds = new Set();

/**
 * 初始化 Google Ads（仅当 mid 在配置中时加载并 config）
 * @param {string} mid - 门店 mid
 */
export function initGoogleAds(mid) {
    if (!mid) {
        return;
    }
    const tagId = GOOGLE_ADS_MERCHANT_CONFIG[mid];
    if (!tagId || loadedIds.has(tagId)) {
        return;
    }

    loadedIds.add(tagId);
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.appendChild(script);
    script.onload = function () {
        window.gtag('js', new Date());
        window.gtag('config', tagId);
    };
}
