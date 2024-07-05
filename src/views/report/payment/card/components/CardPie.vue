<template>
    <e-charts :style="mobile ? 'height: 300px;width: 100%' : 'height: 400px;width: 100%'" ref="pie" autoresize :options="option" auto-resize />
</template>

<script>
import ECharts from 'vue-echarts';
import 'echarts/lib/component/tooltip';
import 'echarts/lib/component/legend';
import 'echarts/lib/chart/pie';
import { mapGetters } from 'vuex';
export default {
    components: {
        ECharts
    },
    props: {
        data: Array
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        mobile() {
            return this.currentBreakPoint == 'xs';
        }
    },
    mounted() {
        if (this.mobile) {
            this.option = {
                tooltip: {
                    trigger: 'item',
                    formatter: (params) => {
                        return `${params.name}<br />${this.$t('payAmount')}: $${params.value}<br />${this.$t('percent')}: ${params.percent}%`;
                    }
                },
                legend: {
                    orient: 'horizontal',
                    left: 'top'
                },
                series: [
                    {
                        type: 'pie',
                        radius: ['30%', '60%'],
                        center: ['50%', '65%'],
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
    data() {
        return {
            option: {
                tooltip: {
                    trigger: 'item',
                    formatter: (params) => {
                        return `${params.name}<br />${this.$t('payAmount')}: $${params.value}<br />${this.$t('percent')}: ${params.percent}%`;
                    }
                },
                legend: {
                    orient: 'vertical',
                    left: 'top'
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
                        }
                    }
                ]
            }
        };
    },
    methods: {
        arrangeData() {
            return this.data.map((item) => ({
                ...item,
                value: item.totalAmount,
                name: item.cardType
            }));
        }
    }
};
</script>

<style scoped lang="scss"></style>
