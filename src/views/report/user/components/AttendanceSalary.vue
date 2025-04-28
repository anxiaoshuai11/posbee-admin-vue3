<template>
    <div class="mobile-box">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('attendanceSalary')" :contraction="contraction" />
                </template>
                <b-table-simple responsive outlined borderless hover>
                    <b-thead>
                        <b-tr style="background-color: #f3f2f7">
                            <b-th class="sticky-col sticky-col-1" style="width: 99px !important">{{ $t('date') }}</b-th>
                            <b-th class="sticky-col sticky-col-2">{{ $t('employee') }}</b-th>
                            <b-th>{{ $t('role') }}</b-th>
                            <b-th>{{ $t('clockIn') }}</b-th>
                            <b-th>{{ $t('clockOut') }}</b-th>
                            <b-th>{{ $t('hourlyWage') }}</b-th>
                            <b-th>
                                <SortColumn columnValue="duration" :columnName="$t('duration')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="subtotal" :columnName="$t('subtotal')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>{{ $t('tipTotal') }}</b-th>
                            <b-th>{{ $t('earnedTip') }}</b-th>
                            <b-th>
                                <SortColumn columnValue="total" :columnName="$t('couponTotal')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>{{ 'R.tip' }}</b-th>
                        </b-tr>
                    </b-thead>
                    <b-tbody>
                        <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style">
                            <b-td class="sticky-col sticky-col-1" style="width: 99px; background: #fff">{{ item.dateStr }}</b-td>
                            <b-td class="nowrap sticky-col sticky-col-2" style="background: #fff">{{ item.name }}</b-td>
                            <b-td>{{ item.roleName }}</b-td>
                            <b-td class="nowrap">{{ item.clockInTimeStr }}</b-td>
                            <b-td class="nowrap">{{ item.clockOutTimeStr }}</b-td>
                            <b-td>${{ divide100(item.hourlyWage) }}</b-td>
                            <b-td>{{ item.duration }}</b-td>
                            <b-td>${{ divide100(item.subtotal) }}</b-td>
                            <b-td>${{ divide100(item.tipAmount) }}</b-td>
                            <b-td>${{ divide100(item.earnedTip) }}</b-td>
                            <b-td>${{ divide100(item.total) }}</b-td>
                            <b-td>${{ divide100(item.rtip) }}</b-td>
                        </b-tr>

                        <!-- 最后一列显示总价 -->
                        <b-tr class="fw-600" v-if="tableData.length">
                            <b-td colspan="6">{{ $t('total') }}</b-td>

                            <b-td>{{ resData.totalDuration }}</b-td>
                            <b-td>${{ divide100(resData.totalSubtotal) }}</b-td>
                            <b-td>${{ divide100(resData.totalTipAmount) }}</b-td>
                            <b-td>${{ divide100(resData.totalEarnedTip) }}</b-td>
                            <b-td>${{ divide100(resData.total) }}</b-td>
                            <b-td>${{ divide100(resData.totalRTip) }}</b-td>
                        </b-tr>
                    </b-tbody>
                </b-table-simple>
                <div v-if="tableData.length <= 0 || !tableData" class="no-data">
                    <img src="@/assets/image/report/nodata.svg" alt="" />
                    {{ $t('noMoreData') }}
                </div>
            </AppCollapseItem>
        </AppCollapse>
    </div>
</template>

<script>
import { divide100 } from '@/utils/calculate.js';
import CollapseHeader from '@/views/report/sale/sale-report/components/CollapseHeader.vue';
import SortColumn from '@/views/report/sale/sale-report/components/common/SortColumn.vue';

export default {
    props: {
        resData: {
            type: Object,
            default: {}
        }
    },
    components: { CollapseHeader, SortColumn },
    data() {
        return {
            defaultVisible: true,
            contraction: true,
            activeColumn: '',
            tableData: [],
            tableColumns: [
                {
                    key: 'dateStr',
                    label: this.$t('date'),
                    thStyle: { width: '98px' }
                },
                {
                    key: 'name',
                    label: this.$t('employee'),
                    thStyle: { width: '123px' }
                },
                {
                    key: 'roleName',
                    label: this.$t('role'),
                    thStyle: { width: '123px' }
                },
                {
                    key: 'clockInTimeStr',
                    label: this.$t('clockIn'),
                    thStyle: { width: '123px' }
                },
                {
                    key: 'clockOutTimeStr',
                    label: this.$t('clockOut'),
                    thStyle: { width: '123px' }
                },
                {
                    key: 'hourlyWage',
                    label: this.$t('hourlyWage'),
                    thStyle: { width: '107px' }
                },
                {
                    key: 'duration',
                    label: this.$t('duration'),
                    sortable: true,
                    thStyle: { width: '140px' }
                },
                {
                    key: 'subtotal',
                    label: this.$t('subtotal'),
                    sortable: true,
                    thStyle: { width: '140px' }
                },
                {
                    key: 'tipAmount',
                    label: this.$t('tipTotal'),
                    thStyle: { width: '107px' }
                },
                {
                    key: 'earnedTip',
                    label: this.$t('earnedTip'),
                    thStyle: { width: '156px' }
                },
                {
                    key: 'total',
                    label: this.$t('couponTotal'),
                    sortable: true,
                    thStyle: { width: '123px' }
                },
                {
                    key: 'rtip',
                    label: 'R.tip',
                    thStyle: { width: '107px' }
                }
            ]
        };
    },
    watch: {
        resData: {
            handler(newVal) {
                this.tableData = newVal.attendanceSalaryVO || [];
            }
        }
    },
    methods: {
        divide100,
        visibleChange(val) {
            this.contraction = val;
        },
        sortFun(sortBy, sortDesc) {
            this.activeColumn = sortBy;
            this.tableData = this.tableData.sort((a, b) => {
                if (sortDesc === 'asc') {
                    return a[sortBy] - b[sortBy];
                } else {
                    return b[sortBy] - a[sortBy];
                }
            });
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
</style>
