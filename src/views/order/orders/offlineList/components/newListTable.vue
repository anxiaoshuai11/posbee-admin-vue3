<template>
    <div class="position-relative">
        <p-table :data="tableData" style="width: 100%" row-key="id" lazy :header-cell-style="headerStyle" :load="load" :tree-props="{ children: 'children', hasChildren: 'splitOrderShow' }">
            <p-table-column v-for="item in columnList" :label="$t(item.label)" :width="item.width ? item.width : 'auto'" v-if="item.active" align="left">
                <template slot-scope="{ row }">
                    <div v-if="item.keyHtml" v-html="item.keyHtml(row)"></div>
                </template>
            </p-table-column>
            <!-- <p-table-column prop="orderNo" :label="$t('number')" width="120" align="left">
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
            <p-table-column prop="tipPrice" :label="$t('tip')" width="140" align="center">
                <template slot-scope="{ row }">{{ showTip(row) }}</template>
            </p-table-column>
            <p-table-column :label="$t('total')" width="140" align="center">
                <template slot-scope="{ row }">{{ showTotal(row) }}</template>
            </p-table-column>
            <p-table-column prop="payMethodTitle" :label="$t('paymentMethods')" width="140" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(payTypeListOption, row.payMethodTitle) || '-' }}</template>
            </p-table-column>
            <p-table-column prop="showStatus" :label="$t('orderStatus')" width="120" align="center">
                <template slot-scope="{ row }">{{ selectDictLabel(returnOrderStatusOPtions, row.showStatus) }}</template>
            </p-table-column> -->
            <p-table-column :label="$t('actions')" align="left">
                <template slot-scope="{ row }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(row)">{{ $t('details') }}</b-button>
                    </div>
                </template>
            </p-table-column>
        </p-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" :page-num="pagination.pageNum" :page-size="pagination.pageSize" @pagination="paginationFun" />
        <div class="position-absolute d-flex align-items-center px-2 right-0 top-0" style="border-top: 1px solid #ebe9f1; background-color: #f3f2f7; height: 38.5px">
            <TableSet :headerType="12" :defaultColumns="defaultColumns" @change="changeHeader"></TableSet>
        </div>
        <!-- 详情弹层 -->
        <DetailModal ref="detailModal" :waiveServiceChargeId="waiveServiceChargeId" :typeOptions="typeOptions"></DetailModal>
    </div>
</template>

<script>
import DetailModal from './DetailModal.vue';
import Pagination from '@/components/Pagination/index.vue';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
import { cardBrandNormalize } from '@/mixins/cardBrandNormalize';
import { deepClone } from '@/utils/tools';
import { get_table_header } from '@/api/modules/tableSet';
import { payment_setting_get } from '@/api/modules/pay';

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
        },
        typeOptions: {
            type: Array,
            default: () => []
        }
    },
    mixins: [orderAllStatus, tableCheck, cardBrandNormalize],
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
            },
            columnList: [
                {
                    key: 'number',
                    label: 'number',
                    i18Label: 'number',
                    align: 'left',
                    sortable: true,
                    active: true
                },
                {
                    key: 'eatWay',
                    label: 'eatWay',
                    i18Label: 'eatWay',
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'timeofOrder',
                    label: 'timeofOrder',
                    i18Label: 'timeofOrder',
                    width: 110,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'tableNumber',
                    label: 'tableNumber',
                    i18Label: 'tableNumber',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'customerInfo',
                    label: 'customerInfo',
                    i18Label: 'customerInfo',
                    align: 'center',
                    sortable: true,
                    active: false
                },
                {
                    key: 'waiter',
                    label: 'waiter',
                    i18Label: 'waiter',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'gratuity',
                    label: 'gratuity',
                    i18Label: 'gratuity',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'tip',
                    label: 'tip',
                    i18Label: 'tip',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'total',
                    label: 'total',
                    i18Label: 'total',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'paymentMethods',
                    label: 'paymentMethods',
                    i18Label: 'paymentMethods',
                    width: 160,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'paymentDetail',
                    label: 'paymentDetail',
                    i18Label: 'paymentDetail',
                    width: 140,
                    align: 'center',
                    sortable: true,
                    active: true
                },
                {
                    key: 'orderStatus',
                    label: 'orderStatus',
                    i18Label: 'orderStatus',
                    width: 120,
                    align: 'center',
                    sortable: true,
                    active: true
                }
            ],
            defaultColumns: [],
            //OPF选择的服务费id
            waiveServiceChargeId: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        displayColumnList() {
            return this.columnList.filter((item) => item.active);
        }
    },
    watch: {
        pageNum(val) {
            this.pagination.pageNum = val;
        },
        pageSize(val) {
            this.pagination.pageSize = val;
        },
        tableData: {
            handler(newVal) {
                // 当数据更新时，确保 keyHtml 已经设置
                if (newVal && newVal.length > 0 && this.columnList.length > 0) {
                    // 检查是否有列缺少 keyHtml
                    const hasMissingKeyHtml = this.columnList.some((item) => item.active && !item.keyHtml);
                    if (hasMissingKeyHtml) {
                        this.setFunc();
                    }
                }
            },
            immediate: false
        }
    },
    mounted() {
        this.pagination.pageNum = this.pageNum;
        this.pagination.pageSize = this.pageSize;
        this.defaultColumns = deepClone(this.columnList);
        this.getColumnList();
        //获取 税&其他费用 相关设置
        payment_setting_get({ merchantId: this.merchantDetail.merchantId }).then((res) => {
            //拿到OPF对应的服务费id，用于详情页的匹配
            this.waiveServiceChargeId = res.posTransactionFeeVO.waiveServiceChargeId;
        });
    },
    methods: {
        async getColumnList() {
            await get_table_header({
                merchantId: this.merchantDetail.merchantId,
                type: 12
            }).then((res) => {
                if (res) {
                    this.columnList = JSON.parse(res)
                        .map((item) => {
                            item.label = this.$t(item.i18Label);
                            return item;
                        })
                        .filter((item) => item.active);
                }
            });
            this.setFunc();
        },
        setOrderType(orderType) {
            if (!this.typeOptions || !this.typeOptions.length) {
                return '-';
            }
            const tar = {
                1: 1,
                2: 2,
                4: 1,
                10: 1,
                11: 11,
                12: 12,
                13: 2
            };
            const num = tar[orderType];
            const option = this.typeOptions.find((item) => item.value == num);
            return option?.label || '-';
        },
        setFunc() {
            const vm = this;
            const list = [
                {
                    key: 'number',
                    keyHtml: function (row) {
                        return `<div>#${row.orderNo}</div>`;
                    }
                },
                {
                    key: 'eatWay',
                    keyHtml: function (row) {
                        return `<div>${vm.setOrderType(row.type)}</div>`;
                    }
                },
                {
                    key: 'timeofOrder',
                    keyHtml: function (row) {
                        return `<div>
                                      <div class="color333">${vm.setCreatTime(row).hhss}</div>
                                      <div class="color999">${vm.setCreatTime(row).year}</div>
                                </div>`;
                    }
                },
                {
                    key: 'tableNumber',
                    keyHtml: function (row) {
                        return `<div>${row.cardNum ? row.cardNum : '-'}</div>`;
                    }
                },
                {
                    key: 'customerInfo',
                    keyHtml: function (row) {
                        return `<div><span>${row.customerName ? row.customerName : '-'}</span>
                                     <span>${row.customerMobile ? ` +1 ${row.customerMobile}` : '-'}</span>
                                </div>`;
                    }
                },
                {
                    key: 'waiter',
                    keyHtml: function (row) {
                        return `<div>${row.username ? row.username : '-'}</div>`;
                    }
                },
                {
                    key: 'gratuity',
                    keyHtml: function (row) {
                        return `<div>${vm.showGratuity(row)}</div>`;
                    }
                },
                {
                    key: 'tip',
                    keyHtml: function (row) {
                        return `<div>${vm.showTip(row)}</div>`;
                    }
                },
                {
                    key: 'total',
                    keyHtml: function (row) {
                        return `<div>${vm.showTotal(row)}</div>`;
                    }
                },
                {
                    key: 'paymentDetail',
                    keyHtml: function (row) {
                        return `<div>${row.cardLastNum && row.cardLastNum.length && row.payMethodTitle != '&_&_Gift_Card' ? vm.payMethod(row) + `(****${row.cardLastNum})` : '-'}</div>`;
                    }
                },
                {
                    key: 'paymentMethods',
                    keyHtml: function (row) {
                        return `<div>${vm.selectDictLabel(vm.payTypeListOption, row.payMethodTitle) || '-'}</div>`;
                    }
                },
                {
                    key: 'orderStatus',
                    keyHtml: function (row) {
                        const displayStatus = vm.getOfflineOrderDisplayStatus(row);
                        const displayLabel = vm.getOfflineOrderDisplayLabel(row);
                        if ([4, -11, -12].includes(displayStatus)) {
                            return `<div class="text-danger">${displayLabel}</div>`;
                        } else {
                            return `<div>${displayLabel}</div>`;
                        }
                    }
                }
            ];
            this.columnList.map((item) => {
                const func = list.filter((target) => item.key == target.key)[0];
                if (func.keyHtml) {
                    item.keyHtml = func.keyHtml;
                }
            });
        },
        setCreatTime(item) {
            return {
                hhss: Date.intlDateTimeFormat({ timestamp: new Date(item.terminalCreatedAt).getTime(), format: 'hh:mm:ss a' }),
                year: Date.intlDateTimeFormat({ timestamp: new Date(item.terminalCreatedAt).getTime(), format: 'MM/DD/YYYY' })
            };
        },
        // 详情
        detailBtn(item) {
            const index = this.tableData.findIndex((target) => target.orderId === item.orderId);
            this.$refs.detailModal.open({
                list: this.tableData,
                item,
                index: index >= 0 ? index : 0,
                pageNum: this.pageNum,
                pageSize: this.pageSize,
                total: Number(this.totalRows) || 0,
                fetchPage: this.fetchPage,
                onPageChange: (pageNum, pageSize, list) => {
                    this.pagination.pageNum = pageNum;
                    this.pagination.pageSize = pageSize;
                    this.$emit('update:tableData', list);
                }
            });
        },
        paginationFun(val) {
            this.pagination = val;
            this.$bus.$emit('updateOfflineOrderList', val);
        },
        load(tree, treeNode, resolve) {
            this.$emit('addChildren', tree, resolve);
        },
        showGratuity(row) {
            if (row.showStatus === 1 || row.showStatus === 2) {
                return `$${row.tipGPrice != 0 ? row.tipGPrice : Number(row.tipGPrice).toFixed(2)}`;
            } else {
                return '-';
            }
        },
        showTip(row) {
            if (row.showStatus === 1 || row.showStatus === 2) {
                return `$${row.tipPrice != 0 ? row.tipPrice : Number(row.tipPrice).toFixed(2)}`;
            } else {
                return '-';
            }
        },
        showTotal(row) {
            if (this.shouldHideOfflineAmount(row)) {
                return '-';
            }
            if (row.showStatus === 1) {
                return `$${row.actualPrice != 0 ? row.actualPrice : Number(row.actualPrice).toFixed(2)}`;
            } else if (row.showStatus === 2) {
                return '$0.00';
            } else {
                return `$${row.price != 0 ? row.price : Number(row.price).toFixed(2)}`;
            }
        },
        changeHeader(val) {
            this.columnList = val;
            this.setFunc();
        },
        payMethod(row) {
            if (this.selectDictLabel(this.payTypeListOption, row.payMethodTitle) === this.$t('bankCard_2')) {
                // 类型为银行卡
                return this.normalizeCardBrand(row.cardType);
            } else {
                // 类型不为银行卡
                return this.selectDictLabel(this.payTypeListOption, row.payMethodTitle);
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
    display: flex;
}
</style>
