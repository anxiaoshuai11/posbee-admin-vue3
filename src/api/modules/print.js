import request from "../index"

//获取商家打印方案列表/printing/list
export function printing_list(data) {
  return request({
    url: `printing/list`,
    method: 'post',
    data
  })
}

//创建商家打印方案/printing/create
export function printing_create(data) {
    return request({
        url: `printing/create`,
        method: 'post',
        data
    })
}
