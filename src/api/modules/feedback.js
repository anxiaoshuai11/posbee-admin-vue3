import request from '../index';

// 获取FeedbackList
export function getFeedbackList(params) {
    return request({
        url: 'feedback/list',
        method: 'get',
        params
    });
}
