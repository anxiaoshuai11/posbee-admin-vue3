<template>
    <e-charts
        style="height: 400px;width: 100%"
        ref="line"
        autoresize
        :options="option"
        auto-resize
    />
</template>

<script>
import ECharts from 'vue-echarts'
import 'echarts/lib/component/tooltip'
import 'echarts/lib/component/legend'
import 'echarts/lib/chart/line'
import { formatAMPM } from '@/utils/time'

export default {
    components: {
        ECharts,
    },
    props: {
        data: Array,
        xAxisData: Array
    },
    data() {
        return {
            option: {
                tooltip: {
                    trigger: 'item',
                    axisPointer: {
                        type: 'cross',
                        crossStyle: {
                            color: '#999'
                        }
                    },
                    formatter: (params) => {
                        console.log(params)
                        return `${params.name} ${params.seriesName}<br />${this.$t('payAmount')}: $${params.value}<br />${this.$t('orderQuantity')}: ${params.data.num}`
                    }
                },
                legend: {
                    data: [this.$t('storePay'), this.$t('CardPoint'), this.$t('payAmount')]
                },
                xAxis: [
                    {
                        type: 'category',
                        data: this.xAxisData,
                        axisPointer: {
                            type: 'shadow'
                        }
                    }
                ],
                yAxis: [
                    {
                        type: 'value',
                        name: this.$t('payAmount'),
                        min: 0,
                        axisLabel: {
                            formatter: (value) => {
                                if (value < 1000) {
                                    return `${value} 元`
                                } else {
                                    return `${(value / 1000).toFixed(1)} k`
                                }
                            }
                        }
                    }
                ],
                series: [
                    {
                        name: this.$t('storePay'),
                        type: 'line',
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.payStoreAmount,
                                num: item.payStoreNum
                            }))
                    },
                    {
                        name: this.$t('CardPoint'),
                        type: 'line',
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.cardPointAmount,
                                num: item.cardPointNum
                            }))
                    }
                ]
            }
        }
    },
    methods: {
        arrangeData() {
            const arr = this.xAxisData.map((day) => ({
                time: day,
                cardPointAmount: 0,
                payStoreAmount: 0,
                cardPointNum: 0,
                payStoreNum: 0
            }))
            arr.map((item) => {
                this.data.forEach((item2) => {
                    if (formatAMPM(item2.createTime, 'yyyy-MM-dd') === item.time) {
                        item.cardPointAmount = item2.cardPointeAmount
                        item.payStoreAmount = item2.payStoreAmount
                        item.cardPointNum = item2.cardPointeNum
                        item.payStoreNum = item2.payStoreNum
                    }
                })
            })
            return arr
        }
    },
}
</script>

<style scoped lang="scss">

</style>
