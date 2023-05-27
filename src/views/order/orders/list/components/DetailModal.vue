<template>
    <!-- scrollable属性  b-modal 内容滚动 -->
    <Modal v-model="visible" title="订单详情" confirmText="确认" @confirm="visible = false" @cancel="visible = false"
        id="modal-2">
        <LineTitle title="订单详情"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12">
                    <b-form-group label="订单号" label-cols-md="2">
                        <b-form-input v-model="list.orderSn" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="单号" label-cols-md="2">
                        <b-form-input v-model="list.orderSort" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="客户信息" label-cols-md="2">
                        <b-form-input v-model="list.userInfo" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="点餐渠道" label-cols-md="2">
                        <b-form-input v-model="list.orderType" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="就餐方式" label-cols-md="2">
                        <b-form-input v-model="status[2][list.mealType]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="订单状态" label-cols-md="2">
                        <b-form-input v-model="status[0][list.orderStatus]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="取餐码" label-cols-md="2">
                        <b-form-input v-model="list.ticketNum" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="预计取餐时间" label-cols-md="2" label-for="vi-first-name">
                        <b-input-group class="input-group-merge">
                            <b-input-group-prepend is-text>
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <b-form-input v-model="list.estimatesTime" id="vi-first-name" />
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="联系信息" label-cols-md="2">
                        <b-form-input v-model="list.customerInfo" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付状态" label-cols-md="2">
                        <b-form-input v-model="status[1][list.payStatus]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付方式" label-cols-md="2">
                        <b-form-input v-model="status[3][list.payType]" />
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="下单时间" label-cols-md="2">
                        <b-form-input v-model="list.createTime" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>

        <LineTitle title="餐品详情"></LineTitle>
        <b-media class="my-1 p-16" v-for="(meal, index) in list.orderMealInfoVOList" :key="index"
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
        <div class="notes">{{ '备注: ' + list.note }}</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                        <b-form-group v-if="list[item.prop] !== null" :label="item.label" label-cols-md="10">
                            <b-input-group prepend="$" class="input-group-merge">
                                <b-form-input v-model="list[item.prop]" />
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <div>
            <LineTitle title="退款详情"></LineTitle>
            <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in list.orderRefundVO" :key="index">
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
            <span>原预计时间{{ list.estimatesTime }}</span>
        </b-popover>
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
            list: {},
            res: {
                accountMobile: 1235552,
                accountUsername: "lili",
                address: "100 S San GAbriel Blvd ",
                merchantId: 7,
                boxFee: 60,
                createTime: "12/8/2022, 8:58:11 AM",
                deliveryFee: 12,
                discountAmount: 10,
                estimatesTime: '12/8/2022, 8:58:11 AM',
                mealAmount: 90,
                mobile: '2002121002',
                modifierAmount: 67,
                note: '无',
                orderId: 112,
                orderSn: "012244242",
                orderSort: "1",
                orderStatus: 1,
                orderType: 2,
                payType: 1,
                payStatus: 2,
                mealType:2,
                subTotal: 200,
                ticketNum: 22,
                taxFee: 15,
                taxFeeVOList: {
                    rate: "8%",
                    taxFee: "12"
                },
                tip: 11,
                transactionFee: 13,
                userId: 3,
                username: 'lili',
                convFee: 12,
                orderMealInfoVOList: [
                    { mealName: "水煮牛肉", mealId: 1, note: '不要辣', orderId: 1, orderModifierInfoVOList: [{ modifierName: 1, quantify: 2 }], quantity: 2, taxFee: 1, totalAmount: 122, unitPrice: 12 },
                ],
                orderRefundVO: [
                    {
                        refundAmount: "112",
                        orderId: 1,
                        refundReason: '超时',
                        refundStatus: 1,
                        refundTime: 222222,
                        refundType: 1
                    },
                    {
                        refundAmount: "112",
                        orderId: 1,
                        refundReason: '超时',
                        refundStatus: 1,
                        refundTime: 222222,
                        refundType: 1
                    }
                ]
            }
        };
    },
    mounted() {
        this.getDetail()
    },
    methods: {
        getDetail(prams) {
            this.list.userInfo = `${this.res.username}(${this.res.mobile})`
            this.list = this.res
            console.log(prams, 'prams111');
            // order_list_detail({
            //     ...prams

            // }).then(res => {
            //     console.log(res);
            //     this.list.userInfo = `${res.data.username}(${res.data.mobile})`
            //     this.list = res.data

            // }).catch(err => {
            //     this.showLoading = false
            // })
        }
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