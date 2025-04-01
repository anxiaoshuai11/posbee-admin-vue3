<template>
    <div class="mobile-box">
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('payWay')" />
            <b-button variant="outline-primary" class="btn-mobile" v-if="!searchParams.operatorId" @click="goRouter">{{ this.$t('seeMore') }}</b-button>
        </div>
        <b-table-simple responsive outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
            <b-thead>
                <b-tr>
                    <b-th class="col-two th-font w-33">{{ $t('project') }}</b-th>
                    <b-th class="alignCenter th-font w-33">{{ $t('strokeCount') }}</b-th>
                    <b-th class="alignRight th-font w-33">{{ $t('reallyAmount') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['Total', '合计'].includes(item.payChannelName) ? 'bold-tr' : ''">
                    <b-td class="col-two w-33">
                        {{ item.payChannelName }}
                    </b-td>
                    <b-td class="alignCenter w-33">
                        {{ item.orderNum }}
                    </b-td>
                    <b-td class="alignRight w-33">${{ divide100(item.orderAmount) }}</b-td>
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
import { mapState } from 'vuex';
import Title from './common/Title.vue';
import { divide100 } from '@/utils/calculate.js';

export default {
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
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        divide100,
        goRouter() {
            this.$router.push({
                name: 'pay-method',
                params: this.searchParams
            });
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
</style>
