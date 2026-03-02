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

//获取账号菜单权限列表
export function get_account_menu_permissions(params) {
    return request({
        url: '/merchant/account/menu/permissions',
        method: 'GET',
        params
    });
}

//获取当前用户的角色权限
export function get_account_role(params) {
    return request({
        url: '/merchant/account/role',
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

//保存coupon-setting
export function save_coupon_setting(data) {
    return request({
        url: 'merchant/pos/coupon/setting',
        method: 'POST',
        data
    });
}

//获取考勤列表
export function get_account_clock_list(data) {
    return request({
        url: 'merchant/clock/merchant/account/clock/list/admin',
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
        url: 'merchant/clock/merchant/account/clock/export/new',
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

// 获取打卡休息设置
export function get_break_setting(params) {
    return request({
        url: 'merchant/clock/break/setting/List',
        method: 'get',
        params
    });
}

// 新增或修改打卡休息设置
export function save_break_setting(data) {
    return request({
        url: 'merchant/clock/break/setting/update',
        method: 'post',
        data
    });
}

// 获取成员考勤详情
export function get_attendance_detail(params) {
    return request({
        url: 'merchant/clock/merchant/account/clock/detail/admin',
        method: 'get',
        params
    });
}

// 保存pos菜单跳转规则
export function save_menu_jump_rule(data) {
    return request({
        url: 'merchant/pos/setting',
        method: 'post',
        data
    });
}
