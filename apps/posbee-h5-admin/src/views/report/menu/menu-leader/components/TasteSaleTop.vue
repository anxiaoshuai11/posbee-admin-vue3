<template>
    <div>
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('tasteSaleTop')" />
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template #cell(modifierOptionName)="{ item }">
                {{ item.modifierOptionName }}
                <span class="gray" v-show="item.optionIsDelete">({{ $t('deleted') }})</span>
            </template>
            <template #cell(modifierGroupName)="{ item }">
                {{ item.modifierGroupName }}
                <span class="gray" v-show="item.groupIsDelete">({{ $t('deleted') }})</span>
            </template>
            <template #cell(totalAmount)="{ item }">{{ dealPrice(item.totalAmount) }}</template>
            <template v-slot:empty>
                <div class="empty-table">
                    <img src="@/assets/image/report/nodata.svg" alt="" />
                    {{ $t('noMoreData') }}
                </div>
            </template>
        </b-table>
    </div>
</template>

<script>
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    components: { TextPopoverTips, Title },
    props: {
        searchParams: Object,
        tableData: Array
    },
    data() {
        return {
            deleteText: this.$t('deleted'),
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'modifierOptionName',
                    label: this.$t('mealSaleReport.modifier')
                },
                {
                    key: 'modifierGroupName',
                    label: this.$t('charge')
                },
                {
                    key: 'saleNum',
                    label: this.$t('mealSaleReport.count')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('mealSaleReport.totalAmount')
                }
            ]
        };
    },
    methods: {
        goRouter() {
            this.$router.push({
                name: 'taste-analysis',
                params: this.searchParams
            });
        }
    }
};
</script>

<style scoped lang="scss">
.gray {
    color: gray;
    font-size: 12px;
}
</style>
