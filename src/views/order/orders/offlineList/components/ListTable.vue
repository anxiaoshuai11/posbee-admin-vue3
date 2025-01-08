<template>
    <div class="position-relative">
        <el-table :data="tableData" style="width: 100%" row-key="id" lazy :header-cell-style="headerStyle" :load="load" :tree-props="{ children: 'children', hasChildren: 'splitOrderShow' }">
            <el-table-column prop="orderNo" :label="$t('number')" width="120" align="left">
                <template slot-scope="{ row }">#{{ row.orderNo }}</template>
            </el-table-column>
            <el-table-column prop="type" :label="$t('eatWay')" width="90" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(returMmealTypeOPtions, row.type) }}</template>
            </el-table-column>
            <el-table-column prop="terminalCreatedAt" :label="$t('timeofOrder')" width="110" align="center">
                <template slot-scope="{ row }">
                    <div class="color333">{{ setCreatTime(row).hhss }}</div>
                    <div class="color999">{{ setCreatTime(row).year }}</div>
                </template>
            </el-table-column>
            <el-table-column prop="cardNum" :label="$t('tableNumber')" width="120" align="center">
                <template slot-scope="{ row }">{{ row.cardNum ? row.cardNum : '-' }}</template>
            </el-table-column>
            <el-table-column prop="customerName" :label="$t('customerInfo')" width="140" align="center">
                <template slot-scope="{ row }">
                    <span>
                        {{ row.customerName ? row.customerName : '-' }}
                    </span>
                    <span>
                        {{ row.customerMobile ? ` +1 ${row.customerMobile}` : '-' }}
                    </span>
                </template>
            </el-table-column>
            <el-table-column prop="username" :label="$t('waiter')" width="140" align="center">
                <template slot-scope="{ row }">{{ row.username ? row.username : '-' }}</template>
            </el-table-column>
            <el-table-column prop="tipPrice" :label="$t('tip')" width="140" align="center">
                <template slot-scope="{ row }">{{ isClosedOrder(row) ? `$${row.tipPrice}` : '-' }}</template>
            </el-table-column>
            <el-table-column :label="$t('total')" width="140" align="center">
                <template slot-scope="{ row }">{{ showTotal(row) }}</template>
            </el-table-column>
            <el-table-column prop="payMethodTitle" :label="$t('paymentMethods')" width="140" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(payTypeListOption, row.payMethodTitle) || '-' }}</template>
            </el-table-column>
            <el-table-column prop="status" :label="$t('orderStatus')" width="120" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(returnOrderStatusOPtions, row.status) }}</template>
            </el-table-column>
            <el-table-column :label="$t('actions')" align="center">
                <template slot-scope="{ row }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(row)">{{ $t('details') }}</b-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

        <!-- 详情弹层 -->
        <DetailModal ref="detailModal"></DetailModal>
    </div>
</template>

<script>
import DetailModal from './DetailModal.vue';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { dateFormate } from '@/utils/time';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
export default {
    components: {
        DetailModal
    },
    props: {
        tableData: {
            type: Array,
            default: () => []
        },
        totalRows: {
            type: [Number, String],
            default: 0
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
                'word-wrap': 'break-word' /* 允许长单词换行 */,
                'overflow-wrap': 'break-word' /* 对应的现代属性 */
                // 'white-space': 'normal', /* 保持正常的空白处理 */
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {},
    mounted() {
        // this.$store.commit("order/SET_infoData_POPUP", { visible: false });
    },
    methods: {
        setCreatTime(item) {
            let timestamp = new Date(item.terminalCreatedAt).getTime();
            return {
                hhss: Date.intlDateTimeFormat({ timestamp: timestamp, format: 'hh:mm:ss a' }),
                year: Date.intlDateTimeFormat({ timestamp: timestamp, format: 'MM/dd/yyyy' })
            };
        },
        // 详情
        detailBtn(item) {
            this.$refs.detailModal.getForm(item);
            setTimeout(() => {
                this.$refs.detailModal.visible = true;
            }, 1000);
        },
        paginationFun(val) {
            this.pagination = val;
            this.$bus.$emit('updateOfflineOrderList', val);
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
