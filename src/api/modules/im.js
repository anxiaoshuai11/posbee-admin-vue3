import request from '../index';

// 获取联系人列表
export function get_contact_list(params) {
    return request({
        url: 'sms/chat/list',
        method: 'get',
        params
    });
}

// 获取聊天记录
export function get_chat_record(data) {
    return request({
        url: 'sms/record',
        method: 'post',
        data
    });
}

// 设为已读
export function set_msg_read(data) {
    return request({
        url: 'sms/read',
        method: 'post',
        data
    });
}

// 发送消息
export function send_im_msg(data) {
    return request({
        url: 'sms/send',
        method: 'post',
        data
    });
}

// 发送测试消息
export function send_test_msg(params) {
    return request({
        url: 'sms/receive',
        method: 'get',
        params
    });
}

// 获取未读总数
export function get_unread_cnt(params) {
    return request({
        url: 'sms/unread',
        method: 'get',
        params
    });
}
