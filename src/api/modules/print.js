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
//复制已有商家打印方案[打印机-打印方案列表]/printing/copy/{id}
export function printing_copy(id) {
    return request({
        url: `printing/copy/${id}`,
        method: 'post',
    })
}
//获取商家打印方案详情[打印机-编辑打印方案]/printing/detail/{id}
export function printing_detail(id) {
    return request({
        url: `printing/detail/${id}`,
        method: 'post',
    })
}

//修改商家打印方案[打印机-编辑打印方案]/printing/update
export function printing_update(data) {
    return request({
        url: `printing/update`,
        method: 'put',
        data
    })
}
