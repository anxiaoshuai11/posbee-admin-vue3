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
import 'echarts/lib/chart/line'
import 'echarts/lib/chart/custom'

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
                        max: this.arrangeData().totalAmountMax,
                        interval: this.arrangeData().totalAmountMax/5,
                        axisLabel: {
                            formatter: (value) => {
                                if (value < 1000) {
                                    return `${value} `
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
                        max: this.arrangeData().saleNumMax,
                        interval: this.arrangeData().saleNumMax/5,
                        axisLabel: {
                            formatter: '{value}'
                        }
                    }
                ],
                series: [
                    {
                        name: this.$t('orderAmount'),
                        type: 'bar',
                        data: this.arrangeData().resultData
                            .map((item) => ({
                                ...item,
                                value: item.totalAmount
                            }))
                    },
                    {
                        name: this.$t('saleQuantity'),
                        type: 'line',
                        yAxisIndex: 1,
                        data: this.arrangeData().resultData
                            .map((item) => ({
                                ...item,
                                value: item.saleNum
                            }))
                    },
                    {
                        name: this.$t('orderQuantity'),
                        type: 'custom',
                        yAxisIndex: 1,
                        data: this.arrangeData().resultData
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
            const totalAmountArr=arr.map((item) => item.totalAmount)
            const saleNumArr=arr.map((item) => item.saleNum)
            let totalAmountMax=this.setMax(Math.max(...totalAmountArr))
            let saleNumMax=this.setMax(Math.max(...saleNumArr))
            return {
                resultData: arr,
                totalAmountMax,
                saleNumMax
            }
        },
        setMax(num) {
            // 1.判断是否小数：  //判断是否含有小数点：要检索的字符串值没有出现，则该方法返回 -1。
            if (num.toString().indexOf(".") !== -1) {//有小数点
                num = Math.ceil(num);//向上取整
            }
            // 2.向上取整数倍
            if (num.toString().length < 2) {
                // 一位数1
                num = 10;
            } else if (num.toString().length < 3) {
                // 2位数
                num = Math.ceil(num / 5) * 5;// 变成最近的10的倍数
            } else {
                // 位数--先判断是不是1000...的倍数
                var t = '';
                for (let i = 0; i < num.toString().length - 1; i++) {
                    t += '0';//'0000...'
                }
                if ((num % Number(1 + t)) !== 0) {//不是100的倍数

                    num = (Number(num.toString().substr(0, 1)) + 1) * Number(1 + t);
                }
            }
            return num
        }
    },
}
</script>

<style scoped lang="scss">

</style>
