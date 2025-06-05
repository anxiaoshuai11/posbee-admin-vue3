<template>
    <div>
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('mealSaleTop')" />
            <el-button @click="goRouter">{{ this.$t('seeMore') }}</el-button>
        </div>
        <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template #cell(name)="{ item }">
                {{ item.name }}
                <span class="gray" v-show="item.isDel">({{ $t('deleted') }})</span>
            </template>
            <template #cell(menuName)="{ item }">
                {{ item.menuName }}
                <span class="gray" v-show="item.menuIsDel">({{ $t('deleted') }})</span>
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
import { mapState } from 'vuex';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
import { langReplace } from '@/utils/tools';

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
                    key: 'name',
                    label: this.$t('mealSaleReport.mealName')
                },
                {
                    key: 'menuName',
                    label: this.$t('class')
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
        langReplace,
        dealPrice,
        goRouter() {
            this.$router.push({
                name: 'meal-analysis',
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
