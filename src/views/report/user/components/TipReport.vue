<template>
    <div class="mobile-box">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('tipReport')" :contraction="contraction" />
                </template>
                <b-table-simple responsive outlined borderless hover>
                    <b-thead>
                        <b-tr>
                            <b-th>{{ $t('employee') }}</b-th>
                            <b-th>
                                <SortColumn columnValue="orderNum" :columnName="$t('orderCount')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="orderAmount" :columnName="$t('reallyAmount')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="tipAmount" :columnName="$t('tipTotal')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="tipRate" :columnName="$t('tipRate')" :activeColumn="activeColumn" tips="tipRateTips" @sortFun="sortFun" />
                            </b-th>
                        </b-tr>
                    </b-thead>
                    <b-tbody>
                        <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style">
                            <b-td>{{ item.name }}</b-td>
                            <b-td>{{ item.orderNum }}</b-td>
                            <b-td>${{ divide100(item.orderAmount) }}</b-td>
                            <b-td>${{ divide100(item.tipAmount) }}</b-td>
                            <b-td>{{ item.tipRate }}</b-td>
                        </b-tr>

                        <!-- 最后一列显示总价 -->
                        <b-tr class="fw-600" v-if="tableData.length">
                            <b-td>{{ $t('total') }}</b-td>

                            <!-- 最后一列显示总价 -->
                            <b-td>{{ resData.totalOrderNum }}</b-td>
                            <b-td>${{ divide100(resData.totalOrderAmount) }}</b-td>
                            <b-td>${{ divide100(resData.totalTipAmount) }}</b-td>
                            <b-td>{{ resData.totalTipRate }}</b-td>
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
                    key: 'name',
                    label: this.$t('name'),
                    thStyle: { width: '28%' }
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderCount'),
                    sortable: true,
                    thStyle: { width: '18%' }
                },
                {
                    key: 'orderAmount',
                    label: this.$t('reallyAmount'),
                    sortable: true,
                    thStyle: { width: '18%' }
                },
                {
                    key: 'tipAmount',
                    label: this.$t('tipTotal'),
                    sortable: true,
                    thStyle: { width: '18%' }
                },
                {
                    key: 'tipRate',
                    label: this.$t('tipRate'),
                    sortable: true,
                    thStyle: { width: '18%' }
                }
            ]
        };
    },
    watch: {
        resData: {
            handler(newVal) {
                this.tableData = newVal.totalTipReportVOList || [];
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
                const numA = typeof a[sortBy] === 'string' ? parseFloat(a[sortBy]) : a[sortBy];
                const numB = typeof b[sortBy] === 'string' ? parseFloat(b[sortBy]) : b[sortBy];
                if (sortDesc === 'asc') {
                    return numA - numB;
                } else {
                    return numB - numA;
                }
            });
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
</style>
