<template>
    <!--复制餐品弹窗-->
    <Modal
        v-model="visible"
        :title="modalTitle"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center">
            <b-col :lg="showSort ? 12 : 9" :md="showSort ? 12 : 9" sm="12">
                <b-row class="mt-28 mx-0">
                    <b-col lg="12" md="12" sm="12">
                        <span class="font-weight-bolder">{{$t('meal')}}</span>
                    </b-col>
                </b-row>
                <b-row class="mx-0 p-0 my-20">
                    <!--可选-->
                    <b-col :lg="showSort ? 6 : 12" md="12" sm="12">
                        <div class="bg-f5f5f5 pt-8">
                            <div class="color999 mb-8 px-20">{{ $t('canSelect') }}</div>
                            <b-input-group class="input-group-merge px-20 pb-20">
                                <b-input-group-prepend is-text @click="searchFun" class="cursor-pointer">
                                    <feather-icon icon="SearchIcon" style="color: #D9D9D9"/>
                                </b-input-group-prepend>
                                <b-form-input
                                    trim
                                    v-model="keyword"
                                    @blur="searchFun"
                                    @keyup.enter.native="searchFun"
                                    :placeholder="$t('placeholder.inputMealName')"/>
                            </b-input-group>
                            <vue-perfect-scrollbar :settings="{maxScrollbarLength: 150}" class="optionalWrp">
                                <div class="bg-f5f5f5">
                                    <div
                                        class="itemWrp py-24 px-20 d-flex"
                                        v-for="(item, index) in mealTable"
                                        :key="index"
                                        style="border: 1px solid #F5F5FA;">
                                        <b-form-checkbox
                                            style="width: 90%"
                                            v-model="selectedArr"
                                            :value="item.mealId"
                                        >
                                            <div>
                                                <span>{{item.name}}</span>
                                                <!--单规格价格-->
                                                <span v-if="item.priceStrategyType === 1">（${{Number(item.basePrice) / 100}}）</span>
                                                <!--多规格价格-->
                                                <span v-if="item.mealSpecificationText && item.priceStrategyType === 2">（{{item.mealSpecificationText.join('；')}}）</span>
                                                <!--指定时间价格-->
                                                <span v-if="item.priceStrategyType === 3">（{{setPriceFun(item)}}）</span>
                                            </div>
                                        </b-form-checkbox>
                                        <div
                                            style="width: 10%"
                                            class="d-flex justify-content-end"
                                            v-if="showPopoverFun(item)">
                                            <feather-icon
                                                icon="AlertCircleIcon"
                                                size="20"
                                                :id="`correlation-tip-${index}`"
                                                class="cursor-pointer"
                                                style="color: #57C3FF"/>
                                            <b-popover
                                                :target="`correlation-tip-${index}`"
                                                triggers="hover"
                                                placement="top"
                                            >
                                                <div v-if="item.assDetail.paths.length">
                                                    <!-- 关联在 {{item.assDetail.paths.length}} 个餐菜单分组中 -->
                                                    <div class="mb-8"> {{ langReplace(this.$t('linkedNumCategory'), [item.assDetail.paths.length]) }} </div>
                                                    <div v-for="(pathArr, i) in item.assDetail.paths" :key="i">
                                                        {{pathArr.join('/')}}
                                                    </div>
                                                </div>
                                                <div class="mt-20" v-if="item.assDetail.materialNameList.length">
                                                    <!-- 关联了 {{item.assDetail.materialNameList.length}} 个口味加料库 -->
                                                    <div class="mb-8">
                                                        {{ langReplace(this.$t('linkedNumModifier'), [item.assDetail.materialNameList.length]) }}
                                                    </div>
                                                    <div>
                                                <span
                                                    class="mr-12"
                                                    v-for="(text, i) in item.assDetail.materialNameList"
                                                    :key="i">{{text}}
                                                </span>
                                                    </div>
                                                </div>
                                            </b-popover>
                                        </div>
                                    </div>
                                </div>
                            </vue-perfect-scrollbar>
                        </div>
                    </b-col>
                    <!--已选-->
                    <b-col lg="6" md="12" sm="12" v-if="showSort">
                        <div class="bg-f5f5f5">
                            <div class="color999 mb-8 pt-8 px-20">{{$t('selected')}}</div>
                            <vue-perfect-scrollbar
                                :settings="{maxScrollbarLength: 150}"
                                class="selectedWrp"
                            >
                                <draggable
                                    v-model="selectedTable"
                                    class="d-flex flex-wrap"
                                    group="tagList"
                                    animation="300"
                                    dragClass="dragClass"
                                    ghostClass="ghostClass"
                                    chosenClass="chosenClass"
                                    @start=""
                                    @end=""
                                >
                                    <div
                                        class="itemWrp py-20 px-16 d-flex"
                                        style="border: 1px solid #F5F5FA"
                                        :key="index"
                                        v-for="(item, index) in selectedTable">
                                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                                        <div class="ml-32" style="width: 70%">
                                            <div>{{item.name}}</div>
                                        </div>
                                        <b-button variant="flat-primary" class="p-0" @click.stop="deleteSelectFun(item)">{{$t('delete')}}</b-button>
                                    </div>
                                </draggable>
                            </vue-perfect-scrollbar>
                        </div>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import draggable from 'vuedraggable'
    import {mapState} from 'vuex'
    import {meal_all} from '@/api/modules/product'

    export default {
        components: {
            draggable
        },
        props: {
            //弹窗标题
            modalTitle: {
                type: String,
                default: ''
            },
            //默认选中的数组
            defaultSelected: {
                type: Array,
                default: () => []
            },
            //已有的餐品数组
            defaultMealArr: {
                type: Array,
                default: () => []
            },
            //是否显示排序
            showSort: {
                type: Boolean,
                default: true
            }
        },
        data() {
            return {
                visible: false,
                keyword: '',
                selectedArr: [],
                mealTable: [],
                selectedTable: [],
                //保存删除的数组
                deleteList: [],
                //当前取消勾选的数组
                delData: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (newVal) {

                    this.searchFun(() => {
                        this.selectedArr = this.defaultSelected
                    })
                }else {
                    this.deleteList = []
                    this.delData = []
                    this.selectedArr = []
                    for (let key in this.$data) {
                        if (key !== 'visible') {
                            this[key] = this.$options.data()[key]
                        }
                    }
                }
            },
            selectedArr(newVal, oldVal) {
                //取消勾选的时候执行
                if(newVal.length === oldVal.length){
                    return
                }
                if(newVal.length < oldVal.length) {
                    //删除
                    let delData = oldVal.filter((oldId) => {
                        return !newVal.includes(oldId)
                    })
                    delData.map(mealId => {
                        //如果有assId，表示是服务器下发，需要修改isDelete
                        let obj = this.defaultMealArr.find(item => item.mealId === mealId)

                        if(obj?.assId && !this.deleteList.some(item => item.mealId === obj.mealId)) {
                            this.deleteList.push({
                                ...obj,
                                isDelete: 1
                            })
                        }
                    })
                    //所有取消勾选的数组
                    this.delData = delData
                }

                if(!newVal.length) {
                    this.selectedTable = []
                }else {
                    this.selectedTable = newVal.map(mealId => {
                        //如果有传入默认的餐品数组，则优先从默认的数组中查找
                        let obj = this.defaultMealArr.find(item => item.mealId === mealId)
                        if(!obj) {
                            obj = this.mealTable.find(item => item.mealId === mealId)
                        }
                        return obj
                    })
                }
            }
        },
        methods: {
            setPriceFun(val) {
                if(val.minPrice === val.maxPrice) {
                    return Number(val.basePrice) / 100
                }
                return `$${Number(val.minPrice) / 100} - $${Number(val.maxPrice) / 100}`
            },
            showPopoverFun(val) {
                return val.assDetail?.materialNameList?.length || val.assDetail?.paths?.length
            },
            searchFun(callback) {
                meal_all({
                    mealName: this.keyword,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.mealTable = (res || []).map(item => {
                        if (item.mealSpecificationList?.length) {
                            item.mealSpecificationText = item.mealSpecificationList.map(obj => {
                                return `${obj.name}：$${Number(obj.price) / 100}`
                            })
                        }
                        return item
                    })
                    callback && callback()
                })
            },
            submitFun({hideModal, showSubmitLoading}) {
                this.$emit('deleteChange', this.deleteList, this.delData)
                this.$emit('submit', this.selectedTable, {hideModal, showSubmitLoading})
            },
            deleteSelectFun(item) {
                this.selectedArr = this.selectedArr.filter(val => val !== item.mealId)
            }
        }
    }

</script>

<style lang="scss" scoped>
    .itemWrp {
        width: 100%;
        background-color: #ffffff;
    }

    .optionalWrp {
        width: 100%;
        height: calc(100vh - 390px);
    }

    .selectedWrp {
        width: 100%;
        height: calc(100vh - 350px);
    }
</style>
