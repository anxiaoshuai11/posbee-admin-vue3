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
                { label: this.$t('hasCheckout'), value: 1 }, // 已结账
                { label: this.$t('charged'), value: 2 }, // 已退单
                { label: this.$t('closed'), value: 3 }, // 已关闭
                { label: this.$t('pendingSettlement'), value: 4 }, // 待结账
                // { label: this.$t('未下单'), value: 5 },       // 未下单
                { label: this.$t('cancelled'), value: 10 } // 已取消
            ],
            //订单状态(返回数据)
            returnOrderStatusOPtions: [
                { label: this.$t('-'), value: 0 }, // 多余状态
                { label: this.$t('hasCheckout'), value: 1 }, // 已结账
                { label: this.$t('charged'), value: 2 }, // 已退单
                { label: this.$t('closed'), value: 3 }, // 已关闭
                { label: this.$t('pendingSettlement'), value: 4 }, // 待结账
                // { label: this.$t('未下单'), value: 5 },       // 未下单
                { label: this.$t('cancelled'), value: 10 } // 已取消
            ],
            //就餐方式 (筛选条件)
            mealTypeOPtions: [
                { label: this.$t('pickup'), value: 1 },
                { label: this.$t('dine'), value: 2 }, // 堂食
                { label: 'Pick Up', value: 10 },
                { label: 'Walk In', value: 11 },
                { label: 'Delivery', value: 12 }
            ],
            //就餐方式 (返回数据)
            returMmealTypeOPtions: [
                { label: this.$t('pickup'), value: 1 }, // 门店自提（快餐）
                { label: this.$t('dine'), value: 2 }, // 堂食
                { label: this.$t('pickup'), value: 4 }, // 门店自提（临时点餐）
                { label: 'Pick Up', value: 10 },
                { label: 'Walk In', value: 11 },
                { label: 'Delivery', value: 12 }
            ],
            //支付方式
            payTypeOption: [
                { label: this.$t('bankCard'), value: '&_&_Swipe_Bank_Card' },
                { label: this.$t('intelligentPOS'), value: '&_&_Smart_POS' },
                { label: this.$t('money'), value: '&_&_Cash' },
                { label: this.$t('balance'), value: '&_&_Pay_With_Balance' },
                { label: this.$t('other'), value: '&_&_Other' }
            ],
            // 点餐渠道
            orderChanelOptions: [
                { label: 'POS', value: 1 }, // POS
                { label: 'Kiosk', value: 2 } // Kiosk
            ]
        };
    }
};
