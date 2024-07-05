<template>
    <div>
        <div class="py-16">
            <span class="table-title">{{ this.$t('eatWay') }}</span>
            <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
        </div>
        <b-table-simple responsive bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th class="w-1_3">{{ this.$t('project') }}</b-th>
                    <b-th class="w-1_3">
                        <TextPopoverTips :label="this.$t('orderQuantity')" value="orderQuantity" text-tips="orderQuantityTips" />
                    </b-th>
                    <b-th class="w-1_3">
                        <TextPopoverTips :label="this.$t('orderAmount')" value="eatOrderAmount" text-tips="orderAmountEatTips" />
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody v-for="(item, index) in tableData" :key="index">
                <b-tr>
                    <b-td>{{ item.mealType }}</b-td>
                    <b-td>{{ item.orderNum }}</b-td>
                    <b-td>${{ item.totalAmount }}</b-td>
                </b-tr>
                <!-- <b-tr>
                    <b-td colspan="2">
                        <div class="pl-20">{{ max }}</div>
                    </b-td>
                    <b-td>${{ item.maxAmount }}</b-td>
                </b-tr>
                <b-tr>
                    <b-td colspan="2">
                        <div class="pl-20">{{ avg }}</div>
                    </b-td>
                    <b-td>${{ item.avgAmount }}</b-td>
                </b-tr> -->
            </b-tbody>
            <b-tbody v-show="tableData.length === 0">
                <b-tr>
                    <b-td colspan="3">
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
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
            let obj = this.newMealTypeOPtions.find((item) => item.value === String(value));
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
