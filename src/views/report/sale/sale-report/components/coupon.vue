<template>
    <div>
        <div class="py-16">
            <div>
                <span class="table-title">{{ this.$t('couponText') }}</span>
                <span class="table-tip ml-8"></span>
            </div>
        </div>
        <b-table-simple bordered borderless striped hover fixed>
            <b-thead>
                <b-tr>
                    <b-th>{{this.$t('project')}}</b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('orderQuantity')" value="couponOrderQuantity" text-tips="couponOrderTip" />
                    </b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('amount')" value="CouponTotalAmount" text-tips="couponNumTip" />
                    </b-th>
                    <b-th>
                        <TextPopoverTips :label="this.$t('discountAmount')" value="couponDiscountAmount" text-tips="discountAmountTipgetSaleCard" />
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item,key) in tableList" :key="key">
                    <b-td>{{ item.name }}</b-td>
                    <b-td >{{item.orderNum}}</b-td>
                    <b-td >{{item.usageTotal}}</b-td>
                    <b-td >{{item.discountAmount.toFixed(2)}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_coupon } from '@/api/modules/report'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

export default {
    components: { TextPopoverTips },
    props: {
        startTime: Number,
        endTime: Number,
        orderType: String,
    },
    data() {
        return {
            tableData: {},
            tableColumns : [
                {
                    key: 'cardType',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity'),
                },
                {
                    key: 'totalAmount',
                    label: this.$t('amount'),
                }
            ],
            tableList: [
                {name:'优惠券名称', orderNum: 10,usageTotal:5,discountAmount :15},
                {name:'优惠券名称2', orderNum: 10,usageTotal:5,discountAmount :15},
                {name:'优惠券名称3', orderNum: 10,usageTotal:5,discountAmount :15},
                {name:'优惠券名称4', orderNum: 10,usageTotal:5,discountAmount :15},
                {name:'优惠券名称5', orderNum: 10,usageTotal:5,discountAmount :15},
            ]
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSalePoint(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            // report_sale_coupon(data).then((res)=>{
            //     this.tableData=res
            // })
        }
    },
    created() {
        this.getSalePoint()
    }
}
</script>

<style  lang="scss" scoped>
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
