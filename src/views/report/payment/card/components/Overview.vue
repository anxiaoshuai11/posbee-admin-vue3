<template>
    <div>
        <div style="-webkit-print-color-adjust: exact;position: absolute;z-index: -9999;width: 100%" id="printMe">
            <div style="width: 800px; margin: 0 auto">
                <div
                    style="display: flex;align-items: center;justify-content: center;font-size: 32px;font-style: normal;font-weight: 700;line-height: normal"
                >
                    {{ merchantDetail.merchantName }}
                </div>
                <div
                    style="display: flex;align-items: center;justify-content: center;font-size: 24px;font-style: normal;font-weight: 400;line-height: normal;padding-top: 12px"
                >
                    {{ formatAMPM(startTime, 'yyyy-MM-dd hh:mm AM/PM') }} -
                    {{ formatAMPM(endTime, 'yyyy-MM-dd hh:mm AM/PM') }} {{ this.$t('cardReport') }}
                </div>
                <div
                    style="display: flex;flex-direction: row;padding: 40px 0 16px 0;font-size: 22px"
                >
                    <div>
                        <span>{{ this.$t('total') }}</span>
                        <span style="color: #333;padding-left: 8px; font-weight: 700">${{ this.data.totalAmount }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('sumOrderQuantity') }}</span>
                        <span style="color: #333;padding-left: 8px; font-weight: 700">{{ this.data.totalNum }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('refundTotal') }}</span>
                        <span style="color: #333;padding-left: 8px; font-weight: 700">${{ this.data.refundAmount }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('refundOrderQuantity') }}</span>
                        <span style="color: #333;padding-left: 8px; font-weight: 700">{{ this.data.refundNum }}</span>
                    </div>
                </div>
                <table style="border: 1px solid #ebe9f1;width: 800px;border-collapse: collapse;">
                    <thead>
                    <tr>
                        <th
                            style="text-align: left;width:250px;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 24px;letter-spacing: 0.5px;color: #333"
                        >
                            {{ this.$t('cardType') }}
                        </th>
                        <th style="text-align: center;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 24px;letter-spacing: 0.5px;color: #333"
                        >
                            {{ this.$t('amount') }}
                        </th>
                        <th style="text-align: right;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 24px;letter-spacing: 0.5px;color: #333"
                        >
                            {{ this.$t('price') }}
                        </th>
                    </tr>
                    </thead>
                    <tbody
                        v-for="(item, index) in chartData"
                        :key="index"
                        style="font-size: 24px"
                    >
                    <tr style="font-weight: 700; font-size: 26px; height: 88px">
                        <td style="text-align: left;padding: 0.72rem 2rem;vertical-align: middle;">
                            {{ item.cardType }}
                        </td>
                        <td style="text-align: center;padding: 0.72rem 2rem;vertical-align: middle;">
                            {{ item.orderNum }}
                        </td>
                        <td style="text-align: right;padding: 0.72rem 2rem;vertical-align: middle;">
                            ${{ item.totalAmount }}
                        </td>
                    </tr>
                    <tr style="background-color: #fafafc; font-size: 22px">
                        <td style="text-align: left;padding: 0.72rem 2rem;vertical-align: middle;">
                            <div style="padding-left: 20px">{{ refundedText }}</div>
                        </td>
                        <td style="text-align: center;padding: 0.72rem 2rem;vertical-align: middle;">
                            {{ item.refundNum }}
                            <div v-if="item.processNum>0" style="color: red">{{ processing }}{{ item.processNum }}</div>
                        </td>
                        <td style="text-align: right;padding: 0.72rem 2rem;vertical-align: middle;">
                            ${{ item.refundAmount }}
                            <div v-if="item.processAmount>0" style="color: red">
                                ({{ processing }}${{ item.processAmount }})
                            </div>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="flex-row align-items-end py-12">
            <div class="timeTitle">
                {{ this.$t('cardType') }}{{ this.$t('paySituation') }}
                ({{ formatAMPM(startTime, 'yyyy-MM-dd hh:mm AM/PM') }}
                -{{ formatAMPM(endTime, 'yyyy-MM-dd hh:mm AM/PM') }})
            </div>
            <span class="table-tip ml-8">({{ this.$t('payTimeStatistics') }})</span>
        </div>
        <CardPie :key="JSON.stringify(chartData)" :data="chartData"/>
        <div class="flex-row py-20">
            <div>
                <span>{{ this.$t('total') }}</span>
                <span class="color695AFF pl-8">${{ this.data.totalAmount }}</span>
            </div>
            <div class="pl-20">
                <span>{{ this.$t('sumOrderQuantity') }}</span>
                <span class="color695AFF pl-8">{{ this.data.totalNum }}</span>
            </div>
            <div class="pl-20">
                <span>{{ this.$t('refundTotal') }}</span>
                <span class="color695AFF pl-8">${{ this.data.refundAmount }}</span>
            </div>
            <div class="pl-20">
                <span>{{ this.$t('refundOrderQuantity') }}</span>
                <span class="color695AFF pl-8">{{ this.data.refundNum }}</span>
            </div>
        </div>
        <b-table-simple bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th class="w-1_3">{{ this.$t('cardType') }}</b-th>
                    <b-th class="w-1_3">
                        <TextPopoverTips :label="$t('amount')" value="cardAmount" text-tips="cardAmount"/>
                    </b-th>
                    <b-th class="w-1_3">
                        {{ this.$t('price') }}
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody
                v-for="(item, index) in chartData"
                :key="index"
            >
                <b-tr>
                    <b-td>{{ item.cardType }}</b-td>
                    <b-td>{{ item.orderNum }}</b-td>
                    <b-td>${{ item.totalAmount }}</b-td>
                </b-tr>
                <b-tr>
                    <b-td>
                        <div class="pl-20">{{ refundedText }}</div>
                    </b-td>
                    <b-td>
                        {{ item.refundNum }}
                        <div v-if="item.processNum>0" style="color: red">{{ processing }}{{ item.processNum }}</div>
                    </b-td>
                    <b-td>
                        ${{ item.refundAmount }}
                        <div v-if="item.processAmount>0" style="color: red">
                            ({{ processing }}${{ item.processAmount }})
                        </div>
                    </b-td>
                </b-tr>
            </b-tbody>
            <b-tbody v-show="chartData.length===0">
                <b-tr>
                    <b-td colspan="3">
                        <div class="empty-table">{{$t('noMoreData')}}</div>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import ECharts from 'vue-echarts'
import 'echarts/lib/component/tooltip'
import 'echarts/lib/component/legend'
import 'echarts/lib/chart/pie'
import CardPie from '@/views/report/payment/card/components/CardPie.vue'
import { formatAMPM } from '@/utils/time'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

export default {
    components: {
        TextPopoverTips,
        CardPie,
        ECharts,
    },
    props: {
        data: Object,
        chartData: Array,
        startTime: Number,
        endTime: Number
    },
    data() {
        return {
            refundedText: this.$t('refunded'),
            processing: this.$t('refundProcessing'),
        }
    },
    methods: {
        formatAMPM,

    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
}
</script>

<style scoped lang="scss">
.timeTitle {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
