import request from '../index';

// 密码登录
export function pwd_login(data) {
    return request({
        url: 'merchant/account/login',
        method: 'post',
        data
    });
}

// 验证码登录
export function validate_code_login(data) {
    return request({
        url: 'merchant/account/sms/login',
        method: 'post',
        data
    });
}

// 用户注册
export function user_register(data) {
    return request({
        url: 'merchant/account/reg',
        method: 'post',
        data
    });
}

// 重置密码
export function reset_pwd(data) {
    return request({
        url: 'merchant/account/reset',
        method: 'post',
        data
    });
}

// 发送登录验证码
export function send_login_validate_code(params) {
    return request({
        url: 'merchant/account/sms/log/send',
        method: 'get',
        params
    });
}

// 发送注册验证码
export function send_register_validate_code(params) {
    return request({
        url: 'merchant/account/sms/reg/send',
        method: 'get',
        params
    });
}
// 发送重置密码验证码
export function send_reset_pwd_validate_code(params) {
    return request({
        url: 'merchant/account/send/reset',
        method: 'get',
        params
    });
}

// 检查是否有密码（判断是否首次登录）
export function check_has_password(params) {
    return request({
        url: 'merchant/account/has/password',
        method: 'get',
        params
    });
}

// 设置密码
export function set_password(data) {
    return request({
        url: 'merchant/account/set/password',
        method: 'post',
        data
    });
}

// 获取visitTimes、GET /user/checkin/detail
export function get_visit_time_list(params) {
    return request({
        url: 'user/checkin/detail',
        method: 'get',
        params
    });
}

// 批量发送短信POST /sms/send/batch
export function batch_send(data) {
    return request({
        url: 'sms/send/batch',
        method: 'post',
        data
    });
}

//获取当前的账号信息/merchant/account/detail
export function get_account_detail() {
    return request({
        url: 'merchant/account/detail',
        method: 'post'
    });
}

//新增角色
export function add_role(data) {
    return request({
        url: 'merchant/account/role/create',
        method: 'post',
        data
    });
}

//删除角色
export function del_role(data) {
    return request({
        url: `merchant/account/role/delete/${data}`,
        method: 'post'
    });
}

//检查角色名字重复
export function check_role_name(params) {
    return request({
        url: `merchant/account/role/name/valid`,
        method: 'get',
        params
    });
}

//获取用户积分列表
export function get_point_user_list(params) {
    return request({
        url: `/point/group/list`,
        method: 'get',
        params
    });
}

//批量编辑用户标签
export function batch_edit_user_tag(data) {
    return request({
        url: '/user/update/tag/batch',
        method: 'post',
        data
    });
}
