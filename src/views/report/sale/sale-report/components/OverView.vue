<template>
    <div>
        <div class="py-16">
            <span class="table-title">{{ this.$t('overview') }}</span>
            <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
        </div>
        <b-table-simple responsive bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th style="height: 36px" class="w-48 col-one"></b-th>
                    <b-th class="col-two">{{ this.$t('project') }}</b-th>
                    <b-th>{{ this.$t('orderQuantity') }}</b-th>
                    <b-th style="text-align: right">{{ this.$t('price') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <!--总销售额-->
                <b-tr class="font-700">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('sumSales')" value="sumSales" text-tips="sumSalesTips" />
                    </b-td>
                    <b-td>{{ this.tableData.totalSaleNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.totalAmount / 100).toFixed(2) }}</b-td>
                </b-tr>
                <!--折扣总额-->
                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('totalDiscount')" value="totalDiscount" text-tips="totalDiscountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.discountNum }}</b-td>
                    <b-td style="text-align: right">
                        <span>-${{ Number(this.tableData.discountAmount / 100).toFixed(2) }}</span>
                    </b-td>
                </b-tr>
                <!--税-->
                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('tax')" value="tax" text-tips="salesTaxTips" />
                    </b-td>
                    <b-td>-</b-td>
                    <b-td style="height: 60px" class="flex-row justify-content-end align-items-center" :class="{ 'col-three': this.tableData.taxFeeList && this.tableData.taxFeeList.length > 0 }">
                        +${{ Number(this.tableData.taxAmount / 100).toFixed(2) }}
                        <svg
                            v-show="this.tableData.taxFeeList && this.tableData.taxFeeList.length > 0"
                            v-if="showTax === false"
                            @click="showTax = true"
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                        >
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z"
                                fill="#999999"
                            />
                        </svg>
                        <svg v-else @click="showTax = false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z"
                                fill="#999999"
                            />
                        </svg>
                    </b-td>
                </b-tr>
                <b-tr v-if="showTax === true" v-for="(item, index) in this.tableData.taxFeeList" :key="index">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <span class="pl-20">{{ item.taxName }}</span>
                    </b-td>
                    <b-td>{{ item.orderNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(item.taxFeeAmount / 100).toFixed(2) }}</b-td>
                </b-tr>
                <!--费用-->
                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        {{ this.$t('fee') }}
                    </b-td>
                    <b-td>-</b-td>
                    <b-td style="height: 60px" class="flex-row justify-content-end align-items-center col-three">
                        +${{ Number(this.tableData.feeAmount / 100).toFixed(2) }}
                        <svg v-if="showFee === false" @click="showFee = true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z"
                                fill="#999999"
                            />
                        </svg>
                        <svg v-else @click="showFee = false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z"
                                fill="#999999"
                            />
                        </svg>
                    </b-td>
                </b-tr>
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('tip')" value="tipFee" text-tips="feeTips" />
                    </b-td>
                    <b-td>{{ this.tableData.tipNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.tipFee / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('gratuity')" value="tipGPrice" text-tips="gratuityTips" />
                    </b-td>
                    <b-td>{{ this.tableData.tipGPriceNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.tipGPrice / 100).toFixed(2) }}</b-td>
                </b-tr>
                <!-- <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('serviceCharge')" value="serviceFee" text-tips="thirdServiceTips" />
                    </b-td>
                    <b-td>{{ this.tableData.serviceFeeNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.serviceFee / 100).toFixed(2) }}</b-td>
                </b-tr> -->
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('package')" value="packFee" text-tips="packFeeTips" />
                    </b-td>
                    <b-td>{{ this.tableData.boxFeeNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.boxFee / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('deliveryFee')" value="deliveryFee" text-tips="deliveryFeeTips" />
                    </b-td>
                    <b-td>{{ this.tableData.deliveryNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.deliveryFee / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('platformFee')" value="platformFee" text-tips="platformFeeTips" />
                    </b-td>
                    <b-td>{{ this.tableData.convFeeNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.convFee / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="showFee === true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('displayNamePopover')" value="cardProceduresFee" text-tips="cardProceduresFeeTips" />
                    </b-td>
                    <b-td>{{ this.tableData.transactionFeeNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.transactionFee / 100).toFixed(2) }}</b-td>
                </b-tr>
                <!--下单金额-->
                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('orderAmount')" value="orderAmount" text-tips="orderAmountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.orderNum }}</b-td>
                    <b-td style="height: 60px" class="flex-row justify-content-end align-items-center col-three">
                        ${{ Number(this.tableData.orderAmount / 100).toFixed(2) }}
                        <svg v-if="showCount === false" @click="showCount = true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z"
                                fill="#999999"
                            />
                        </svg>
                        <svg v-else @click="showCount = false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z"
                                fill="#999999"
                            />
                        </svg>
                    </b-td>
                </b-tr>
                <b-tr v-if="showCount == true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('paidAmount')" value="paidAmount" text-tips="paidAmountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.paidNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.paidAmount / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="showCount == true">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips class="pl-20" :label="this.$t('unPaidAmount')" value="unPaidAmount" text-tips="unPaidAmountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.unpaidNum }}</b-td>
                    <b-td style="text-align: right">${{ Number(this.tableData.unPaidAmount / 100).toFixed(2) }}</b-td>
                </b-tr>

                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('refundAmount')" value="refundAmount" text-tips="refundAmountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.refundNum }}</b-td>
                    <b-td class="flex-row align-items-center justify-content-end" style="height: 60px; padding-left: 0 !important; flex-direction: column !important; align-items: flex-end !important">
                        <div class="flex-column align-items-end" style="margin-right: 4px">
                            <div>-${{ Number(this.tableData.refundAmount / 100).toFixed(2) }}</div>
                            <div v-show="this.tableData.manualProcessAmount + this.tableData.cancelProcessAmount > 0" style="font-size: 12px; color: #999999">
                                ({{ this.$t('refundProcessing') }}${{ Number((this.tableData.manualProcessAmount + this.tableData.cancelProcessAmount) / 100).toFixed(2) }})
                            </div>
                        </div>
                        <div>
                            <b-button id="popover-target-1" variant="flat-primary" class="p-0">{{ $t('details') }}</b-button>
                            <b-popover target="popover-target-1" triggers="hover" placement="right">
                                <div style="width: 350px">
                                    <div class="mb-12">
                                        {{ this.$t('refundAmount') }}
                                        <span style="color: red">-${{ Number(this.tableData.refundAmount / 100).toFixed(2) }}</span>
                                        <span v-show="this.tableData.manualProcessAmount + this.tableData.cancelProcessAmount > 0" class="color666" style="font-size: 12px">
                                            ({{ this.$t('refundProcessing') }}${{ Number((this.tableData.manualProcessAmount + this.tableData.cancelProcessAmount) / 100).toFixed(2) }})
                                        </span>
                                    </div>
                                    <div>
                                        • {{ this.$t('orderReceivedRefund') }}
                                        <span style="color: red">-${{ Number(this.tableData.manualRefundAmount / 100).toFixed(2) }}</span>
                                        <span v-show="this.tableData.manualProcessAmount > 0" class="color666" style="font-size: 12px">
                                            ({{ this.$t('refundProcessing') }}${{ Number(this.tableData.manualProcessAmount / 100).toFixed(2) }})
                                        </span>
                                    </div>
                                    <div>
                                        • {{ this.$t('missedOrdersRefund') }}
                                        <span style="color: red">-${{ Number(this.tableData.cancelAmount / 100).toFixed(2) }}</span>
                                        <span v-show="this.tableData.cancelProcessAmount > 0" class="color666" style="font-size: 12px">
                                            ({{ this.$t('refundProcessing') }}${{ Number(this.tableData.cancelProcessAmount / 100).toFixed(2) }})
                                        </span>
                                    </div>
                                </div>
                            </b-popover>
                        </div>
                    </b-td>
                </b-tr>
                <b-tr>
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('orderCancelled')" value="cancelReceive" text-tips="cancelOrderUnpaidAmountTips" />
                    </b-td>
                    <b-td>{{ this.tableData.cancelOrderUnpaidAmountNum }}</b-td>
                    <b-td style="text-align: right">
                        <span>-${{ Number(this.tableData.cancelOrderUnpaidAmount / 100).toFixed(2) }}</span>
                    </b-td>
                </b-tr>
                <b-tr style="color: #ff9633">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('PaidInAmount')" value="AmountCollected" text-tips="AmountCollectedTips" />
                    </b-td>
                    <b-td></b-td>
                    <!-- <b-td>{{ this.tableData.netSalesNum }}</b-td> -->
                    <b-td style="text-align: right">${{ Number(this.tableData.netSalesFee / 100).toFixed(2) }}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <!-- <b-table-simple bordered borderless striped hover class="mt-16">
            <b-tbody>
                <b-tr>
                    <b-td class="w-48 col-one">
                        <b-img src="@/assets/image/report/reduce.svg" />
                    </b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('refundAmount')" value="refundAmount" text-tips="refundAmountTips" />
                    </b-td>
                    <b-td >{{this.tableData.refundNum}}</b-td>
                    <b-td style="height: 60px;padding-left: 0 !important;" class="flex-row align-items-center justify-content-end">
                        <div class="flex-column align-items-end" style="margin-right: 4px">
                            <div>-${{Number(this.tableData.refundAmount/100).toFixed(2)}}</div>
                            <div v-show="this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount>0" style="font-size: 12px;color: #999999">
                                ({{this.$t('refundProcessing')}}${{Number((this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount)/100).toFixed(2)}})
                            </div>
                        </div>
                        <b-button id="popover-target-1" variant="flat-primary" class="p-0">{{ $t('details') }}</b-button>
                        <b-popover target="popover-target-1" triggers="hover" placement="right">
                            <div style="width: 350px">
                                <div class="mb-12">
                                    {{ this.$t('refundAmount') }}
                                    <span style="color: red">-${{Number(this.tableData.refundAmount/100).toFixed(2)}}</span>
                                    <span v-show="this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount>0" class="color666" style="font-size: 12px">
                                        ({{this.$t('refundProcessing')}}${{Number((this.tableData.manualProcessAmount+this.tableData.cancelProcessAmount)/100).toFixed(2)}})
                                    </span>
                                </div>
                                <div>
                                    • {{ this.$t('manualRefund') }}
                                    <span style="color: red">-${{Number(this.tableData.manualRefundAmount/100).toFixed(2)}}</span>
                                    <span v-show="this.tableData.manualProcessAmount>0" class="color666" style="font-size: 12px">
                                        ({{this.$t('refundProcessing')}}${{Number(this.tableData.manualProcessAmount/100).toFixed(2)}})
                                    </span>
                                </div>
                                <div>
                                    • {{ this.$t('cancelReceive') }}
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
                    <b-td class="w-48 col-one">
                        <b-img src="@/assets/image/report/reduce.svg" />
                    </b-td>
                    <b-td class="col-two">
                        <TextPopoverTips :label="this.$t('cancelOrderUnpaidAmount')" value="cancelOrderUnpaidAmount" text-tips="cancelOrderUnpaidAmountTips" />
                    </b-td>
                    <b-td >{{this.tableData.cancelOrderUnpaidAmountNum}}</b-td>
                    <b-td style="text-align: right">
                        <span>-${{Number(this.tableData.cancelOrderUnpaidAmount/100).toFixed(2)}}</span>
                    </b-td>
                </b-tr>
                <b-tr style="color: #695AFF; background-color: #F5F5FA">
                    <b-td class="w-48 col-one"></b-td>
                    <b-td class="col-two">
                        <TextPopoverTips label="Amount Collected" value="AmountCollected" text-tips="AmountCollectedTips" />
                    </b-td>
                    <b-td >{{this.tableData.netSalesNum}}</b-td>
                    <b-td style="text-align: right">${{Number(this.tableData.netSalesFee/100).toFixed(2)}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple> -->
    </div>
</template>

<script>
import { report_sale_overview } from '@/api/modules/report';
import { mapState } from 'vuex';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    components: { TextPopoverTips },
    props: {
        startTime: Number,
        endTime: Number,
        orderType: Array,
        orderChannel: Array
    },
    data() {
        return {
            tableData: {},
            showTax: false,
            showFee: false,
            showCount: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSaleOverview() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_overview(data).then((res) => {
                this.tableData = { ...res };
            });
        }
    },
    created() {
        this.getSaleOverview();
    }
};
</script>

<style scoped lang="scss">
.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.col-one {
    padding: 20px 0 20px 20px !important;
    height: 56px;
}
.col-two {
    padding-left: 20px !important;
    width: 220px;
}
.col-three {
    padding-right: 6px !important;
}
.bg-695AFF {
    background-color: #695aff !important;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
