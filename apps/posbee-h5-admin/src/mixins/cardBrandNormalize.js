/**
 * 信用卡品牌归一化（用于订单/报表统一展示）
 */
export const cardBrandNormalize = {
    methods: {
        normalizeCardBrand(cardType) {
            const raw = String(cardType || '').trim();
            if (!raw) {
                return 'UNKNOWN';
            }

            const normalized = raw.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();

            if (/^VISA(\s+(CREDIT|DEBIT))?$/.test(normalized)) {
                return 'VISA';
            }
            if (/^(MC|MASTER|MASTERCARD)$/.test(normalized)) {
                return 'MasterCard';
            }
            if (/^(AMEX|AMERICAN EXPRESS)$/.test(normalized)) {
                return 'AMEX';
            }
            if (/^(DISCOVER|DISC|DC|DISCOVER CREDIT)$/.test(normalized)) {
                return 'Discover';
            }
            if (/^(JCB|JCB CARD|JC|JCB\.)$/.test(normalized)) {
                return 'JCB';
            }
            if (/^(UNIONPAY|CHINA UNIONPAY|CUP|UP|银联)$/.test(normalized)) {
                return 'UnionPay';
            }

            return raw;
        }
    }
};
