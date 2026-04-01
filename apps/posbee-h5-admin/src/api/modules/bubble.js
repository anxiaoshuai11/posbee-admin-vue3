import request from '../index';

//奶茶机功能设置状态读取接口
export function get_milk_tea_setting_status(data) {
    return request({
        url: `product/bubble/tea/settings/${data.merchantId}`,
        method: 'get',
        params: data.machineType ? { machineType: data.machineType } : {}
    });
}

//更新奶茶机开关设置状态
export function update_milk_tea_setting_status(data) {
    return request({
        url: 'product/bubble/tea/settings/update/status',
        method: 'post',
        data
    });
}

//更新奶茶机冰量设置
export function update_milk_tea_ice_setting(data) {
    return request({
        url: 'product/bubble/tea/settings/update/ice',
        method: 'post',
        data
    });
}

//更新奶茶机甜度设置
export function update_milk_tea_sugar_setting(data) {
    return request({
        url: 'product/bubble/tea/settings/update/sugar',
        method: 'post',
        data
    });
}

//更新奶茶机小料设置
export function update_milk_tea_topping_setting(data) {
    return request({
        url: 'product/bubble/tea/settings/update/topping',
        method: 'post',
        data
    });
}

//更新奶茶机餐品关联
export function update_milk_tea_meal_setting(data) {
    return request({
        url: 'product/bubble/tea/settings/update/meal',
        method: 'post',
        data
    });
}
