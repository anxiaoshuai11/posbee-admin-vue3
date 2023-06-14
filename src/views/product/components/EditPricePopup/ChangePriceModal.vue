<template>
    <Modal
        v-model="visible"
        :title="modalTitle"
        confirm-text="确认"
        cancel-text="取消"
        @confirm="submitFun"
        @cancel="visible = false">
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="8" md="10" sm="12">
                <div class="d-flex align-items-center" v-if="activeIndex === 0">
                    <b-form-radio
                        v-model="priceType"
                        name="some-radios"
                        :value="1"
                    >
                        <span>统一改价</span>
                    </b-form-radio>
                    <b-input-group prepend="$" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" @keydown="priceKeyDowFun" v-model="unifyPrice"/>
                    </b-input-group>
                </div>
                <div class="d-flex align-items-center mt-40">
                    <b-form-radio
                        v-model="priceType"
                        name="some-radios"
                        :value="2"
                    >
                        <span>按固定金额增减</span>
                    </b-form-radio>
                    <b-input-group prepend="$" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" v-model="fixedPrice"/>
                    </b-input-group>
                </div>
                <div class="color999 mt-20 pl-20">如餐品价格为10，固定金额增加为2，则最终价格调整为10+2=12</div>
                <div class="d-flex align-items-center mt-40">
                    <b-form-radio
                        v-model="priceType"
                        name="some-radios"
                        :value="3"
                    >
                        <span>按百分比增减</span>
                    </b-form-radio>
                    <b-input-group append="%" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" v-model="percentage"/>
                    </b-input-group>
                </div>
                <div class="color999 mt-20 pl-20">如餐品价格为10，百分比增加20%，则最终价格调整为10+10*20%=12</div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {positiveIntegerFractionalPart} from '@/utils/validators'
    import {
        meal_batch_update_price
    } from '@/api/modules/product'

    export default {
        props: {
            //模式：餐品meal、菜单menu
            mode: {
                type: String,
                default: 'meal'
            },
            //选项类型 1:按餐品改价 2:按菜单改价
            optionType: {
                type: [String, Number],
                default: 1
            },
            //餐品的ids
            checkIds: {
                type: Array,
                default: () => []
            },
            //所有餐品对象数组
            allMealTable: {
                type: Array,
                default: () => []
            },
            activeIndex: {
                type: [String, Number],
                default: 0
            }
        },
        data() {
            return {
                visible: false,
                //统一改价
                unifyPrice: '',
                //按固定金额增减
                fixedPrice: '',
                //按百分比增减
                percentage: '',
                priceType: 1
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            modalTitle() {
                const {activeIndex} = this
                if(activeIndex === 0)  {
                    return '按单规格餐品改价'
                }else if(activeIndex === 1) {
                    return '按餐品改价'
                }else {
                    return '按菜单改价'
                }
            }
        },
        watch: {
            visible(newVal) {
                if (newVal) {
                    this.priceType = newVal > 0 ? 2 : 1
                }
                if (!newVal) {
                    this.unifyPrice = ''
                    this.fixedPrice = ''
                    this.percentage = ''
                }
            }
        },
        methods: {
            submitFun() {
                const {
                    priceType,
                    unifyPrice,
                    fixedPrice,
                    percentage
                } = this

                let error = false
                let price = ''
                //金额是否小于0
                let priceZero = false

                if(priceType === 1) {
                    if(!unifyPrice) {
                        error = true
                    }
                    price = Number(unifyPrice) * 100
                }else if(priceType === 2) {
                    if(!fixedPrice) {
                        error = true
                    }
                    price = Number(fixedPrice) * 100
                }else if(priceType === 3) {
                    if(!percentage) {
                        error = true
                    }
                    price = Number(percentage) / 100
                }
                if(error) {
                    this.$message.show({
                        title: '请输入数值',
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                //input输入的是负数,则需要弹出确认弹窗
                if(price < 0) {
                    let checkList = []
                    if(this.mode === 'menu') {
                        //获取菜单id对应的对象信息
                        checkList = this.checkIds.map(menuId => {
                            return this.allMealTable.find(item => item.id === menuId)
                        })
                    }else {
                        //获取餐品id对应的对象信息
                        checkList = this.checkIds.map(mealId => {
                            return this.allMealTable.find(item => item.mealId === mealId)
                        })
                    }

                    checkList.map(item => {
                        //按固定金额加减
                        if(priceType === 2) {
                            if(Number(item.minPrice) - Math.abs(price)  < 0) {
                                priceZero = true
                            }
                        }else if(priceType === 3) {
                            //按百分比增减
                            if(Number(item.minPrice) * (1- Math.abs(price)) < 0) {
                                priceZero = true
                            }
                        }
                    })
                }
                let params = {
                    ids: [...new Set(this.checkIds)],
                    merchantId: this.merchantDetail.merchantId,
                    //选项类型 1:按餐品改价 2:按菜单改价
                    optionType: this.optionType,
                    price,
                    priceType
                }
                //价格小于0
                if(priceZero) {
                    this.priceZeroCConfirmFun(params)
                }else {
                    this.priceConfirmFun(params)
                }
            },
            //价格低于0时的确认弹窗
            priceZeroCConfirmFun(params) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '部分餐品的减少的金额高于原价，相关餐品金额将会变为0元。',
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        this.mealBatchUpdatePrice(params, {hideModal, showSubmitLoading})
                    }
                })
            },
            priceConfirmFun(params) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '是否要修改价格，请再次确认！',
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        this.mealBatchUpdatePrice(params, {hideModal, showSubmitLoading})
                    }
                })
            },
            mealBatchUpdatePrice(params, {hideModal, showSubmitLoading}) {
                meal_batch_update_price(params).then(res => {
                    this.$bus.$emit('mealListPriceType')
                    hideModal()
                    showSubmitLoading(false)
                    this.visible = false
                    this.$message.success()
                })
            },
            priceKeyDowFun(event) {
                positiveIntegerFractionalPart(event, this.unifyPrice)
            }
        }
    }

</script>

<style>

</style>
