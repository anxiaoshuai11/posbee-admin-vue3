<template>
    <div class="mobile-box">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('saleDetail')" :contraction="contraction" />
                </template>
                <p-table :data="tableData" show-summary :summary-method="getSummaries" style="width: 100%">
                    <p-table-column prop="dateStr" :label="$t('date')" fixed min-width="120"></p-table-column>
                    <p-table-column :label="$t('orderNumber')" fixed min-width="150">
                        <template slot-scope="scope">#{{ scope.row.orderNo }}</template>
                    </p-table-column>
                    <p-table-column prop="name" :label="$t('employee')" min-width="150"></p-table-column>
                    <p-table-column prop="orderAmount" :label="$t('PaidInAmount')" min-width="180" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.orderAmount) }}
                        </template>
                    </p-table-column>
                    <p-table-column prop="taxAmount" :label="$t('taxNetSales')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.taxAmount) }}
                        </template>
                    </p-table-column>
                    <p-table-column prop="gratuityTipAmount" :label="$t('gratuity')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.gratuityTipAmount) }}
                        </template>
                    </p-table-column>
                    <p-table-column prop="unGratuityTipAmount" :label="$t('tip')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.unGratuityTipAmount) }}
                        </template>
                    </p-table-column>
                    <p-table-column prop="tipAmount" :label="$t('tipTotal')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipAmount) }}
                        </template>
                    </p-table-column>
                    <p-table-column prop="payChannelName" :label="$t('paymentMethods')" min-width="150"></p-table-column>
                    <template slot="empty">
                        <div class="no-data">
                            <img src="@/assets/image/report/nodata.svg" alt="" />
                            {{ $t('noMoreData') }}
                        </div>
                    </template>
                </p-table>
                <Pagination :tableData="tableData" :totalRows="total" :pageSize="pageSize" @pagination="paginationFun" />
            </AppCollapseItem>
        </AppCollapse>
    </div>
</template>

<script>
import { dealPrice } from '@/utils/calculate.js';
import CollapseHeader from '@/views/report/sale/sale-report/components/CollapseHeader.vue';
import SortColumn from '@/views/report/sale/sale-report/components/common/SortColumn.vue';
export default {
    props: {
        resData: {
            type: Object,
            default: {}
        },
        pageSize: {
            type: Number,
            default: 25
        }
    },
    components: { CollapseHeader, SortColumn },
    data() {
        return {
            defaultVisible: false,
            contraction: false,
            // sortBy: '',
            // sortDesc: '',
            activeColumn: '',
            total: 0,
            tableData: []
        };
    },
    watch: {
        resData: {
            handler(newVal) {
                this.tableData = newVal.totalSalesDetailsReportVOList?.list;
                this.total = newVal.totalSalesDetailsReportVOList?.total;
            }
        }
    },
    methods: {
        dealPrice,
        visibleChange(val) {
            this.contraction = val;
        },
        getSummaries(params) {
            return [
                this.$t('total'),
                '',
                '',
                this.dealPrice(this.resData.totalOrderAmount),
                this.dealPrice(this.resData.totalTaxSales),
                this.dealPrice(this.resData.totalGratuityTipAmount),
                this.dealPrice(this.resData.totalUnGratuityTipAmount),
                this.dealPrice(this.resData.totalTipAmount),
                '-'
            ];
        },
        //翻页
        paginationFun(pagination) {
            this.$emit('paginationFun', pagination);
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
::v-deep .el-table__footer-wrapper {
    font-weight: bold;
}
</style>
