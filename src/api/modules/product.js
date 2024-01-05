import request from '../index'

/*====================菜单(推荐)===========================*/

//获取全部菜单及一级菜单分组列表(模糊搜索)[菜单管理（推荐）] /menu/list/first
export function menu_list_first(data) {
    return request({
        url: 'menu/list/first',
        method: 'post',
        data,
    })
}

//餐品菜单关联排序/meal/menu/sort
export function meal_menu_sort(data) {
    return request({
        url: 'meal/menu/sort',
        method: 'post',
        data,
    })
}

//添加关联的餐品/meal/menu/ass/create
export function meal_menu_ass_create(data) {
    return request({
        url: 'meal/menu/ass/create',
        method: 'post',
        data,
    })
}

//获取商家所有菜单及对应所有子分组/menu/all/list/{merchantId}
export function menu_all_list(merchantId) {
    return request({
        url: `menu/all/list/${merchantId}`,
        method: 'post'
    })
}

//根据餐品名称获取对应菜单分组中的餐品/meal/list/recommend
export function menu_list_recommend(data) {
    return request({
        url: `meal/list/recommend`,
        method: 'post',
        data
    })
}

//移除关联ids[移除关联ids]/meal/menu/ass/remove
export function meal_menu_ass_remove(data) {
    return request({
        url: `meal/menu/ass/remove`,
        method: 'delete',
        data
    })
}
//添加更新关联ids[菜单管理（推荐）新增存在餐品]/meal/menu/ass/create/update
export function meal_menu_ass_create_update(data) {
    return request({
        url: `meal/menu/ass/create/update`,
        method: 'post',
        data
    })
}

/*====================菜单(列表)===========================*/

//  导入检查
export function import_check(data) {
    return request({
        url: `menu/import/check`,
        method: 'post',
        data
    })
}

//导入菜单/menu/import
export function menu_import(data) {
    return request({
        url: `menu/import`,
        method: 'post',
        data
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
export function menu_channel(merchantId) {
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

//导出菜单[批量处理-导出导入]/menu/product/menu/export/{merchantId}
export function menu_product_export(merchantId) {
    return request({
        url: `menu/export/${merchantId}`,
        method: 'get',
        responseType: 'blob'
    })
}

/*====================菜单分组===========================*/

//分页获取菜单分组列表/menu/page/child
export function menu_child_list(data) {
    return request({
        url: `menu/page/child`,
        method: 'post',
        data
    })
}

//获取单个菜单分组的下一级子分组[菜单管理（推荐）]/menu/list/next/{menuId}
export function menu_list_next(menuId) {
    return request({
        url: `menu/list/next/${menuId}`,
        method: 'post',
    })
}

//批量修改菜单分组的点餐渠道/menu/batch/update/channel
export function menu_batch_update_channel(data) {
    return request({
        url: `menu/batch/update/channel`,
        method: 'put',
        data
    })
}

//导入菜单分组/menu/child/import
export function menu_child_import(data) {
    return request({
        url: `menu/child/import`,
        method: 'post',
        data
    })
}


/*====================餐品===========================*/

//获取商家的所有餐品[复制已有餐品]/meal/all
export function meal_all(data) {
    return request({
        url: `meal/all`,
        method: 'post',
        data
    })
}

//添加新餐品[餐品列表]/meal/create
export function meal_create(data) {
    return request({
        url: `meal/create`,
        method: 'post',
        data
    })
}

//分页获取餐品列表（模糊搜索）[餐品列表]/meal/page
export function meal_page(data) {
    return request({
        url: `meal/page`,
        method: 'post',
        data
    })
}

//根据单个餐品获取详情/meal/detail/{mealId}
export function meal_detail(mealId) {
    return request({
        url: `meal/detail/${mealId}`,
        method: 'post'
    })
}

//修改的单个餐品/meal/update
export function meal_update(data) {
    return request({
        url: `meal/update`,
        method: 'put',
        data
    })
}

//自动生成条形码/meal/barcode/create/{merchantId}
export function meal_barcode_create(merchantId) {
    return request({
        url: `meal/barcode/create/${merchantId}`,
        method: 'post'
    })
}

//获取餐品的使用情况/meal/ass/{mealId}
export function meal_ass(mealId) {
    return request({
        url: `meal/ass/${mealId}`,
        method: 'post'
    })
}

//删除单个餐品/meal/remove
export function meal_remove(data) {
    return request({
        url: `meal/remove`,
        method: 'delete',
        data
    })
}

//批量修改税/meal/batch/update/tax
export function meal_barch_update_tax(data) {
    return request({
        url: `meal/batch/update/tax`,
        method: 'put',
        data
    })
}

//批量修改餐品/meal/batch/update/des
export function meal_barch_update_des(data) {
    return request({
        url: `meal/batch/update/des`,
        method: 'put',
        data
    })
}

//查找某一个菜单下的所有餐品/meal/list/recommend/menu
export function meal_list_recommend_menu(data) {
    return request({
        url: `meal/list/recommend/menu`,
        method: 'post',
        data
    })
}

//移动餐品到分组中/meal/move
export function meal_move(data) {
    return request({
        url: `meal/move`,
        method: 'post',
        data
    })
}

//导入餐品/meal/import
export function meal_import(data) {
    return request({
        url: `meal/import`,
        method: 'post',
        data
    })
}

//同名餐品则需要手动选择所需要更新的数据/meal/import/update
export function meal_import_update(data) {
    return request({
        url: `meal/import/update`,
        method: 'post',
        data
    })
}

//查找商家同个餐品名称对应的餐品信息[批量操作-导入餐品图片]/meal/image/import/list
export function meal_image_import_list(data) {
    return request({
        url: `meal/image/import/list`,
        method: 'post',
        data
    })
}

//批量导入修改对应餐品ids的图片地址[批量操作-导入餐品图片]/meal/image/import/batch
export function meal_image_import_batch(data) {
    return request({
        url: `meal/image/import/batch`,
        method: 'post',
        data
    })
}


/*====================口味加料库===========================*/

//添加口味加料库[新建/编辑口味加料库]/material/create
export function material_create(data) {
    return request({
        url: `material/create`,
        method: 'post',
        data
    })
}

//分页按名称查询口味加料库（模糊查询）[口味加料库]/material/page
export function material_page(data) {
    return request({
        url: `material/page`,
        method: 'post',
        data
    })
}

//查询单个口味加料库[新建/编辑口味加料库]/material/detail/{id}
export function material_detail(id) {
    return request({
        url: `material/detail/${id}`,
        method: 'post',
    })
}

//修改口味加料库[新建/编辑口味加料库]/material/update
export function material_update(data) {
    return request({
        url: `material/update`,
        method: 'put',
        data
    })
}

//查询单个口味加料库的餐品关联情况[口味加料库]/material/ass/{materialId}
export function material_ass(materialId) {
    return request({
        url: `material/ass/${materialId}`,
        method: 'post'
    })
}

//删除口味加料库[口味加料库]/material/remove/{id}
export function material_remove(data) {
    return request({
        url: `material/remove`,
        method: 'delete',
        data
    })
}

//获取商家所有的口味加料库[添加已有口味加料库]/material/all
export function material_all(data) {
    return request({
        url: `material/all`,
        method: 'post',
        data
    })
}

//同名口味加料库则需要手动选择更新数据/material/import/update
export function material_import_update(data) {
    return request({
        url: `material/import/update`,
        method: 'post',
        data
    })
}

/*====================发布更新===========================*/

//创建发布任务/publish
export function publish_updates(data) {
    return request({
        url: `publish`,
        method: 'post',
        data
    })
}

//获取商家发布详情
export function publish_updates_detail(merchantId) {
    return request({
        url: `publish/detail/${merchantId}`,
        method: 'post',
    })
}

//导入口味加料库/material/import
export function material_import(data) {
    return request({
        url: `material/import`,
        method: 'post',
        data
    })
}

/*====================价格===========================*/

//查找商家下某一规格的餐品列表[批量操作-价格修改]/meal/list/price/type
export function meal_list_price_type(data) {
    return request({
        url: `meal/list/price/type`,
        method: 'post',
        data
    })
}

//批量修改餐品价格[批量操作-价格修改]/meal/batch/update/price
export function meal_batch_update_price(data) {
    return request({
        url: `meal/batch/update/price`,
        method: 'put',
        data
    })
}

/*====================销售分类===========================*/

//分页获取销售分类/salesclass/page
export function sales_class_page(data) {
    return request({
        url: `salesclass/page`,
        method: 'post',
        data
    })
}

//新建销售分类/salesclass/create
export function salesclass_create(data) {
    return request({
        url: `salesclass/create`,
        method: 'post',
        data
    })
}

//编辑销售分类/salesclass/update
export function salesclass_update(data) {
    return request({
        url: `salesclass/update`,
        method: 'put',
        data
    })
}

//获取销售分类详情/salesclass/detail/{id}
export function salesclass_detail(id) {
    return request({
        url: `salesclass/detail/${id}`,
        method: 'post'
    })
}

//删除销售分类/salesclass/remove
export function salesclass_remove(data) {
    return request({
        url: `salesclass/remove`,
        method: 'delete',
        data
    })
}


/*====================批量修改===========================*/
//修改单规格价格
export function mealSingle_update(data) {
    return request({
        url: `meal/single/price/update`,
        method: 'post',
        data
    })
}

//批量导入餐品/meal/create/batch
export function batch_import_meal(data) {
    return request({
        url: `meal/create/batch`,
        method: 'post',
        data
    })
}
