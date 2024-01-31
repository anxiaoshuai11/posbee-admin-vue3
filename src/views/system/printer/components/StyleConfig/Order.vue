<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('orderInformation')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                   <div>
                       <b-form-checkbox
                           v-model="isCheckAllOrder"
                           :indeterminate="indeterminateOrder"
                           @change="checkAllOrderInfo"
                       >{{$t('orderInformation')}}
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
                            @change="checkAllPriceFun"
                        >{{$t('priceInformation')}}
                        </b-form-checkbox>
                        <div class="d-flex flex-wrap mb-40">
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
    import CollapseHeader from './CollapseHeader'
    import {orderOptions, priceOptions, barCodeOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'

    export default {
        components: {
            CollapseHeader
        },
        data() {
            this.orderOptions = orderOptions
            this.priceOptions = priceOptions
            this.barCodeOptions = barCodeOptions
            //默认选中的值
            this.defaultOrder = orderOptions.map(item => item.value)
            this.defaultPrice = priceOptions.map(item => item.value)
            this.defaultBarCode = barCodeOptions.map(item => item.value)
            return {
                contraction: true,
                defaultVisible: true,
                //订单信息
                orderChecked: [],
                //价格信息
                priceChecked: [],
                //订单条形码
                barCodeChecked: [],
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail','submitParams']),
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
        watch: {
            schemeDetail(newVal) {
                if(!newVal.ticketConfig) {
                    //没有数据时使用默认值
                    if(newVal.type === 1) {
                        this.orderChecked = this.defaultOrder
                        this.priceChecked = this.defaultPrice
                        this.barCodeChecked = this.defaultBarCode
                    }else {
                        this.orderChecked =  ['orderNote']
                        this.priceChecked = []
                        this.barCodeChecked = []
                    }
                    return
                }
                const {ticketConfig} = newVal
                if(ticketConfig.pay || ticketConfig.note) {
                    let orderDetail = []
                    this.orderOptions.map(item => {
                        if(item.value === 'orderNote' && ticketConfig.note.orderNote) {
                            orderDetail.push(item.value)
                        }
                        let bool = ticketConfig.pay[item.value]
                        if(typeof bool === 'boolean' && bool && item.value !== 'showPart') {
                            orderDetail.push(item.value)
                        }
                    })


                    this.orderChecked = orderDetail
                    let codeDetail = []
                    this.barCodeOptions.map(item => {
                        let bool = ticketConfig.pay[item.value]
                        if(typeof bool === 'boolean' && bool && item.value === 'barCode') {
                            codeDetail.push(item.value)
                        }
                    })
                    this.barCodeChecked = codeDetail
                }
                if(ticketConfig.expense) {
                    let check = []
                    for (let key in ticketConfig.expense) {
                        let bool = ticketConfig.expense[key]
                        if(typeof bool === 'boolean' && bool && key !== 'showPart') {
                            check.push(key)
                        }
                    }
                    this.priceChecked = check
                }

                if(!this.orderChecked.length && !this.priceChecked.length && !this.barCodeChecked.length) {
                    this.contraction = false
                    this.defaultVisible = false
                }
            },
            orderChecked(newVal) {
                //是否显示其他订单信息
                let obj = {}
                this.defaultOrder.map(key => {
                    obj[key] = newVal.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'pay', {
                    showPart: newVal.length !== 0,
                    ...obj
                })
                this.$bus.$emit('updateTicketConfig', 'note', {
                    orderNote: newVal.includes('orderNote')
                })
            },
            priceChecked(newVal) {
                //是否显示其他订单信息
                let obj = {}
                this.defaultPrice.map(key => {
                    obj[key] = newVal.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'expense', {
                    showPart: newVal.length !== 0,
                    ...obj
                })
            },
            barCodeChecked(newVal) {
                let obj = {}
                this.defaultBarCode.map(key => {
                    obj[key] = newVal.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'pay', {
                    ...obj
                })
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
            },
            checkAllPriceFun(val) {
                if(!val) {
                    this.priceChecked = []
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
