<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('meal') }}</span>
                <span class="table-tip ml-8">[TOP10]</span>
            </div>
            <el-button>{{this.$t('seeMore')}}</el-button>
        </div>
        <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns"></b-table>
    </div>
</template>

<script>
import {
    report_sale_meal,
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
            tableColumns : [
                {
                    key: 'name',
                    label: this.$t('project')
                },
                {
                    key: 'saleNum',
                    label: this.$t('orderQuantity'),
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                }
            ]
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    methods: {
        getSaleMeal(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_meal(data).then((res)=>{
                this.tableData=res
            })
        }
    },
    created() {
        this.getSaleMeal()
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
