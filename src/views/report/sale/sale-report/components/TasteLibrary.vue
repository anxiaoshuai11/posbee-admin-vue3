<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('charge') }}</span>
                <span class="table-tip ml-8">[TOP10]</span>
            </div>
            <el-button @click="goRouter">{{this.$t('seeMore')}}</el-button>
        </div>
        <b-table-simple bordered borderless striped hover>
            <b-thead>
                <b-tr>
                    <b-th class="w-1_3">{{this.$t('project')}}</b-th>
                    <b-th class="w-1_3">
                        <TextPopoverTips :label="this.$t('saleQuantity')" value="tasteOrderQuantity" text-tips="tasteOrderQuantityTips" />
                    </b-th>
                    <b-th class="w-1_3">
                        <TextPopoverTips :label="this.$t('saleAmount')" value="tasteSaleAmount" text-tips="tasteSaleAmountTips" />
                    </b-th>
                </b-tr>
            </b-thead>
            <b-tbody
                v-for="(item, index) in tableData"
                :key="index"
            >
                <b-tr>
                    <b-td>{{item.modifierGroupName}}</b-td>
                    <b-td >{{item.saleNum}}</b-td>
                    <b-td >${{Number(item.totalAmount/100).toFixed(2)}}</b-td>
                </b-tr>
                <b-tr
                    v-for="(item2, index) in item.modifierOptionReportVOList"
                    :key="index"
                >
                    <b-td>
                        <div class="pl-20">{{item2.optionName}}</div>
                    </b-td>
                    <b-td >{{item2.saleNum}}</b-td>
                    <b-td>${{Number(item2.totalAmount/100).toFixed(2)}}</b-td>
                </b-tr>
            </b-tbody>
            <b-tbody v-show="tableData.length===0">
                <b-tr>
                    <b-td colspan="3">
                        <div class="empty-table">{{$t('noMoreData')}}</div>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import {
    report_sale_modifier,
} from '@/api/modules/report'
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
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSaleTasteLibrary(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length?this.orderType.join(','):'',
                merchantId: this.merchantDetail.merchantId,
                orderChannel:this.orderChannel && this.orderChannel.length?this.orderChannel.join(','):''
            }
            report_sale_modifier(data).then((res)=>{
                this.tableData=res
            })
        },
        goRouter(){
            this.$router.push({
                name:'taste-analysis'
            })
        }
    },
    created() {
        this.getSaleTasteLibrary()
    }
}
</script>

<style scoped lang="scss">
.table-title {
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
}
.table-tip {
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}
</style>
