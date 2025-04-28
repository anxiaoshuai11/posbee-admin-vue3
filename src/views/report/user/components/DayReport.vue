<template>
    <div class="mobile-box">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('dayReport')" :contraction="contraction" />
                </template>
                <b-table-simple responsive outlined borderless hover>
                    <b-thead>
                        <b-tr>
                            <b-th>
                                <SortColumn columnValue="date" :columnName="$t('date')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="orderAmount" :columnName="$t('reallyAmount')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="tipAmount" :columnName="$t('tipTotal')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                        </b-tr>
                    </b-thead>
                    <b-tbody>
                        <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style">
                            <b-td>{{ item.dateStr }}</b-td>
                            <b-td>${{ divide100(item.orderAmount) }}</b-td>
                            <b-td>${{ divide100(item.tipAmount) }}</b-td>
                        </b-tr>

                        <!-- 最后一列显示总价 -->
                        <b-tr class="fw-600" v-if="tableData.length">
                            <b-td>{{ $t('total') }}</b-td>
                            <b-td>${{ divide100(resData.totalOrderAmount) }}</b-td>
                            <b-td>${{ divide100(resData.totalTipAmount) }}</b-td>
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
                    sortable: true,
                    thStyle: { width: '33.3%' }
                },
                {
                    key: 'orderAmount',
                    label: this.$t('reallyAmount'),
                    sortable: true,
                    thStyle: { width: '33.3%' }
                },
                {
                    key: 'tipAmount',
                    label: this.$t('tipTotal'),
                    sortable: true,
                    thStyle: { width: '33.3%' }
                }
            ]
        };
    },
    watch: {
        resData: {
            handler(newVal) {
                this.tableData = newVal.dayReportVOList || [];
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
