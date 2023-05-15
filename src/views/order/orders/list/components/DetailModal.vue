<template>
    <Modal v-model="visible"  title="订单详情" confirmText="确认" @confirm="visible = false" @cancel="visible = false" id="modal-2">
        <LineTitle title="订单详情"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12" v-for="(item, index) in infoForm" :key="index">
                    <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                        <b-form-input id="h-first-name" v-model="form[item.prop]" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>
        <LineTitle title="餐品详情"></LineTitle>
        <ul class="list-unstyled">
            <b-media tag="li" class="my-1 p-16" v-for="(meal, index) in form.orderMealInfoVOList" :key="meal"
                style="border:1px solid #ccc;">
                <template v-slot:aside>
                    <b-img blank blank-color="#cba" width="72" alt="placeholder"></b-img>
                </template>
                <div class="d-flex justify-content-between">
                    <div>
                        <h5 class="mt-0 mb-1">{{ meal.mealName }}</h5>
                        <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="itemVOList"
                            class="mb-0 color999">{{ itemVOList.modifierName }}</p>
                    </div>
                    <div class="d-flex font-weight-bolder">
                        <div>{{ 'x' + meal.quantity }}</div>
                        <div class="ml-2">{{ '$' + meal.unitPrice }}</div>
                    </div>
                </div>
                <div v-if="notes" class="color999 mt-1">{{ meal.note }}</div>
            </b-media>

        </ul>
        <div class="notes">{{ '备注: ' + form.note }}</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent>
                <b-row>
                    <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                        <b-form-group v-if="form[item.prop] !== null" :label="item.label" label-for="h-first-name"
                            label-cols-md="10">
                            <b-form-input id="h-first-name" v-model="form[item.prop]" />
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <LineTitle title="退款详情"></LineTitle>
        <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in form.orderRefundVO" :key="index">
            <b-row>
                <b-col cols="12" v-for="(refoundItem, index) in refundInfoForm" :key="index">
                    <b-form-group :label="refoundItem.label" label-for="h-first-name" label-cols-md="2">
                        <b-form-input id="h-first-name" v-model="refundVo[refoundItem.prop]" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>
    </Modal>
</template>
<script>
import {
    order_list_detail
} from '@/api/modules/order'
export default {
    data() {
        return {
            visible: false,
            infoForm: [
                { label: '订单号', prop: 'orderSn' },
                { label: '单号', prop: 'orderSort' },
                { label: '客户信息', prop: 'customerInfo' },
                { label: '点餐渠道', prop: "在线点餐" },
                { label: '就餐方式', prop: "外卖" },
                { label: '订单状态', prop: "orderStatus" },
                { label: '取餐码', prop: "ticketNum" },
                { label: '预计送达时间', prop: "estimatesTime" },
                { label: '收货信息', prop: "address" },
                { label: '支付状态', prop: "payStatus" },
                { label: '支付方式', prop: "payType" },
                { label: '下单时间', prop: "createTime" },
            ],
            payInfoForm: [
                { label: '积分抵现', prop: "discountAmount" },
                { label: '优惠券', prop: "#2" },
                { label: '小计', prop: "李敏(+251131)" },
                { label: '税', prop: "在线点餐" },
                { label: '小费', prop: "tip" },
                { label: '打包费', prop: "配送中" },
                { label: '配送费', prop: "A002" },
                { label: '平台费用', prop: "A002" },
                { label: '信用卡手续费', prop: "transactionFee" },
                { label: '总计', prop: "subTotal" },
            ],
            refundInfoForm: [
                { label: '退款订单', prop: "orderId" },
                { label: '退款时间', prop: "refundTime" },
                { label: '退款金额', prop: "refundAmount" },
                { label: '退款状态', prop: "refundStatus" },
                { label: '退款方式', prop: "refundStatus" },
                // { label: '操作人', prop: "" },
                { label: '退款原因', prop: "refundType" },
            ],
            form: {}
        };
    },
    methods: {
        getDetail(prams) {
            console.log(prams, 'prams111');
            order_list_detail({
                ...prams

            }).then(res => {
                console.log(res);
                let res11 = {
                    "merchantId": 7,
                    "orderId": "112",
                    "orderSn": "012244242",
                    "orderSort": "1",
                    "ticketNum": 22,
                    "username": 'lili',
                    "mobile": 12543332 - 22,
                    "address": "100 S San GAbriel Blvd ",
                    "userId": 3,
                    "accountUsername": "lili",
                    "accountMobile": 1235552,
                    "orderType": 2,
                    "orderStatus": 1,
                    "payType": 1,
                    "payStatus": 1,
                    "createTime": "12/8/2022, 8:58:11 AM",
                    "estimatesTime": "12/8/2022, 8:58:11 AM",
                    "discountAmount": 10,
                    "subTotal": 216,
                    "mealAmount": 113,
                    "modifierAmount": 36,
                    "taxFee": 15,
                    "boxFee": 16,
                    "tip": 11,
                    "deliveryFee": 12,
                    "convFee": 12,
                    "transactionFee": 13,
                    "note": "无",
                    "taxFeeVOList": {
                        "rate": "8%",
                        "taxFee": "12"
                    },
                    "orderMealInfoVOList": {
                        "mealName": "水煮牛肉"
                    },
                    "orderRefundVO": {
                        "refundAmount": "112"
                    }
                }

                this.form.customerInfo = res11.accountUsername + '(' + res11.accountMobile + ')'
                this.form = res11

            }).catch(err => {
                this.showLoading = false
            })
        }
    }
}


</script>
<style lang="scss" scoped>
.form-control {
    border: none !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
    // text-align: right !important;
}
</style>