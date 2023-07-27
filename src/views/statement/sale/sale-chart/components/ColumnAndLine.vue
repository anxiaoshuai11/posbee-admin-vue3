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
import 'echarts/lib/chart/bar'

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
                    data: [this.$t('orderQuantity'), this.$t('orderAmount'), this.$t('saleQuantity')]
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
                        name: this.$t('orderAmount'),
                        min: 0,
                        max: 10000,
                        axisLabel: {
                            formatter: (value) => {
                                if (value < 1000) {
                                    return `${value} 元`
                                } else {
                                    return `${(value / 1000).toFixed(1)} k`
                                }
                            }
                        }
                    },
                    {
                        type: 'value',
                        name: this.$t('saleQuantity'),
                        min: 0,
                        max: 100,
                        axisLabel: {
                            formatter: '{value}'
                        }
                    }
                ],
                series: [
                    {
                        name: this.$t('orderAmount'),
                        type: 'bar',
                        tooltip: {
                            valueFormatter: function (value) {
                                if (value < 1000) {
                                    return `${value} 元`
                                } else {
                                    return `${(value / 1000).toFixed(1)} k`
                                }
                            }
                        },
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.totalAmount
                            }))
                    },
                    {
                        name: this.$t('saleQuantity'),
                        type: 'line',
                        yAxisIndex: 1,
                        tooltip: {
                            valueFormatter: function (value) {
                                return value
                            }
                        },
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.saleNum
                            }))
                    },
                    {
                        name: this.$t('orderQuantity'),
                        type: 'custom',
                        yAxisIndex: 1,
                        tooltip: {
                            valueFormatter: function (value) {
                                return value
                            }
                        },
                        data: this.arrangeData()
                            .map((item) => ({
                                ...item,
                                value: item.orderNum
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
                orderNum: 0,
                saleNum: 0,
                totalAmount: 0
            }))
            arr.map((item) => {
                this.data.forEach((item2) => {
                    if (item2.time === item.time) {
                        item.orderNum = item2.orderNum
                        item.saleNum = item2.saleNum
                        item.totalAmount = item2.totalAmount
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
