<template>
    <!-- <div v-if="formData">
        <LineTitle title="订单详情"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12">
                    <b-form-group label="订单号" label-cols-md="2">
                        <div class="mt-half"> {{ formData.orderSn }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="单号" label-cols-md="2">
                        <div class="mt-half"># {{ formData.orderSort }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="客户信息" label-cols-md="2">
                        <div class="mt-half" v-if="formData.userInfo"># {{ formData.userInfo }}</div>
                        <div v-else class="mt-half">----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="点餐渠道" label-cols-md="2">
                        <div class="mt-half"># {{ formData.orderType }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="就餐方式" label-cols-md="2">
                        <div class="mt-half">{{ status[2][formData.mealType] }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="订单状态" label-cols-md="2">
                        <div class="mt-half">{{ status[0][formData.orderStatus] }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="取餐码" label-cols-md="2">
                        <div class="mt-half" v-if="formData.ticketNum">{{ formData.ticketNum }}</div>
                        <div v-else class="mt-half">----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="预计取餐时间" label-cols-md="2" label-for="vi-first-name">
                        <b-input-group class="input-group-merge">
                            <b-input-group-prepend is-text>
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <div class="mt-half">{{ formData.estimatesTime }}</div>
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="联系信息" label-cols-md="2">
                        <div class="mt-half">{{ formData.customerInfo }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付状态" label-cols-md="2">
                        <div class="mt-half">{{ status[1][formData.payStatus] }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="支付方式" label-cols-md="2">
                        <div class="mt-half">{{ status[3][formData.payType] }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group label="下单时间" label-cols-md="2">
                        <div class="mt-half">{{ formData.createTime }}</div>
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
                                <div class="mt-half"> {{ formData[item.prop] }}</div>
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <div v-if="formData.orderRefundVO">
            <LineTitle title="退款详情"></LineTitle>
            <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO" :key="index">
                <b-row>
                    <b-col cols="12">
                        <b-form-group label="退款订单" label-cols-md="2">
                            <div class="mt-half">{{ formData.orderSn }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group label="退款时间" label-cols-md="2">
                            <div class="mt-half">{{ refundVo.refundTime }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group label="退款金额" label-cols-md="2">
                            <div class="mt-half">{{ refundVo.refundAmount }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group label="退款状态" label-cols-md="2">
                            <div class="mt-half">{{ refundVo.refundStatus }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group label="退款方式" label-cols-md="2">
                            <div class="mt-half">{{ status[3][refundVo.refundType] }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group label="退款原因" label-cols-md="2">
                            <div class="mt-half">{{ refundVo.refundReason }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
                <div class="line mt-1 mb-1"></div>
            </b-form>
        </div>

        <b-popover target="popover-time" triggers="hover" placement="top">
            <span>原预计时间{{ formData.estimatesTime }}</span>
        </b-popover>
    </div> -->

    <Modal v-model="showtip" size="md" @cancel="showtip = false" @confirm="showtip = false" confirmText="确定">
        <div v-if="showTipCallBack.statusCode === 200">
            <h4>退款处理成功</h4>
            <div>预计3-5个工作日，退款金额将返回到客户帐上</div>
        </div>
        <div v-else>
            <h4>#{{ showTipCallBack.ticketNum }}({{ showTipCallBack.orderSn }}), 退款处理失败</h4>
            <div>{{ showTipCallBack.statusText }}({{ showTipCallBack.statusCode }})</div>
        </div>
    </Modal>
</template>
<script>

export default {
    props: {
        showTipCallBack: {
            type: Object,
            default: () => { }
        }
    },
    data() {
        return {
            showtip: false
        };
    },
    mounted() {

    },
    methods: {

    }
}


</script>
<style lang="scss" scoped>
.mt-half {
    margin-top: 0.5rem
}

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