/**
*@author: Jarvan
*@date: 2023-07-24 11:39:45
*@description: 打印机相关的字典配置
*@param:
*/

import i18n from '@/libs/i18n'
//小票的标签
export const receiptList = [
    {schemeType: 1, label: '商家联', value: 1, switched: true},
    {schemeType: 1, label: '顾客联', value: 2, switched: false},
    {schemeType: 2, label: '后厨菜单小票', value: 3},
    {schemeType: 3, label: '餐品标签小票', value: 4},
]
//方案名称
export const typeOption = [
    {label: '前台打印方案', value: 1},
    {label: '后厨打印方案', value: 2},
    {label: '标签打印方案', value: 3}
]

//就餐方式
export const diningStyleOption = [
    {label: '自营外卖', value: 2},
    {label: '门店自提', value: 3},
    {label: '车道自提', value: 4}
]
//提示音
export const cueToneOption = [
    {label: '无提示音', value: 0},
    {label: '1声', value: 1},
    {label: '2声', value: 2},
    {label: '3声', value: 3},
]
//打印份数
export const copiesOption = [
    {label: '1份', value: 1},
    {label: '2份', value: 2},
    {label: '3份', value: 3}
]
//字体
export const fontOption = [
    {label: '默认字体', value: 'default'},
]
//页眉（门店信息）
export const storeInfoOptions = [
    {label: '门店LOGO', value: 'logo'},
    {label: '门店名称', value: 'name'},
    {label: '门店地址', value: 'address'},
    {label: '门店电话', value: 'mobile'},
]
//门店信息其他配置
export const merchantOther_1 = [
    {label: '单号', value: 'orderSort'},
    {label: '就餐方式', value: 'orderType'},
    {label: '取餐码', value: 'ticketNum'},
]
//门店信息其他配置
export const merchantOther_2 = [
    {label: '点餐渠道', value: 'channel'},
    {label: '下单时间', value: 'createTime'},
]
//底部留白
export const blankOptions = [
    {label: '不留白', value: 0},
    {label: '1行', value: 1},
    {label: '2行', value: 2},
    {label: '3行', value: 3},
    {label: '4行', value: 4},
    {label: '5行', value: 5},
    {label: '6行', value: 6},
    {label: '7行', value: 7},
    {label: '8行', value: 8},
    {label: '9行', value: 9},
    {label: '10行', value: 10},
]
//联系人信息
export const userOptions = [
    {label: '联系人', value: 'userName'},
    {label: '收货地址', value: 'address'},
    {label: '联系电话', value: 'mobile'},
]
//餐品信息
export const mealOptions = [
    {label: '餐品数量', value: 'quantity'},
    {label: '餐品名称', value: 'mealName'},
    {label: '餐品价格', value: 'mealPrice'},
    {label: '单品备注', value: 'note'},
    {label: '分割线', value: 'partingLine'},
]
//订单信息
export const orderOptions = [
    {label: '订单号', value: 'orderSn'},
    {label: '支付状态', value: 'payStatus'},
    {label: '支付方式', value: 'payType'},
    {label: '订单备注', value: 'orderNote'},
]
//价格信息
export const priceOptions = [
    {label: '积分抵现', value: 'discountAmount'},
    // {label: '优惠券', value: 6},
    // {label: '折扣', value: 7},
    {label: '小计', value: 'smallTotal'},
    {label: '税', value: 'tax'},
    {label: '小费', value: 'tip'},
    {label: '信用卡手续费', value: 'transactionFee'},
    {label: '平台费用', value: 'convFee'},
    {label: '打包费', value: 'boxFee'},
    {label: '配送费', value: 'deliveryFee'},
    {label: '总计', value: 'subTotal'},
]
//订单条形码
export const barCodeOptions = [
    {label: '订单条形码', value: 'barCode'},
]
//餐品价格为0
export const priceOption = [
    {label: '不隐藏餐品', value: true},
    {label: '隐藏餐品', value: false}
]
//标签打印的配置
export const tagTicketOptions = [
    {type: 'merchant', label: '联系人', value: 'userName'},
    {type: 'merchant', label: '联系电话尾号', value: 'userMobileEnd'},
    {type: 'merchant', label: '门店名称', value: 'merchantName'},
    {type: 'merchant', label: '门店电话', value: 'merchantMobile'},
    {type: 'merchant', label: '门店地址', value: 'merchantAddress'},
    {type: 'order', label: '单号', value: 'orderSort'},
    {type: 'order', label: '就餐方式', value: 'orderType'},
    {type: 'order', label: '下单时间', value: 'createTime'},
    {type: 'meal', label: '餐品名称', value: 'mealName'},
    {type: 'meal', label: '餐品价格', value: 'mealPrice'},
    {type: 'meal', label: '餐品备注', value: 'mealNote'},
]
//前台打印尺寸
export const foregroundSizeOptions = [
    {label: "3 1/8'' X 230'"}
]
//后厨打印尺寸
export const kitchenSizeOptions = [
    {label: "3 1/8'' X 230'"}
]
//小票打印
export const tagSizeOptions = [
    {label: "2 1/4'' X 1 1/4''"}
]

