<template>
    <div>
        <div class="py-16">
            <div>
                <span class="table-title">{{ this.$t('integral') }}</span>
                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
            </div>
        </div>
        <b-table-simple bordered borderless striped hover responsive>
            <b-thead>
                <b-tr>
                    <b-th>{{ this.$t('project') }}</b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('orderQuantity')" value="integralOrderQuantity" text-tips="integralOrderQuantityTips" />
                    </b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('amount')" value="totalAmount" text-tips="totalAmountTips" />
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr>
                    <b-td>{{ this.$t('customPointConsume') }}</b-td>
                    <b-td>{{ tableData.userRedeemOrderNum }}</b-td>
                    <b-td>{{ tableData.userRedeemNum }}</b-td>
                </b-tr>
                <b-tr>
                    <b-td>{{ this.$t('customPointGain') }}</b-td>
                    <b-td>{{ tableData.userEarnOrderNum }}</b-td>
                    <b-td>{{ tableData.userEarnNum }}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_point } from '@/api/modules/report';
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
            tableData: {},
            tableColumns: [
                {
                    key: 'cardType',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('amount')
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSalePoint() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_point(data).then((res) => {
                this.tableData = res;
            });
        }
    },
    created() {
        this.getSalePoint();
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
