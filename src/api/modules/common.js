import request from '../index'

// 获取oss临时密钥
export function getAwsSts(data) {
  return request({
    url: 'common/sts',
    method: 'post',
    data,
  })
}

// 插入字典
export function createDict(data) {
  return request({
    url: 'common/dictionary',
    method: 'post',
    data,
  })
}

// 插入字典
export function getDict(params) {
  return request({
    url: 'common/dictionary',
    method: 'get',
    params,
  })
}
