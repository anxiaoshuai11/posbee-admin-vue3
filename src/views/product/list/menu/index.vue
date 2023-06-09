<template>
    <div class="pt-20">
        <b-form-group
            label="菜单"
            label-for="input-default"
            class="px-40 m-0"
        >
            <b-row class="m-0 ">
                <b-col lg="3" md="6" sm="12" class="p-0">
                    <b-form-input v-model="kewords" placeholder="请输入菜单名称"/>
                </b-col>
                <b-col lg="9" md="6" sm="12" class="pl-40">
                    <b-button
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="primary"
                        class="w-94"
                        @click="searchBtnFun"
                    >
                        查询
                    </b-button>
                    <b-button
                        class="resetBtn w-94 cancel-btn ml-20"
                        variant="outline-primary"
                        @click="kewords = ''"
                    >重置
                    </b-button>
                </b-col>
            </b-row>
        </b-form-group>
        <b-table
            class="mt-40"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            no-sort-reset
            no-local-sorting
            hover
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(check)="{item}">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{item}">
                <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
            </template>
            <template #cell(name)="{item}">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">{{item.name}}</b-link>
            </template>
            <template #cell(actions)="{item}">
                <div class="ws-noWrp">
                    <b-button variant="flat-primary" class="p-0" @click="editFun(item)">编辑</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">删除</b-button>
                </div>
            </template>
        </b-table>
        <Pagination
            :tableData="tableData"
            :totalRows="totalRows"
            @pagination="paginationFun"
        />
        <SortTableModal
            v-model="sortVisible"
            title="菜单排序"
            :columns="sortColumns"
            :tableData="sortTable"
            @confirm="sortConfirmFun">
        </SortTableModal>
    </div>
</template>

<script>
    import {
        menu_page,
        menu_remove,
        menu_parents,
        menu_sort
    } from '@/api/modules/product'
    import {mapState} from 'vuex'
    import {formatAMPM} from '@/utils/time'
    import {tableCheck} from '@/mixins/tableCheck'

    export default {
        mixins: [tableCheck],
        data() {
            this.tableColumns = [
                {key: 'check', label: '', width: '50px'},
                {key: 'name', label: '菜单名称'},
                {key: 'sort', label: '排序', sortable: true},
                {key: 'createTime', label: '创建时间', sortable: true},
                {key: 'actions', label: '操作'}
            ]
            this.sortColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: '菜单名称'}
            ]
            return {
                kewords: '',
                tableData: [],
                totalRows: 0,
                //选中
                tableChecked: [],
                //排序类型
                sortBy: 'createTime',
                //默认降序
                sortDesc: true,
                pagination: {
                    pageNum: 1,
                    pageSize: 10
                },
                sortVisible: false,
                sortTable: []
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
            sortVisible(newVal) {
                if (newVal) {
                    this.sortTableList()
                }
            },
            orders(newVal) {
                this.menuTableList()
            }
        },
        mounted() {
            this.menuTableList()
            //更新列表
            this.$bus.$on('menuTableList', this.menuTableList)
        },
        beforeDestroy() {
            this.$bus.$off('menuTableList')
        },
        methods: {
            editFun(item) {
                this.$store.commit('menuList/SET_ACTION_POPUP', {
                    menuId: item.id,
                    visible: true
                })
            },
            searchBtnFun() {
                this.pagination.pageNum = 1
                this.menuTableList()
            },
            menuTableList() {
                menu_page({
                    condition: {
                        // isDelete: 0
                        merchantId: this.merchantDetail.merchantId,
                        name: this.kewords,
                    },
                    orders: [this.orders],
                    ...this.pagination,
                    searchCount: true
                }).then(res => {
                    this.totalRows = res.total
                    this.tableData = res?.list.map(item => {
                        item.createTime = formatAMPM(item.createTime)
                        return item
                    }) || []
                })
            },
            sortTableList() {
                menu_parents({
                    merchantId: this.merchantDetail.merchantId,
                    menuName: ''
                }).then(res => {
                    this.sortTable = res
                })
            },
            paginationFun(val) {
                this.pagination = val
                this.menuTableList()
            },
            deleteFun(ids) {
                ids = ids || this.tableChecked
                if (!ids.length) {
                    this.$message.show({
                        title: '请先勾选相关内容',
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '确认要删除已选择的菜单？',
                    confirmCallback: ({hideModal}) => {
                        menu_remove({
                            ids,
                            merchantId: this.merchantDetail.merchantId
                        }).then(res => {
                            this.menuTableList()
                            this.$message.success()
                            hideModal()
                        })
                    }
                })
            },
            sortConfirmFun(list) {
                menu_sort({
                    merchantId: this.merchantDetail.merchantId,
                    pbSortDTO: {
                        sorts: [...list]
                    }
                }).then(res => {
                    this.menuTableList()
                    this.sortVisible = false
                    this.$message.success()
                })
            }
        }
    }

</script>

<style>

</style>
