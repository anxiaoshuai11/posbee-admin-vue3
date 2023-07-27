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
                           @change="checkAllOrderInfo"
                       >订单信息
                       </b-form-checkbox>
                       <div class="d-flex flex-wrap mt-20 mb-40">
                           <b-form-checkbox
                               class="ml-40"
                               v-for="(item, index) in orderOptions"
                               v-model="orderChecked"
                               :value="item.value"
                               :key="index"
                               @change="orderInfoChangeFun"
                           >{{item.label}}
                           </b-form-checkbox>
                       </div>
                   </div>
                    <div>
                        <b-form-checkbox
                            v-model="isCheckAllPrice"
                            :indeterminate="indeterminatePrice"
                            @change="checkAllPriceFun"
                        >价格信息
                        </b-form-checkbox>
                        <div class="d-flex flex-wrap mb-40">
                            <b-form-checkbox
                                class="ml-40 mt-20"
                                v-for="(item, index) in priceOptions"
                                v-model="priceChecked"
                                :value="item.value"
                                :key="index"
                                @change="priceChangeFun"
                            >{{item.label}}
                            </b-form-checkbox>
                        </div>
                    </div>
                    <b-form-checkbox
                        v-for="(item, index) in barCodeOptions"
                        v-model="barCodeChecked"
                        :value="item.value"
                        :key="index"
                        @change="codeChangeFun"
                    >{{item.label}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import AppCollapseHeader from './AppCollapseHeader'
    import {orderOptions, priceOptions, barCodeOptions} from '@/dictionary/printer'

    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            AppCollapseHeader
        },
        data() {
            this.orderOptions = orderOptions
            this.priceOptions = priceOptions
            this.barCodeOptions = barCodeOptions
            //默认选中的值

            return {
                contraction: true,
                //订单信息
                orderChecked: [],
                //价格信息
                priceChecked: [],
                //订单条形码
                barCodeChecked: []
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
                        this.orderChecked = this.defaultOrder
                    }
                }
            },
            indeterminateOrder() {
                const {orderChecked, orderOptions} = this
                return Boolean(orderChecked.length && orderChecked.length < orderOptions.length)
            },
            isCheckAllPrice: {
                get() {
                    const {priceChecked, priceOptions} = this
                    return priceChecked.length === priceOptions.length
                },
                set(val) {
                    if(val) {
                        this.priceChecked = this.defaultPrice
                    }
                }
            },
            indeterminatePrice() {
                const {priceChecked, priceOptions} = this
                return Boolean(priceChecked.length && priceChecked.length < priceOptions.length)
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.orderChecked = this.defaultOrder = orderOptions.map(item => item.value)
                this.priceChecked = this.defaultPrice = priceOptions.map(item => item.value)
                this.barCodeChecked = this.defaultBarCode = barCodeOptions.map(item => item.value)
            }else if(mode === 'kitchen') {
                this.orderChecked = this.defaultOrder = ['orderNote']
                this.priceChecked = this.defaultPrice = []
                this.barCodeChecked = this.defaultBarCode = []
            }else if(mode === 'tag') {

            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            checkAllOrderInfo(val) {
                if(!val) {
                    this.orderChecked = []
                }
                //是否显示订单备注
                this.$bus.$emit('updateTicketConfig', 'note', {
                    orderNote:val
                })
                //是否显示其他的订单信息
                this.$bus.$emit('updateTicketConfig', 'pay', {
                    showPart: val
                })
            },
            orderInfoChangeFun(val) {
                //是否显示其他订单信息
                this.defaultOrder.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'pay', {
                        [key]: val.includes(key)
                    })
                })
            },
            checkAllPriceFun(val) {
                if(!val) {
                    this.priceChecked = []
                }
                //是否显示订单备注
                this.$bus.$emit('updateTicketConfig', 'note', {
                    orderNote: val
                })
                this.$bus.$emit('updateTicketConfig', 'expense', {
                    showPart: val
                })
            },
            priceChangeFun(val) {
                //是否显示其他订单信息
                this.defaultPrice.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'expense', {
                        [key]: val.includes(key)
                    })
                })
            },
            codeChangeFun(val) {
                this.defaultBarCode.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'pay', {
                        [key]: val.includes(key)
                    })
                })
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
