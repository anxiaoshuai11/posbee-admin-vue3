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
                    <el-table-column prop="tipOutAmount" :label="$t('earnedTip')" sortable min-width="180">
                        <template slot="header">
                            {{ $t('tipSeparate') }}
                            <span v-show="resData.tipInRate">({{ divide100(resData.tipInRate) }}%)</span>
                        </template>
                        <template slot-scope="scope">
                            {{ dealPrice(scope.row.tipOutAmount) }}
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
    methods: {
        dealPrice,
        divide100,
        visibleChange(val) {
            this.contraction = val;
        },
        getSummaries(params) {
            return [
                this.$t('total'),
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                this.resData.totalDuration,
                this.dealPrice(this.resData.totalSubtotal),
                this.dealPrice(this.resData.totalTipAmount),
                this.dealPrice(this.resData.totalTipOutAmount),
                this.dealPrice(this.resData.totalEarnedTip),
                this.dealPrice(this.resData.total),
                this.dealPrice(this.resData.totalRTip)
            ];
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
