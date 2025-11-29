import request from '../index';

// 邮件列表
export function email_batch_record_list(data) {
    return request({
        url: 'merchant/marketing/email/batch/record/list/page',
        method: 'post',
        data
    });
}
//邮件群发统计
export function email_batch_statistics(params) {
    return request({
        url: 'merchant/marketing/email/batch/statistics',
        method: 'get',
        params
    });
}
// 邮件详情
export function email_record_details(params) {
    return request({
        url: 'merchant/marketing/email/batch/record/detail',
        method: 'get',
        params
    });
}
//获取更多详情
export function record_more_details(params) {
    return request({
        url: 'merchant/marketing/email/batch/record/more/detail',
        method: 'get',
        params
    });
}
//取消预约发送
export function email_batch_cancel_send(batchId) {
    return request({
        url: `merchant/marketing/email/batch/cancel/send?batchId=${batchId}`,
        method: 'post'
    });
}
//邮件批量发送设置
export function email_batch_send_setting(data) {
    return request({
        url: 'merchant/marketing/email/batch/setting',
        method: 'post',
        data
    });
}
//获取邮件批量设置详情
export function email_batch_setting_detail(params) {
    return request({
        url: 'merchant/marketing/email/batch/setting/detail',
        method: 'get',
        params
    });
}
//草稿定时保存到redis
export function email_batch_draft_save(data) {
    return request({
        url: 'merchant/marketing/email/batch/draft/save/redis',
        method: 'post',
        data
    });
}
//草稿获取
export function email_batch_draft_get(id) {
    return request({
        url: `merchant/marketing/email/batch/draft/get?id=${id}`,
        method: 'post'
    });
}
//删除草稿
export function email_batch_draft_delete(params) {
    return request({
        url: `merchant/marketing/email/batch/draft/delete`,
        method: 'delete',
        params
    });
}
//立即发送邮件
export function email_batch_send_save(data) {
    return request({
        url: 'merchant/marketing/email/batch/send/save',
        method: 'post',
        data
    });
}
//发送测试邮件
export function email_batch_send_test(data) {
    return request({
        url: 'merchant/marketing/email/batch/test/send',
        method: 'post',
        data
    });
}
//获取会员类型列表根据type分组
export function get_member_email_list(params) {
    return request({
        url: 'user/member/email/list',
        method: 'get',
        params
    });
}
