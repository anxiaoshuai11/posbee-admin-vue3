<template>
    <div>
        <div class="py-16">
            <div>
                <span class="table-title">{{ this.$t('couponD') }}</span>
                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
            </div>
        </div>
        <b-table-simple bordered borderless striped hover responsive>
            <b-thead>
                <b-tr>
                    <b-th>{{ this.$t('project') }}</b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('orderQuantity')" value="couponOrderQuantity" text-tips="couponOrderTip" />
                    </b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('amount')" value="CouponTotalAmount" text-tips="couponNumTip" />
                    </b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('dAmount')" value="couponDiscountAmount" text-tips="discountAmountTip" />
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item, key) in tableData" :key="key">
                    <b-td>{{ item.name }}</b-td>
                    <b-td>{{ item.orderNum }}</b-td>
                    <b-td>{{ item.usageTotal }}</b-td>
                    <b-td>{{ item.discountAmount == 0 ? 0 : (item.discountAmount / 100).toFixed(2) }}</b-td>
                </b-tr>
                <b-tr v-if="tableData.length > 0">
                    <b-td>{{ this.$t('couponTotal') }}</b-td>
                    <b-td>{{ totalObj.orderNum }}</b-td>
                    <b-td>{{ totalObj.usageTotal }}</b-td>
                    <b-td>{{ totalObj.discountAmount == 0 ? 0 : (totalObj.discountAmount / 100).toFixed(2) }}</b-td>
                </b-tr>
            </b-tbody>
            <b-tbody v-show="tableData.length === 0">
                <b-tr>
                    <b-td colspan="4">
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_coupon } from '@/api/modules/report';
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
            ],
            tableList: [
                { name: '优惠券名称', orderNum: 10, usageTotal: 5, discountAmount: 15 },
                { name: '优惠券名称2', orderNum: 10, usageTotal: 5, discountAmount: 15 },
                { name: '优惠券名称3', orderNum: 10, usageTotal: 5, discountAmount: 15 },
                { name: '优惠券名称4', orderNum: 10, usageTotal: 5, discountAmount: 15 },
                { name: '优惠券名称5', orderNum: 10, usageTotal: 5, discountAmount: 15 }
            ],
            totalObj: {
                orderNum: 0,
                usageTotal: 0,
                discountAmount: 0
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getCouponList() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            this.totalObj = {
                orderNum: 0,
                usageTotal: 0,
                discountAmount: 0
            };
            report_sale_coupon(data).then((res) => {
                this.tableData = res;
                this.tableData.map((item) => {
                    this.totalObj.orderNum += item.orderNum;
                    this.totalObj.usageTotal += item.usageTotal;
                    this.totalObj.discountAmount += item.discountAmount;
                });
            });
        }
    },
    created() {
        this.getCouponList();
    }
};
</script>

<style lang="scss" scoped>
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
