<template>
    <Modal
        v-model="visible"
        title="添加口味加料库"
        size="lg"
        confirm-text="添加"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <validation-observer ref="chargingRules" tag="form">
            <b-row class=" mt-40 p-0 mx-40">
                <b-col lg="12" md="12" sm="12" class="p-0">
                    <b-form-group label="口味加料库名称" class="w-100 p-0">
                        <b-row class="p-0 m-0">
                            <b-col lg="6" md="6" sm="12" class="p-0">
                                <b-form-input
                                        v-model="keyword"
                                        @keydown.enter.native="searchFun"
                                        placeholder="请输入口味加料库名称"/>
                            </b-col>
                            <b-col lg="4" md="6" sm="6" class="ml-16">
                                <b-button
                                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                                    variant="primary"
                                    class="px-34"
                                    @click="searchFun"
                                >查询
                                </b-button>
                                <b-button
                                    @click="keyword = ''"
                                    class="cancel-btn ml-20 px-34"
                                    variant="outline-primary"
                                >重置
                                </b-button>
                            </b-col>
                        </b-row>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row class="mb-20 mt-32 mx-40">
                <b-col class="p-0">选择口味加料库</b-col>
            </b-row>
            <b-row class="mx-40">
                <b-col lg="12" md="12" sm="12" class="p-0">
                    <b-table
                        :items="tableData"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        sticky-header="48vh"
                        :empty-text="$t('tableNoData')"
                    >
                        <template v-slot:head(check)="{item}">
                            <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                        </template>
                        <template #cell(name)="{item, index}">
                            <div class="d-flex align-items-center">
                                <div>{{item.name}}</div>
                                <div style="width:20px;height:20px;" class="ml-8" v-if="item.assList && item.assList.length">
                                    <feather-icon
                                        icon="AlertCircleIcon"
                                        size="16"
                                        :id="`select-meal-${index}-tip`"
                                        class="cursor-pointer"
                                        style="color: #57C3FF"/>
                                </div>
                            </div>
                            <b-popover
                                v-if="item.assList && item.assList.length"
                                :target="`select-meal-${index}-tip`"
                                triggers="hover"
                                placement="top"
                            >
                                <div v-if="item.assList && item.assList.paths && item.assList.paths.length">
                                    <div class="mb-8">关联在 {{item.assList.paths.length}} 个餐菜单分组中</div>
                                    <div>{{item.assList.paths.join('/')}}</div>
                                </div>
                                <div class="mt-20" v-if="item.assList && item.assList.length">
                                    <div class="mb-8">关联了 {{item.assList.length}} 个餐品</div>
                                    <div>
                                        <span
                                            class="mr-12 color999"
                                            v-for="(ass, i) in item.assList"
                                            :key="i">{{ass.name}}
                                        </span>
                                    </div>
                                </div>
                            </b-popover>
                        </template>
                        <template #cell(check)="{item}">
                            <b-form-checkbox-group v-model="tableChecked">
                                <b-form-checkbox :value="item.id"></b-form-checkbox>
                            </b-form-checkbox-group>
                        </template>
                        <template #cell(optionListText)="{item}">
                            <div class="optionWrp">{{item.optionListText}}</div>
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
    import {material_all} from '@/api/modules/product'
    import {mapState} from 'vuex'
    import {tableCheck} from '@/mixins/tableCheck'

    export default {
        props: {
            sortList: {
                type: Array,
                default: () => []
            },
            deleteList: {
                type: Array,
                default: () => []
            }
        },
        mixins: [tableCheck],
        data() {
            this.tableColumns = [
                {key: 'check', label: ''},
                {key: 'name', label: '口味加料库名称'},
                {key: 'optionListText', label: '口味加料库选项'},
            ]
            return {
                visible: false,
                tableData: [],
                tableChecked: [],
                keyword: ''
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    Object.assign(this.$data, this.$options.data())
                    return
                }
                this.tableChecked = this.sortList.map(item => {
                    return item.id
                })
                this.searchFun()
            },
            tableChecked(newVal, oldVal) {
                //删除
                if (!newVal.length) {
                    return
                }
                if (newVal.length < oldVal.length) {
                    let delData = oldVal.filter((oldId) => {
                        return !newVal.some(newId => oldId === newId)
                    })
                    delData?.map(id => {

                        //如果有assId，表示是服务器下发，需要修改isDelete
                        let obj = this.sortList.find(item => item.id === id)
                        if (obj?.assId) {
                            //判断数组中是否已经存在
                            if (!this.deleteList.some(del => del.id === obj.id)) {

                                this.$emit('update:deleteList', [...this.deleteList, {
                                    ...obj,
                                    isDelete: 1
                                }])
                            }
                        }
                    })
                }
            }
        },
        methods: {
            submitFun() {
                this.visible = false
                let list = this.tableChecked.map((id, index) => {
                    //先从detail接口中拿数据，判断是否是已有的数据
                    let obj = this.sortList.find(item => item.id === id)
                    if (!obj) {
                        obj = this.tableData.find(item => item.id === id)
                    }
                    return {
                        ...obj,
                        sort: index
                    }
                })
                this.$emit('update:sortList', list)
            },
            searchFun() {
                material_all({
                    merchantId: this.merchantDetail.merchantId,
                    name: this.keyword
                }).then(res => {
                    this.tableData = res?.map(item => {
                        //价格为0的不显示价格
                        item.optionListText = item.optionList?.map(option => {
                            option.price = Number(option.price)
                            return option.price ? `${option.name}(¥${option.price / 100})` :  option.name
                        }).join('、')
                        return item
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .optionWrp {
        word-break: break-all;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
    }
</style>
