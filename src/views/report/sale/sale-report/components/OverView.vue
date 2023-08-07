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
                    <b-th class="w-1_3">{{this.$t('project')}}</b-th>
                    <b-th class="w-1_3">{{this.$t('orderQuantity')}}</b-th>
                    <b-th class="w-1_3">{{this.$t('price')}}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <!--总销售额-->
                <b-tr class="font-700">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('sumSales')" value="sumSales" text-tips="sumSalesTips" />
                    </b-td>
                    <b-td >{{this.tableData.totalSaleNum}}</b-td>
                    <b-td >${{Number(this.tableData.totalAmount/100).toFixed(2)}}</b-td>
                </b-tr>
                <!--折扣总额-->
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <rect x="21" y="10" width="4" height="18" rx="2" transform="rotate(90 21 10)" fill="#FF3A3A"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('totalDiscount')" value="totalDiscount" text-tips="totalDiscountTips" />
                    </b-td>
                    <b-td >{{this.tableData.discountNum}}</b-td>
                    <b-td ><span style="color: red">-${{Number(this.tableData.discountAmount/100).toFixed(2)}}</span></b-td>
                </b-tr>
                <!--税-->
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C10.8954 3 10 3.89543 10 5V10H5C3.89543 10 3 10.8954 3 12C3 13.1046 3.89543 14 5 14H10V19C10 20.1046 10.8954 21 12 21C13.1046 21 14 20.1046 14 19V14H19C20.1046 14 21 13.1046 21 12C21 10.8954 20.1046 10 19 10H14V5C14 3.89543 13.1046 3 12 3Z" fill="#31C989"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('tax')" value="tax" text-tips="salesTaxTips" />
                    </b-td>
                    <b-td >-</b-td>
                    <b-td class="flex-row justify-content-between">
                        ${{Number(this.tableData.taxAmount/100).toFixed(2)}}
                        <svg v-if="showTax===false" @click="showTax=true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z" fill="#999999"/>
                        </svg>
                        <svg v-else @click="showTax=false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z" fill="#999999"/>
                        </svg>
                    </b-td>
                </b-tr>
                <b-tr
                    v-if="showTax===true"
                    v-for="(item, index) in this.tableData.taxFeeList"
                    :key="index"
                >
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <span class="pl-20">{{item.taxName}}</span>
                    </b-td>
                    <b-td >{{item.orderNum}}</b-td>
                    <b-td >${{Number(item.taxFeeAmount/100).toFixed(2)}}</b-td>
                </b-tr>
                <!--费用-->
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C10.8954 3 10 3.89543 10 5V10H5C3.89543 10 3 10.8954 3 12C3 13.1046 3.89543 14 5 14H10V19C10 20.1046 10.8954 21 12 21C13.1046 21 14 20.1046 14 19V14H19C20.1046 14 21 13.1046 21 12C21 10.8954 20.1046 10 19 10H14V5C14 3.89543 13.1046 3 12 3Z" fill="#31C989"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('fee')" value="fee" text-tips="feeTips" />
                    </b-td>
                    <b-td >-</b-td>
                    <b-td class="flex-row justify-content-between">
                        ${{Number(this.tableData.feeAmount/100).toFixed(2)}}
                        <svg v-if="showFee===false" @click="showFee=true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z" fill="#999999"/>
                        </svg>
                        <svg v-else @click="showFee=false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z" fill="#999999"/>
                        </svg>
                    </b-td>
                </b-tr>
                <b-tr v-if="showFee===true">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <TextPopoverTips class="pl-20" :label="this.$t('tip')" value="tipFee" text-tips="feeTips" />
                    </b-td>
                    <b-td >{{this.tableData.tipNum}}</b-td>
                    <b-td >${{Number(this.tableData.tipFee/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr v-if="showFee===true">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <TextPopoverTips class="pl-20" :label="this.$t('package')" value="packFee" text-tips="packFeeTips" />
                    </b-td>
                    <b-td >{{this.tableData.boxFeeNum}}</b-td>
                    <b-td >${{Number(this.tableData.boxFee/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr v-if="showFee===true">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <TextPopoverTips class="pl-20" :label="this.$t('deliveryFee')" value="deliveryFee" text-tips="deliveryFeeTips" />
                    </b-td>
                    <b-td >{{this.tableData.deliveryNum}}</b-td>
                    <b-td >${{Number(this.tableData.deliveryFee/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr v-if="showFee===true">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <TextPopoverTips class="pl-20" :label="this.$t('platformFee')" value="platformFee" text-tips="platformFeeTips" />
                    </b-td>
                    <b-td >{{this.tableData.convFeeNum}}</b-td>
                    <b-td >${{Number(this.tableData.convFee/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr v-if="showFee===true">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td >
                        <TextPopoverTips class="pl-20" :label="this.$t('displayNamePopover')" value="cardProceduresFee" text-tips="cardProceduresFeeTips" />
                    </b-td>
                    <b-td >{{this.tableData.transactionFeeNum}}</b-td>
                    <b-td >${{Number(this.tableData.transactionFee/100).toFixed(2)}}</b-td>
                </b-tr>
                <!--下单金额-->
                <b-tr class="bg-695AFF" style="color: white">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('orderAmount')" value="orderAmount" text-tips="orderAmountTips" />
                    </b-td>
                    <b-td >{{this.tableData.orderNum}}</b-td>
                    <b-td >${{Number(this.tableData.orderAmount/100).toFixed(2)}}</b-td>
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
                                    <TextPopoverTips :label="this.$t('paidAmount')" value="paidAmount" text-tips="paidAmountTips" />
                                </div>
                                <div style="height: 50px" class="flex-row align-items-end">
                                    <TextPopoverTips :label="this.$t('unPaidAmount')" value="unPaidAmount" text-tips="unPaidAmountTips" />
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
                                    ${{Number(this.tableData.paidAmount/100).toFixed(2)}}
                                </div>
                                <div style="height: 50px" class="flex-row align-items-end">
                                    ${{Number(this.tableData.unPaidAmount/100).toFixed(2)}}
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
                    <b-td class="w-1_3">
                        <TextPopoverTips :label="this.$t('orderAmount')" value="orderAmount2" text-tips="orderAmountTips" />
                    </b-td>
                    <b-td class="w-1_3">{{this.tableData.orderNum}}</b-td>
                    <b-td class="w-1_3">${{Number(this.tableData.orderAmount/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <rect x="21" y="10" width="4" height="18" rx="2" transform="rotate(90 21 10)" fill="#FF3A3A"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('refundAmount')" value="refundAmount" text-tips="refundAmountTips" />
                    </b-td>
                    <b-td >{{this.tableData.refundNum}}</b-td>
                    <b-td class="flex-row align-items-center justify-content-between">
                        <div class="flex-column">
                            <span style="color: red">-${{Number(this.tableData.refundAmount/100).toFixed(2)}}</span>
                            <span v-show="this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount>0" class="ml-8 color666" style="font-size: 12px">
                                ({{this.$t('refundProcessing')}}${{Number((this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount)/100).toFixed(2)}})
                            </span>
                        </div>
                        <b-button id="popover-target-1" variant="flat-primary" class="p-0">{{ $t('details') }}</b-button>
                        <b-popover target="popover-target-1" triggers="click" placement="top">
                            <div style="width: 350px">
                                <div>
                                    {{ this.$t('refundAmount') }}
                                    <span style="color: red">-${{Number(this.tableData.refundAmount/100).toFixed(2)}}</span>
                                    <span v-show="this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount>0" class="color666" style="font-size: 12px">
                                        ({{this.$t('refundProcessing')}}${{Number((this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount)/100).toFixed(2)}})
                                    </span>
                                </div>
                                <div>
                                    {{ this.$t('manualRefund') }}
                                    <span style="color: red">-${{Number(this.tableData.manualRefundAmount/100).toFixed(2)}}</span>
                                    <span v-show="this.tableData.manualProcessAmount>0" class="color666" style="font-size: 12px">
                                        ({{this.$t('refundProcessing')}}${{Number(this.tableData.manualProcessAmount/100).toFixed(2)}})
                                    </span>
                                </div>
                                <div>
                                    {{ this.$t('cancelReceive') }}
                                    <span style="color: red">-${{Number(this.tableData.cancelAmount/100).toFixed(2)}}</span>
                                    <span v-show="this.tableData.cancelProcessAmount>0" class="color666" style="font-size: 12px">
                                        ({{this.$t('refundProcessing')}}${{Number(this.tableData.cancelProcessAmount/100).toFixed(2)}})
                                    </span>
                                </div>
                            </div>
                        </b-popover>
                    </b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 p-none">
                        <svg class="ml-16" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <rect x="21" y="10" width="4" height="18" rx="2" transform="rotate(90 21 10)" fill="#FF3A3A"/>
                        </svg>
                    </b-td>
                    <b-td>
                        <TextPopoverTips :label="this.$t('cancelOrderUnpaidAmount')" value="cancelOrderUnpaidAmount" text-tips="cancelOrderUnpaidAmountTips" />
                    </b-td>
                    <b-td >{{this.tableData.cancelOrderUnpaidAmountNum}}</b-td>
                    <b-td >
                        <span style="color: red">-${{Number(this.tableData.cancelOrderUnpaidAmount/100).toFixed(2)}}</span>
                    </b-td>
                </b-tr>
                <b-tr class="bg-695AFF" style="color: white">
                    <b-td class="w-48 p-none"></b-td>
                    <b-td>
                        <TextPopoverTips label="Amount Collected" value="AmountCollected" text-tips="AmountCollectedTips" />
                    </b-td>
                    <b-td >{{this.tableData.netSalesNum}}</b-td>
                    <b-td >${{Number(this.tableData.netSalesFee/100).toFixed(2)}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_overview } from '@/api/modules/report'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

export default {
    components:{TextPopoverTips},
    props: {
        startTime: Number,
        endTime: Number,
        orderType: String,
    },
    data() {
        return {
            tableData: {},
            showTax: false,
            showFee: false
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
