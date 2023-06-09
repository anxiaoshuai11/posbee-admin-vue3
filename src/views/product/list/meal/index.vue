<template>
    <div class="pt-20">
        <b-row class="m-0 pl-28">
            <b-col lg="2" md="6" sm="12">
                <b-form-group
                    label="餐品"
                    label-for="input-default"
                    class="m-0"
                >
                    <b-form-input v-model="keyword" placeholder="请输入餐品名称"/>
                </b-form-group>
            </b-col>
            <b-col lg="2" md="6" sm="12">
                <b-form-group
                    label="价格策略"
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
                    label="库存"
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
                            >查询
                            </b-button>
                            <b-button
                                class="resetBtn w-94 cancel-btn ml-20"
                                variant="outline-primary"
                                @click="resetFun"
                            >重置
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
                    <span>今日可用库存</span>
                    <div id="sale-num-tip" class="popover-icon ml-8"></div>
                </div>
            </template>
            <template v-slot:head(actions)="{item}">
                <div class="d-flex justify-content-between">
                    <span>操作</span>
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
                   <b-button variant="flat-primary" class="p-0" @click="usageFun(item)">使用情况</b-button>
                   <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">编辑</b-button>
                   <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">删除</b-button>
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
            <span>今日可用库存为今天客户还可以下单的库存，如果出现0[负数]，[负数]为餐品数量超过今日库存的数量。</span>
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
                {label: '所有', value: 0},
                {label: '单规格价格', value: 1},
                {label: '多规格价格', value: 2},
                {label: '特定时间价格', value: 3},
            ]
            this.inventoryOption = [
                {label: '所有', value: 0},
                {label: '有货，不限库存', value: 1},
                {label: '有货，限库存', value: 2},
                {label: '特定时间价格', value: 3},
            ]
            return {
                tableColumns: [
                    {key: 'check', label: ''},
                    {key: 'image', label: '餐品图片', i18Label: '餐品图片', active: true},
                    {key: 'name', label: '餐品', i18Label: '餐品', sortable: true, active: true},
                    {key: 'priceRange', label: '价格', i18Label: '价格', active: true},
                    {key: 'repertoryNum', label: '今日库存', i18Label: '今日库存', active: true},
                    {key: 'usableSaleNum', label: '今日可用库存', i18Label: '今日可用库存', active: true},
                    {key: 'shortcutKey', label: '快捷键', i18Label: '快捷键', active: true},
                    {key: 'createTime', label: '创建时间', i18Label: '创建时间', sortable: true, active: true},
                    {key: 'actions', label: '操作', i18Label: '操作'},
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
                strategy: {label: '所有', value: 0},
                //库存
                inventory: {label: '所有', value: 0},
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
                            item.usableSaleNum = item.repertoryNum = '不限'
                        } else if (item.repertoryType === 3) {
                            item.usableSaleNum = item.repertoryNum = '缺货'
                        }
                        //除了单规格，并且最大最小值不相等时
                        if (item.priceStrategyType !== 1 && item.minPrice !== item.maxPrice) {
                            item.priceRange = `$${Number(item.minPrice) / 100} - $${(item.maxPrice) / 100}`
                        }else {
                            item.priceRange = `$${Number(item.basePrice) / 100}`
                        }
                        return item
                    })
                })
            },
            resetFun() {
                this.keyword = ''
                this.strategy = {label: '所有', value: 0}
                this.inventory = {label: '所有', value: 0}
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
                        content: '确认要删除已选择的餐品？',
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
                        title: '请先勾选相关内容',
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
