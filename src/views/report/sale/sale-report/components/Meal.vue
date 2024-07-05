<template>
    <div>
        <div class="py-16 flex-row align-items-center justify-content-between">
            <div>
                <span class="table-title">{{ this.$t('meal') }}</span>
                <span class="table-tip ml-8">[TOP10]</span>
            </div>
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:head(saleNum)="data">
                <TextPopoverTips :label="data.label" value="mealOrderQuantity" text-tips="mealOrderQuantityTips" />
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="mealSaleAmount" text-tips="mealSaleAmountTips" />
            </template>
            <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
            <template v-slot:empty>
                <div class="empty-table">{{ $t('noMoreData') }}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_meal } from '@/api/modules/report';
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
            tableData: [],
            tableColumns: [
                {
                    key: 'name',
                    label: this.$t('project')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount')
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSaleMeal() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_meal(data).then((res) => {
                this.tableData = res;
            });
        },
        goRouter() {
            this.$router.push({
                name: 'meal-analysis'
            });
        }
    },
    created() {
        this.getSaleMeal();
    }
};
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
