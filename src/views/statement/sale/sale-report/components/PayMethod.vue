<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('paymentMethod') }}</span>
                <span class="table-tip ml-8">{{ this.$t('payTimeStatistics') }}</span>
            </div>
            <el-button>{{this.$t('seeMore')}}</el-button>
        </div>
        <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns">
            <template v-slot:head(orderNum)="data">
                <TextPopoverTips :label="data.label" value="payOrderQuantity" text-tips="payOrderQuantityTips" />
            </template>
            <template v-slot:head(orderAmount)="data">
                <TextPopoverTips :label="data.label" value="payAmount" text-tips="payAmountTips" />
            </template>
        </b-table>
    </div>
</template>

<script>
import {report_sale_pay } from '@/api/modules/statement'
import { mapState } from 'vuex'
import PopoverTips from '@/views/statement/components/PopoverTips.vue'
import TextPopoverTips from '@/views/statement/components/TextPopoverTips.vue'

export default {
    components: { PopoverTips, TextPopoverTips },
    props: {
        startTime: String,
        endTime: String,
        orderType: String,
    },
    data() {
        return {
            tableData: [],
            tableColumns : [
                {
                    key: 'payChannelName',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity'),
                },
                {
                    key: 'orderAmount',
                    label: this.$t('payAmount'),
                }
            ]
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSalePay(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_pay(data).then((res)=>{
                this.tableData=res
            })
        }
    },
    created() {
        this.getSalePay()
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
