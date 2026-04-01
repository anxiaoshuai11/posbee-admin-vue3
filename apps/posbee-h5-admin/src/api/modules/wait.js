import request from '../index';

// 获取等位的
export function get_wait_list(params) {
    return request({
        url: 'wait/status/list/total',
        method: 'get',
        params
    });
}

// 获取搜索的下拉框/common/dictionary
// 加入类型：WAITLIST_JOIN_TYPE
// 等位状态：WAITLIST_STATUS
// 预约的订单状态：RESERVATION_STATUS
// 等位页的选项APPLICABLE_CHANNEL
export function get_common_dictionary(params) {
    return request({
        url: 'common/dictionary',
        method: 'get',
        params
    });
}
// 获取基础设置页信息（online等位开关，人数限制，营业时间等）/wait/setting/setting
export function get_wait_base_setting(params) {
    return request({
        url: 'wait/setting/setting',
        method: 'get',
        params
    });
}

// 设置门店Pad等位功能开关
export function set_wait_store_pad_open(data) {
    return request({
        url: `merchant/function`,
        method: 'post',
        data: Object.assign(data, {
            merchantOnlineOrdering: '',
            merchantReservation: ''
        })
    });
}

// 设置在线等位开关状态/wait/setting/online
export function set_wait_online_open(data) {
    return request({
        url: 'wait/setting/online',
        method: 'post',
        data
    });
}

// 设置在线人数限制 /wait/setting/remind/people/limit
export function set_people_limit(data) {
    return request({
        url: 'wait/setting/remind/people/limit',
        method: 'post',
        data
    });
}

// 获取计时器选项/wait/setting/timer
export function get_wait_timer(params) {
    return request({
        url: 'wait/setting/timer',
        method: 'get',
        params
    });
}

// 设置计时器选项/wait/setting/timer
export function set_wait_timer(data) {
    return request({
        url: 'wait/setting/timer',
        method: 'post',
        data
    });
}

// 保存设置营业时间 /merchant/business
export function merchant_business(data) {
    return request({
        url: 'merchant/business',
        method: 'put',
        data
    });
}
// 新增等位页面选项/merchant/options
export function add_merchant_options(data) {
    return request({
        url: 'merchant/options',
        method: 'post',
        data
    });
}
// 获取商家选项列表信息/merchant/options/list
export function merchant_options_list(data) {
    return request({
        url: 'merchant/options/list',
        method: 'post',
        data
    });
}

// 获取选项信息详情/merchant/options/detail/{optionId}
export function merchant_options_detail(optionId) {
    return request({
        url: `merchant/options/detail/${optionId}`,
        method: 'post'
    });
}

// 修改选项信息/merchant/options
export function edit_options_options(data) {
    return request({
        url: 'merchant/options',
        method: 'put',
        data
    });
}

// 排序商家选项信息列表/merchant/options/sort
export function merchant_options_sort(data) {
    return request({
        url: 'merchant/options/sort',
        method: 'put',
        data
    });
}

// 删除商家选项信息列表/merchant/options/{optionId}
export function delete_options(optionId) {
    return request({
        url: `merchant/options/${optionId}`,
        method: 'delete'
    });
}

//= =======SMS信息设置================

// 获取系统发送短息内容 /wait/sms/invite
export function all_wait_sms(params) {
    return request({
        url: 'wait/sms/invite',
        method: 'get',
        params
    });
}

// 邀请短信开启/wait/sms/invite/enable/{merchantId}
export function wait_sms_invite(merchantId) {
    return request({
        url: `wait/sms/invite/enable/${merchantId}`,
        method: 'put'
    });
}
// 邀请短信文案/wait/sms/invite/content/{merchantId}
export function wait_sms_invite_content(data) {
    return request({
        url: `wait/sms/invite/content/${data.merchantId}`,
        method: 'put',
        data
    });
}

// 过号短信开启/wait/sms/noshow/enable/{merchantId}
export function wait_sms_noshow(merchantId) {
    return request({
        url: `wait/sms/noshow/enable/${merchantId}`,
        method: 'put'
    });
}

//到号时提醒客户就餐
export function wait_sms_content_update(data) {
    return request({
        url: `wait/sms/content/update`,
        method: 'POST',
        data
    });
}

// 过号短信文案/wait/sms/noshow/content
export function wait_sms_noshow_content(data) {
    return request({
        url: 'wait/sms/noshow/content',
        method: 'put',
        data
    });
}
// 客户取消等位订单开关/wait/sms/left/enable/{merchantId}
export function wait_sms_leave_enable(merchantId) {
    return request({
        url: `wait/sms/left/enable/${merchantId}`,
        method: 'put'
    });
}

// 客户取消等位短信/wait/sms/left/content
export function wait_sms_leave_content(data) {
    return request({
        url: 'wait/sms/left/content',
        method: 'put',
        data
    });
}
// 商家删除等位订单开关/wait/sms/admin/cancel/enable/{merchantId}
export function wait_sms_admin_cancel_enable(merchantId) {
    return request({
        url: `wait/sms/admin/cancel/enable/${merchantId}`,
        method: 'put'
    });
}
// 商家删除等位文案/wait/sms/admin/cancel/content
export function wait_sms_admin_cancel_content(data) {
    return request({
        url: 'wait/sms/admin/cancel/content',
        method: 'put',
        data
    });
}

// 已签到，自动发送该信息开关/wait/sms/checkin/enable/{merchantId}
export function wait_sms_checkin_enable(merchantId) {
    return request({
        url: `wait/sms/checkin/enable/${merchantId}`,
        method: 'put'
    });
}

// 已签到，自动发送该信息文案/wait/sms/checkin/content
export function wait_sms_checkin_content(data) {
    return request({
        url: 'wait/sms/checkin/content',
        method: 'put',
        data
    });
}

// 已入座，自动发送该信息开关/wait/sms/seat/{merchantId}
export function wait_sms_seat_enable(merchantId) {
    return request({
        url: `wait/sms/seat/${merchantId}`,
        method: 'put'
    });
}

// 已入座，自动发送该信息开关/wait/sms/seat/content
export function wait_sms_seat_content(data) {
    return request({
        url: 'wait/sms/seat/content',
        method: 'put',
        data
    });
}
// 入座一段时间后，自动发送该信息开关 /wait/sms/feedback/{merchantId}
export function wait_sms_feedback_enable(merchantId) {
    return request({
        url: `wait/sms/feedback/${merchantId}`,
        method: 'put'
    });
}

// 入座一段时间后，自动发送该信息文案/wait/sms/feedback/content
export function wait_sms_feedback_content(data) {
    return request({
        url: 'wait/sms/feedback/content',
        method: 'put',
        data
    });
}

// 有回复时，自动发送该信息/wait/sms/feedback/second/content
export function wait_sms_feedback_second_content(data) {
    return request({
        url: 'wait/sms/feedback/second/content',
        method: 'put',
        data
    });
}

//= =======手动发送短信设置================

// 获取手动发送短信设置/wait/sms/notice
export function wait_sms_notice(params) {
    return request({
        url: 'wait/sms/notice',
        method: 'get',
        params
    });
}

// 设置餐桌剩余n桌提示 /wait/setting/remind/table
export function wait_remind_table(data) {
    return request({
        url: 'wait/setting/remind/table',
        method: 'post',
        data
    });
}

// 自动过号（没有回复）/wait/setting/remind/expire/noreply
export function wait_remind_expire_noreply(data) {
    return request({
        url: 'wait/setting/remind/expire/noreply',
        method: 'post',
        data
    });
}

// 自动过号（回复后）/wait/setting/remind/expire/checkin
export function wait_remind_expire_reply(data) {
    return request({
        url: 'wait/setting/remind/expire/checkin',
        method: 'post',
        data
    });
}

// 设置通知button /wait/setting/option/notice
export function set_notice_button(data) {
    return request({
        url: 'wait/setting/option/notice',
        method: 'post',
        data
    });
}

// 设置时间提醒/wait/setting/option/remind
export function wait_option_remind(data) {
    return request({
        url: 'wait/setting/option/remind',
        method: 'post',
        data
    });
}

// 选择时间选项，将发送消息提醒客户餐桌还需要多长时间准备 /wait/sms/remind/time
export function wait_remind_time(data) {
    return request({
        url: 'wait/sms/remind/time',
        method: 'put',
        data
    });
}

// 餐桌准备就绪-单向短信，发送该消息/wait/sms/one/way
export function wait_sms_one_way(data) {
    return request({
        url: 'wait/sms/one/way',
        method: 'put',
        data
    });
}

// 餐桌准备就绪-双向消息，发送该消息/wait/sms/two/way
export function wait_sms_two_way(data) {
    return request({
        url: 'wait/sms/two/way',
        method: 'put',
        data
    });
}

// -客户回复确认（点击1），发送该消息-/wait/sms/two/confirm
export function wait_sms_two_confirm(data) {
    return request({
        url: 'wait/sms/two/confirm',
        method: 'put',
        data
    });
}
// 客户回复取消（点击0），发送该消息/wait/sms/two/confirm
export function wait_sms_two_cancel(data) {
    return request({
        url: 'wait/sms/two/cancel',
        method: 'put',
        data
    });
}

// 餐桌准备需要更多时间，发送该消息/wait/sms/more/time
export function wait_sms_more_time(data) {
    return request({
        url: 'wait/sms/more/time',
        method: 'put',
        data
    });
}

// 设置桌号类型 /wait/setting/party
export function wait_setting_party(data) {
    return request({
        url: 'wait/setting/party',
        method: 'post',
        data
    });
}

// 获取桌号类型 /wait/setting/party
export function get_wait_setting_party(params) {
    return request({
        url: 'wait/setting/party',
        method: 'get',
        params
    });
}

// 获取等位详情wait/merchant/detail
export function get_wait_detail(params) {
    return request({
        url: 'wait/merchant/detail',
        method: 'get',
        params
    });
}

// 编辑等位的备注/wait/remark
export function update_wait_remark(data) {
    return request({
        url: 'wait/remark',
        method: 'put',
        data
    });
}

// 设置等位的状态/wait/status
export function update_wait_status(data) {
    return request({
        url: 'wait/status',
        method: 'put',
        data
    });
}

// 获取计时器设置/wait/setting/timer
export function get_setting_timer(params) {
    return request({
        url: 'wait/setting/timer',
        method: 'GET',
        params,
        debug: false
    });
}
// 重新计时/wait/timer
export function wait_timer_again(data) {
    return request({
        url: 'wait/timer',
        method: 'PUT',
        data
    });
}

//保存切换模式时需要登录开关
export function wait_model_enable_setting(data) {
    return request({
        url: 'merchant/model/enable/setting',
        method: 'PUT',
        data
    });
}
