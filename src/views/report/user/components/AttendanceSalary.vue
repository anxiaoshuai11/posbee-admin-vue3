<template>
    <div class="attendance-salary">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('attendanceSalary')" :contraction="contraction" />
                </template>
                <el-table :header-cell-style="{ background: '#f3f2f7' }" :data="resData.attendanceSalaryVO" show-summary :summary-method="getSummaries" style="width: 100%">
                    <el-table-column prop="dateStr" :label="$t('date')" fixed min-width="120"></el-table-column>
                    <el-table-column prop="name" :label="$t('employee')" fixed min-width="150"></el-table-column>
                    <el-table-column prop="roleName" :label="$t('role')" min-width="150"></el-table-column>
                    <el-table-column prop="clockInTimeStr" :label="$t('clockIn')" min-width="150"></el-table-column>
                    <el-table-column prop="clockOutTimeStr" :label="$t('clockOut')" min-width="150"></el-table-column>
                    <el-table-column prop="paidBreakHours" :label="$t('paidRestHours')" min-width="150"></el-table-column>
                    <el-table-column prop="unpaidBreakHours" :label="$t('unpaidRestHours')" min-width="150"></el-table-column>
                    <el-table-column prop="hourlyWage" :label="$t('hourlyWage')" min-width="150">
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.hourlyWage) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="duration" :label="$t('workingHours')" sortable min-width="150"></el-table-column>
                    <el-table-column prop="subtotal" :label="$t('subtotal')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.subtotal) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="tipAmount" :label="$t('tipTotal')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipAmount) }}
                        </template>
                    </el-table-column>
                    <!--  v-if="col.show" -->
                    <el-table-column v-for="col in showHiddenList" :key="col.prop" :prop="col.prop" :label="col.label" :min-width="col.minWidth" sortable>
                        <template v-if="col.isCustomHeader" #header>
                            {{ col.label }}
                            <!-- <span v-if="col.prop === 'tipOutAmount' && resData.tipInRate">({{ divide100(resData.tipInRate) }}%)</span> -->
                            <!-- <el-tooltip v-if="col.prop === 'tipOutAmount' && resData.tipRatioType" effect="dark" :content="tipOutAmountTips" placement="top">
                                <i class="el-icon-warning"></i>
                            </el-tooltip>

                            <el-tooltip v-if="col.prop === 'tipPoolInAmount' && resData.tipPoolDistributionType" effect="dark" :content="tipPoolInAmountTips" placement="top">
                                <i class="el-icon-warning"></i>
                            </el-tooltip> -->
                        </template>

                        <template #default="scope">
                            {{ col.render(scope.row) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="earnedTip" :label="$t('earnedTip')" min-width="180" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.earnedTip) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="total" :label="$t('couponTotal')" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.total) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="rtip" label="R.tip" min-width="150" sortable>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.rtip) }}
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
import { dealPrice, divide100 } from '@/utils/calculate';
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
    computed: {
        //动态显隐列
        showHiddenList() {
            return [
                {
                    show: !this.resData.totalSaleAmountIsHidden,
                    prop: 'saleAmount',
                    label: this.$t('netSales_2'),
                    minWidth: 150,
                    render: (row) => this.dealPrice(row.saleAmount)
                },
                {
                    show: !this.resData.totalTaxSaleAmountIsHidden,
                    prop: 'taxSaleAmount',
                    label: this.$t('taxNetSales'),
                    minWidth: 150,
                    render: (row) => this.dealPrice(row.taxSaleAmount)
                },
                {
                    show: !this.resData.totalCardFeeIsHidden,
                    prop: 'cardRateAmount',
                    label: this.$t('cardProcessingFee'),
                    minWidth: 180,
                    render: (row) => this.dealPrice(row.cardRateAmount)
                },
                {
                    show: this.resData.tipPoolEnable,
                    prop: 'tipOutAmount',
                    label: this.$t('tipSeparate'),
                    minWidth: 180,
                    isCustomHeader: true,
                    render: (row) => this.dealPrice(row.tipOutAmount)
                },
                {
                    show: this.resData.tipPoolEnable,
                    prop: 'tipPoolInAmount',
                    label: this.$t('sharedFromTipPool'),
                    minWidth: 150,
                    isCustomHeader: true,
                    render: (row) => this.dealPrice(row.tipPoolInAmount)
                }
            ];
        },
        //小费分出提示
        tipOutAmountTips() {
            let type = '';
            switch (this.resData.tipRatioType) {
                case 1:
                    type = this.$t('tipsGratuity');
                    break;
                case 2:
                    type = this.$t('netSales_2');
                    break;
                default:
                    type = this.$t('grandTotal');
                    break;
            }
            return `${this.$t('amountCeded')} = ${type} * ${this.divide100(this.resData.tipInRate)}%`;
        },
        //从小费池获得提示
        tipPoolInAmountTips() {
            let text = '';
            switch (this.resData.tipPoolDistributionType) {
                case 1:
                    text = this.$t('currentRules1');
                    break;
                case 2:
                    text = this.$t('currentRules2');
                    break;
                default:
                    text = this.$t('currentRules3');
                    break;
            }
            return text;
        }
    },
    methods: {
        dealPrice,
        divide100,
        visibleChange(val) {
            this.contraction = val;
        },
        getSummaries(params) {
            let columns = [this.$t('total'), '', '', '', '', '', '', '', this.resData.totalDuration, this.dealPrice(this.resData.totalSubtotal), this.dealPrice(this.resData.totalTipAmount)];
            // if (!this.resData.totalSaleAmountIsHidden) {
            columns.push(this.dealPrice(this.resData.totalSaleAmount));
            // }
            // if (!this.resData.totalTaxSaleAmountIsHidden) {
            columns.push(this.dealPrice(this.resData.totalTaxSaleAmount));
            // }
            // if (!this.resData.totalCardFeeIsHidden) {
            columns.push(this.dealPrice(this.resData.totalCardRateAmount));
            // }
            // if (this.resData.tipPoolEnable) {
            columns.push(this.dealPrice(this.resData.totalTipOutAmount));
            columns.push(this.dealPrice(this.resData.totalTipPoolInAmount));
            // }
            columns = columns.concat([this.dealPrice(this.resData.totalEarnedTip), this.dealPrice(this.resData.total), this.dealPrice(this.resData.totalRTip)]);
            return columns;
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
