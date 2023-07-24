/**
*@author: Jarvan
*@date: 2023-07-24 11:39:45
*@description: 打印机相关的字典配置
*@param:
*/

import i18n from '@/libs/i18n'
//小票的标签
export const receiptList = [
    {schemeType: 1, label: '商家联', value: 1, checked: false},
    {schemeType: 1, label: '顾客联', value: 2, checked: false},
    {schemeType: 2, label: '后厨菜单小票', value: 3},
    {schemeType: 3, label: '餐品标签小票', value: 4},
]
//方案名称
export const typeOption = [
    {label: '前台打印方案', value: 1},
    {label: '后厨打印方案', value: 2},
    {label: '标签打印方案', value: 3}
]

//方案类型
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
    {label: '字体1', value: 1},
    {label: '字体2', value: 2},
    {label: '字体3', value: 3}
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
    {label: '就餐方式', value: 'eatingWay'},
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
