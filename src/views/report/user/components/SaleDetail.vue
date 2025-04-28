<template>
    <div class="mobile-box">
        <AppCollapse>
            <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
                <template slot="header">
                    <CollapseHeader :title="$t('saleDetail')" :contraction="contraction" />
                </template>
                <b-table-simple responsive outlined borderless hover>
                    <b-thead>
                        <b-tr>
                            <b-th>{{ $t('date') }}</b-th>
                            <b-th>{{ $t('orderNumber') }}</b-th>
                            <b-th>{{ $t('employee') }}</b-th>
                            <b-th>
                                <SortColumn columnValue="orderAmount" :columnName="$t('reallyAmount')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="taxAmount" :columnName="$t('taxNetSales')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                <SortColumn columnValue="tipAmount" :columnName="$t('tipTotal')" :activeColumn="activeColumn" @sortFun="sortFun" />
                            </b-th>
                            <b-th>
                                {{ $t('paymentMethods') }}
                            </b-th>
                        </b-tr>
                    </b-thead>
                    <b-tbody>
                        <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style">
                            <b-td>{{ item.dateStr }}</b-td>
                            <b-td>#{{ item.orderNo }}</b-td>
                            <b-td>{{ item.name }}</b-td>
                            <b-td>${{ divide100(item.orderAmount) }}</b-td>
                            <b-td>${{ divide100(item.taxAmount) }}</b-td>
                            <b-td>${{ divide100(item.tipAmount) }}</b-td>
                            <b-td>{{ item.payChannelName }}</b-td>
                        </b-tr>

                        <!-- 最后一列显示总价 -->
                        <b-tr class="fw-600" v-if="tableData.length">
                            <b-td colspan="3">{{ $t('total') }}</b-td>

                            <!-- 最后一列显示总价 -->
                            <b-td>${{ divide100(resData.totalOrderAmount) }}</b-td>
                            <b-td>${{ divide100(resData.totalTaxSales) }}</b-td>
                            <b-td>${{ divide100(resData.totalTipAmount) }}</b-td>
                            <b-td>-</b-td>
                        </b-tr>
                    </b-tbody>
                </b-table-simple>
                <div v-if="tableData.length <= 0 || !tableData" class="no-data">
                    <img src="@/assets/image/report/nodata.svg" alt="" />
                    {{ $t('noMoreData') }}
                </div>
                <Pagination :tableData="tableData" :totalRows="total" :pageSize="pageSize" @pagination="paginationFun" />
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
            tableData: [],
            tableColumns: [
                {
                    key: 'dateStr',
                    label: this.$t('date'),
                    thStyle: { width: '16%' }
                },
                {
                    key: 'orderNo',
                    label: this.$t('orderNumber'),
                    thStyle: { width: '12%' }
                },
                {
                    key: 'name',
                    label: this.$t('employee'),
                    thStyle: { width: '16%' }
                },

                {
                    key: 'orderAmount',
                    label: this.$t('reallyAmount'),
                    sortable: true,
                    thStyle: { width: '14%' }
                },
                {
                    key: 'taxAmount',
                    label: this.$t('taxNetSales'),
                    sortable: true,
                    thStyle: { width: '14%' }
                },
                {
                    key: 'tipAmount',
                    label: this.$t('tipTotal'),
                    sortable: true,
                    thStyle: { width: '14%' }
                },
                {
                    key: 'payChannelName',
                    label: this.$t('paymentMethods'),
                    sortable: true,
                    thStyle: { width: '15%' }
                }
            ]
        };
    },
    watch: {
        resData: {
            handler(newVal) {
                this.tableData = newVal.totalSalesDetailsReportVOList?.list || [];
                this.total = newVal.totalSalesDetailsReportVOList?.total;
            }
        }
    },
    methods: {
        divide100,
        visibleChange(val) {
            this.contraction = val;
        },
        sortFun(sortBy, sortDesc) {
            // this.sortBy = sortBy;
            // this.sortDesc = sortDesc;
            this.activeColumn = sortBy;
            this.$emit('sortRequest', sortBy, sortDesc);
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
</style>
