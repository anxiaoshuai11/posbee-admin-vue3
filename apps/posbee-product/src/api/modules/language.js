import request from '@/utils/request'

/**
 * 获取线上商家语言列表
 */
export const languageOnlineList = (merchantId) => {
    return request({
        url: `language/online/list/${merchantId}`,
        method: 'POST'
    })
}

/**
 * 获取菜单预览商家语言列表
 */
export const languageMenuPreviewList = (merchantId) => {
    return request({
        url: `language/list/${merchantId}`,
        method: 'POST'
    })
}

/**
 * 获取就餐方式-多语言
 */
export const languageDetailDingStyle = (merchantId) => {
    return request({
        url: `language/detail/ding/style/${merchantId}`,
        method: 'POST'
    })
}
