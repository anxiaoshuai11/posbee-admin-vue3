<template>
    <Modal
        v-model="visible"
        :title="$t('moveItem')"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center align-items-center py-40">
            <b-col lg="9" md="10" sm="12">
                <b-row>
                    <div class="mealWrp py-12 px-20 d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <img class="meal-image" :src="curItem.image || imageEmpty" alt="">
                            <span class="ml-20">{{curItem.name}}</span>
                        </div>
                        <div>{{priceTextFun()}}</div>
                    </div>
                </b-row>
                <b-row class="mt-40">
                    <b-col lg="12" md="12" sm="12">
                        <div class="mb-8">{{$t('moveTo')}}</div>
                        <v-select
                            v-model="group"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            :options="groupOption"
                            :placeholder="$t('firstGroup')"
                            :clearable="false"
                            label="name"
                            @option:selecting="selectedOptionFun"
                        >
                            <template #option="{name, level}">
                                <span :class="optionClassFun(level)">{{name}}</span>
                            </template>
                        </v-select>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {
        menu_all_list,
        meal_move
    } from '@/api/modules/product'
    import {mapState} from 'vuex'

    export default {
        props: {
            curItem: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.imageEmpty = require('../../../../assets/image/common/image-empty.png')
            return {
                visible: false,
                group: null,
                //保存旧的已选中的数据
                oldGroup: null,
                groupOption: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    return
                }
                this.groupOption = []
                menu_all_list(this.merchantDetail.merchantId).then(res => {
                    this.setGroupOption(res)
                    this.group = this.oldGroup = this.groupOption.find(item => item.id === this.curItem.menuId)
                })
            },
        },
        methods: {
            submitFun() {
                if (this.$permissionIntercept(this.$route.name)) return;
                const {curItem} = this
                meal_move({
                    assId: curItem.assId,
                    mealId: curItem.mealId,
                    menuId: this.group.id,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.$bus.$emit('updateRecommendMenuList')
                    this.visible = false
                    this.$message.success()
                })
            },
            //树形转扁平
            setGroupOption(arr) {
                arr.map(item => {
                    this.groupOption.push(item)
                    if(item.childMenuList?.length){
                        this.setGroupOption(item.childMenuList)
                    }
                })
            },
            priceTextFun() {
                const {curItem} = this
                if(curItem.priceStrategyType === 1) {
                    return `$${Number(curItem.basePrice) / 100}`
                }else {
                    return `$${Number(curItem.minPrice) / 100} - $${Number(curItem.maxPrice) / 100}`
                }
            },
            optionClassFun(level) {
                if(level ===  1) {
                    return 'pl-20'
                }
                if (level === 2) {
                    return 'pl-40'
                }
                if (level === 3) {
                    return 'pl-60'
                }
                return ''
            },
            selectedOptionFun(val) {
                this.$nextTick(() =>  {
                    if (val.level === 0) {
                        this.group = JSON.parse(JSON.stringify(this.oldGroup))
                    } else {
                        this.oldGroup = JSON.parse(JSON.stringify(this.group))
                    }
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .mealWrp {
        width: 100%;
        background-color: #FBFAFF;

        .meal-image {
            width: 40px;
            height: 40px;
        }
    }
    .pl-60{
        padding-left: 60px;
    }
</style>
