<template>
    <div>
        <LineTitle title="订单详情"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12">
                    <b-form-group label="订单号" label-cols-md="3">
                        <b-form-input v-model="formData.orderSn" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="单号" label-cols-md="3">
                        <b-input-group v-if="formData.orderSort" class="input-group-merge" prepend="#">
                            <b-form-input v-model="formData.orderSort" />
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="客户信息" label-cols-md="3">
                        <b-form-input v-model="formData.userInfo" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="点餐渠道" label-cols-md="3">
                        <b-form-input v-model="formData.orderType" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="就餐方式" label-cols-md="3">
                        <b-form-input v-model="status[2][formData.mealType]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="订单状态" label-cols-md="3">
                        <b-form-input v-model="status[0][formData.orderStatus]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="取餐码" label-cols-md="3">
                        <b-form-input v-model="formData.ticketNum" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="预计取餐时间" label-cols-md="3" label-for="vi-first-name">
                        <b-input-group class="input-group-merge">
                            <b-input-group-prepend is-text>
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <b-form-input v-model="formData.estimatesTime" id="vi-first-name" />
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="联系信息" label-cols-md="3">
                        <b-form-input v-model="formData.customerInfo" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付状态" label-cols-md="3">
                        <b-form-input v-model="status[1][formData.payStatus]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付方式" label-cols-md="3">
                        <b-form-input v-model="status[3][formData.payType]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="下单时间" label-cols-md="3">
                        <b-form-input v-model="formData.createTime" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>

        <LineTitle title="餐品详情"></LineTitle>
        <b-media class="my-1 p-16" v-for="(meal, index) in formData.orderMealInfoVOList" :key="index"
            style="border:1px solid #ccc;">
            <template v-slot:aside>
                <b-img blank blank-color="#cba" width="72" alt="placeholder"></b-img>
            </template>
            <div class="d-flex justify-content-between">
                <div>
                    <h5 class="mt-0 mb-1">{{ meal.mealName }}</h5>
                    <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index" class="mb-0 color999">
                        {{ itemVOList.modifierName }}</p>
                </div>
                <div class="d-flex font-weight-bolder">
                    <div>{{ 'x' + meal.quantity }}</div>
                    <div class="ml-2">{{ '$' + meal.unitPrice }}</div>
                </div>
            </div>
            <div class="color999 mt-1">{{ meal.note }}</div>
        </b-media>
        <div class="notes" v-if="formData.note">备注: {{ formData.note }}</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                        <b-form-group v-if="formData[item.prop] !== null" :label="item.label" label-cols-md="10">
                            <b-input-group v-if="formData[item.prop]" prepend="$" class="input-group-merge">
                                <b-form-input v-model="formData[item.prop]" />
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <div>
            <LineTitle title="退款详情"></LineTitle>
            <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO" :key="index">
                <b-row>
                    <b-col cols="12" v-for="(refoundItem, index) in refundInfoForm" :key="index">
                        <b-form-group :label="refoundItem.label" label-cols-md="2">
                            <b-form-input v-model="refundVo[refoundItem.prop]" />
                        </b-form-group>

                    </b-col>
                </b-row>
                <div class="line mt-1 mb-1"></div>
            </b-form>
        </div>

        <b-popover target="popover-time" triggers="hover" placement="top">
            <span>原预计时间{{ formData.estimatesTime }}</span>
        </b-popover>
    </div>
</template>
<script>

export default {
    props: {
        formData: {
            type: Object,
            default: () => { }
        }
    },
    data() {
        return {
            payInfoForm: [
                { label: '积分抵现', prop: "discountAmount" },
                { label: '优惠券', prop: "discountAmount" },
                { label: '小计', prop: "modifierAmount" },
                { label: '税', prop: "taxFee" },
                { label: '小费', prop: "tip" },
                { label: '打包费', prop: "boxFee" },
                { label: '配送费', prop: "deliveryFee" },
                { label: '平台费用', prop: "convFee" },
                { label: '信用卡手续费', prop: "transactionFee" },
                { label: '总计', prop: "mealAmount" },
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
            status: [
                // 订单状态
                { 1: '待接单', 2: '已接单', 3: '待取餐', 4: '已关闭', 5: '已完成', 6: '已取消' },
                //支付状态
                { 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' },
                //就餐方式
                { 1: '堂食', 2: '自提', 3: '车道自提', 4: '外卖' },
                // 支付方式
                { 1: '到店支付', 2: 'cardPoint' },
            ],
           
        };
    },
    mounted() {

    },
    methods: {
 
    }
}


</script>
<style lang="scss" scoped>
.form-control {
    border: none !important;
}

.input-group-text {
    border: none !important;
    padding: 0.438rem 0.5rem 0.438rem 1rem !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
}

#payForm ::v-deep .col-form-label {
    text-align: right !important;
}
</style>