//设置管理
import request from '../index'

//========标签设置 ===========
//创建标签分类/merchant/tag/category
export function creat_tag_category(data) {
  return request({
    url: 'merchant/tag/category',
    method: 'post',
    data,
  })
}

//获取标签分类/merchant/tag/category
export function get_tag_category(params) {
  return request({
    url: 'merchant/tag/category',
    method: 'get',
    params,
  })
}
