import request from '../index'

/*====================菜单===========================*/

//获取全部菜单及一级菜单分组列表(模糊搜索)[菜单管理（推荐）] /menu/list/first
export function menu_list_first(data) {
  return request({
    url: 'menu/list/first',
    method: 'post',
    data,
  })
}

//新建菜单/menu/create
export function menu_creat(data) {
  return request({
    url: 'menu/create',
    method: 'post',
    data,
  })
}

//获取商家下的所有菜单分组[复制已有分组]/menu/list/copy
export function menu_list_copy(data) {
  return request({
    url: `menu/list/copy`,
    method: 'post',
    data
  })
}

//获取支付渠道/payment/setting/tax
export function paymant_setting_tax(params) {
  return request({
    url: `payment/setting/tax`,
    method: 'get',
    params
  })
}

//获取点餐渠道/menu/channel/{merchantId}
export function menu_channel(merchantId ) {
  return request({
    url: `menu/channel/${merchantId}`,
    method: 'post'
  })
}
//获取商家对应的销售列表/salesclass/list/{merchantId}
export function salesclass_list(merchantId) {
  return request({
    url: `salesclass/list/${merchantId}`,
    method: 'post'
  })
}

//分页获取菜单列表（模糊查询）[菜单列表]/menu/page
export function menu_page(data) {
  return request({
    url: `menu/page`,
    method: 'post',
    data
  })
}
//移除单个菜单/menu/remove
export function menu_remove(data) {
  return request({
    url: `menu/remove`,
    method: 'delete',
    data
  })
}
//获取商家所有的菜单(模糊搜索)[价格修改]/menu/parents
export function menu_parents(data) {
  return request({
    url: `menu/parents`,
    method: 'post',
    data
  })
}
//排序菜单/menu/sort
export function menu_sort(data) {
  return request({
    url: `menu/sort`,
    method: 'post',
    data
  })
}
//获取单个菜单详情/menu/detail/{menuId}
export function menu_detail(menuId) {
  return request({
    url: `menu/detail/${menuId}`,
    method: 'post',
  })
}
//编辑单个菜单/menu/update
export function menu_update(data) {
  return request({
    url: `menu/update`,
    method: 'put',
    data
  })
}
