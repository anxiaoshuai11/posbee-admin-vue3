<template>
    <section class="w-100">
        <b-row class="px-0 pt-40 m-0 align-items-center">
            <b-col class="p-0 m-0" lg="8" md="12" sm="12">
                <b-form-group
                    :label="$t('mealName')"
                    label-for="input-default"
                >
                    <b-row class="m-0 ">
                        <b-col lg="3" md="6" sm="12" class="p-0">
                            <b-form-input v-model="kewords" :placeholder="$t('placeholder.inputMealName')"/>
                        </b-col>
                        <b-col lg="9" md="6" sm="12" class="pl-40">
                            <b-button
                                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                                variant="primary"
                                class="px-32"
                                @click="mealListPriceType"
                            >{{$t('query')}}
                            </b-button>
                            <b-button
                                class="resetBtn cancel-btn ml-20 px-32"
                                variant="outline-primary"
                                @click="kewords = ''"
                            >{{$t('reset')}}
                            </b-button>
                        </b-col>
                    </b-row>
                </b-form-group>
            </b-col>
            <b-col lg="4" md="12" sm="12" class="p-0 m-0 d-flex justify-content-end align-items-center">
                <!-- 已选择 <span class="text-danger">{{mealIds.length}}</span> 个餐品 -->
                <span class="mr-20" v-html="`${langReplace(this.$t('selectNumMeal'), String(mealIds.length))}`"></span>
                <b-button
                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                    variant="danger"
                    class="px-32"
                    @click="changePriceFun"
                >{{$t('changePrice')}}
                </b-button>
            </b-col>
        </b-row>
        <Table
            ref="mealTable"
            :tableData="tableData"
            :allTableMealIds="allTableMealIds"
            @checkChange="tableCheckChangeFun">
        </Table>
        <ChangePriceModal
            mode="meal"
            ref="ChangePriceModal"
            :optionType="1"
            :checkIds="mealIds"
            :allMealTable="allMealTable"
            :activeIndex="activeIndex">
        </ChangePriceModal>
    </section>
</template>

<script>
    import Table from './Table'
    import ChangePriceModal from './ChangePriceModal'
    import {mapState} from 'vuex'
    import {
        meal_list_price_type,
    } from '@/api/modules/product'

    export default {
        components: {
            Table,
            ChangePriceModal
        },
        props: {
            activeIndex: {
                type: [String, Number],
                default: 0
            }
        },
        data() {
            return {
                kewords: '',
                tableData: [],
                mealIds: [],
                //保存列表所有的餐品id
                allTableMealIds: [],
                //保存所有的餐品对象
                allMealTable: [],
                //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格,空的话查询所有餐品
                priceStrategyType: 1
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            activeIndex: {
                handler(newVal) {
                    if (newVal === 0) {
                        this.priceStrategyType = 1
                    }
                    if (newVal === 1) {
                        this.priceStrategyType = null
                    }
                    if (newVal !== 2) {
                        this.$nextTick(() => {
                            this.$refs['mealTable'].initTable()
                        })
                    }
                    this.mealListPriceType()
                },
                immediate: true
            }
        },
        created() {
            this.$bus.$on('mealListPriceType', this.mealListPriceType)
        },
        beforeDestroy() {
            this.$bus.$off('mealListPriceType')
        },
        methods: {
            changePriceFun() {
                if (!this.mealIds.length) {
                    this.$message.show({
                        title: this.$t('placeholder.selectMeal'),
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                this.$refs.ChangePriceModal.visible = true
            },
            mealListPriceType() {
                meal_list_price_type({
                    merchantId: this.merchantDetail.merchantId,
                    mealName: this.kewords,
                    priceStrategyType: this.priceStrategyType
                }).then(res => {
                    this.allTableMealIds = []
                    this.tableData = this.setContractionFun(res)
                })
            },
            setContractionFun(val) {
                return val.map(item => {
                    item.contraction = false

                    //获取列表中所有的餐品id
                    if (item.mealList?.length) {
                        item.mealList.map(item => {
                            this.allTableMealIds.push(item.mealId)
                            this.allMealTable.push(item)
                        })
                    }

                    if (item.childMenuList?.length) {
                        item.childMenuList = this.setContractionFun(item.childMenuList)
                    }
                    return item
                })
            },
            tableCheckChangeFun(list) {
                this.mealIds = list
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
