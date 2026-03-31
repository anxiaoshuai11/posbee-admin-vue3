import request from '../index';

// 获取oss临时密钥
export function get_aws_sts(data) {
    return request({
        url: 'common/sts',
        method: 'post',
        data
    });
}

// 插入字典
export function create_dict(data) {
    return request({
        url: 'common/dictionary',
        method: 'post',
        data
    });
}

// 插入字典
export function get_dict(params) {
    return request({
        url: 'common/dictionary',
        method: 'get',
        params
    });
}

// 菜单识别
export function get_OCR_result(data) {
    return request({
        url: 'common/orc',
        method: 'post',
        data
    });
}

// 新增导出excel次数
export function add_export_number() {
    return request({
        url: 'common/ocr/num/increment',
        method: 'get'
    });
}

// 查询已导出excel次数
export function get_export_number() {
    return request({
        url: 'common/ocr/num/get',
        method: 'get'
    });
}

// 获取短链接
export function get_generate_short_link(params) {
    return request({
        url: 'common/generate/short/url',
        method: 'get',
        params
    });
}
//判断时间戳对应，在某个时区是否在夏令时
export function common_dst_check(params) {
    return request({
        url: `common/dst/check`,
        method: 'get',
        params
    });
}

// 根据经纬度获取时区信息（后端代理 Google Time Zone API）
export function get_timezone_by_location(params) {
    return request({
        url: 'googleapis/map/timezone',
        method: 'get',
        params
    });
}
