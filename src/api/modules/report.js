import request from '../index';

//获取销售报表概览 /report/sale/overview
export function report_sale_overview(data) {
    return request({
        url: 'report/sale/overview',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出销售报表概览 /report/export/overview
export function export_report_overview(data) {
    return request({
        url: `report/export/overview/new`,
        method: 'post',
        data,
        timeout: 120000,
        responseType: 'blob'
    });
}

// 报表实收金额&&有效订单&&配送费用
export function get_sale_counts(data) {
    return request({
        url: `report/new/sale/overview`,
        method: 'POST',
        data,
        timeout: 120000
    });
}

//获取就餐方式-报表 /report/sale/order/type
export function report_sale_order_type(data) {
    return request({
        url: 'report/sale/order/type',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取支付方式-报表 /report/sale/pay
export function report_sale_pay(data) {
    return request({
        url: 'report/sale/pay',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取信用卡类型-报表 /report/sale/card
export function report_sale_card(data) {
    return request({
        url: 'report/sale/card',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 刷卡设备信息
export function get_card_equip_msg(data) {
    return request({
        url: 'report/new/revenue/pay',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 订单报表
export function get_order_report(data) {
    return request({
        url: 'report/new/revenue/channel',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 销售概览/收入报表
export function get_over_view(data) {
    return request({
        url: 'report/new/revenue',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 现金金额报表
export function get_revenue_cash(data) {
    return request({
        url: 'report/new/revenue/new/cash',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 获取未付报表
export function get_unpaid_list(data) {
    return request({
        url: 'report/new/revenue/unpaid',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 刷卡费详情
export function get_card_detail(data) {
    return request({
        url: 'report/new/revenue/card',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 折扣详情
export function get_discount_detail(data) {
    return request({
        url: 'report/new/revenue/discount',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 其他费用详情
export function get_other_detail(data) {
    return request({
        url: 'report/new/revenue/other',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 退款详情
export function get_refund_detail(data) {
    return request({
        url: 'report/new/revenue/refund',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 小费详情
export function get_tip_detail(data) {
    return request({
        url: 'report/total/tips/data',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取积分-报表 /report/sale/point
export function report_sale_point(data) {
    return request({
        url: 'report/sale/point',
        method: 'post',
        data,
        timeout: 120000
    });
}

export function report_sale_coupon(data) {
    return request({
        url: 'report/sale/coupon',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取税-报表 /report/sale/tax
export function report_sale_tax(data) {
    return request({
        url: 'report/sale/tax',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取餐品TOP10-报表 /report/sale/meal/ten
export function report_sale_meal(data) {
    return request({
        url: 'report/meal/ten',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取口味加料库TOP10-报表 /report/sale/modifier/ten
export function report_sale_modifier(data) {
    return request({
        url: 'report/sale/modifier/ten',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取口味加料库TOP10-菜单排行榜 /report/meal/modifier/ten
export function report_sale_modifier_top(data) {
    return request({
        url: 'report/meal/modifier/ten',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 餐品销售分类统计
export function sale_class_statistics(data) {
    return request({
        url: 'report/meal/sale/class/statistics',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 分类统计
export function class_statistics(data) {
    return request({
        url: 'report/meal/menu/statistics',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 报表-餐品销售概览-菜单统计
export function menu_statistics(data) {
    return request({
        url: 'report/meal/top/menu/statistics',
        method: 'post',
        data,
        timeout: 120000
    });
}

//获取销售分类TOP10-报表 /report/sale/class/ten
export function report_sale_class(data) {
    return request({
        url: 'report/sale/class/ten',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出销售图表 /report/export/sale/chart
export function export_report_sale_chart(params) {
    return request({
        url: `report/export/sale/chart`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取销售图表 /report/sale/chart
export function report_sale_chart(data) {
    return request({
        url: 'report/sale/chart',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出菜单排行榜 /report/export/menu/rank
export function export_report_menu_rank(params) {
    return request({
        url: `report/export/menu/rank`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//餐品订单明细 /report/meal/info
export function report_meal_info(params) {
    return request({
        url: `report/meal/info`,
        method: 'get',
        params,
        timeout: 120000
    });
}

//导出餐品订单明细 /report/export/single/meal/analysis
export function export_report_meal_info(params) {
    return request({
        url: `report/export/single/meal/analysis`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//口味加料订单明细 /report/modifier/single
export function report_taste_info(params) {
    return request({
        url: `report/modifier/single`,
        method: 'get',
        params,
        timeout: 120000
    });
}

//导出口味加料订单明细 /report/export/single/modifier/analysis
export function export_report_taste_info(params) {
    return request({
        url: `report/export/single/modifier/analysis`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取菜单分析-餐品 /report/sale/meal/list
export function report_sale_meal_list(data) {
    return request({
        url: 'report/new/meal/page',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出菜单分析-餐品 /report/export/meal/analysis
export function export_report_meal_analysis(data) {
    return request({
        url: `report/export/meal/sale/new`,
        method: 'post',
        data,
        timeout: 120000,
        responseType: 'blob'
    });
}

//导出菜单分析-口味加料 /report/export/modifier/analysis
export function export_report_taste_analysis(params) {
    return request({
        url: `report/export/modifier/analysis`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

// 导出菜单销售报表
export function export_menu_sale_report(data) {
    return request({
        url: 'report/export/meal/sale/overview',
        method: 'post',
        data,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取菜单分析-口味加料 /report/modifier/analysis
export function report_sale_taste_list(data) {
    return request({
        url: 'report/modifier/analysis',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出菜单分析-销售分类 /report/export/sale/class
export function export_report_sale_class_analysis(params) {
    return request({
        url: `report/export/sale/class`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取菜单分析-销售分类 /report/sale/class/analysis
export function report_sale_class_list(data) {
    return request({
        url: 'report/sale/class/analysis',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 报表-餐品销售概览-未售餐品列表
export function get_meal_unsale_list(data) {
    return request({
        url: 'report/meal/unsale/meal/page',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出支付分析-支付方式 /report/export/pay/type
export function export_report_pay_type(params) {
    return request({
        url: `report/export/pay/type`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取支付分析-支付方式 /report/pay
export function report_pay(data) {
    return request({
        url: 'report/pay',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出支付分析-信用卡报告 /report/export/card/type
export function export_report_card_type(params) {
    return request({
        url: `report/export/card/type`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取支付分析-信用卡报告 /report/card
export function report_card(data) {
    return request({
        url: 'report/card',
        method: 'post',
        data,
        timeout: 120000
    });
}

//导出支付分析-客户信用卡报告 /report/export/customer/rank
export function export_report_customer_card(params) {
    return request({
        url: `report/export/customer/rank`,
        method: 'get',
        params,
        timeout: 120000,
        responseType: 'blob'
    });
}

//获取支付分析-客户信用卡报告 /report/card/fifty
export function report_customer_card(params) {
    return request({
        url: `report/card/fifty`,
        method: 'get',
        params,
        timeout: 120000
    });
}

//获取支付分析-客户信用卡报告明细 /report/card/sale/detail
export function report_customer_card_detail(params) {
    return request({
        url: `report/card/sale/detail`,
        method: 'get',
        params,
        timeout: 120000
    });
}

//发送支付分析-信用卡报告至邮箱 /report/card/email
export function send_report_card_email(data) {
    return request({
        url: 'report/card/email',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 时区转换
export function replaceAboutLocalZone(data) {
    return request({
        url: 'common/dst/get',
        method: 'post',
        data
    });
}

// 礼品卡报表 /report/sale/giftcard
export function report_sale_giftcard(data) {
    return request({
        url: 'report/sale/giftcard',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 历史订单 /report/his/order/detail
export function report_hisorder_detail(data) {
    return request({
        url: 'report/his/order/detail',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 报表-餐品销售概览
export function meal_sale_overview(data) {
    return request({
        url: 'report/meal/overview',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 员工每日报表
export function report_user_day(data) {
    return request({
        url: 'report/user/day',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 报表员工每日数据 销售汇总
export function report_user_sale_day(data) {
    return request({
        url: 'report/report/user/day/list',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 小费报表
export function report_user_tip(data) {
    return request({
        url: 'report/report/user/tip',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 员工考勤薪资报表
export function report_user_attendance(data) {
    return request({
        url: 'report/report/user/attendance',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 销售明细报表
export function report_user_sale(data) {
    return request({
        url: 'report/report/user/sale',
        method: 'post',
        data,
        timeout: 120000
    });
}
// 集团首页数据（app端） /report/manage/app/home/page
export function report_home_page(data) {
    return request({
        url: 'report/manage/app/home/page',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 导出员工报表
export function report_export_user(data) {
    return request({
        url: 'report/export/user',
        method: 'post',
        data,
        timeout: 120000,
        responseType: 'blob'
    });
}

// 获取员工
export function account_employee_list(data) {
    return request({
        url: 'report/report/user/info',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 异常操作列表查询（统一接口）
export function get_abnormal_operation_list(data) {
    return request({
        url: 'report/abnormal/operation/list',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 查询操作人/授权人列表
export function get_abnormal_operation_user_list(data) {
    return request({
        url: 'report/abnormal/operation/user/list',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 按退单原因分组统计
export function get_abnormal_refund_reason_group(data) {
    return request({
        url: 'report/abnormal/operation/refund/reason/group',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 异常操作详情查询
export function get_abnormal_operation_info(data) {
    return request({
        url: 'report/abnormal/operation/info',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 获取异常操作统计信息
export function get_abnormal_operation_statistics(data) {
    return request({
        url: 'report/abnormal/operation/statistics',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 员工/授权人分组统计
export function get_abnormal_operation_statistics_by_user(data) {
    return request({
        url: 'report/abnormal/operation/statistics/by/user',
        method: 'post',
        data,
        timeout: 120000
    });
}

// 查询就餐方式列表（包含id和名称）
export function get_dining_style_list(params) {
    return request({
        url: 'report/report/common/dining/style/list',
        method: 'post',
        params,
        timeout: 120000
    });
}

// 导出异常操作报表
export function export_abnormal_operation_report(data) {
    return request({
        url: 'report/export/abnormal/operation',
        method: 'post',
        data,
        timeout: 120000,
        responseType: 'blob'
    });
}
