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
                    trigger: 'axis',
                    axisPointer: {
                        type: 'cross',
                        crossStyle: {
                            color: '#999'
                        }
                    }
                },
                legend: {
                    data: [this.$t('storePay'), this.$t('CardPoint'),this.$t('payAmount')]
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
                                value: item.payStoreAmount
                            }))
                    },
                    {
                        name: this.$t('CardPoint'),
                        type: 'line',
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.cardPointAmount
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
                payStoreAmount: 0
            }))
            arr.map((item) => {
                this.data.forEach((item2) => {
                    if (formatAMPM(item2.createTime, 'yyyy-MM-dd') === item.time) {
                        item.cardPointAmount = item2.cardPointeAmount
                        item.payStoreAmount = item2.payStoreAmount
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
