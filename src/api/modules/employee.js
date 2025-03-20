import request from '../index';

//获取用户列表
export function get_user_list(params) {
    return request({
        url: '/merchant/account/employee/list',
        method: 'GET',
        params
    });
}

//获取用户详情
export function get_user_detail(params) {
    return request({
        url: '/merchant/account/employee/info',
        method: 'GET',
        params
    });
}

//新增用户信息
export function add_user(data) {
    return request({
        url: '/merchant/account/employee/add',
        method: 'POST',
        data
    });
}

//修改用户信息
export function edit_user(data) {
    return request({
        url: '/merchant/account/employee/update',
        method: 'POST',
        data
    });
}

//删除用户信息
export function delete_user(data) {
    return request({
        url: '/merchant/account/employee/del',
        method: 'POST',
        data
    });
}

//重新发送邀请短信
export function send_msg(params) {
    return request({
        url: '/merchant/account/employee/sms/invite',
        method: 'GET',
        params
    });
}

//通过sign获取信息
export function sign_to_message(params) {
    return request({
        url: 'merchant/account/invite/info',
        method: 'GET',
        params
    });
}

//获取角色列表
export function get_role_list(params) {
    return request({
        url: '/merchant/account/role/list',
        method: 'GET',
        params
    });
}

//获取pin值
export function get_pin_value(params) {
    return request({
        url: 'merchant/pos/setting',
        method: 'GET',
        params
    });
}

//获取考勤列表
export function get_account_clock_list(data) {
    return request({
        url: 'merchant/account/clock/list',
        method: 'POST',
        data
    });
}

//考勤添加
export function clock_add(data) {
    return request({
        url: 'merchant/account/clock/add',
        method: 'POST',
        data
    });
}

//考勤修改
export function clock_edit(data) {
    return request({
        url: 'merchant/account/clock/mod',
        method: 'POST',
        data
    });
}

//考勤删除
export function clock_del(data) {
    return request({
        url: 'merchant/account/clock/del',
        method: 'POST',
        data
    });
}

//考勤导出
export function clock_export(data) {
    return request({
        url: 'merchant/account/clock/export',
        method: 'POST',
        responseType: 'blob',
        data
    });
}

// 读取打卡是否忽略未完成订单
export function get_clockout_setting(merchantId) {
    return request({
        url: 'merchant/pos/setting/clock',
        method: 'get',
        params: { merchantId }
    });
}

// 设置打卡是否忽略未完成订单
export function set_clockout_setting(data) {
    return request({
        url: 'merchant/pos/setting/clock',
        method: 'POST',
        params: data
    });
}
