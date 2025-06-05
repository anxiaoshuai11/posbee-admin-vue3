<template>
    <div class="class-statistic">
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('classStatistics')" />
        </div>
        <b-table-simple bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty>
            <b-thead>
                <b-tr>
                    <b-th class="th-font" style="width: 40px">#</b-th>
                    <b-th class="th-font">{{ $t('mealSaleReport.groupName') }}</b-th>
                    <b-th class="th-font">{{ $t('mealSaleReport.count') }}</b-th>
                    <b-th class="th-font">{{ $t('mealSaleReport.totalAmount') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <template v-for="(item, index) in tableData">
                    <b-tr>
                        <b-td>{{ index + 1 }}</b-td>
                        <b-td>
                            {{ item.menuName }}
                            <span class="gray" v-show="item.menuIsDel">({{ $t('deleted') }})</span>
                        </b-td>
                        <b-td>
                            {{ item.saleNum }}
                        </b-td>
                        <b-td>{{ dealPrice(item.totalAmount) }}</b-td>
                    </b-tr>
                    <b-tr>
                        <b-td style="width: 40px"></b-td>
                        <b-td colspan="3">
                            <div class="meal-box">
                                <div class="meal-item" v-for="(meal, i) in item.mealStatisticsVOList" :key="i">
                                    <div class="meal" :id="`class-meal-${index}-${i}`">
                                        {{ meal.saleNum }}
                                        <span class="gray">x</span>
                                        {{ meal.mealName }}
                                        <span class="gray" v-show="meal.isDel">({{ $t('deleted') }})</span>
                                    </div>
                                    <b-tooltip :target="`class-meal-${index}-${i}`" triggers="hover">
                                        {{ meal.mealName }}
                                        <span v-show="meal.isDel">({{ $t('deleted') }})</span>
                                    </b-tooltip>
                                </div>
                            </div>
                        </b-td>
                    </b-tr>
                </template>
                <b-tr v-if="tableData.length == 0">
                    <b-td colspan="4">
                        <div class="empty-table">
                            <img src="@/assets/image/report/nodata.svg" alt="" />
                            {{ $t('noMoreData') }}
                        </div>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';

export default {
    components: { TextPopoverTips, Title },
    props: {
        tableData: Array
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    data() {
        return {};
    }
};
</script>

<style lang="scss" scoped>
.class-statistic {
    .gray {
        color: gray;
        font-size: 12px;
    }
    .meal-box {
        display: flex;
        flex-wrap: wrap;
        .meal-item {
            min-width: 230px;
            width: 25%;
            .meal {
                font-size: 12px;
                max-width: 100%;
                display: inline-block;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
        }
    }
}
</style>
