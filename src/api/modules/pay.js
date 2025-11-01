import request from '../index';

/*================================================================支付渠道*/

//获取支付渠道（支付方式）
export function payment_channel(params) {
    return request({
        url: 'payment/setting/channel',
        method: 'get',
        params
    });
}

//支付渠道开启状态
export function payment_channel_Enable(data) {
    return request({
        url: 'payment/setting/channel/enable',
        method: 'post',
        data
    });
}

export function get_payment_list(params) {
    return request({
        url: 'payment/setting/settle/payment',
        method: 'GET',
        params
    });
}

// =============================================================税&其他费用

// 获取 税&其他费用 相关设置
export function payment_setting_get(params) {
    return request({
        url: 'payment/setting',
        method: 'get',
        params
    });
}

// 保存手续费名
export function payment_transaction_name(data) {
    return request({
        url: 'payment/setting/transaction/name',
        method: 'post',
        data
    });
}

// 密码验证
export function account_pwd_ver(data) {
    return request({
        url: 'merchant/account/ver/pwd',
        method: 'post',
        data
    });
}

// 保存税相关设置
export function payment_tax(data) {
    return request({
        url: 'payment/setting/update/tax',
        method: 'post',
        data
    });
}

// 获取税
export function payment_tax_get(params) {
    return request({
        url: 'payment/setting/tax',
        method: 'get',
        params
    });
}

// 删除税
export function payment_tax_delete(data) {
    return request({
        url: 'payment/setting/delete/tax',
        method: 'post',
        data
    });
}

// 保存小费
export function payment_tip(data) {
    return request({
        url: 'payment/setting/tip',
        method: 'post',
        data
    });
}

// Card tip审核设置开关
export function card_tip_setting(params) {
    return request({
        url: 'merchant/card/tip/enable',
        method: 'post',
        params
    });
}

// Gratuity审核设置开关
export function gratuity_setting(params) {
    return request({
        url: 'merchant/card/gratuity/enable',
        method: 'post',
        params
    });
}

// 查询card Tip和gratuity设置
export function get_gratuity_setting(params) {
    return request({
        url: 'merchant/card/tip/setting',
        method: 'post',
        params
    });
}

// 保存Card tip费率
export function save_card_tip(params) {
    return request({
        url: 'merchant/save/card/tip',
        method: 'post',
        params
    });
}

// saveGratuity
export function save_gratuity(params) {
    return request({
        url: 'merchant/save/gratuity',
        method: 'post',
        params
    });
}

// 保存打包费
export function payment_packfee(data) {
    return request({
        url: 'payment/setting/packfee',
        method: 'post',
        data
    });
}

// 修改税相关联信息 menu/all/tax/update
export function menu_all_tax_update(data) {
    return request({
        url: 'menu/all/tax/update',
        method: 'put',
        data
    });
}

//==============================================================退款设置

// 获取退款功能开关设置
export function payment_refund_get(params) {
    return request({
        url: 'payment/setting/refund',
        method: 'get',
        params
    });
}
// 保存退款功能开关设置
export function payment_refund_post(data) {
    return request({
        url: 'payment/setting/refund',
        method: 'post',
        data
    });
}

// 获取退款原因选项  type:1 订单备注  type：2 退款原因
export function quick_online_post(data) {
    return request({
        url: 'quick/tabs/list',
        method: 'post',
        data
    });
}

// ==============服务费
// 查询服务费设置列表
export function search_service_fee(params) {
    return request({
        url: 'merchant/service/fee/list',
        method: 'get',
        params
    });
}

// 新增服务费设置
export function add_service_set(data) {
    return request({
        url: 'merchant/service/fee/add',
        method: 'post',
        data
    });
}

// 排序服务费
export function sort_service_fee(data) {
    return request({
        url: 'merchant/service/fee/sort',
        method: 'post',
        data
    });
}

// 查询服务费设置
export function get_service_set(params) {
    return request({
        url: 'merchant/service/fee/get',
        method: 'get',
        params
    });
}

// 更新服务费设置
export function edit_service_set(data) {
    return request({
        url: 'merchant/service/fee/update',
        method: 'post',
        data
    });
}

// 删除服务费设置
export function delete_service_set(params) {
    return request({
        url: 'merchant/service/fee/delete',
        method: 'get',
        params
    });
}
//保存商家支付设置( 免税号是否必填)
export function payment_setting_save(data) {
    return request({
        url: 'payment/setting/save',
        method: 'put',
        data
    });
}
//获取商家支付设置详情
export function payment_setting_detail(params) {
    return request({
        url: 'payment/setting/detail',
        method: 'get',
        params
    });
}

// 小费池------

// 创建小费池
export function create_tip_pool(data) {
    return request({
        url: 'merchant/tip/pool/create',
        method: 'post',
        data
    });
}

// 小费池列表
export function tip_pool_list(params) {
    return request({
        url: 'merchant/tip/pool/list',
        method: 'get',
        params
    });
}

// 更新小费池
export function update_tip_pool(data) {
    return request({
        url: 'merchant/tip/pool/update',
        method: 'post',
        data
    });
}

// 获取小费池
export function get_tip_pool(id) {
    return request({
        url: `merchant/tip/pool/${id}`,
        method: 'get'
    });
}

// 获取来源
export function get_tip_pool_resource(params) {
    return request({
        url: 'merchant/tip/pool/merchant/source',
        method: 'get',
        params
    });
}

// 删除小费池
export function delete_tip_pool(id) {
    return request({
        url: `merchant/tip/pool/${id}`,
        method: 'delete'
    });
}

// 小费池排序
export function sort_tip_pool(data) {
    return request({
        url: 'merchant/tip/pool/merchant/sort',
        method: 'post',
        data
    });
}

// 更新小费池状态
export function update_tip_pool_status(id, status) {
    return request({
        url: `merchant/tip/pool/${id}/status`,
        method: 'get',
        params: { status }
    });
}

// 预览小费池
export function get_preview_tip_pool_detail(data) {
    return request({
        url: `merchant/tip/pool/preview`,
        method: 'post',
        data
    });
}
