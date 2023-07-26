<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('tasteLibrary') }}</span>
                <span class="table-tip ml-8">[TOP10]</span>
            </div>
            <el-button>{{this.$t('seeMore')}}</el-button>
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
                    <b-td>{{item.modifierGroupName}}</b-td>
                    <b-td >{{item.saleNum}}</b-td>
                    <b-td >{{item.totalAmount}}</b-td>
                </b-tr>
                <b-tr
                    v-for="(item2, index) in item.modifierOptionReportVOList"
                    :key="index"
                >
                    <b-td>
                        <div class="pl-20">{{item2.optionName}}</div>
                    </b-td>
                    <b-td >{{item2.saleNum}}</b-td>
                    <b-td>{{item2.totalAmount}}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import {
    report_sale_modifier,
} from '@/api/modules/statement'
import { mapState } from 'vuex'

export default {
    props: {
        startTime: String,
        endTime: String,
        orderType: String,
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
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_modifier(data).then((res)=>{
                this.tableData=res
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
