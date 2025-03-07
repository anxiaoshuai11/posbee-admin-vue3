import request from '../index';

// 获取checkin历史
export function get_checkin_history(data) {
    return request({
        url: `user/checkin/history`,
        method: 'post',
        data
    });
}

// 获取checkinToday
export function get_checkin_today(data) {
    return request({
        url: `user/checkin/today`,
        method: 'post',
        data
    });
}
