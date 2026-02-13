<template>
    <div v-if="moduleShow" class="mobile-box">
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('cardEquipReport')" />
        </div>
        <div class="pc-show">
            <b-table-simple responsive outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
                <b-thead>
                    <b-tr>
                        <b-th v-for="(it, index) in titleList" :key="index" class="th-font w-d7" :class="index == 0 ? 'col-two' : index + 1 == titleList.length ? 'alignRight' : ''">
                            {{ it.title }}
                            <TextPopoverTips v-if="it.tips" :label="''" :value="`cardEquip-${it.tips}-${index}`" :text-tips="it.tips" />
                        </b-th>
                    </b-tr>
                </b-thead>
                <b-tbody>
                    <!--总销售额-->
                    <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['合计', 'Total'].includes(item.deviceSn) ? 'bold-tr' : ''">
                        <b-td class="col-two w-d7">
                            {{ item.deviceSn }}
                        </b-td>
                        <b-td class="w-d7">{{ dealPrice(item.orderAmount) }}</b-td>
                        <b-td class="w-d7">{{ dealPrice(item.refundAmount) }}</b-td>
                        <b-td class="w-d7">{{ dealPrice(item.netAmount) }}</b-td>
                        <b-td class="w-d7">{{ dealPrice(item.gratuityAmount) }}</b-td>
                        <b-td class="w-d7">{{ dealPrice(item.tipAmount) }}</b-td>
                        <b-td class="w-d7 alignRight">{{ dealPrice(item.paidAmount) }}</b-td>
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
        <div v-if="!tableData || tableData.length <= 0" class="no-data border-none">
            <img src="@/assets/image/report/nodata.svg" alt="" />
            {{ $t('noMoreData') }}
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import Title from './common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';

export default {
    components: { Title, TextPopoverTips },
    props: {
        tableData: {
            type: Array,
            default: []
        }
    },
    watch: {
        tableData: {
            handler(newVal) {
                this.transChange();
            },
            immediate: true
        }
    },
    data() {
        return {
            mobileData: [],
            titleList: [
                { title: this.$t('project') },
                { title: this.$t('transactionAmount') },
                { title: this.$t('refundFee') },
                { title: this.$t('netCardAmount'), tips: 'netCardAmountTips' },
                { title: 'Gratuity' },
                { title: this.$t('tip') },
                { title: this.$t('reallyAmount'), tips: 'cardDeviceReallyAmountTips' }
            ],
            moduleShow: true
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        dealPrice,
        // 转换表格
        transChange() {
            const list = JSON.parse(JSON.stringify(this.titleList));
            this.tableData.map((item, index) => {
                list[0][`item${index}`] = item.deviceSn;
                list[1][`item${index}`] = this.dealPrice(item.orderAmount);
                list[2][`item${index}`] = this.dealPrice(item.refundAmount);
                list[3][`item${index}`] = this.dealPrice(item.netAmount);
                list[4][`item${index}`] = this.dealPrice(item.gratuityAmount);
                list[5][`item${index}`] = this.dealPrice(item.tipAmount);
                list[6][`item${index}`] = this.dealPrice(item.paidAmount);
            });
            this.mobileData = list;
        },
        getClass(index) {
            // 是否为合计
            const findIndex = this.tableData.findIndex((item) => ['合计', 'Total'].includes(String(item.deviceSn).trim()));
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
        text-align: right;
        font-weight: 700;
    }
}
</style>
<style scoped lang="scss">
@import '../scss/common.scss';
</style>
