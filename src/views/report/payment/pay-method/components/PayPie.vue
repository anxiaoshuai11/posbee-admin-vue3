<template>
    <e-charts
        style="height: 400px;width: 100%"
        ref="pie"
        autoresize
        :options="option"
        auto-resize
    />
</template>

<script>
import ECharts from 'vue-echarts'
import 'echarts/lib/component/tooltip'
import 'echarts/lib/component/legend'
import 'echarts/lib/chart/pie'

export default {
    components: {
        ECharts,
    },
    props: {
        data: Array
    },
    data() {
        return {
            option: {
                tooltip: {
                    trigger: 'item',
                    formatter: (params) => {
                        return `${params.name}<br />${this.$t('payAmount')}: $${params.value}<br />${this.$t('percent')}: ${params.percent}%`
                    }
                },
                legend: {
                    orient: 'vertical',
                    left: 'left'
                },
                series: [
                    {
                        type: 'pie',
                        radius: '50%',
                        data: this.arrangeData(),
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                            }
                        }
                    }
                ]
            }
        }
    },
    methods: {
        arrangeData() {
            return this.data.filter((item) => item.payType !== 0)
                .map((item) => ({
                    ...item,
                    value: item.totalAmount,
                    name: item.payType === 1 ? this.$t('storePay') : this.$t('CardPoint')
                }))
        }
    },
}
</script>

<style scoped lang="scss">

</style>
