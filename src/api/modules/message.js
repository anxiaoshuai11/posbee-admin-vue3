import request from '../index';
// 获取短链
export function get_short_url(params) {
    return request({
        url: 'common/generate/short/url',
        method: 'get',
        params
    });
}

//获取群发短信列表
export function get_msg_list(params) {
    return request({
        url: `sms/batch/list`,
        method: 'get',
        params
    });
}

//获取群发短信详情
export function get_msg_detail(taskId) {
    return request({
        url: `sms/batch/detail/${taskId}`,
        method: 'get'
    });
}

//新增短信群发
export function add_msg(data) {
    return request({
        url: 'sms/create/batch/task',
        method: 'post',
        data
    });
}

//获取会员范围
export function get_member_ship_Scope(params) {
    return request({
        url: 'user/member/type/num',
        method: 'get',
        params
    });
}

//获取会员类型列表根据type分组
export function get_member_sms_list(params) {
    return request({
        url: 'user/member/sms/list',
        method: 'get',
        params
    });
}

//获取会员范围
export function new_get_member_ship_Scope(url) {
    return request({
        url: `user/member/type/num?${url}`,
        method: 'get'
    });
}

//再次发送
export function send_again(taskId) {
    return request({
        url: `sms/batch/resend/${taskId}`,
        method: 'post'
    });
}

//失败补发
export function fail_send(data) {
    return request({
        url: '',
        method: '',
        data
    });
}

//获取当月群发短信数
export function get_month_send_num(params) {
    return request({
        url: 'sms/batch/month/send/num',
        method: 'get',
        params
    });
}

//获取商家已有标签列表
export function get_merchant_tag_list(params) {
    return request({
        url: '/merchant/tag/list',
        method: 'get',
        params
    });
}

//获取商家已有标签列表
