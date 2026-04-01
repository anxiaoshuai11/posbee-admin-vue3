import request from '@/utils/request'

export const updataImageFile = (data) => {
    return request({
        url: '/common/upload',
        method: 'POST',
        data
    })
}
