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
                        >{{$t('priceInformation')}}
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
    import CollapseHeader from './CollapseHeader'
    import {orderOptions, priceOptions, barCodeOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'

    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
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
                const {extendJson} = newVal
                if(extendJson?.orderChecked) {
                    //编辑回填
                    this.orderChecked = extendJson.orderChecked
                }
                if(extendJson?.priceChecked) {
                    this.priceChecked = extendJson.priceChecked
                }
                if(extendJson?.barCodeChecked) {
                    this.barCodeChecked = extendJson.barCodeChecked
                }
                if(!this.orderChecked.length && !this.priceChecked.length && !this.barCodeChecked.length) {
                    this.contraction = false
                    this.defaultVisible = false
                }
            },
            orderChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.orderChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            },
            priceChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.priceChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            },
            barCodeChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.barCodeChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.orderChecked = this.defaultOrder
                this.priceChecked = this.defaultPrice
                this.barCodeChecked = this.defaultBarCode
            }else if(mode === 'kitchen') {
                this.orderChecked =  ['orderNote']
                this.priceChecked = []
                this.barCodeChecked = []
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
                    orderNote: val
                })
                let obj = {}
                this.defaultOrder.map(key => {
                    obj[key] = val
                })
                this.$bus.$emit('updateTicketConfig', 'pay', {
                    showPart: val,
                    ...obj
                })
            },
            orderInfoChangeFun(val) {
                //是否显示其他订单信息
                let obj = {}
                this.defaultOrder.map(key => {
                    obj[key] = val.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'pay', {
                    showPart: val.length !== 0,
                    ...obj
                })
                this.$bus.$emit('updateTicketConfig', 'note', {
                    orderNote: val.includes('orderNote')
                })
            },
            checkAllPriceFun(val) {
                if(!val) {
                    this.priceChecked = []
                }
                let obj = {}
                this.defaultPrice.map(key => {
                    obj[key] = val
                })
                this.$bus.$emit('updateTicketConfig', 'expense', {
                    showPart: val,
                    ...obj
                })
            },
            priceChangeFun(val) {
                //是否显示其他订单信息
                let obj = {}
                this.defaultPrice.map(key => {
                    obj[key] = val.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'expense', {
                    showPart: val.length !== 0,
                    ...obj
                })
            },
            codeChangeFun(val) {
                let obj = {}
                this.defaultBarCode.map(key => {
                    obj[key] = val.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'pay', {
                   ...obj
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
