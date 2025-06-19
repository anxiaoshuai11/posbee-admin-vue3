<template>
    <div class="tip-report">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('tipReport')" :contraction="contraction" />
                </template>
                <el-table :header-cell-style="{ background: '#f3f2f7' }" :data="resData.totalTipReportVOList" show-summary :summary-method="getSummaries">
                    <el-table-column prop="name" :label="$t('employee')" min-width="150" fixed></el-table-column>
                    <el-table-column prop="orderNum" :label="$t('orderCount')" sortable min-width="150"></el-table-column>
                    <el-table-column prop="orderAmount" :label="$t('reallyAmount')" sortable min-width="180">
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.orderAmount) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="taxSaleAmount" :label="$t('taxNetSales')" sortable min-width="150">
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.taxSaleAmount) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="tipAmount" :label="$t('tipTotal')" sortable min-width="150">
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipAmount) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="tipRateInt" :label="$t('tipRate')" sortable min-width="150">
                        <template slot-scope="scope">
                            {{ scope.row.tipRate }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="tipOutAmount" sortable min-width="150">
                        <template slot="header">
                            {{ $t('tipSeparate') }}
                            <span v-show="resData.tipInRate">({{ divide100(resData.tipInRate) }}%)</span>
                        </template>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipOutAmount) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="tipInAmount" :label="$t('earnedTip')" sortable min-width="180">
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipInAmount) }}
                        </template>
                    </el-table-column>
                    <template slot="empty">
                        <div class="no-data">
                            <img src="@/assets/image/report/nodata.svg" alt="" />
                            {{ $t('noMoreData') }}
                        </div>
                    </template>
                </el-table>
            </AppCollapseItem>
        </AppCollapse>
    </div>
</template>

<script>
import { divide100, dealPrice } from '@/utils/calculate.js';
import CollapseHeader from '@/views/report/sale/sale-report/components/CollapseHeader.vue';
export default {
    props: {
        resData: {
            type: Object,
            default: {}
        }
    },
    components: { CollapseHeader },
    data() {
        return {
            defaultVisible: true,
            contraction: true
        };
    },
    methods: {
        dealPrice,
        divide100,
        getSummaries(params) {
            return [
                this.$t('total'),
                this.resData.totalOrderNum,
                this.dealPrice(this.resData.totalOrderAmount),
                this.dealPrice(this.resData.totalTaxSaleAmount),
                this.dealPrice(this.resData.totalTipAmount),
                this.resData.totalTipRate,
                this.dealPrice(this.resData.totalTipOutAmount),
                this.dealPrice(this.resData.totalTipInAmount)
            ];
        },
        visibleChange(val) {
            this.contraction = val;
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
