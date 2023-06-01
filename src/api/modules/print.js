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

//删除商家打印方案[打印机-打印方案列表]/printing/remove
export function printing_remove(data) {
    return request({
        url: `printing/remove`,
        method: 'delete',
        data
    })
}
