<template>
    <div>
        <div class="pb-16 flex-row align-items-center justify-content-between">
            <div class="table-title">
                <span>{{ this.$t('saleClassTop') }}</span>
            </div>
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template v-slot:head(saleNum)="data">
                <TextPopoverTips :label="data.label" value="saleClassQuantity" text-tips="mealOrderQuantityTips" />
            </template>
            <template v-slot:head(saleAmount)="data">
                <TextPopoverTips :label="data.label" value="saleClassAmount" text-tips="mealSaleAmountTips" />
            </template>
            <template #cell(saleAmount)="{ item }">${{ Number(item.saleAmount / 100).toFixed(2) }}</template>
            <template v-slot:empty>
                <div class="empty-table">{{ $t('noMoreData') }}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import { report_sale_class, report_sale_meal } from '@/api/modules/report';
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
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'saleClassName',
                    label: this.$t('saleClassName')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                    sortable: true
                },
                {
                    key: 'saleAmount',
                    label: this.$t('saleAmount'),
                    sortable: true
                }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getSaleClass() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType && this.orderType.length ? this.orderType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderChannel && this.orderChannel.length ? this.orderChannel.join(',') : ''
            };
            report_sale_class(data).then((res) => {
                this.tableData = res;
            });
        },
        goRouter() {
            this.$router.push({
                name: 'saleClass-analysis'
            });
        }
    },
    created() {
        this.getSaleClass();
    }
};
</script>

<style scoped lang="scss">
.table-title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
@media screen and (max-width: 576px) {
    .table-title {
        font-size: 16px;
    }
}
</style>
