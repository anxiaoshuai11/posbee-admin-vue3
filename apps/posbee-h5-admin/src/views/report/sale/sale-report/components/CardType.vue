<template>
    <div class="mobile-box">
        <div class="flex-row align-items-center justify-content-between header">
            <Title :title="$t('cardType')" />
            <b-button variant="outline-primary" class="btn-mobile" v-if="!searchParams.operatorId" @click="goRouter">{{ this.$t('seeMore') }}</b-button>
        </div>
        <div class="pc-show">
            <b-table-simple responsive outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
                <b-thead>
                    <b-tr>
                        <b-th v-for="(it, index) in titleList" :key="index" class="th-font w-d6" :class="index == 0 ? 'col-two' : index + 1 == titleList.length ? 'alignRight' : ''">
                            {{ it.title }}
                        </b-th>
                    </b-tr>
                </b-thead>
                <b-tbody>
                    <!--总销售额-->
                    <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['Total', '合计'].includes(item.cardType) ? 'bold-tr' : ''">
                        <b-td class="col-two w-d6">
                            {{ formatCardType(item.cardType) }}
                        </b-td>
                        <b-td class="w-d6">
                            {{ item.orderCount }}
                        </b-td>
                        <b-td class="w-d6">
                            {{ item.orderNum }}
                        </b-td>
                        <b-td class="w-d6">{{ dealPrice(item.totalAmount) }}</b-td>
                        <b-td class="w-d6">{{ dealPrice(item.refundAmount) }}</b-td>
                        <b-td class="alignRight w-d6">{{ dealPrice(item.actualAmount) }}</b-td>
                    </b-tr>
                </b-tbody>
            </b-table-simple>
        </div>
        <div class="mobile-show mobile-tb" v-if="tableData && tableData.length > 0">
            <p-table :data="mobileData" style="width: 100%" :show-header="false">
                <p-table-column class-name="tb-name" fixed prop="title"></p-table-column>
                <p-table-column v-for="(item, index) in tableData" :key="index" :prop="`item${index}`" :class-name="getClass(index)"></p-table-column>
            </p-table>
        </div>
        <div v-if="tableData.length <= 0 || !tableData" class="no-data border-none">
            <img src="@/assets/image/report/nodata.svg" alt="" />
            {{ $t('noMoreData') }}
        </div>
    </div>
</template>

<script>
import Title from './common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
import { cardBrandNormalize } from '@/mixins/cardBrandNormalize';

export default {
    mixins: [cardBrandNormalize],
    components: { Title },
    props: {
        tableData: {
            type: Array,
            default: []
        },
        searchParams: {
            type: Object,
            default: {}
        }
    },
    watch: {
        tableData: {
            handler(newVal) {
                this.transChange();
            }
        }
    },
    data() {
        return {
            mobileData: [],
            titleList: [
                { title: this.$t('project') },
                { title: this.$t('orderNums') },
                { title: this.$t('strokeCount') },
                { title: this.$t('payTotalAmount') },
                { title: this.$t('refundFee') },
                { title: this.$t('reallyAmount') }
            ]
        };
    },
    methods: {
        dealPrice,
        goRouter() {
            this.$router.push({
                name: 'pay-card',
                params: this.searchParams
            });
        },
        // 转换表格
        transChange() {
            const list = JSON.parse(JSON.stringify(this.titleList));
            this.tableData.map((item, index) => {
                list[0][`item${index}`] = this.formatCardType(item.cardType);
                list[1][`item${index}`] = item.orderNum;
                list[2][`item${index}`] = this.dealPrice(item.totalAmount);
                list[3][`item${index}`] = this.dealPrice(item.refundAmount);
                list[4][`item${index}`] = this.dealPrice(item.actualAmount);
            });
            this.mobileData = list;
        },
        formatCardType(cardType) {
            if (['合计', 'Total'].includes(String(cardType).trim())) {
                return cardType;
            }
            return this.normalizeCardBrand(cardType);
        },
        getClass(index) {
            // 是否为合计
            const findIndex = this.tableData.findIndex((item) => ['合计', 'Total'].includes(String(item.cardType).trim()));
            const isLast = this.tableData.length == index + 1;
            if (index == findIndex && isLast) {
                return 'bold-column textRight';
            } else if (index == findIndex && index != 0) {
                return 'bold-column textCenter';
            } else if (isLast) {
                return 'textRight';
            } else if (index != 0) {
                return 'textCenter';
            }
        }
    }
};
</script>
<style lang="scss">
.mobile-tb {
    .tb-name {
        background: #f5f5fa;
        border-right: gray;
    }
    .textCenter {
        text-align: center;
    }
    .bold-column {
        font-weight: 700;
    }
    .textRight {
        text-align: right;
    }
}
</style>
<style scoped lang="scss">
@import '../scss/common.scss';

// @media screen and (max-width: 750px) {
//     .header{
//         .btn{
//             width: 5.6364rem;
//             height: 2.3636rem;
//             font-size: 0.9rem;
//             border: 1px solid red;
//         }
//     }
// }
</style>
