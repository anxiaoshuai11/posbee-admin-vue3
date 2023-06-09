<template>
    <div class="pt-20">
        <b-form-group
            label="口味加料库"
            label-for="input-default"
            class="px-40 m-0"
        >
            <b-row class="m-0 ">
                <b-col lg="3" md="6" sm="12" class="p-0">
                    <b-form-input v-model="kewords" placeholder="请输入口味加料库名称"/>
                </b-col>
                <b-col lg="9" md="6" sm="12" class="pl-40">
                    <b-button
                        @click="searchFun"
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="primary"
                        class="w-94"
                    >查询
                    </b-button>
                    <b-button
                        @click="kewords = ''"
                        class="resetBtn w-94 cancel-btn ml-20"
                        variant="outline-primary"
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
                <b-form-checkbox-group v-model="tableChecked">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <template #cell(optionTextArr)="{item}">
                <div class="color333">
                    {{item.optionTextArr.join('、')}}
                </div>
            </template>
            <template #cell(createTime)="{item}">
                <div class="ws-noWrp">
                    <div class="color333 ws-noWrp">{{item.createTime | formatAMPM}}</div>
                </div>
            </template>
            <template #cell(actions)="{item}">
                <div class="ws-noWrp">
                    <b-button variant="flat-primary" class="p-0" @click="usageFun(item)">使用情况</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item.id)">编辑</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">删除</b-button>
                </div>
            </template>
        </b-table>
        <Pagination
            :tableData="tableData"
            :totalRows="totalRows"
            @pagination="paginationFun"
        />
        <UsageModal ref="UsageModal" usageType="charging" :curItem="curItem"></UsageModal>
    </div>
</template>

<script>
    import {mapState} from 'vuex'
    import {material_page} from '@/api/modules/product'
    import {tableCheck} from '@/mixins/tableCheck'
    import {formatAMPM} from '@/utils/time'
    import UsageModal from '../../components/UsageModal'
    import {material_remove} from '@/api/modules/product'

    export default {
        components: {
            UsageModal
        },
        mixins: [tableCheck],
        filters: {
            formatAMPM
        },
        data() {
            this.tableColumns = [
                {key: 'check', label: ''},
                {key: 'name', label: '口味加料库'},
                {key: 'optionTextArr', label: '口味加料库选项'},
                {key: 'createTime', label: '创建时间', sortable: true},
                {key: 'actions', label: '操作'},
            ]
            return {
                kewords: '',
                tableData: [],
                totalRows: 0,
                //选中
                tableChecked: [],
                //排序类型
                sortBy: 'createTime',
                sortDesc: true,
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
                this.materialPageList()
            }
        },
        mounted() {
            this.$bus.$on('materialPageList', this.materialPageList)
            this.materialPageList()
        },
        beforeDestroy() {
            this.$bus.$off('materialPageList')
        },
        methods: {
            materialPageList() {
                material_page({
                    condition: {
                        isDelete: 0,
                        merchantId: this.merchantDetail.merchantId,
                        name: this.kewords
                    },
                    orders: [this.orders],
                    ...this.pagination,
                    searchCount: true
                }).then(res => {
                    this.totalRows = res.total
                    this.tableData = res.list?.map(item => {
                        item.optionTextArr = item.optionList.map(obj => {
                            return `${obj.name}(¥${obj.price / 100})`
                        })
                        return item
                    })
                })
            },
            searchFun() {
                this.pagination.pageNum = 1
                this.materialPageList()
            },
            paginationFun(val) {
                this.pagination = val
                this.materialPageList()
            },
            editFun(id) {
                this.$store.commit('chargingList/SET_ACTION_POPUP', {
                    visible: true,
                    id
                })
            },
            usageFun(item) {
                this.curItem = item
                this.$refs.UsageModal.visible = true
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
                    content: '确认要删除已选择的口味加料库？',
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        material_remove({
                            ids,
                            merchantId: this.merchantDetail.merchantId
                        }).then(res => {
                            this.materialPageList()
                            this.$message.success()
                            hideModal()
                        })
                    }
                })
            }
        }
    }

</script>

<style>

</style>
