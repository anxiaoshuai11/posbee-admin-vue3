<template>
    <section>
        <el-table :data="normalTable" border style="width: 100%; margin-top: 20px" height="500" v-loading="loading" :span-method="objectSpanMethod">
            <el-table-column prop="indexs" :label="$t('index')" width="100"></el-table-column>
            <el-table-column prop="name" :label="$t('groupName')"></el-table-column>
            <el-table-column prop="optionName" :label="$t('demandName')"></el-table-column>
            <el-table-column prop="altName" :label="$t('Alt Name') + `（${firstLanguageName}）`"></el-table-column>
            <el-table-column :label="$t('cost')" width="200">
                <template slot-scope="scope">${{ scope.row.price }}</template>
            </el-table-column>
            <el-table-column prop="address" :label="$t('actions')" width="150">
                <template slot-scope="scope">
                    <el-button size="mini" type="text" @click="handleEdit(scope.$index, scope.row)">{{ $t('edit') }}</el-button>
                    <el-button size="mini" type="text" @click="handleDelete(scope.$index, scope.row)">{{ $t('delete') }}</el-button>
                </template>
            </el-table-column>
        </el-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </section>
</template>

<script>
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { salesclass_remove } from '@/api/modules/product';
import { formatAMPM } from '@/utils/time';
import { groupDelete } from '@/api/modules/demand';
export default {
    props: {
        kewords: {
            type: [String],
            default: ''
        }
    },
    mixins: [tableCheck],
    filters: {
        formatAMPM
    },
    data() {
        this.tableColumns = [
            { key: 'check', label: '' },
            { key: 'name', label: this.$t('saleClass') },
            { key: 'altName', label: this.$t('altName') },
            { key: 'description', label: this.$t('describle') },
            { key: 'createTime', label: this.$t('createdTime') },
            { key: 'actions', label: this.$t('actions') }
        ];
        return {
            tableData: [],
            tableChecked: [],
            totalRows: 0,
            pagination: {
                pageNum: 1,
                pageSize: 10
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'firstLanguageName']),
        ...mapState('demand', ['loading']),
        normalTable() {
            return this.TreeToObj(this.tableData);
        }
    },
    created() {
        this.getList();
        this.$bus.$on('salesClassPage', this.salesClassPage);
    },
    beforeDestroy() {
        this.$bus.$off('salesClassPage');
    },
    methods: {
        async getList() {
            let params = {
                condition: {
                    merchantId: this.$store.state.user.userInfo.merchantId,
                    type: 1,
                    name: this.kewords
                },
                orders: [
                    {
                        asc: true,
                        column: 'sort'
                    }
                ],
                ...this.pagination
            };
            const data = await this.$store.dispatch('demand/getDemandList', params);
            this.tableData = data?.list || [];
            this.totalRows = data?.total;
            data.isNodata = data.total == 0 && !this.kewords;
            this.$emit('accept', data);
        },
        paginationFun(val) {
            this.pagination = val;
            this.getList();
        },
        deleteFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('confirmDelSalesClass'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    salesclass_remove({
                        id: item.id,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.salesClassPage();
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                    });
                }
            });
        },
        //扁平化tree
        TreeToObj(obj) {
            const array = [];
            obj.map((item, index) => {
                item.optionList.map((target, idx) => {
                    array.push({
                        id: item.id,
                        name: item.name,
                        altName: target.altName,
                        optionName: target.name,
                        price: target.price,
                        indexs: index + 1,
                        filter: idx == 0 ? item.optionList.length : 0
                    });
                });
            });
            return array;
        },

        // 默认接受四个值 { 当前行的值, 当前列的值, 行的下标, 列的下标 }
        objectSpanMethod({ row, column, rowIndex, columnIndex }) {
            const columnList = [0, 1, 5];

            for (let i in columnList) {
                if (columnIndex === columnList[i]) {
                    return {
                        rowspan: row.filter,
                        colspan: row.filter ? 1 : 0
                    };
                }
            }
        },
        handleEdit(index, row) {
            this.$emit('tableEdit', row);
        },
        handleDelete(index, row) {
            this.$confirm(this.$t('demandDeleteConfirm'), this.$t('delConfirm'), {
                confirmButtonText: this.$t('sure'),
                cancelButtonText: this.$t('cancel'),
                type: 'warning'
            })
                .then(() => {
                    groupDelete({
                        ids: [row.id],
                        merchantId: this.$store.state.user.userInfo.merchantId,
                        type: 1
                    }).then((res) => {
                        this.$message.success();
                        this.getList();
                    });
                })
                .catch(() => {});
        }
    }
};
</script>

<style></style>
