<template>
    <div>
        <div class="py-16">
            <span class="table-title">{{ this.$t('eatWay') }}</span>
            <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
        </div>
        <b-table-simple bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th class="w-1_3">{{this.$t('project')}}</b-th>
                    <b-th class="w-1_3">
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('orderQuantity')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-th>
                    <b-th class="w-1_3">
                        <div class="flex-row align-content-center">
                            <div>{{this.$t('orderAmount')}}</div>
                            <div id="sale-num-tip" class="popover-icon ml-8"></div>
                        </div>
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody
                v-for="(item, index) in tableData"
                :key="index"
            >
                <b-tr>
                    <b-td>{{item.mealType}}</b-td>
                    <b-td >{{item.orderNum}}</b-td>
                    <b-td >{{item.totalAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td colspan="2">
                        <div class="pl-20">{{max}}</div>
                    </b-td>
                    <b-td>{{item.maxAmount}}</b-td>
                </b-tr>
                <b-tr>
                    <b-td colspan="2">
                        <div class="pl-20">{{avg}}</div>
                    </b-td>
                    <b-td>{{item.avgAmount}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { report_sale_order_type } from '@/api/modules/statement'
import { mapState } from 'vuex'
import { orderAllStatus } from '@/mixins/orderStatus'

export default {
    props: {
        startTime: String,
        endTime: String,
        orderType: String,
    },
    mixins: [orderAllStatus],
    data() {
        return {
            tableData: [],
            max: this.$t('maxSingleAmount'),
            avg: this.$t('averageOrder')
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSaleOrderType(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_order_type(data).then((res)=>{
                this.tableData=res.map((item)=>({
                    ...item,
                    mealType: this.mealtype(item.orderType)
                }))
            })
        },
        mealtype (value) {
            let obj = this.mealTypeOPtions.find(item => item.value === String(value))
            return obj?.label || ''
        },
    },
    created() {
        this.getSaleOrderType()
    }
}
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
