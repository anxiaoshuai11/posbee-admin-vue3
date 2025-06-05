<template>
    <div>
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('menuStatistics')" />
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template #cell(topMenuName)="{ item }">
                {{ item.topMenuName }}
                <span class="gray" v-show="item.topMenuIsDel">({{ $t('deleted') }})</span>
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
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';
export default {
    components: { TextPopoverTips, Title },
    props: {
        searchParams: Object,
        tableData: Array
    },
    data() {
        return {
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'topMenuName',
                    label: this.$t('menu')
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
    }
};
</script>

<style scoped lang="scss">
.gray {
    color: gray;
    font-size: 12px;
}
</style>
