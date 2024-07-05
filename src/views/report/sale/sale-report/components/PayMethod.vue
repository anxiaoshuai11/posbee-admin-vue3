<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('paymentMethods') }}</span>
                <span class="table-tip ml-8">{{ this.$t('payTimeStatistics') }}</span>
            </div>
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:head(orderNum)="data">
                <TextPopoverTips :label="data.label" value="payOrderQuantity" text-tips="payOrderQuantityTips" />
            </template>
            <template v-slot:head(orderAmount)="data">
                <TextPopoverTips :label="data.label" value="payAmount" text-tips="payAmountTips" />
            </template>
            <template #cell(orderAmount)="{ item }">${{ Number(item.orderAmount / 100).toFixed(2) }}</template>
            <template v-slot:empty>
                <div class="empty-table">{{ $t('noMoreData') }}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_pay } from '@/api/modules/report';
import { mapState } from 'vuex';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    components: { TextPopoverTips },
    props: {
        startTime: Number,
        endTime: Number,
        orderType: Array,
        orderChannel: Array
    },
    data() {
        return {
            tableData: [],
            tableColumns: [
                {
                    key: 'payChannelName',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('payNumber')
                },
                {
                    key: 'orderAmount',
                    label: this.$t('payAmount')
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSalePay() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_pay(data).then((res) => {
                this.tableData = res;
            });
        },
        goRouter() {
            this.$router.push({
                name: 'pay-method'
            });
        }
    },
    created() {
        this.getSalePay();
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
