import request from '../index';

// 获取checkin历史
export function getCheckinHistory(data) {
    return request({
        url: `user/checkin/history`,
        method: 'post',
        data
    });
}

// 获取checkinToday
export function getCheckinToday(data) {
    return request({
        url: `user/checkin/today`,
        method: 'post',
        data
    });
}
