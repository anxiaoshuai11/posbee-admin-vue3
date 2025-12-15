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
        data: Array,
        type: Number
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
                legend: {
                    orient: 'vertical',
                    left: 'left',
                    formatter: (name) => {
                        const item = this?.option?.series[0]?.data.find((d) => d.name === name);
                        return `${name}: ${item ? item.value : ''}%`;
                    }
                },
                series: [
                    {
                        type: 'pie',
                        radius: ['40%', '70%'],
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
                        },
                        data: this.arrangeData(),
                        itemStyle: {
                            normal: {
                                color: function (colors) {
                                    var colorList = [
                                        '#fc8251',
                                        '#5470c6',
                                        '#9A60B4',
                                        '#ef6567',
                                        '#f9c956',
                                        '#3BA272',
                                        '#ff6b6b',
                                        '#4ecdc4',
                                        '#45b7d1',
                                        '#96ceb4',
                                        '#feca57',
                                        '#ff9ff3',
                                        '#54a0ff',
                                        '#5f27cd',
                                        '#00d2d3',
                                        '#ff9f43',
                                        '#10ac84',
                                        '#ee5a24',
                                        '#0984e3',
                                        '#6c5ce7',
                                        '#a29bfe',
                                        '#fd79a8',
                                        '#fdcb6e',
                                        '#e17055'
                                    ];
                                    return colorList[colors.dataIndex % colorList.length];
                                }
                            }
                        }
                    }
                ]
            }
        };
    },
    methods: {
        arrangeData() {
            if (this.type === 2) {
                // 权重转百分比
                const sum = this.data.reduce((acc, cur) => acc + Number(cur.distributionValue || 0), 0);
                if (!sum) {
                    return this.data.map((item) => ({
                        value: 0,
                        name: item.roleName
                    }));
                }
                return this.data.map((item) => {
                    const percentage = (Number(item.distributionValue || 0) / sum) * 100;
                    // 如果是整数，不保留小数；否则保留2位小数
                    const value = percentage % 1 === 0 ? String(percentage) : percentage.toFixed(2);
                    return {
                        value,
                        name: item.roleName
                    };
                });
            } else {
                // 原始分配比例数据
                return this.data.map((item) => ({
                    value: item.distributionValue,
                    name: item.roleName
                }));
            }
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
