import request from '../index';

//= ========表头的设置===============

// 获取表头数据/merchant/list/header
//  1-》等位 2-》预约3->餐品列表 4->在线点餐订单列表 5->退款订单列表 6-> 前台门店 报表订单 7->店内菜单 8->店内LH 9->线上菜单 10->线上LH 11->报表导出 12->pos订单列表 13->员工报表（打印） 14-> 员工报表（导出）
export function get_table_header(params) {
    return request({
        url: 'merchant/list/header',
        method: 'get',
        params
    });
}

/*
保存表头/merchant/list/header
* 服务类型  1-》等位 2-》预约3->餐品列表 4->在线点餐订单列表 5->退款订单列表 6-> 前台门店 报表订单 7->店内菜单 8->店内LH 9->线上菜单 10->线上LH 11->报表导出 12->pos订单列表 13->员工报表（打印） 14-> 员工报表（导出）
* */
export function update_table_header(data) {
    return request({
        url: 'merchant/list/header',
        method: 'put',
        data
    });
}
