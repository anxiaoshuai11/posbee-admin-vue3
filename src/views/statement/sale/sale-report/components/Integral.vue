<template>
    <div>
        <div class="py-16">
            <div>
                <span class="table-title">{{ this.$t('integral') }}</span>
                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
            </div>
        </div>
        <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns">
            <template v-slot:head(orderNum)="data">
                <TextPopoverTips :label="data.label" value="integralOrderQuantity" text-tips="integralOrderQuantityTips" />
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="totalAmount" text-tips="totalAmountTips" />
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_point } from '@/api/modules/statement'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/statement/components/TextPopoverTips.vue'

export default {
    components: { TextPopoverTips },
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
            report_sale_point(data).then((res)=>{
                this.tableData=res
            })
        }
    },
    created() {
        this.getSalePoint()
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
