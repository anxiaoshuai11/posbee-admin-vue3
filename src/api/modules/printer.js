import request from '../index';

//获取商家打印方案列表/printing/list
export function printing_list(data) {
    return request({
        url: `printing/list`,
        method: 'post',
        data
    });
}

//创建商家打印方案/printing/create
export function printing_create(data) {
    return request({
        url: `printing/create`,
        method: 'post',
        data
    });
}

//删除商家打印方案[打印机-打印方案列表]/printing/remove
export function printing_remove(data) {
    return request({
        url: `printing/remove`,
        method: 'delete',
        data
    });
}

// TODO: 老的复制接口已废弃，请使用新的复制接口
//复制已有商家打印方案[打印机-打印方案列表]/printing/copy/{id}
export function printing_copy(id) {
    return request({
        url: `printing/copy/${id}`,
        method: 'post'
    });
}

// 复制已有商家打印方案 [复制打印方案][v3.1.2] [新]
export function printing_copy_new({ id, merchantId }) {
    return request({
        url: 'printing/copy/new',
        method: 'post',
        data: {
            id,
            merchantId
        }
    });
}

//获取商家打印方案详情[打印机-编辑打印方案]/printing/detail/{id}
export function printing_detail(id) {
    return request({
        url: `printing/detail/${id}`,
        method: 'post'
    });
}

//修改商家打印方案[打印机-编辑打印方案]/printing/update
export function printing_update(data) {
    return request({
        url: `printing/update`,
        method: 'put',
        data
    });
}

//获取包含打印方案信息的口味加料库内容[打印机编辑详情-餐品选择]/printing/all/material/list/{merchantId}
export function printing_all_material_list(merchantId) {
    return request({
        url: `printing/all/material/list/${merchantId}`,
        method: 'post'
    });
}

//取所有打印机方案需要展示的菜单/餐品列表[打印机编辑详情-餐品选择]/printing/all/meal/list/{merchantId}
export function printing_all_meal_list(merchantId) {
    return request({
        url: `printing/all/meal/list/${merchantId}`,
        method: 'post'
    });
}

//打印测试小票/order/test/print/receipt
export function order_test_print_receipt(data) {
    return request({
        url: `order/test/print/receipt`,
        method: 'post',
        data
    });
}
//获取商家keyId对应的配置language/detail/map/key
export function language_detail_map_key(data) {
    return request({
        url: `language/detail/map/key`,
        method: 'post',
        data
    });
}

//测试打印查询结果
export function order_test_print(params) {
    return request({
        url: 'order/test/print/save',
        method: 'get',
        params
    });
}

// 查找包含口味加料库选项名称的口味加料库及选项[打印设置][选择口味加料库] material/printing/list
export function material_printing_list(data) {
    return request({
        url: 'material/printing/list',
        method: 'post',
        data
    });
}
//解除绑定
export function printing_unbind(id) {
    return request({
        url: `printing/unbind/${id}`,
        method: 'get'
    });
}
