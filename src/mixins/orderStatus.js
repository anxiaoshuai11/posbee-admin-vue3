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
                { label: this.$t('allStates'), value: '' }, // 全部
                { label: this.$t('pendingOrder'), value: '1' }, // 待接单
                { label: this.$t('receiveOrder'), value: '2' }, // 已接单
                { label: this.$t('bebooked'), value: '3' }, // 已预定
                { label: this.$t('inProduct'), value: '4' }, // 制作中
                { label: this.$t('waitMeal'), value: '5' }, // 待取餐
                { label: this.$t('delivered'), value: '6' }, // 已取餐
                { label: this.$t('closed'), value: '7' }, // 已关闭  改为 已退款
                { label: this.$t('completed'), value: '8' }, // 已完成
                { label: this.$t('cancelled'), value: '9' }, // 已取消
                { label: this.$t('inhand'), value: '10' } // 处理中
            ],
            // 在线订单查询的订单状态  已取消 英文翻译不同
            selectOrderStatusOptions: [
                { label: this.$t('allStates'), value: '' }, // 全部
                { label: this.$t('pendingOrder'), value: '1' }, // 待接单
                { label: this.$t('receiveOrder'), value: '2' }, // 已接单
                { label: this.$t('bebooked'), value: '3' }, // 已预定
                { label: this.$t('inProduct'), value: '4' }, // 制作中
                { label: this.$t('waitMeal'), value: '5' }, // 待取餐
                { label: this.$t('delivered'), value: '6' }, // 已取餐
                { label: this.$t('closed'), value: '7' }, // 已关闭 改为 已退款
                { label: this.$t('completed'), value: '8' }, // 已完成
                { label: this.$t('cancelledSelect'), value: '9' }, // 已取消
                { label: this.$t('inhand'), value: '10' } // 处理中
            ],
            //支付方式
            payTypeOption: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('money'), value: '1' },
                { label: this.$t('cardPoint'), value: '2' },
                { label: 'Apple Pay', value: '6' },
                { label: this.$t('multiplePay'), value: '11' },
                { label: this.$t('bankCard_2'), value: '12' },
                { label: this.$t('other'), value: '13' },
                { label: 'Factor4', value: '15' }
            ],
            //POS端的支付方式
            posPayTypeOption: [
                { label: this.$t('money'), value: '21' },
                { label: this.$t('other'), value: '24' },
                { label: this.$t('bankCard_2'), value: '26' },
                { label: this.$t('free'), value: '27' },
                { label: this.$t('giftCard'), value: '28' },
                { label: 'Factor4', value: '35' }
            ],
            //POS端的退款方式
            posRefundTypeOption: [
                { label: this.$t('money'), value: '1' },
                { label: this.$t('other'), value: '4' },
                { label: this.$t('bankCard_2'), value: '6' },
                { label: this.$t('free'), value: '7' },
                { label: this.$t('giftCard'), value: '8' }
            ],
            //支付状态
            payStatusOptions: [
                { label: this.$t('allStates'), value: '' },
                { label: this.$t('unpaid'), value: '1' },
                { label: this.$t('paid'), value: '2' },
                { label: this.$t('partSettle'), value: '7' },
                { label: this.$t('refunding'), value: '3' },
                { label: this.$t('rebates'), value: '4' },
                { label: this.$t('fullRefund'), value: '5' },
                { label: this.$t('refundFailed'), value: '6' }
            ],
            //就餐方式 (筛选条件)
            mealTypeOPtions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('dine'), value: '1,7,14' }, // 堂食
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' }, // 车道自提
                { label: this.$t('walkIn'), value: '5' } // 来取
            ],
            //就餐方式 (返回数据)
            returMealTypeOPtions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('dine'), value: '1' }, // 堂食
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' }, // 车道自提
                { label: this.$t('walkIn'), value: '5' }, // 来取
                { label: this.$t('dine'), value: '7' }, // 堂食
                { label: this.$t('dine'), value: '14' } // 堂食
            ],
            newMealTypeOptions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('dine'), value: '1' }, // 堂食
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' }, // 车道自提
                { label: this.$t('dine'), value: '7' }, // 堂食
                { label: this.$t('walkIn'), value: '12' } // 来取
            ],
            //退款状态
            refundOPtions: [
                { label: this.$t('rebates'), value: '1' },
                { label: this.$t('fullRefund'), value: '2' },
                { label: this.$t('refundFailed'), value: '3' },
                { label: this.$t('canceled'), value: '4' }
            ],
            // 点餐渠道
            orderChanelOptions: [
                { label: this.$t('onlineOrder'), value: '1' }, // 在线点餐
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' } // 车道自提
            ],
            // 渠道
            channelOptions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('onlineOrder'), value: '0' },
                { label: this.$t('underLineOrder'), value: '1' }
            ]
        };
    }
};
