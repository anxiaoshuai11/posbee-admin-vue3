<template>
    <div class="mobile-box">
        <Title :title="$t('giftCard')" />
        <div class="gift-card-box">
            <!-- 表头：开启 Factor4 时显示 Front、Factor4、Total 三列 -->
            <div v-if="isFactor4Enabled" class="gift-card-header common-tr with-header">
                <div>{{ $t('project') }}</div>
                <div>{{ $t('frontGiftCard') }}</div>
                <div>{{ $t('factor4GiftCard') }}</div>
                <div>{{ $t('total') }}</div>
            </div>
            <div v-for="(item, index) in tableData" :key="index">
                <div class="common-tr" :class="{ 'with-header': isFactor4Enabled }">
                    <div>{{ item.fieldName }}</div>
                    <!-- 未开启 Factor4：保持原有显示 -->
                    <template v-if="!isFactor4Enabled">
                        <div v-if="item.saleCount != null">{{ item.saleCount }}</div>
                        <div v-if="item.saleAmount != null">{{ dealPrice(item.saleAmount) }}</div>
                    </template>
                    <!-- 开启 Factor4：显示 Front、Factor4、Total 三列 -->
                    <template v-else>
                        <div>
                            <span v-if="item.saleCount != null">{{ item.frontValue }}</span>
                            <span v-else-if="item.saleAmount != null">{{ dealPrice(item.frontValue) }}</span>
                            <span v-else>-</span>
                        </div>
                        <div>
                            <span v-if="item.saleCount != null">{{ item.factor4Value }}</span>
                            <span v-else-if="item.saleAmount != null">{{ dealPrice(item.factor4Value) }}</span>
                            <span v-else>-</span>
                        </div>
                        <div>
                            <span v-if="item.saleCount != null">{{ item.totalValue || item.frontValue + item.factor4Value }}</span>
                            <span v-else-if="item.saleAmount != null">{{ dealPrice(item.totalValue || item.frontValue + item.factor4Value) }}</span>
                            <span v-else>-</span>
                        </div>
                    </template>
                </div>
                <template v-if="item.children">
                    <div class="children-box common-tr" v-for="(childItem, i) in item.children" :key="i" :class="{ 'with-header': isFactor4Enabled }">
                        <div>- {{ childItem.fieldName }}</div>
                        <!-- 未开启 Factor4：保持原有显示 -->
                        <template v-if="!isFactor4Enabled">
                            <div v-if="childItem.saleCount != null">{{ childItem.saleCount }}</div>
                            <div v-if="childItem.saleAmount != null">{{ dealPrice(childItem.saleAmount) }}</div>
                        </template>
                        <!-- 开启 Factor4：显示 Front、Factor4、Total 三列 -->
                        <template v-else>
                            <div>
                                <span v-if="childItem.saleCount != null">{{ childItem.frontValue }}</span>
                                <span v-else-if="childItem.saleAmount != null">{{ dealPrice(childItem.frontValue) }}</span>
                                <span v-else>-</span>
                            </div>
                            <div>
                                <span v-if="childItem.saleCount != null">{{ childItem.factor4Value }}</span>
                                <span v-else-if="childItem.saleAmount != null">{{ dealPrice(childItem.factor4Value) }}</span>
                                <span v-else>-</span>
                            </div>
                            <div>
                                <span v-if="childItem.saleCount != null">{{ childItem.totalValue || childItem.frontValue + childItem.factor4Value }}</span>
                                <span v-else-if="childItem.saleAmount != null">{{ dealPrice(childItem.totalValue || childItem.frontValue + childItem.factor4Value) }}</span>
                                <span v-else>-</span>
                            </div>
                        </template>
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
        },
        isFactor4Enabled: {
            type: Boolean,
            default: false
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
    .gift-card-header {
        background-color: #f3f2f7;
        color: #999;
        min-height: 45px !important;
    }
    .common-tr {
        display: flex;
        min-height: 60px;
        font-size: 15px;
        align-items: center;
        border-bottom: 1px solid #ebe9f1;
        padding: 0 2rem;
        &.with-header {
            > div {
                flex: 1;
                text-align: right;
                padding: 0 0.5rem;
                &:first-child {
                    text-align: left;
                    flex: 2;
                    padding-left: 0;
                }
                &:last-child {
                    padding-right: 0;
                }
            }
        }
        &:not(.with-header) {
            justify-content: space-between;
        }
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
        &.with-header {
            > div {
                font-size: 0.9rem !important;
            }
        }
    }
}
</style>
