import request from '../index'

//获取等位的
export function get_wait_status_list(params) {
  return request({
    url: 'wait/status/list',
    method: 'get',
    params,
  })
}

//获取搜索的下拉框/common/dictionary
//加入类型：WAITLIST_JOIN_TYPE
// 等位状态：WAITLIST_STATUS
export function get_common_dictionary(params) {
  return request({
    url: 'common/dictionary',
    method: 'get',
    params,
  })
}
//获取基础设置页信息（online等位开关，人数限制，营业时间等）/wait/setting/setting
export function get_wait_base_setting(params) {
  return request({
    url: 'wait/setting/setting',
    method: 'get',
    params,
  })
}

//设置在线等位开关状态/wait/setting/online
export function set_wait_online_open(data) {
  return request({
    url: 'wait/setting/online',
    method: 'post',
    data,
  })
}

//设置在线人数限制 /wait/setting/remind/people/limit
export function set_people_limit(data) {
  return request({
    url: 'wait/setting/remind/people/limit',
    method: 'post',
    data,
  })
}

//获取计时器选项/wait/setting/timer
export function get_wait_timer(params) {
  return request({
    url: 'wait/setting/timer',
    method: 'get',
    params,
  })
}

//设置计时器选项/wait/setting/timer
export function set_wait_timer(data) {
  return request({
    url: 'wait/setting/timer',
    method: 'post',
    data,
  })
}

//保存设置营业时间 /merchant/business
export function merchant_business(data) {
  return request({
    url: '/merchant/business',
    method: 'put',
    data,
  })
}


