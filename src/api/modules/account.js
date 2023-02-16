//账号中心
import request from '../index'

//========个人资料 ===========

//创建标签分类/merchant/account/username
export function edit_username(params) {
  return request({
    url: 'merchant/account/username',
    method: 'get',
    params,
  })
}

//重置密码/merchant/account/password
export function edit_password(data) {
  return request({
    url: 'merchant/account/password',
    method: 'put',
    data
  })
}
