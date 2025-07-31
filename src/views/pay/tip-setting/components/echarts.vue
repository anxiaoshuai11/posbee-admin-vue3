<template>
    <e-charts class="echart-box" ref="pie" autoresize :options="option" auto-resize />
</template>

<script>
import ECharts from 'vue-echarts';
import 'echarts/lib/component/tooltip';
import 'echarts/lib/component/legend';
import 'echarts/lib/chart/pie';
export default {
    components: {
        ECharts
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
                        return `${params.name}<br/> ${params.value}%`;
                    }
                },
                series: [
                    {
                        type: 'pie',
                        radius: '75%',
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
        };
    },
    mounted() {
        if (window.innerWidth <= 750) {
            this.option = {
                tooltip: {
                    trigger: 'item',
                    formatter: (params) => {
                        return `${params.name}<br/> ${params.value}%`;
                    }
                },
                series: [
                    {
                        type: 'pie',
                        radius: '80%',
                        data: this.arrangeData(),
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                            }
                        },
                        itemStyle: {
                            normal: {
                                color: function (colors) {
                                    var colorList = ['#fc8251', '#5470c6', '#9A60B4', '#ef6567', '#f9c956', '#3BA272'];
                                    return colorList[colors.dataIndex];
                                }
                            }
                        }
                    }
                ]
            };
        }
    },
    methods: {
        arrangeData() {
            return this.data.map((item) => ({
                value: item.ratio,
                name: item.operatorName
            }));
        }
    }
};
</script>

<style scoped lang="scss">
.echart-box {
    height: 200px;
    width: 100%;
}

@media screen and (max-width: 750px) {
    .echart-box {
        height: 300px !important;
        width: 100% !important;
    }
}
</style>
