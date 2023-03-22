// 账号中心
import request from '../index'

//= =======个人资料 ===========

// 创建标签分类/merchant/account/username
export function edit_username(params) {
  return request({
    url: 'merchant/account/username',
    method: 'get',
    params,
  })
}

// 重置密码/merchant/account/password
export function edit_password(data) {
  return request({
    url: 'merchant/account/password',
    method: 'put',
    data,
  })
}

// 第一步：给现有的手机号发短信/merchant/account/reset/mobile
export function send_oldMobile_sms(data) {
  return request({
    url: 'merchant/account/reset/mobile',
    method: 'post',
  })
}

// 第二步：检查验证码/merchant/account/verify/reset/mobile
export function check_verify_reset(params) {
  return request({
    url: 'merchant/account/verify/reset/mobile',
    method: 'get',
    params,
  })
}
// 第三步：给新手机号码发送短息/merchant/account/newMobile/sms
export function send_newMobile_sms(params) {
  return request({
    url: 'merchant/account/newMobile/sms',
    method: 'get',
    params,
  })
}
// 第四步：重置手机号/merchant/account/reset/newMobile
export function reset_mobile(data) {
  return request({
    url: 'merchant/account/reset/newMobile',
    method: 'post',
    data,
  })
}
//= =======邮箱相关 ===========

// 新增绑定邮箱
export function bind_email(params) {
  return request({
    url: '/merchant/account/verify/email/bind',
    method: 'post',
    data: params,
  })
}
// 发送邮箱验证码
export function send_email(data) {
  return request({
    url: `/merchant/account/email/send?email=${data}`,
    method: 'post',
  })
}

// 验证旧邮箱
export function old_email(params) {
  return request({
    url: '/merchant/account/verify/email/old',
    method: 'post',
    data: params,
  })
}

// 更新邮箱
export function update_email(params) {
  return request({
    url: '/merchant/account/verify/email/reset',
    method: 'post',
    data: params,
  })
}
