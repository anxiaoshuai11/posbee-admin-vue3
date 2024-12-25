<template>
    <div class="mobile-box">
        <Title :title="$t('giftCard')" />
        <div class="gift-card-box">
            <div v-for="(item, index) in tableData" :key="index">
                <div class="common-tr">
                    <div>{{ item.fieldName }}</div>
                    <div v-if="item.saleCount != null">{{ item.saleCount }}</div>
                    <div v-if="item.saleAmount != null">{{ dealPrice(item.saleAmount) }}</div>
                </div>
                <template v-if="item.children">
                    <div class="children-box common-tr" v-for="(item, i) in item.children" :key="i">
                        <div>- {{ item.fieldName }}</div>
                        <div v-if="item.saleCount != null">{{ item.saleCount }}</div>
                        <div v-if="item.saleAmount != null">{{ dealPrice(item.saleAmount) }}</div>
                    </div>
                </template>
            </div>
            <div v-if="tableData.length <= 0 || !tableData" class="no-data">
                <img src="@/assets/image/report/nodata.svg" alt="" />
                {{ $t('noMoreData') }}
            </div>
        </div>
    </div>
</template>
<script>
import Title from './common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
export default {
    props: {
        tableData: {
            type: Array,
            default: []
        }
    },
    components: { Title },
    methods: {
        dealPrice
    }
};
</script>
<style scoped lang="scss">
@import '../scss/common.scss';
.gift-card-box {
    border: 1px solid #ebe9f1;
    border-bottom: none;
    .common-tr {
        display: flex;
        min-height: 60px;
        justify-content: space-between;
        font-size: 16px;
        align-items: center;
        border-bottom: 1px solid #ebe9f1;
        padding: 0.72rem 2rem;
    }
    .children-box {
        padding-left: 3rem;
    }
}
@media screen and (max-width: 750px) {
    .gift-card-box {
        margin-bottom: 15px;
    }
    .common-tr {
        font-size: 1rem !important;
        min-height: 3.5rem !important;
    }
}
</style>
