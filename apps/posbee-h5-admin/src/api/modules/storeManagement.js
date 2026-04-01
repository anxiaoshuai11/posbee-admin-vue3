import request from '../index';
// 获取门店屏幕上传配置（副屏装修和kiosk配置）
export function getStationScreenUpload(params) {
    return request({
        url: 'merchant/station/screen/upload',
        method: 'get',
        params
    });
}

// 保存门店屏幕上传配置（副屏装修和kiosk配置）
export function saveStationScreenUpload(data) {
    return request({
        url: 'merchant/station/screen/upload/save',
        method: 'post',
        data
    });
}
