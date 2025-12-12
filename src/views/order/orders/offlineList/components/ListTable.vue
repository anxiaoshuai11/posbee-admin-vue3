<template>
    <div class="position-relative">
        <p-table :data="tableData" style="width: 100%" row-key="id" lazy :header-cell-style="headerStyle" :load="load" :tree-props="{ children: 'children', hasChildren: 'splitOrderShow' }">
            <p-table-column prop="orderNo" :label="$t('number')" width="120" align="left">
                <template slot-scope="{ row }">#{{ row.orderNo }}</template>
            </p-table-column>
            <p-table-column prop="type" :label="$t('eatWay')" width="90" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(returMmealTypeOPtions, row.type) }}</template>
            </p-table-column>
            <p-table-column prop="terminalCreatedAt" :label="$t('timeofOrder')" width="110" align="center">
                <template slot-scope="{ row }">
                    <div class="color333">{{ setCreatTime(row).hhss }}</div>
                    <div class="color999">{{ setCreatTime(row).year }}</div>
                </template>
            </p-table-column>
            <p-table-column prop="cardNum" :label="$t('tableNumber')" width="120" align="center">
                <template slot-scope="{ row }">{{ row.cardNum ? row.cardNum : '-' }}</template>
            </p-table-column>
            <p-table-column prop="customerName" :label="$t('customerInfo')" width="140" align="center">
                <template slot-scope="{ row }">
                    <span>
                        {{ row.customerName ? row.customerName : '-' }}
                    </span>
                    <span>
                        {{ row.customerMobile ? ` +1 ${row.customerMobile}` : '-' }}
                    </span>
                </template>
            </p-table-column>
            <p-table-column prop="username" :label="$t('waiter')" width="140" align="center">
                <template slot-scope="{ row }">{{ row.username ? row.username : '-' }}</template>
            </p-table-column>
            <p-table-column prop="tipGPrice" :label="$t('gratuity')" width="140" align="center">
                <template slot-scope="{ row }">{{ isClosedOrder(row) ? `$${row.tipGPrice}` : '-' }}</template>
            </p-table-column>
            <p-table-column prop="tipPrice" :label="$t('tip')" width="140" align="center">
                <template slot-scope="{ row }">{{ isClosedOrder(row) ? `$${row.tipPrice}` : '-' }}</template>
            </p-table-column>
            <p-table-column :label="$t('total')" width="140" align="center">
                <template slot-scope="{ row }">{{ showTotal(row) }}</template>
            </p-table-column>
            <p-table-column prop="payMethodTitle" :label="$t('paymentMethods')" width="140" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(payTypeListOption, row.payMethodTitle) || '-' }}</template>
            </p-table-column>
            <p-table-column prop="status" :label="$t('orderStatus')" width="120" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(returnOrderStatusOPtions, row.status) }}</template>
            </p-table-column>
            <p-table-column :label="$t('actions')" align="center">
                <template slot-scope="{ row }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(scope.row, scope.$index)">{{ $t('details') }}</b-button>
                    </div>
                </template>
            </p-table-column>
        </p-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" :page-num="pagination.pageNum" :page-size="pagination.pageSize" @pagination="paginationFun" />

        <!-- 详情弹层 -->
        <DetailModal ref="detailModal"></DetailModal>
    </div>
</template>

<script>
import DetailModal from './DetailModal.vue';
import Pagination from '@/components/Pagination/index.vue';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
export default {
    components: {
        DetailModal,
        Pagination
    },
    props: {
        tableData: {
            type: Array,
            default: () => []
        },
        totalRows: {
            type: [Number, String],
            default: 0
        },
        pageNum: {
            type: Number,
            default: 1
        },
        pageSize: {
            type: Number,
            default: 10
        },
        fetchPage: {
            type: Function,
            default: null
        }
    },
    mixins: [orderAllStatus, tableCheck],
    data() {
        return {
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            headerStyle: {
                background: '#f3f2f7',
                'border-top': '1px solid #ebe9f1',
                'word-wrap': 'break-word',
                'overflow-wrap': 'break-word'
            },
            pendingProgrammaticPagination: null
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.pagination.pageNum = this.pageNum;
        this.pagination.pageSize = this.pageSize;
    },
    watch: {
        pageNum(val) {
            this.pagination.pageNum = val;
        },
        pageSize(val) {
            this.pagination.pageSize = val;
        }
    },
    methods: {
        setCreatTime(item) {
            let timestamp = new Date(item.terminalCreatedAt).getTime();
            return {
                hhss: Date.intlDateTimeFormat({ timestamp: timestamp, format: 'hh:mm:ss a' }),
                year: Date.intlDateTimeFormat({ timestamp: timestamp, format: 'MM/DD/YYYY' })
            };
        },
        // 详情
        detailBtn(item, index) {
            const context = this.buildDetailContext({
                item,
                index
            });
            this.$refs.detailModal.open(context);
        },
        paginationFun(val) {
            const normalize = (value = {}) => ({
                pageNum: Number(value.pageNum) || 1,
                pageSize: Number(value.pageSize) || this.pagination.pageSize
            });
            const pending = this.pendingProgrammaticPagination;
            const normalizedVal = normalize(val);
            if (pending && pending.pageNum === normalizedVal.pageNum && pending.pageSize === normalizedVal.pageSize) {
                this.pendingProgrammaticPagination = null;
                return;
            }
            this.pendingProgrammaticPagination = null;
            this.pagination = {
                ...this.pagination,
                ...normalizedVal
            };
            this.$bus.$emit('updateOfflineOrderList', normalizedVal);
        },
        load(tree, treeNode, resolve) {
            this.$emit('addChildren', tree, resolve);
        },
        isClosedOrder(row) {
            return row.status === 1 || row.status === 2;
        },
        showTotal(row) {
            if (row.status === 1) {
                return `$${row.actualPrice}`;
            } else if (row.status === 2) {
                return '-';
            } else {
                return `$${row.price}`;
            }
        },
        buildDetailContext({
            item,
            index,
            list = this.tableData,
            pageNum = this.pagination.pageNum,
            pageSize = this.pagination.pageSize,
            total = Number(this.totalRows) || 0,
            fetchPage = this.fetchPage
        } = {}) {
            if (!Array.isArray(list)) {
                list = [];
            }
            return {
                list,
                item,
                index,
                pageNum,
                pageSize,
                total,
                fetchPage,
                onPageChange: this.createDetailPageChangeHandler()
            };
        },
        createDetailPageChangeHandler() {
            return (pageNum, pageSize, list) => {
                this.pendingProgrammaticPagination = {
                    pageNum: Number(pageNum),
                    pageSize: Number(pageSize)
                };
                this.pagination = {
                    ...this.pagination,
                    pageNum,
                    pageSize
                };
                this.$emit('update:tableData', list);
            };
        }
    }
};
</script>

<style lang="scss" scoped>
.headerStyle {
    background: #f3f2f7;
    border-top: 1px solid #ebe9f1;
}
::v-deep .el-table th .cell {
    word-break: break-word; /* 允许长单词换行 */
}
</style>
