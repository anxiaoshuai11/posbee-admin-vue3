<template>
    <AppCollapse>
        <AppCollapseItem isVisible @visible="visibleChange">
            <template slot="header">
                <AppCollapseHeader title="订单信息" :contraction="contraction"></AppCollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                   <div>
                       <b-form-checkbox
                           v-model="isCheckAllOrder"
                           :indeterminate="indeterminateOrder"
                           @change="(val) => checkAllChange(val, 'orderChecked')"
                       >订单信息
                       </b-form-checkbox>
                       <div class="d-flex flex-wrap mt-20 mb-40">
                           <b-form-checkbox
                               class="ml-40"
                               v-for="(item, index) in orderOptions"
                               v-model="orderChecked"
                               :value="item.value"
                               :key="index"
                           >{{item.label}}
                           </b-form-checkbox>
                       </div>
                   </div>
                    <div>
                        <b-form-checkbox
                            v-model="isCheckAllPrice"
                            :indeterminate="indeterminatePrice"
                            @change="(val) => checkAllChange(val, 'priceChecked')"
                        >价格信息
                        </b-form-checkbox>
                        <div class="d-flex flex-wrap mt-20 mb-40">
                            <b-form-checkbox
                                class="ml-40 mt-20"
                                v-for="(item, index) in priceOptions"
                                v-model="priceChecked"
                                :value="item.value"
                                :key="index"
                            >{{item.label}}
                            </b-form-checkbox>
                        </div>
                    </div>
                    <b-form-checkbox
                        v-for="(item, index) in barCodeOptions"
                        v-model="barCodeChecked"
                        :value="item.value"
                        :key="index"
                    >{{item.label}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import AppCollapseHeader from './AppCollapseHeader'
    export default {
        components: {
            AppCollapseHeader
        },
        data() {
            this.orderOptions = [
                {label: '订单号', value: 1},
                {label: '支付状态', value: 2},
                {label: '支付方式', value: 3},
                {label: '订单备注', value: 4},
            ]
            this.priceOptions = [
                {label: '积分抵现', value: 5},
                {label: '优惠券', value: 6},
                {label: '折扣', value: 7},
                {label: '小计', value: 8},
                {label: '税', value: 9},
                {label: '小费', value: 10},
                {label: '信用卡手续费', value: 11},
                {label: '平台费用', value: 12},
                {label: '打包费', value: 13},
                {label: '配送费', value: 14},
            ]
            this.barCodeOptions = [
                {label: '订单条形码', value: 15},
            ]
            return {
                contraction: true,
                //订单信息
                orderChecked: [1,2,3,4],
                //价格信息
                priceChecked: [5,6,7,8,9,10,11,12,13,14],
                //订单条形码
                barCodeChecked: [15]
            }
        },
        computed: {
            isCheckAllOrder: {
                get() {
                    const {orderChecked, orderOptions} = this
                    return orderChecked.length === orderOptions.length
                },
                set(val) {
                    if(val) {
                        this.orderChecked = this.orderOptions.map(item => item.value)
                    }
                }
            },
            indeterminateOrder() {
                const {orderChecked, orderOptions} = this
                return (orderChecked.length && orderChecked.length < orderOptions.length)
            },
            isCheckAllPrice: {
                get() {
                    const {priceChecked, priceOptions} = this
                    return priceChecked.length === priceOptions.length
                },
                set(val) {
                    if(val) {
                        this.priceChecked = this.priceOptions.map(item => item.value)
                    }
                }
            },
            indeterminatePrice() {
                const {priceChecked, priceOptions} = this
                return (priceChecked.length && priceChecked.length < priceOptions.length)
            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            checkAllChange(val, attribute) {
                if(!val) {
                    this[attribute] = []
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .titleWrp{
        height: 64px;
        border-bottom: 1px solid #e6e6e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .contraction{
        transform: rotate(-90deg);
    }
</style>
