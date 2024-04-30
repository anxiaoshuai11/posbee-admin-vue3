<template>
    <div>
        <div class="py-16">
            <div>
                <span class="table-title">{{ this.$t('tax') }}</span>
                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
            </div>
        </div>
        <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:head(orderNum)="data">
                <TextPopoverTips :label="data.label" value="taxOrderQuantity" text-tips="taxOrderQuantityTips" />
            </template>
            <template v-slot:head(taxFeeAmount)="data">
                <TextPopoverTips :label="data.label" value="priceTax" text-tips="priceTaxTips" />
            </template>
            <template #cell(taxFeeAmount)="{ item }">
                ${{Number(item.taxFeeAmount/100).toFixed(2)}}
            </template>
            <template v-slot:empty>
                <div class="empty-table">{{$t('noMoreData')}}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_tax } from '@/api/modules/report'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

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
            tableColumns : [
                {
                    key: 'taxName',
                    label: this.$t('project')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity'),
                },
                {
                    key: 'taxFeeAmount',
                    label: this.$t('price'),
                }
            ]
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSaleTax(){
            console.log('ceasdsadasdsad',this.orderChannel)
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length?this.orderType.join(','):'',
                merchantId: this.merchantDetail.merchantId,
                orderChannel:this.orderChannel && this.orderChannel.length?this.orderChannel.join(','):''
            }
            report_sale_tax(data).then((res)=>{
                this.tableData=res
            })
        }
    },
    created() {
        this.getSaleTax()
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
