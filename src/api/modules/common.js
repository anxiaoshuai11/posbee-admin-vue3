import request from '../index';

// 获取oss临时密钥
export function getAwsSts(data) {
    return request({
        url: 'common/sts',
        method: 'post',
        data
    });
}

// 插入字典
export function createDict(data) {
    return request({
        url: 'common/dictionary',
        method: 'post',
        data
    });
}

// 插入字典
export function getDict(params) {
    return request({
        url: 'common/dictionary',
        method: 'get',
        params
    });
}

// 菜单识别
export function getOCRResult(data) {
    return request({
        url: 'common/orc',
        method: 'post',
        data
    });
}

// 新增导出excel次数
export function addExportNumber() {
    return request({
        url: 'common/ocr/num/increment',
        method: 'get'
    });
}

// 查询已导出excel次数
export function getExportNumber() {
    return request({
        url: 'common/ocr/num/get',
        method: 'get'
    });
}

// 获取短链接
export function getGenerateShortLink(params) {
    return request({
        url: 'common/generate/short/url',
        method: 'get',
        params
    });
}
