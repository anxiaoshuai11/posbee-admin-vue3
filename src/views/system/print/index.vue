<template>
    <div class="default-card pb-20">
        <div class="py-24 px-40 d-flex align-items-center justify-content-between">
            <SubTitle title="打印设置" remark="打印方案新建成功后，请到门店Pad端绑定打印机"/>
            <b-button class="" variant="primary" @click="$refs.ActionModal.visible = true">
                <feather-icon icon="PlusIcon" size="14"/>
                <span class="ml-8">新建打印方案</span>
            </b-button>
        </div>
        <div class="line"></div>
        <Search v-model="searchForm" @search="productPrintingList"></Search>
        <b-table
            class="mt-20"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            no-sort-reset
            hover
            no-local-sorting
            :empty-text="$t('tableNoData')"
        >
            <template #cell(actions)="{item}">
                <b-button variant="flat-primary" class="p-0" @click="copyFun(item.id)">复制</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">编辑</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item.id)">删除</b-button>
            </template>
        </b-table>
        <!--新建打印方案-->
        <ActionModal ref="ActionModal"></ActionModal>
        <!--前台打印方案-->
        <ForegroundPrintPopup ref="ForegroundPrintPopup" :curId="curId"></ForegroundPrintPopup>
        <!--后厨打印方案-->
        <KitchenPrintPopup ref="KitchenPrintPopup" :curId="curId"></KitchenPrintPopup>
        <!--标签打印方案-->
        <TagPrintPopup ref="TagPrintPopup" :curId="curId"></TagPrintPopup>
    </div>
</template>

<script>
    import Search from './components/Search'
    import ActionModal from './components/ActionModal'
    import ForegroundPrintPopup from './components/ForegroundPrintPopup/index'
    import KitchenPrintPopup from './components/KitchenPrintPopup/index'
    import TagPrintPopup from './components/TagPrintPopup/index'
    import {mapState} from 'vuex'
    import {
        printing_list,
        printing_remove,
        printing_copy
    } from '@/api/modules/print'

    export default {
        components: {
            Search,
            ActionModal,
            ForegroundPrintPopup,
            KitchenPrintPopup,
            TagPrintPopup
        },
        data() {
            this.tableColumns = [
                {key: 'check', label: ''},
                {key: 'name', label: '打印方案名称'},
                {key: 'typeText', label: '方案类型'},
                {key: 'dingStyleIdsText', label: '就餐方式'},
                {key: 'receiptText', label: '涉及小票'},
                {key: 'actions', label: '操作'},
            ]
            return {
                tableData: [],
                searchForm: {},
                curId: undefined
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('print', [
                'typeOption',
                'diningStyleOption'
            ])
        },
        created() {
            this.$store.commit('print/SET_TYPE_OPTION', [
                {label: '前台打印方案', value: 1},
                {label: '后厨打印方案', value: 2},
                {label: '标签打印方案', value: 3}
            ])
            this.$store.commit('print/SET_DINING_STYLE_OPTION', [
                {label: '自营外卖', value: 2},
                {label: '门店自提', value: 3},
                {label: '车道自提', value: 4}
            ])
            this.$store.commit('print/SET_CUE_TONE_OPTION', [
                {label: '无提示音', value: 0},
                {label: '1声', value: 1},
                {label: '2声', value: 2},
                {label: '3声', value: 3},
            ])
            this.$store.commit('print/SET_COPIES_OPTION', [
                {label: '1份', value: 1},
                {label: '2份', value: 2},
                {label: '3份', value: 3}
            ])
            this.productPrintingList()
            this.$bus.$on('productPrintingList', this.productPrintingList)
        },
        beforeDestroy() {
            this.$bus.$off('productPrintingList')
        },
        methods: {
            productPrintingList() {
                const {searchForm, merchantDetail} = this
                printing_list({
                    dingStyleId: searchForm.diningStyle?.value || '',
                    merchantId: merchantDetail.merchantId,
                    name: searchForm.name || '',
                    //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                    type: searchForm.type?.value || ''
                }).then(res => {
                    this.tableData = (res || []).map(item => {
                        //方案类型
                        let obj = this.typeOption.find(option => option.value === Number(item.type))
                        if(obj) {
                            item.typeText = obj.label
                        }
                        //就餐方式
                        if(item.dingStyleIds) {
                            item.dingStyleIds = JSON.parse(item.dingStyleIds).map(item => {
                                let obj = this.diningStyleOption.find(option => option.value === item)
                                return obj.label
                            })
                            item.dingStyleIdsText = item.dingStyleIds.join('、')
                        }
                        if(!item.extendJson) {
                            return item
                        }
                        //涉及小票
                        let extendJson = item.extendJson = JSON.parse(item.extendJson)

                        if(extendJson.receiptIds?.length) {
                            //筛选选中的涉及小票选项
                            let arr = extendJson.receiptOptions.filter(option => {
                               return extendJson.receiptIds.some(val => option.value === val)
                            })
                            if(arr?.length) {
                                item.receiptText =  arr.map(item => {
                                    return item.label
                                }).join('、')
                            }
                        }
                        return item
                    })
                })
            },
            deleteFun(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '确认要删除该打印方案？',
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        printing_remove({
                            id: val,
                            merchantId: this.merchantDetail.merchantId
                        }).then(res => {
                            showSubmitLoading(false)
                            hideModal()
                            this.$message.success()
                            this.productPrintingList()
                        }).catch(err => {
                            showSubmitLoading(false)
                        })
                    }
                })
            },
            copyFun(id) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '确认要复制该打印机方案？',
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        printing_copy(id).then(res => {
                            showSubmitLoading(false)
                            hideModal()
                            this.$message.success()
                            this.productPrintingList()
                        }).catch(err => {
                            showSubmitLoading(false)
                        })
                    }
                })
            },
            editFun(val) {
                this.curId = val.id
                if(val.type === 1) {
                    this.$refs['ForegroundPrintPopup'].visible = true
                }else if(val.type === 2) {
                    this.$refs['KitchenPrintPopup'].visible = true
                }else if(val.type === 3) {
                    this.$refs['TagPrintPopup'].visible = true
                }
            }
        }
    }

</script>

<style>

</style>
