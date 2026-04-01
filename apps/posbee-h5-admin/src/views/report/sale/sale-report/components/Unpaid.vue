<template>
    <div class="mobile-box">
        <Title :title="$t('unPaidReport')" />
        <b-table-simple responsive outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
            <b-thead>
                <b-tr>
                    <b-th class="col-two th-font w-33">{{ $t('project') }}</b-th>
                    <b-th class="alignCenter th-font w-33">{{ $t('orderQuantity') }}</b-th>
                    <b-th class="alignCenter th-font w-33">{{ $t('paidAmount') }}</b-th>
                    <b-th class="alignRight th-font w-33">{{ $t('unPaidAmount') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <!--总销售额-->
                <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['Total', '合计'].includes(item.type) ? 'bold-tr' : ''">
                    <b-td class="col-two w-33">
                        <TextPopper v-if="contentNeedTip(item.type)" :direction="'bottom'" :title="item.type">
                            {{ contentNeedTip(item.type) }}
                        </TextPopper>
                        <span v-else>
                            {{ item.type }}
                        </span>
                    </b-td>
                    <b-td class="alignCenter w-33">
                        {{ item.orderNum == 0 ? '-' : item.orderNum }}
                    </b-td>
                    <b-td class="alignCenter w-33">
                        {{ item.paidAmount == 0 ? '-' : dealPrice(item.paidAmount) }}
                    </b-td>
                    <b-td class="alignRight w-33">{{ item.unPaidAmount == 0 ? '-' : dealPrice(item.unPaidAmount) }}</b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
        <div v-if="tableData.length <= 0 || !tableData" class="no-data">
            <img src="@/assets/image/report/nodata.svg" alt="" />
            {{ $t('noMoreData') }}
        </div>
    </div>
</template>

<script>
import Title from './common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
import TextPopper from './common/textPopper.vue';

export default {
    props: {
        tableData: {
            type: Array,
            default: []
        }
    },
    components: { Title, TextPopper },
    methods: {
        dealPrice,
        contentNeedTip(text) {
            if (['Online未完成', 'OO(OnlineOrder)Unfinished'].includes(String(text).replaceAll(' ', ''))) {
                return this.$t('onlineUnComplete');
            } else if (['三方外卖未完成', 'Third-PartyDeliveryUnfinished'].includes(String(text).replaceAll(' ', ''))) {
                return this.$t('thirdUnComplete');
            }
            return false;
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
</style>
