import request from '../index';

// 获取FeedbackList
export function get_feedback_list(params) {
    return request({
        url: 'feedback/list',
        method: 'get',
        params
    });
}
