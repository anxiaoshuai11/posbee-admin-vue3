import request from '../index'

//获取等位的
export function get_wait_status_list(params) {
  return request({
    url: 'wait/status/list',
    method: 'GET',
    params,
  })
}

//获取搜索的下拉框/common/dictionary
/*加入类型：WAITLIST_JOIN_TYPE
等位状态：WAITLIST_STATUS
*/
export function get_common_dictionary(params) {
  return request({
    url: 'common/dictionary',
    method: 'GET',
    params,
  })
}
