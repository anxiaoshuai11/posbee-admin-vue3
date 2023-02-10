import request from '../index'

//在线预约开关/reservation/setting/online/enable/{merchantId}
export function set_online_enable(merchantId) {
  return request({
    url: `reservation/setting/online/enable/${merchantId}`,
    method: 'post',
  })
}

//手机验证码开关/reservation/setting/online/verify/enable/{merchantId}
export function set_online_verify_enable(merchantId) {
  return request({
    url: `reservation/setting/online/verify/enable/${merchantId}`,
    method: 'post',
  })
}

//备注开关/reservation/setting/online/remark/enable/{merchantId}
export function set_online_remark_enable(merchantId) {
  return request({
    url: `reservation/setting/online/remark/enable/${merchantId}`,
    method: 'post',
  })
}

//在等位列表页，提前多久展示临近的预约信息/wait/setting/show/reservation/time
export function set_show_reservation_enable(data) {
  return request({
    url: `wait/setting/show/reservation/time`,
    method: 'post',
    data
  })
}

//每天一个手机号允许预约的次数/reservation/setting/online/mobile/limit
export function set_online_mobile_limit(data) {
  return request({
    url: `reservation/setting/online/mobile/limit`,
    method: 'post',
    data
  })
}

//预约就餐人数限制/reservation/setting/online/people/limit
export function set_online_people_limit(data) {
  return request({
    url: `reservation/setting/online/people/limit`,
    method: 'post',
    data
  })
}

//允许提前预约的天数/reservation/setting/online/available/day
export function set_online_available_limit(data) {
  return request({
    url: `reservation/setting/online/available/day`,
    method: 'post',
    data
  })
}
