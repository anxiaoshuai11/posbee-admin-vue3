<template>
    <Modal v-model="visible" size="xl" title="退款" @cancel="visible = false" @confirm="confirm" confirmText="退款金额">
        <div class="container">
            <b-col cols="12" md="6" sm="12">
                <div class="left">
                    <b-form @submit="onSubmit" @reset="onReset">
                        <b-form-group label="退款金额">
                            <b-input-group>
                                <b-form-input v-model="refundAmount" />
                                <b-input-group-append>
                                    <b-button variant="outline-primary">
                                        最多可退
                                    </b-button>
                                </b-input-group-append>
                            </b-input-group>
                        </b-form-group>
                        <small class="color999">实付金额:$39.99，最多可退<span class="colorFF3A3A">$20.99</span></small>

                        <b-form-group label="退款原因" class="mt-2">
                            <v-select v-model="refundReason" label="name" :options="refundWayOptions" :clearable="false"
                                @input="refundOptionChange" />
                        </b-form-group>
                        <b-form-group label="其他原因" class="mt-2" v-show="refundOtherReason">
                            <b-form-input placeholder="请输入" />
                        </b-form-group>

                        <b-form-group label="退款方式" class="mt-2">
                            <v-select v-model="refundChannel" label="label" :options="modeOption" :clearable="false" />
                        </b-form-group>
                    </b-form>
                </div>
            </b-col>
            <b-col cols="12" md="6" sm="12">
                <div class="right">
                    <LineTitle title="订单详情"></LineTitle>
                    <b-form @submit.prevent>
                        <b-row>
                            <b-col cols="12">
                                <b-form-group label="订单号" label-cols-md="2"> {{ list.orderSn }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="单号" label-cols-md="2"> {{ list.orderSort }} </b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="客户信息" label-cols-md="2">{{ list.userInfo }} </b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="点餐渠道" label-cols-md="2">{{ list.orderType }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="就餐方式" label-cols-md="2">{{ status[2][list.mealType] }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="订单状态" label-cols-md="2">{{ status[0][list.orderStatus]
                                }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="取餐码" label-cols-md="2">{{ list.ticketNum }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="预计取餐时间" label-cols-md="4">{{ list.estimatesTime }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="联系信息" label-cols-md="2">{{ list.customerInfo }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="支付状态" label-cols-md="2">{{ status[1][list.payStatus] }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="支付方式" label-cols-md="2">{{ status[3][list.payType] }}</b-form-group>
                            </b-col>
                            <b-col cols="12">
                                <b-form-group label="下单时间" label-cols-md="2">{{ list.createTime }}</b-form-group>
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
                                <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index"
                                    class="mb-0 color999">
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
                                        $ {{ list[item.prop] }}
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
                                        {{ refundVo[refoundItem.prop] }}
                                    </b-form-group>

                                </b-col>
                            </b-row>
                            <div class="line mt-1 mb-1"></div>
                        </b-form>
                    </div>
                </div>
            </b-col>
        </div>

    </Modal>
</template>
<script>
import {
    order_list_detail
} from '@/api/modules/order'
import { mapState } from 'vuex'
import vSelect from 'vue-select'
import { quick_online_post } from '@/api/modules/pay'
export default {
    components: {
        vSelect
    },
    data() {
        return {
            visible: true,
            form: {
                email: '',
                name: '',
                food: null,
                checked: []
            },
            modeOption: [],
            refundReason: '',
            refundWayOptions: [],
            refundOtherReason: false,
            refundChannel: '',
            refundAmount: null,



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

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        this.getReason()
    },
    methods: {
        //获取 退款原因
        getReason() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                res.push({ id: '', name: '其他原因' })
                this.refundWayOptions = res
            })
        },
        onSubmit(evt) {
            evt.preventDefault()
            alert(JSON.stringify(this.form))
        },
        onReset(evt) {
            evt.preventDefault()
            this.form.email = ''
            this.form.name = ''
            this.form.food = null
            this.form.checked = []
            x
        },
        refundOptionChange(val) {
            if (val.name === '其他原因') {
                this.refundOtherReason = true
            } else {
                this.refundOtherReason = false
            }
        },
        getDetail(prams) {
            this.list.userInfo = `${this.res.username}(${this.res.mobile})`
            // this.list = this.res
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

<style scoped lang="scss">
.container {
    width: 100%;
    display: flex;
    justify-content: space-around;

    .left {
        margin-right: 20px;

    }

    .right {
        height: 70vh;
        overflow-x: hidden;
        overflow-y: scroll;
    }
}
</style>