import request from "../index"

//获取商家打印方案列表/product/printing/list
export function product_printing_list(data) {
  return request({
    url: `product/printing/list`,
    method: 'post',
    data
  })
}
