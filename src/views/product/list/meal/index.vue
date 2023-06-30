<template>
    <div class="pt-20">
        <b-row class="m-0 pl-28">
            <b-col lg="2" md="6" sm="12">
                <b-form-group
                    :label="$t('meal')"
                    label-for="input-default"
                    class="m-0"
                >
                    <b-form-input v-model="keyword" :placeholder="$t('placeholder.inputMealName')"/>
                </b-form-group>
            </b-col>
            <b-col lg="2" md="6" sm="12">
                <b-form-group
                    :label="$t('priceOptions')"
                    label-for="input-default"
                    class="m-0"
                >
                    <v-select
                        v-model="strategy"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="label"
                        :options="strategyOption"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
            <b-col lg="8" md="12" sm="12">
                <b-form-group
                    :label="$t('inventory')"
                    label-for="input-default"
                    class="m-0"
                >
                    <b-row class="p-0">
                        <b-col lg="3" md="6" sm="12" class="">
                            <v-select
                                v-model="inventory"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="inventoryOption"
                                :clearable="false"
                            />
                        </b-col>
                        <b-col lg="6" md="6" sm="12" class="pl-40">
                            <b-button
                                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                                variant="primary"
                                class="w-94"
                                @click="searchFun"
                            >{{$t('query')}}
                            </b-button>
                            <b-button
                                class="resetBtn w-94 cancel-btn ml-20"
                                variant="outline-primary"
                                @click="resetFun"
                            >{{$t('reset')}}
                            </b-button>
                        </b-col>
                    </b-row>
                </b-form-group>
            </b-col>
        </b-row>
        <b-table
            class="mt-40"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            no-sort-reset
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            hover
            no-local-sorting
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(check)="{item}">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template v-slot:head(usableSaleNum)="{item}">
                <div class="d-flex">
                    <span>{{$t('todayCanUse')}}</span>
                    <div id="sale-num-tip" class="popover-icon ml-8"></div>
                </div>
            </template>
            <template v-slot:head(actions)="{item}">
                <div class="d-flex justify-content-between">
                    <span>{{$t('actions')}}</span>
                    <TableSet
                        size="18"
                        :defaultColumns="defaultColumns"
                        :headerType="3"
                        @change="(val) => tableColumns = val">
                    </TableSet>
                </div>
            </template>
            <template #cell(check)="{item}">
                <b-form-checkbox-group v-model="tableChecked">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <template #cell(image)="{item}">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">
                    <b-img width="50px" v-if="item.image" :src="item.image" alt=""/>
                </b-link>
            </template>
            <template #cell(name)="{item}">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">
                    {{ item.name }}
                </b-link>
            </template>
            <template #cell(createTime)="{item}">
                <div class="ws-noWrp">
                    <div class="color333">{{item.createTime | formatAMPM()}}</div>
                </div>
            </template>

            <template #cell(actions)="{item}">
               <div class="ws-noWrp">
                   <b-button variant="flat-primary" class="p-0" @click="usageFun(item)">{{$t('usage')}}</b-button>
                   <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">{{$t('edit')}}</b-button>
                   <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">{{$t('delete')}}</b-button>
               </div>
            </template>
        </b-table>
        <Pagination
            :tableData="tableData"
            :totalRows="totalRows"
            @pagination="paginationFun"
        />
        <b-popover
            target="sale-num-tip"
            triggers="hover"
            placement="top"
        >
            <span>{{$t('inventoryTooltip')}}</span>
        </b-popover>
        <UsageModal ref="UsageModal" usageType="meal" :curItem="curItem"></UsageModal>
        <EditTaxModal ref="EditTaxModal" :tableChecked="tableChecked"></EditTaxModal>
        <EditDescriptionModal ref="EditDescriptionModal" :tableChecked="tableChecked"></EditDescriptionModal>
    </div>
</template>

<script>
    import EditTaxModal from './components/EditTaxModal'
    import EditDescriptionModal from './components/EditDescriptionModal'
    import {formatAMPM} from '@/utils/time'
    import {tableCheck} from '@/mixins/tableCheck'
    import UsageModal from '../../components/UsageModal'
    import {mapState} from 'vuex'
    import {
        meal_page,
        meal_remove,
    } from '@/api/modules/product'

    export default {
        components: {
            UsageModal,
            EditTaxModal,
            EditDescriptionModal
        },
        mixins: [tableCheck],
        filters: {
            formatAMPM
        },
        data() {
            this.strategyOption = [
                {label: this.$t('allOptions'), value: 0},
                {label: this.$t('singlePrice'), value: 1},
                {label: this.$t('variantsPrice'), value: 2},
                {label: this.$t('timePrice'), value: 3},
            ]
            this.inventoryOption = [
                {label: this.$t('allOptions'), value: 0},
                {label: this.$t('haveAndNolimit'), value: 1},
                {label: this.$t('haveAndLimit'), value: 2},
                {label: this.$t('timePrice'), value: 3},
            ]
            return {
                tableColumns: [
                    {key: 'check', label: ''},
                    {key: 'image', label: this.$t('mealImg'), i18Label: 'mealImg', active: true},
                    {key: 'name', label: this.$t('meal'), i18Label: 'meal', sortable: true, active: true},
                    {key: 'priceRange', label: this.$t('cost'), i18Label: 'cost', active: true},
                    {key: 'repertoryNum', label: this.$t('todayHave'), i18Label: 'todayHave', active: true},
                    {key: 'usableSaleNum', label: this.$t('todayCanUse'), i18Label: 'todayCanUse', active: true},
                    {key: 'shortcutKey', label: this.$t('shortcutKey'), i18Label: 'shortcutKey', active: true},
                    {key: 'createTime', label: this.$t('createdTime'), i18Label: 'createdTime', sortable: true, active: true},
                    {key: 'actions', label: this.$t('actions'), i18Label: 'actions'},
                ],
                keyword: '',
                tableData: [],
                totalRows: 0,
                //选中
                tableChecked: [],
                //排序类型
                sortBy: 'createTime',
                //默认降序
                sortDesc: true,
                defaultColumns: [],
                //价格策略
                strategy: {label: this.$t('allOptions'), value: 0},
                //库存
                inventory: {label: this.$t('allOptions'), value: 0},
                pagination: {
                    pageNum: 1,
                    pageSize: 10
                },
                curItem: {}
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            orders() {
                return {
                    asc: !this.sortDesc,
                    column: this.sortBy
                }
            }
        },
        watch: {
            orders(newVal) {
                this.getMealPage()
            }
        },
        created() {
            this.getMealPage()
            this.$bus.$on('getMealPage', this.getMealPage)
        },
        mounted() {
            this.defaultColumns = this.tableColumns
        },
        beforeDestroy() {
            this.$bus.$off('getMealPage')
        },
        methods: {
            getMealPage() {
                meal_page({
                    condition: {
                        isDelete: 0,
                        merchantId: this.merchantDetail.merchantId,
                        name: this.keyword,
                        //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格
                        priceStrategyType: this.strategy.value || null,
                        //库存类型 1:有货，不限库存 2:有货，限库存 3:缺货
                        repertoryType: this.inventory.value || null
                    },
                    orders: [this.orders],
                    ...this.pagination,
                    searchCount: true
                }).then(res => {
                    this.totalRows = res.total
                    this.tableData = (res.list || []).map(item => {
                        if (item.repertoryType === 1) {
                            item.usableSaleNum = item.repertoryNum = this.$t('unLimit')
                        } else if (item.repertoryType === 3) {
                            item.usableSaleNum = item.repertoryNum = this.$t('outOfStock')
                        }
                        //单规格，或者最大最小值相等时
                        if(item.priceStrategyType === 1 || item.minPrice === item.maxPrice) {
                            item.priceRange = `$${Number(item.basePrice) / 100}`
                        }else{
                            item.priceRange = `$${Number(item.minPrice) / 100} - $${(item.maxPrice) / 100}`
                        }
                        return item
                    })
                })
            },
            resetFun() {
                this.keyword = ''
                this.strategy = {label: this.$t('allOptions'), value: 0}
                this.inventory = {label: this.$t('allOptions'), value: 0}
            },
            paginationFun(val) {
                this.pagination = val
                this.getMealPage()
            },
            searchFun() {
                this.pagination.pageNum = 1
                this.getMealPage()
            },
            editFun(item) {
                this.$store.commit('mealList/SET_ACTION_POPUP', {
                    visible: true,
                    id: item.id
                })
            },
            usageFun(item) {
                this.curItem = item
                this.$refs.UsageModal.visible = true
            },
            deleteFun(ids) {
                ids = ids || this.tableChecked
                this.checkEmptyMsg(ids, () => {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        content: this.$t('confirmDelSelectMeal'),
                        confirmCallback: ({hideModal, showSubmitLoading}) => {
                            showSubmitLoading(true)
                            meal_remove({
                                ids,
                                merchantId: this.merchantDetail.merchantId
                            }).then(res => {
                                this.getMealPage()
                                this.$message.success()
                                this.tableChecked = []
                                hideModal()
                                showSubmitLoading(false)
                            }).catch(err => {
                                showSubmitLoading(false)
                            })
                        }
                    })
                })
            },
            //批量修改税
            editTaxFun() {
                this.checkEmptyMsg(this.tableChecked, () => {
                    this.$refs.EditTaxModal.visible = true
                })
            },
            //批量修改描述
            editDescriptionFun() {
                this.checkEmptyMsg(this.tableChecked, () => {
                    this.$refs.EditDescriptionModal.visible = true
                })
            },
            checkEmptyMsg(arr = [], callback) {
                if (!arr.length) {
                    this.$message.show({
                        title: this.$t('selectedItems'),
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                callback && callback()
            }
        }
    }

</script>

<style>

</style>
