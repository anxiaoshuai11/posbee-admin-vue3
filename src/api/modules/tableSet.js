import request from '../index';

//= ========表头的设置===============

// 获取表头数据/merchant/list/header
export function get_table_header(params) {
    return request({
        url: 'merchant/list/header',
        method: 'get',
        params
    });
}

/*
保存表头/merchant/list/header
* 服务类型 1-》等位 2-》预约
* */
export function update_table_header(data) {
    return request({
        url: 'merchant/list/header',
        method: 'put',
        data
    });
}
