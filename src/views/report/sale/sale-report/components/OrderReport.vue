<template>
    <div class="mobile-box">
        <Title :title="$t('orderReport')" />
        <b-table-simple responsive outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
            <b-thead>
                <b-tr>
                    <b-th class="col-two th-font w-33">{{ $t('project') }}</b-th>
                    <b-th class="alignCenter th-font w-33">{{ $t('orderQuantity') }}</b-th>
                    <b-th class="alignRight th-font w-33">{{ $t('reallyAmount') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <!--总销售额-->
                <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['Total', '合计'].includes(item.orderChannel) ? 'bold-tr' : ''">
                    <b-td class="col-two w-33">
                        {{ item.orderChannel }}
                    </b-td>
                    <b-td class="alignCenter w-33">
                        {{ item.orderNum }}
                    </b-td>
                    <b-td class="alignRight w-33">${{ divide100(item.amountCollected) }}</b-td>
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
import { divide100 } from '@/utils/calculate.js';
import Title from './common/Title.vue';
export default {
    props: {
        tableData: {
            type: Array,
            default: []
        }
    },
    components: { Title },
    methods: {
        divide100
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
</style>
