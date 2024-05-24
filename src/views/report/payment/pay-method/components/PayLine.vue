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
        data: [Object,Array],
        xAxisData:  [Object,Array]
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
                        return `${params.name} ${params.seriesName}<br />${this.$t('payAmount')}: $${params.value}<br />${this.$t('orderQuantity')}: ${params.data.num}`
                    }
                },
                legend: {
                    data: []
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
                                    return `${value} `
                                } else {
                                    return `${(value / 1000).toFixed(1)} k`
                                }
                            }
                        }
                    }
                ],
                series: [
                ]
            }
        }
    },
    mounted() {
        if( this.data && this.data.payMethodByDayReports){
            this.data.payMethodByDayReports.map(item => {
            this.option.legend.data.push(item.payMethodName)
            this.option.series.push({
                name: item.payMethodName,
                type: 'line',
                data: this.arrangeData(item.payMethodName)
            })
        })
        }
    
    },
    methods: {
        arrangeData(name) {
            const arr = this.xAxisData.map((day) => ({
                time: day,
                value: 0,
                num: 0
            }))
            arr.map((item) => {
                this.data.payTypeInfoReportVOList.forEach((item2) => {
                    if (formatAMPM(item2.createTime, 'yyyy-MM-dd') === item.time) {
                        item2.posPayTypeInfoReportListVO.map(item3=>{
                          
                            if(item3.payMethodName === name){
                                item.value = item3.amount?(item3.amount/100).toFixed(2):0,
                                item.num = item3.num
                            }
                        })
                        
                    }
                })
            })
            return arr
        },
    },
}
</script>

<style scoped lang="scss">

</style>
