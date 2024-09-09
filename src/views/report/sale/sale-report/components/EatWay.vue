<template>
    <div>
        <div class="py-16">
            <span class="table-title">{{ this.$t('eatWay') }}</span>
            <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:head(orderNum)="data">
                <TextPopoverTips :label="data.label" value="orderQuantity" text-tips="orderQuantityTips" />
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="eatOrderAmount" text-tips="orderAmountEatTips" />
            </template>
            <template v-slot:empty>
                <div class="empty-table">{{ $t('noMoreData') }}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_order_type } from '@/api/modules/report';
import { mapState } from 'vuex';
import { orderAllStatus } from '@/mixins/orderStatus';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    props: {
        startTime: Number,
        endTime: Number,
        orderType: Array,
        orderChannel: Array
    },
    components: { TextPopoverTips },
    mixins: [orderAllStatus],
    data() {
        return {
            tableData: [],
            tableColumns: [
                {
                    key: 'orderTypeName',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('orderAmount')
                }
            ],
            max: this.$t('maxSingleAmount'),
            avg: this.$t('averageOrder')
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSaleOrderType() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_order_type(data).then((res) => {
                this.tableData = res.map((item) => ({
                    ...item,
                    mealType: this.mealtype(item.orderType),
                    totalAmount: (item.totalAmount / 100).toFixed(2),
                    avgAmount: (item.avgAmount / 100).toFixed(2),
                    maxAmount: (item.maxAmount / 100).toFixed(2),
                    orderChannel: this.orderChannel.join(',')
                }));
            });
        },
        mealtype(value) {
            let obj = this.newMealTypeOptions.find((item) => item.value === String(value));
            return obj?.label || '';
        }
    },
    created() {
        this.getSaleOrderType();
    }
};
</script>

<style scoped lang="scss">
.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
