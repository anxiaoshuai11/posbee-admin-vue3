<template>
    <div>
        <div class="py-16">
            <span class="table-title">{{ this.$t('overview') }}</span>
            <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
        </div>
        <b-table-simple bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th class="w-48 p-none"></b-th>
                    <b-th style="width: 600px">{{this.$t('project')}}</b-th>
                    <b-th style="width: 300px">{{this.$t('orderQuantity')}}</b-th>
                    <b-th>{{this.$t('price')}}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr class="font-700">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <div class="flex-row">
                            <div>{{this.$t('sumSales')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >{{this.tableData.totalSaleNum}}</b-td>
                    <b-td >{{this.tableData.totalAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <rect x="21" y="10" width="4" height="18" rx="2" transform="rotate(90 21 10)" fill="#FF3A3A"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('totalDiscount')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >{{this.tableData.discountNum}}</b-td>
                    <b-td >{{this.tableData.discountAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C10.8954 3 10 3.89543 10 5V10H5C3.89543 10 3 10.8954 3 12C3 13.1046 3.89543 14 5 14H10V19C10 20.1046 10.8954 21 12 21C13.1046 21 14 20.1046 14 19V14H19C20.1046 14 21 13.1046 21 12C21 10.8954 20.1046 10 19 10H14V5C14 3.89543 13.1046 3 12 3Z" fill="#31C989"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('tax')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >-</b-td>
                    <b-td >{{this.tableData.taxAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C10.8954 3 10 3.89543 10 5V10H5C3.89543 10 3 10.8954 3 12C3 13.1046 3.89543 14 5 14H10V19C10 20.1046 10.8954 21 12 21C13.1046 21 14 20.1046 14 19V14H19C20.1046 14 21 13.1046 21 12C21 10.8954 20.1046 10 19 10H14V5C14 3.89543 13.1046 3 12 3Z" fill="#31C989"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('fee')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >-</b-td>
                    <b-td >{{this.tableData.feeAmount}}</b-td>
                </b-tr>
                <b-tr class="bg-695AFF" style="color: white">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('orderAmount')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >{{this.tableData.orderNum}}</b-td>
                    <b-td >{{this.tableData.orderAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td style="height: 144px" class="w-48 p-none"></b-td>
                    <b-td >
                        <div class="flex-row">
                            <svg xmlns="http://www.w3.org/2000/svg" width="27" height="97" viewBox="0 0 27 97" fill="none">
                                <path d="M1.35547 44H26.3052" stroke="#CCCCCC"/>
                                <path d="M1.35547 0L1.35547 96L26.3052 96" stroke="#CCCCCC"/>
                            </svg>
                            <div style="margin-top: 0.5rem" class="flex-column justify-content-end ml-16">
                                <div style="height: 50px" class="flex-row align-items-end">
                                    <div>{{this.$t('paidAmount')}}</div>
                                    <div id="sale-num-tip" class="popover-icon ml-8"></div>
                                </div>
                                <div style="height: 50px" class="flex-row align-items-end">
                                    <div>{{this.$t('unPaidAmount')}}</div>
                                    <div id="sale-num-tip" class="popover-icon ml-8"></div>
                                </div>
                            </div>
                        </div>
                    </b-td>
                    <b-td >
                        <div class="flex-row">
                            <div style="margin-top: 0.5rem" class="flex-column justify-content-end">
                                <div style="height: 50px" class="flex-row align-items-end">
                                    <div>{{this.tableData.paidNum}}</div>
                                </div>
                                <div style="height: 50px" class="flex-row align-items-end">
                                    <div>{{this.tableData.unpaidNum}}</div>
                                </div>
                            </div>
                        </div>
                    </b-td>
                    <b-td >
                        <div class="flex-row">
                            <div style="margin-top: 0.5rem" class="flex-column justify-content-end">
                                <div style="height: 50px" class="flex-row align-items-end">
                                    {{this.tableData.paidAmount}}
                                </div>
                                <div style="height: 50px" class="flex-row align-items-end">
                                    {{this.tableData.unPaidAmount}}
                                </div>
                            </div>
                        </div>
                    </b-td>
                </b-tr>
                <b-tr>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <b-table-simple bordered borderless striped hover class="mt-16">
            <b-tbody>
                <b-tr class="font-700">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td style="width: 600px">
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('orderAmount')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td style="width: 300px">{{this.tableData.orderNum}}</b-td>
                    <b-td >{{this.tableData.orderAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <rect x="21" y="10" width="4" height="18" rx="2" transform="rotate(90 21 10)" fill="#FF3A3A"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('refundAmount')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >{{this.tableData.refundNum}}</b-td>
                    <b-td >{{this.tableData.refundAmount}}</b-td>
                </b-tr>
                <b-tr class="bg-695AFF" style="color: white">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <div class="flex-row align-content-center">
                            <div>Amount Collected</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-td>
                    <b-td >-</b-td>
                    <b-td >{{this.tableData.feeAmount}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_overview } from '@/api/modules/statement'
import { mapState } from 'vuex'

export default {
    props: {
        title: String,
        tip: String,
        startTime: String,
        endTime: String,
        orderType: String,
    },
    data() {
        return {
            tableData: {},
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSaleOverview() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_overview(data)
                .then((res) => {
                    this.tableData={...res}
                    console.log(this.tableData)
                })
        }
    },
    created() {
        this.getSaleOverview()
    }
}
</script>

<style scoped lang="scss">
.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.p-none {
    padding: 0 !important;
}

.bg-695AFF{
    background-color: #695AFF !important;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
