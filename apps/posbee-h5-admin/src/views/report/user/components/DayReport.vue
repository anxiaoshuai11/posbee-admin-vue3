<template>
    <div class="day-report">
        <Title :title="$t('salesSummary')" />
        <div class="sale_summary" v-show="JSON.stringify(resData) != '{}'" @scroll="handelScroll">
            <div class="list_1" :style="`width: ${getWidth}`">
                <div class="item"></div>
                <div :header-cell-style="{ background: '#f3f2f7' }" style="white-space: nowrap" v-for="(item, index) in resData.names" :key="index" :class="getClass(item.key, true)">
                    <TextPopper :title="item.displayName" v-if="getTips(item.key)">
                        <div>{{ getTips(item.key) }}</div>
                    </TextPopper>
                    <div v-else>{{ item.displayName }}</div>
                </div>
            </div>
            <!-- 总计 -->
            <div class="list_2" :style="`width: ${getWidth}`" :class="{ box_shadow: showShadow }">
                <div class="item" style="padding-right: 80px">{{ $t('total') }}</div>
                <div v-for="(item, index) in resData.names" :key="index" :class="getClass(item.key, false)">
                    {{ getItems(item, resData.total) }}
                </div>
            </div>
            <div class="list_3" v-for="(date, it) in resData.newRevenueReportListVO" :key="it" :style="`width: ${getWidth}`">
                <div class="item">{{ date.dateStr }}</div>
                <div v-for="(item, index) in resData.names" :key="index" :class="getClass(item.key, false)">
                    {{ getItems(item, date.newRevenueReportVO) }}
                </div>
            </div>
        </div>
        <div class="no-data" v-show="JSON.stringify(resData) == '{}'">
            <img src="@/assets/image/report/nodata.svg" alt="" />
            {{ $t('noMoreData') }}
        </div>
    </div>
</template>

<script>
import { dealPrice } from '@/utils/calculate.js';
import CollapseHeader from '@/views/report/sale/sale-report/components/CollapseHeader.vue';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';
import TextPopper from '@/views/report/sale/sale-report/components/common/textPopper.vue';
export default {
    props: {
        resData: {
            type: Object,
            default: {}
        }
    },
    computed: {
        getWidth() {
            const length = this.resData?.newRevenueReportListVO?.length;
            return Number(100 / (length + 2)).toFixed(2) + '%';
        }
    },
    components: { CollapseHeader, Title, TextPopper },
    data() {
        return {
            defaultVisible: true,
            contraction: true,
            showShadow: false
        };
    },
    methods: {
        dealPrice,
        visibleChange(val) {
            this.contraction = val;
        },
        getTips(key) {
            return {
                totalAmount: this.$t('totalAmountTips'),
                netSalesFee: this.$t('netSalesTips'),
                taxSaleAmount: this.$t('taxNetSalesTips'),
                amountCollected: this.$t('reallyAmountTips'),
                cashAmount: this.$t('cashBoxAmountTips'),
                TotalTip: this.$t('totalTipTips')
            }[key];
        },
        // 第一列显示根据names【根据names提供的key去比对查询】，第二列是找total里的key与names的key相同的数据，其他循环列是newRevenueReportListVO同找key显示
        getItems(item, obj) {
            for (const key in obj) {
                // 如果是数组 比如税 小费 tipFee/taxAmount
                if (Array.isArray(obj[key])) {
                    for (var i = 0; i < obj[key].length; i++) {
                        if (obj[key][i]?.key == item?.key) return this.dealPrice(obj[key][i].amount);
                    }
                    // 否则是对象的话就匹配key是否对应
                } else if (obj[key]?.key == item?.key) {
                    return this.dealPrice(obj[key].amount);
                }
            }
            return '$0.00';
        },
        getClass(key, needIn) {
            // tip子级缩进
            let list = ['TotalTip', 'paidTip', 'unpaidTip'];
            if (key.includes('Tip') && !list.includes(key) && needIn) {
                return 'left_item item';
            }
            const className = {
                amountCollected: 'bg_bold',
                cashAmount: 'bg_bold',
                totalAmount: 'bold',
                netSalesFee: 'bold',
                taxSaleAmount: 'bold',
                TotalTip: 'bold',
                discountAmount: 'red',
                refundAmount: 'red'
            }[key];
            return className ? `${className} item` : 'item';
        },
        handelScroll(event) {
            // 阻止事件冒泡避免循环触发
            event.stopPropagation();
            this.showShadow = event.target.scrollLeft > 0;
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
.sale_summary {
    display: flex;
    overflow-x: scroll;
    .list_1 {
        min-width: 200px;
        left: 0;
        position: sticky;
    }
    .list_2 {
        left: 200px;
        min-width: fit-content;
        position: sticky;
    }
    .box_shadow {
        box-shadow: 10px 0 10px -5px rgba(0, 0, 0, 0.12);
    }
    .list_3 {
        min-width: 100px;
    }
    .item {
        min-width: fit-content;
        padding: 0 10px;
        min-height: 45px;
        display: flex;
        align-items: center;
        background-color: #fff;
        border-bottom: 1px solid #ededed;
        font-size: 14px;
        color: #333;
    }
    .item:nth-of-type(1) {
        background-color: #f3f2f7;
        min-height: 55px;
        border-top: 1px solid #ededed;
        font-weight: bold;
        font-size: 15px;
        color: #909399;
    }
    .bg_bold {
        background-color: #f5f7fa;
        font-weight: bold;
        font-size: 15px;
        color: #000;
    }
    .bold {
        font-weight: bold;
        font-size: 15px;
        color: #000;
    }
    .red {
        color: rgb(177, 3, 3);
    }
    .left_item {
        padding-left: 15px;
        font-size: 13px;
        color: #666;
    }
    .right_box {
        display: flex;
        width: 100%;
        overflow-x: scroll;
    }
}
</style>
