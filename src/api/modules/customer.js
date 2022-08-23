import request from '../index'

// 添加用户
export function addCustomer(data) {
  return request({
    url: 'user/add',
    method: 'post',
    data,
  })
}
// 批量添加用户
export function addCustomerBatch(data) {
  return request({
    url: 'user/add/batch',
    method: 'post',
    data,
  })
}

// 获取客户详情
export function getCustomerDetail(params) {
  return request({
    url: 'user/detail',
    method: 'get',
    params,
  })
}

// 获取客户列表
export function getCustomerList(data) {
  return request({
    url: 'user/list/total',
    method: 'post',
    data,
  })
}

// 客户添加标签
export function addCustomerTag(params) {
  return request({
    url: 'user/tag/add',
    method: 'get',
    params,
  })
}

// 客户添加标签
export function updateCustomer(data) {
  return request({
    url: 'user/update/detail',
    method: 'post',
    data,
  })
}
