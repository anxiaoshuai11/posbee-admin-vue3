
export function tagTicket() {
    return {
        other: {
            font: 'default',
            slider_all: 50,
        },
        merchant: {
            type: 'merchant',
            merchantName: true,
            userMobileEnd: true,
            userName: true,
            merchantMobile: true,
            merchantAddress: true,
            size_1_0: 14,
            size_2_0: 16,
            default_size_1_0: 14,
            default_size_2_0: 16,
            slider_0: 50
        },
        order: {
            type: 'order',
            orderSort: true,
            orderType: true,
            createTime: true,
            size_1_0: 14,
            default_size_1_0: 14,
            slider_0: 50
        },
        meal: {
            type: 'meal',
            mealName: true,
            mealPrice: true,
            mealNote: true,
            size_1_0: 14,
            default_size_1_0: 14,
            slider_0: 50,
        }
    }
}
