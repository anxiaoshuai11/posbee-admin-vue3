<template>
    <div class="pt-20">
        <b-form-group
            :label="$t('menugroup')"
            label-for="input-default"
            class="px-40 m-0"
        >
            <b-row class="m-0 ">
                <b-col lg="3" md="6" sm="12" class="p-0">
                    <b-form-input v-model="kewords" :placeholder="$t('placeholder.inputmenugroupName')"/>
                </b-col>
                <b-col lg="9" md="6" sm="12" class="pl-40">
                    <b-button
                        @click="searchFun"
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="primary"
                        class="w-94"
                    >{{$t('query')}}
                    </b-button>
                    <b-button
                        @click="kewords = ''"
                        class="resetBtn w-94 cancel-btn ml-20"
                        variant="outline-primary"
                    >{{$t('reset')}}
                    </b-button>
                </b-col>
            </b-row>
        </b-form-group>
        <b-table-simple
            class="mt-40 group-table"
            :items="tableData"
            responsive="lg"
            show-empty
            primary-key="childMenuId"
            no-sort-reset
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            hover
            borderless
            :empty-text="$t('tableNoData')"
        >
            <b-thead>
                <b-tr>
                    <b-th style="width: 50px">
                        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                    </b-th>
                    <b-th style="width: 200px">{{$t('menuName')}}</b-th>
                    <b-th>{{ $t('menuAndSubGroup') }}</b-th>
                    <b-th>{{$t('createdTime')}}</b-th>
                    <b-th>{{$t('actions')}}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item, index) in tableData" :key="index">
                    <b-td>
                        <b-form-checkbox-group v-if="showMenuNameFun(item)" v-model="tableChecked">
                            <b-form-checkbox :value="item.childMenuId"></b-form-checkbox>
                        </b-form-checkbox-group>
                    </b-td>
                    <b-td>
                        <span v-if="showMenuNameFun(item)">{{item.menuName}}</span>
                    </b-td>
                    <b-td>
                        <div class="d-flex" :class="spanClassFun(item.childMenuLevel)">
                            <b-form-checkbox-group v-if="!showMenuNameFun(item)" v-model="tableChecked">
                                <b-form-checkbox :value="item.childMenuId"></b-form-checkbox>
                            </b-form-checkbox-group>
                            <b-link @click="editFun(item)">{{item.childMenuName}}</b-link>
                        </div>
                    </b-td>
                    <b-td>{{item.createTime | formatAMPM}}</b-td>
                    <b-th>
                        <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{$t('edit')}}</b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.childMenuId])">{{$t('delete')}}</b-button>
                    </b-th>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <Pagination
            :tableData="tableData"
            :totalRows="totalRows"
            @pagination="paginationFun"
        />
        <EditChannelModal
            ref="EditChannelModal"
            :tableList="checkedTable">
        </EditChannelModal>
    </div>
</template>

<script>
    import {
        menu_child_list,
        menu_remove
    } from '@/api/modules/product'
    import {mapState} from 'vuex'
    import {formatAMPM} from '@/utils/time'
    import {tableCheck} from '@/mixins/tableCheck'
    import EditChannelModal from './components/EditChannelModal'

    export default {
        components: {
            EditChannelModal
        },
        mixins: [tableCheck],
        data() {
            return {
                kewords: '',
                tableData: [],
                totalRows: 0,
                //选中
                tableChecked: [],
                checkedTable: [],
                //排序类型
                sortBy: 'creatTime',
                //默认降序
                sortDesc: true,
                pagination: {
                    pageNum: 1,
                    pageSize: 10
                },
            }
        },
        filters: {
            formatAMPM
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
        },
        created() {
            this.$bus.$on('getMenuChildList', this.getMenuChildList)
        },
        mounted() {
            this.getMenuChildList()
        },
        beforeDestroy() {
            this.$bus.$off('getMenuChildList')
        },
        methods: {
            //获取列表
            getMenuChildList() {
                menu_child_list({
                    condition: {
                        merchantId: this.merchantDetail.merchantId,
                        name: this.kewords,
                    },
                    orders: [],
                    ...this.pagination,
                    searchCount: true
                }).then(res => {
                    this.totalRows = res.total
                    this.tableData = res.list || []
                })
            },
            searchFun() {
                this.pagination.pageNum = 1
                this.getMenuChildList()
            },
            paginationFun(val) {
                this.pagination = val
                this.getMenuChildList()
            },
            editFun(item) {
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true,
                    menuId: item.childMenuId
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
            },
            deleteFun(ids) {
                ids = ids || this.tableChecked
                this.checkEmptyMsg(ids, () => {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        content: this.$t('confirmDelExistGroup'),
                        confirmCallback: ({hideModal, showSubmitLoading}) => {
                            showSubmitLoading(true)
                            menu_remove({
                                ids,
                                merchantId: this.merchantDetail.merchantId
                            }).then(res => {
                                this.getMenuChildList()
                                this.$message.success()
                                showSubmitLoading(false)
                                hideModal()
                            })
                        }
                    })
                })
            },
            //修改点餐渠道
            updateChannelFun() {
                this.checkEmptyMsg(this.tableChecked, () => {
                    this.checkedTable = this.tableChecked.map(id => {
                        return this.tableData.find(item => id === item.childMenuId)
                    })
                    this.$refs.EditChannelModal.visible = true
                })
            },
            showMenuNameFun(item) {
                return [0, 1].some(level => level === item.childMenuLevel)
            },
            spanClassFun(childMenuLevel) {
                return childMenuLevel === 3 ? 'pl-40' : ''
            }
        }
    }

</script>

<style lang="scss">
</style>
