<template>
    <div>
        <div class="flex-row align-items-end">
            <div class="timeTitle">
                {{ this.$t('cardType') }}{{ this.$t('paySituation') }}
                ({{formatAMPM(startTime, 'yyyy-MM-dd hh:mm AM/PM')}}
                -{{ formatAMPM(endTime, 'yyyy-MM-dd hh:mm AM/PM') }})
            </div>
            <span class="table-tip ml-8">({{ this.$t('payTimeStatistics') }})</span>
        </div>
        <CardPie :key="random" :data="chartData"/>
        <div class="flex-row pb-16">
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
                    <b-th class="w-1_3">{{this.$t('cardType')}}</b-th>
                    <b-th class="w-1_3">
                        {{this.$t('amount')}}
                    </b-th>
                    <b-th class="w-1_3">
                        {{this.$t('price')}}
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody
                v-for="(item, index) in chartData"
                :key="index"
            >
                <b-tr>
                    <b-td>{{item.cardType}}</b-td>
                    <b-td >{{item.orderNum}}</b-td>
                    <b-td >${{item.totalAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td>
                        <div class="pl-20">{{refundedText}}</div>
                    </b-td>
                    <b-td >
                        {{item.refundNum}}
                        <div v-if="item.processNum>0" style="color: red">{{processing}}{{item.processNum}}</div>
                    </b-td>
                    <b-td>
                        ${{item.refundAmount}}
                        <div v-if="item.processAmount>0" style="color: red">({{processing}}${{item.processAmount}})</div>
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

export default {
    components: {
        CardPie,
        ECharts,
    },
    props: {
        data: Object,
        chartData: Array,
        startTime: String,
        endTime: String,
        random: Number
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
