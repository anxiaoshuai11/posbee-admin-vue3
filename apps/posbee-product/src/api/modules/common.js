import request from '@/utils/request'

export function getAwsSts(data) {
    return request({
        url: 'common/sts',
        method: 'POST',
        data
    })
}

export function createDict(data) {
    return request({
        url: 'common/dictionary',
        method: 'POST',
        data
    })
}

export function getDict(params) {
    return request({
        url: 'common/dictionary',
        method: 'GET',
        params
    })
}

export function get_mobile_code(mobile) {
    return request({
        url: `common/mobile/sms/send?mobile=${mobile}`,
        method: 'POST'
    })
}

export function get_email_code(email) {
    return request({
        url: `common/email/send?email=${email}`,
        method: 'POST'
    })
}

export function paymentSetting(params) {
    return request({
        url: 'payment/setting',
        method: 'GET',
        params
    })
}

export function appLog(data) {
    return request({
        url: 'common/app/log',
        method: 'POST',
        data
    })
}

/**
 * 验证验证码
 */
export const commonCheckoutVer = ({ mobile, verifyCode }) => {
    return request({
        url: `common/checkout/ver?mobile=${mobile}&verifyCode=${verifyCode}`,
        method: 'POST'
    })
}

/**
 * 上传图片（已从 uni.uploadFile 迁移为 fetch + FormData）
 * @param {File|Blob} file - 图片文件对象
 * @param {object} formDataFields - 额外的 formData 字段，如 { folder: 'xxx' }
 */
export const commonUpload = (file, formDataFields) => {
    const uploadHost = import.meta.env.DEV ? 'https://dev.api.zbs.fronttab.com/' : 'https://api.posbee.app/'
    const formData = new FormData()
    formData.append('file', file)
    if (formDataFields) {
        Object.keys(formDataFields).forEach((key) => {
            formData.append(key, formDataFields[key])
        })
    }
    return fetch(uploadHost + 'common/upload', {
        method: 'POST',
        body: formData
    }).then((res) => res.json())
}
