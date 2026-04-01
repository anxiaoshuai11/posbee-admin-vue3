import request from '../index';

//= ========预约列表===============
// 获取预约列表
export function get_pre_list(data) {
    return request({
        url: 'reservation/history/list',
        method: 'post',
        data
    });
}
// 添加预约reservation/add
export function add_new_pre(data) {
    return request({
        url: 'reservation/add',
        method: 'post',
        data
    });
}

// 修改预约状态/reservation/status
export function update_reservation_status(data) {
    return request({
        url: 'reservation/status',
        method: 'put',
        data
    });
}
// 发送预约提醒/reservation/sms/remind
export function send_reservation_sms_remind(data) {
    return request({
        url: 'reservation/sms/remind',
        method: 'post',
        data
    });
}
// 获取预约详情/reservation/detail
export function get_reservation_detail(params) {
    return request({
        url: 'reservation/detail',
        method: 'get',
        params
    });
}
// 修改预约详情/reservation
export function update_reservation(data) {
    return request({
        url: 'reservation',
        method: 'put',
        data
    });
}

//= =======基础设置============
// reservation/setting/online/mobile/limit/enablt/{merchantId}每天一个手机号允许预约的次数
export function set_online_mobile_enable(merchantId, data) {
    return request({
        url: `reservation/setting/online/mobile/limit/enablt/${merchantId}`,
        method: 'post',
        data
    });
}

// 获取基础设置/reservation/setting/base/setting
export function get_base_setting(params) {
    return request({
        url: 'reservation/setting/base/setting',
        method: 'get',
        params
    });
}

// 设置门店Pad预约功能开关
export function set_store_pad_enable(data) {
    return request({
        url: `merchant/function`,
        method: 'post',
        data: Object.assign(data, {
            merchantOnlineOrdering: '',
            merchantWaitList: ''
        })
    });
}

// 在线预约开关/reservation/setting/online/enable/{merchantId}
export function set_online_enable(merchantId) {
    return request({
        url: `reservation/setting/online/enable/${merchantId}`,
        method: 'post'
    });
}

// 手机验证码开关/reservation/setting/online/verify/enable/{merchantId}
export function set_online_verify_enable(merchantId) {
    return request({
        url: `reservation/setting/online/verify/enable/${merchantId}`,
        method: 'post'
    });
}

// 备注开关/reservation/setting/online/remark/enable/{merchantId}
export function set_online_remark_enable(merchantId) {
    return request({
        url: `reservation/setting/online/remark/enable/${merchantId}`,
        method: 'post'
    });
}

// 在等位列表页，提前多久展示临近的预约信息/wait/setting/show/reservation/time
export function set_show_reservation_enable(data) {
    return request({
        url: 'wait/setting/show/reservation/time',
        method: 'post',
        data
    });
}

// 每天一个手机号允许预约的次数/reservation/setting/online/mobile/limit
export function set_online_mobile_limit(data) {
    return request({
        url: 'reservation/setting/online/mobile/limit',
        method: 'post',
        data
    });
}

// 预约就餐人数限制/reservation/setting/online/people/limit
export function set_online_people_limit(data) {
    return request({
        url: 'reservation/setting/online/people/limit',
        method: 'post',
        data
    });
}

// 允许提前预约的天数/reservation/setting/online/available/day
export function set_online_available_limit(data) {
    return request({
        url: 'reservation/setting/online/available/day',
        method: 'post',
        data
    });
}

//= ==============SMS信息设置=================

// 获取预约SMS信息页面配置/reservation/setting/sms
export function get_reservation_sms(params) {
    return request({
        url: 'reservation/setting/sms',
        method: 'get',
        params
    });
}

// 预约成功后，自动发送该信息/reservation/setting/confirm/{merchantId}
export function reservation_confirm_enable(merchantId) {
    return request({
        url: `reservation/setting/confirm/${merchantId}`,
        method: 'put'
    });
}

// 预约成功后的确认文案/reservation/setting/confirm/content
export function reservation_confirm_content(data) {
    return request({
        url: 'reservation/setting/confirm/content',
        method: 'put',
        data
    });
}

// 修改预约信息开关/reservation/setting/change/{merchantId}
export function reservation_change_enable(merchantId) {
    return request({
        url: `reservation/setting/change/${merchantId}`,
        method: 'put'
    });
}
// 修改预约信息/reservation/setting/change/content
export function reservation_change_content(data) {
    return request({
        url: 'reservation/setting/change/content',
        method: 'put',
        data
    });
}

// 商家取消预约开关/reservation/setting/admin/cancel/{merchantId}
export function reservation_admin_cancel_enable(merchantId) {
    return request({
        url: `reservation/setting/admin/cancel/${merchantId}`,
        method: 'put'
    });
}

// 商家取消预约短信/reservation/setting/admin/cancel/content
export function reservation_admin_cancel_content(data) {
    return request({
        url: 'reservation/setting/admin/cancel/content',
        method: 'put',
        data
    });
}
// 客户取消发送短信开关/reservation/setting/guest/cancel/{merchantId}
export function reservation_customer_cancel_enable(merchantId) {
    return request({
        url: `reservation/setting/guest/cancel/${merchantId}`,
        method: 'put'
    });
}
// 客户取消发送短信文案/reservation/setting/guest/cancel/content
export function reservation_customer_cancel_content(data) {
    return request({
        url: 'reservation/setting/guest/cancel/content',
        method: 'put',
        data
    });
}

// 商家删除短信开关/reservation/setting/delete/{merchantId}
export function reservation_admin_delete_enable(merchantId) {
    return request({
        url: `reservation/setting/delete/${merchantId}`,
        method: 'put'
    });
}

// 商家删除短信文案/reservation/setting/delete/content
export function reservation_admin_delete_content(data) {
    return request({
        url: 'reservation/setting/delete/content',
        method: 'put',
        data
    });
}

// 已入座，自动发送该信息/reservation/setting/seat/{merchantId}
export function reservation_seated_enable(merchantId) {
    return request({
        url: `reservation/setting/seat/${merchantId}`,
        method: 'put'
    });
}

// 已入座文案/reservation/setting/seat/content
export function reservation_seated_content(data) {
    return request({
        url: 'reservation/setting/seat/content',
        method: 'put',
        data
    });
}

// 入座一段时间后/reservation/setting/feedback/{merchantId}
export function reservation_feedback_enable(merchantId) {
    return request({
        url: `reservation/setting/feedback/${merchantId}`,
        method: 'put'
    });
}

// 入座一段时间后文案/reservation/setting/feedback/content
export function reservation_feedback_content(data) {
    return request({
        url: 'reservation/setting/feedback/content',
        method: 'put',
        data
    });
}

// 自动发送提醒设置/reservation/setting/atuo/remind/content
export function reservation_remind_setting(data) {
    return request({
        url: 'reservation/setting/atuo/remind/content',
        method: 'put',
        data
    });
}

// 预约的时间已到点/reservation/setting/ontime/content
export function reservation_ontime_content(data) {
    return request({
        url: 'reservation/setting/ontime/content',
        method: 'put',
        data
    });
}

// 有回复时，自动发送该信息/reservation/setting/feedback/second/content/
export function reservation_feedback_second_content(data) {
    return request({
        url: 'reservation/setting/feedback/second/content',
        method: 'put',
        data
    });
}

// 修改备注/reservation/remark
export function reservation_update_remark(data) {
    return request({
        url: 'reservation/remark',
        method: 'put',
        data
    });
}
