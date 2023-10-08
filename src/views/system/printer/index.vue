<template>
    <div>
        <div class="d-flex align-items-center justify-content-between">
            <SubTitle :title="$t('printerSetting')" :remark="$t('printerTitleTip')"/>
            <b-button class="" variant="primary" @click="$refs.ActionModal.visible = true">
                <feather-icon icon="PlusIcon" size="14"/>
                <span class="ml-8">{{$t('addNewPrintePlan')}}</span>
            </b-button>
        </div>
        <div class="default-card pb-20 mt-1">
            <Search v-model="searchForm" @search="productPrintingList"></Search>
            <b-table
                class="mt-20 ws-noWrp"
                :items="tableData"
                responsive
                :fields="tableColumns"
                show-empty
                primary-key="id"
                no-sort-reset
                hover
                no-local-sorting
                :empty-text="$t('tableNoData')"
            >
                <template #cell(name)="{item}">
                    <div class="w-184 word-break">{{item.name}}</div>
                    <div v-if="item.printerIp" class="color999">
                        <div v-if="item.type === 1">{{item.deviceName}}</div>
                        <div>{{item.printerIp}}</div>
                    </div>
                    <div v-else class="text-danger">{{ $t('notRelated') }}</div>
                </template>
                <template #cell(actions)="{item}">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0" @click="copyFun(item.id)">{{$t('copy')}}</b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">{{$t('edit')}}</b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item.id)">{{$t('delete')}}</b-button>
                    </div>
                </template>
            </b-table>
            <!--新建打印方案-->
            <ActionModal ref="ActionModal"></ActionModal>
            <!--前台打印方案-->
            <ForegroundPopup ref="ForegroundPopup"></ForegroundPopup>
            <!--后厨打印方案-->
            <KitchenPopup ref="KitchenPopup"></KitchenPopup>
            <!--标签打印方案-->
            <TagPopup ref="TagPopup"></TagPopup>
        </div>
    </div>
</template>

<script>
    import Search from './components/Search'
    import ActionModal from './components/ActionModal'
    import ForegroundPopup from './components/ForegroundPopup/index'
    import KitchenPopup from './components/KitchenPopup/index'
    import TagPopup from './components/TagPopup/index'
    import {mapState} from 'vuex'
    import {
        printing_list,
        printing_remove,
        printing_copy
    } from '@/api/modules/printer'
    import {typeOption, diningStyleOption} from '@/dictionary/printer'

    export default {
        components: {
            Search,
            ActionModal,
            ForegroundPopup,
            KitchenPopup,
            TagPopup
        },
        data() {
            this.tableColumns = [
                {key: 'name', label: this.$t('printPlanName')},
                {key: 'typeText', label: this.$t('planType')},
                {key: 'dingStyleIdsText', label: this.$t('eatWay')},
                // {key: 'receiptText', label: this.$t('involvedReceipts')},
                {key: 'actions', label: this.$t('actions')},
            ]
            this.typeOption = typeOption
            this.diningStyleOption = diningStyleOption
            return {
                tableData: [],
                searchForm: {}
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        created() {
            this.productPrintingList()
            this.$bus.$on('productPrintingList', this.productPrintingList)
            //根据方案类型打开对于的样式配置弹窗
            this.$bus.$on('openTicketPopup', this.openPopup)
            //获取配置的多语言列表，在编辑方案的时候会用到
            this.$store.dispatch('printer/getLanguageList')
            //获取ticket样式的就餐方式多语言配置
            // this.$store.dispatch('printer/languageDetailMapKey')
        },
        beforeDestroy() {
            this.$bus.$off('productPrintingList')
            this.$bus.$off('openTicketPopup')
        },
        methods: {
            productPrintingList() {
                const {searchForm, merchantDetail} = this
                printing_list({
                    dingStyleId: searchForm.diningStyle?.value || null,
                    merchantId: merchantDetail.merchantId,
                    name: searchForm.name || null,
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
                                return obj ? obj.label : ''
                            })
                            item.dingStyleIdsText = item.dingStyleIds.join('、')
                        }
                        if(!item.extendJson) {
                            return item
                        }
                        //涉及小票
                        let extendJson = item.extendJson = JSON.parse(item.extendJson)
                        let receiptIds = typeof extendJson.receiptIds === 'number' ? [extendJson.receiptIds] : extendJson.receiptIds
                        if(receiptIds?.length) {
                            //筛选选中的涉及小票选项
                            let arr = extendJson.receiptOptions.filter(option => {
                               return receiptIds.some(val => option.value === val)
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
                    content: this.$t('delPrintPlanConfirm'),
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
                    content: this.$t('copyPrintPlanConfirm'),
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
            openPopup(val) {
                this.$store.commit('printer/SCHEME_ID', val.id)
                if(val.type === 1) {
                    this.$refs['ForegroundPopup'].visible = true
                }else if(val.type === 2) {
                    this.$refs['KitchenPopup'].visible = true
                }else if(val.type === 3) {
                    this.$refs['TagPopup'].visible = true
                }
            },
            editFun(val) {
                this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 0)
                this.openPopup(val)
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
