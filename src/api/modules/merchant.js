import request from '../index'

// 设置默认门店
export function setLastMerchant(params) {
  return request({
    url: 'merchant/account/last',
    method: 'get',
    params,
  })
}

// 获取列表
export function getMerchantList(params) {
  return request({
    url: 'merchant',
    method: 'get',
    params,
  })
}

// 创建门店
export function addMerchant(data) {
  return request({
    url: 'merchant',
    method: 'post',
    data,
  })
}

// 用户注册
export function userRegister(data) {
  return request({
    url: 'merchant/account/reg',
    method: 'post',
    data,
  })
}

// 门店详情
export function getMerchantDetail(params) {
  return request({
    url: 'merchant/detail',
    method: 'get',
    params,
  })
}

// 编辑门店
export function updateMerchant(data) {
  return request({
    url: 'merchant/detail',
    method: 'put',
    data,
  })
}
