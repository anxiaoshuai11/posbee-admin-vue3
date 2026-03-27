/**
 *@author: K
 *@date: 2023-04-27 15:47:40
 *@description: 订单状态 、 支付状态
 *@param:
 */

export const orderAllStatus = {
    data() {
        return {
            //订单状态
            orderStatusOPtions: [
                { id: 4, label: this.$t('pendingSettlement'), value: 4 }, // 待结账
                { id: 3, label: this.$t('partSettle'), value: 4, paymentStatuses: 2 }, // 部分结账
                { id: 1, label: this.$t('hasCheckout'), value: 1 }, // 已结账
                { id: 5, label: this.$t('rebates'), value: 4, paymentStatuses: 3 }, // 部分退款
                { id: 2, label: this.$t('closed'), value: 1, paymentStatuses: 4 }, // 已退款
                { id: 10, label: this.$t('cancelled'), value: 10 } // 已作废
            ],
            //订单状态(返回数据)
            returnOrderStatusOPtions: [
                { label: this.$t('pendingSettlement'), value: 4 }, // 待结账
                { label: this.$t('hasCheckout'), value: 1 }, // 已结账
                { label: this.$t('closed'), value: 2 }, // 已退款
                { label: this.$t('cancelled'), value: 10 }, // 已作废
                { label: this.$t('partSettle'), value: -11 }, // 部分结账
                { label: this.$t('rebates'), value: -12 } // 部分退款
            ],
            //就餐方式 (筛选条件)
            diningMethodsOptions: [
                { label: this.$t('dine'), value: 2 }, // 堂食
                { label: this.$t('pickup'), value: 1 }, //自提
                { label: this.$t('walkIn'), value: 11 },
                { label: this.$t('delivery'), value: 12 }
            ],
            //就餐方式 (返回数据)
            returMmealTypeOPtions: [
                { label: this.$t('dine'), value: 2 }, // 堂食
                { label: this.$t('pickup'), value: 1 }, // 门店自提（快餐）
                { label: this.$t('pickup'), value: 4 }, // 门店自提（临时点餐）
                { label: this.$t('pickup'), value: 10 },
                { label: this.$t('walkIn'), value: 11 },
                { label: this.$t('delivery'), value: 12 },
                { label: this.$t('dine'), value: 13 }
            ],
            //支付方式
            payTypeOption: [
                { label: this.$t('bankCard_2'), value: '&_&_Swipe_Bank_Card' },
                { label: this.$t('money'), value: '&_&_Cash' },
                { label: this.$t('free'), value: '&_&_Free' },
                { label: this.$t('other'), value: '&_&_Other' },
                { label: this.$t('multiplePay'), value: '&_&_Combination' },
                { label: this.$t('giftCard'), value: '&_&_Gift_Card' },
                { label: 'Factor4', value: '&_&_Factor4' }
            ],
            //支付方式
            payTypeListOption: [
                { label: this.$t('bankCard_2'), value: '&_&_Swipe_Bank_Card' },
                { label: this.$t('money'), value: '&_&_Cash' },
                { label: this.$t('other'), value: '&_&_Other' },
                { label: this.$t('free'), value: '&_&_Free' },
                { label: this.$t('multiplePay'), value: '&_&_Combination' },
                { label: this.$t('giftCard'), value: '&_&_Gift_Card' },
                { label: 'Factor4', value: '&_&_Factor4' }
            ],
            // 点餐渠道
            orderChanelOptions: [
                { label: 'POS', value: 1 }, // POS
                { label: 'Kiosk', value: 2 } // Kiosk
            ],
            //pos订单税
            posOrderTaxOption: [
                { label: this.$t('salesTax'), value: 6170 },
                { label: this.$t('wineTax'), value: 6171 },
                { label: this.$t('alcoholTax'), value: 6172 },
                { label: this.$t('environmentalTax'), value: 6173 }
            ]
        };
    },
    methods: {
        getOfflinePaymentStatus(item = {}) {
            const status = item.paymentStatus ?? '';
            const normalized = Number(status);
            return Number.isNaN(normalized) ? null : normalized;
        },
        getOfflineOrderDisplayStatus(item = {}, options = {}) {
            const rawStatus = item.showStatus ?? 0;
            const orderStatus = Number(rawStatus);
            const paymentStatus = this.getOfflinePaymentStatus(item);
            if (Number.isNaN(orderStatus)) return null;
            if (orderStatus === 0) return null; //不走正常状态映射 显示 -
            // 取消单统一展示为已作废
            if (orderStatus === 10) return 10; // 已作废
            // 已完成单：保持关闭时按退款状态展示，其余展示已结账
            if (orderStatus === 1) {
                if (paymentStatus === 4) return 2; // 已退款
                return 1; // 已结账
            }
            // 未完成单：根据结账状态映射展示
            if (orderStatus === 4) {
                if (paymentStatus === 2) return -11; // 部分结账
                if (paymentStatus === 3) return -12; // 部分退款
                return 4; // 待结账
            }
            return orderStatus; // 待结账
        },
        shouldHideOfflineAmount(item = {}) {
            // 仅主单数据执行“金额显示-”规则，子单数据不处理
            if (item.__fromSplitApi) return false;
            if (Number(item.showStatus) === 0) return true;
            if (Number(item.showStatus) === 2) return true;
            return Number(item.showStatus) === 10 && Number(item.splitType) > 0;
        },
        getOfflineOrderDisplayLabel(item = {}, options = {}) {
            const displayStatus = this.getOfflineOrderDisplayStatus(item, options);
            if (displayStatus === null) return '-';
            return this.selectDictLabel(this.returnOrderStatusOPtions, displayStatus) || '-';
        }
    }
};
