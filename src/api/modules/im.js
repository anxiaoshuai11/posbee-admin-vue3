import request from '../index';

// 获取联系人列表
export function getContactList(params) {
    return request({
        url: 'sms/chat/list',
        method: 'get',
        params
    });
}

// 获取聊天记录
export function getChatRecord(data) {
    return request({
        url: 'sms/record',
        method: 'post',
        data
    });
}

// 设为已读
export function setMsgRead(data) {
    return request({
        url: 'sms/read',
        method: 'post',
        data
    });
}

// 发送消息
export function sendMsg(data) {
    return request({
        url: 'sms/send',
        method: 'post',
        data
    });
}

// 发送测试消息
export function sendTestMsg(params) {
    return request({
        url: 'sms/receive',
        method: 'get',
        params
    });
}

// 获取未读总数
export function getUnreadCnt(params) {
    return request({
        url: 'sms/unread',
        method: 'get',
        params
    });
}
