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


// =================================== 客户 黑名单

// 用户黑名单列表
export function customer_list(data) {
  return request({
    url: 'mobile/black/page',
    method: 'post',
    data,
  })
}

// 用户黑名单   新增
export function customer_black_add(data) {
  return request({
    url: 'mobile/black/create',
    method: 'post',
    data,
  })
}

// 用户黑名单   修改
export function customer_black_update(data) {
  return request({
    url: 'mobile/black/update',
    method: 'put',
    data,
  })
}

// 用户黑名单   删除
export function customer_black_delete(data) {
  return request({
    url: 'mobile/black/remove/',
    method: 'delete',
    data,
  })
}