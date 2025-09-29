<template>
    <div v-if="moduleShow" class="mobile-box">
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="$t('cashReport')" />
        </div>
        <div class="pc-show">
            <div class="fake-head">
                <div v-for="(it, index) in titleList" :key="index" class="th-font w-25" :class="index == 0 ? 'col-two' : index + 1 == titleList.length ? 'alignRight' : 'alignCenter'">
                    <TextPopper v-if="needTip(it.title)" :direction="'bottom'" :title="it.title">
                        {{ needTip(it.title) }}
                    </TextPopper>
                    <span v-else>{{ it.title }}</span>
                </div>
            </div>
            <b-table-simple outlined borderless :style="tableData.length <= 0 ? 'margin: 0' : ''">
                <b-tbody>
                    <!--总销售额-->
                    <b-tr v-for="(item, index) in tableData" :key="index" class="tr-style" :class="['Total', '合计'].includes(item.cashName) ? 'bold-tr' : ''">
                        <b-td class="col-two w-20">
                            {{ item.cashName }}
                        </b-td>
                        <b-td class="alignCenter w-20">{{ dealPrice(item.totalAmount) }}</b-td>
                        <b-td class="alignCenter w-20">{{ dealPrice(item.refundAmount) }}</b-td>
                        <!--现金支出-->
                        <b-td class="alignCenter w-20">{{ dealPrice(item.cashPayoutAmount) }}</b-td>
                        <b-td class="alignRight w-20">{{ dealPrice(item.cashCollected) }}</b-td>
                        <!--<b-td class="alignRight w-20">{{ dealPrice(item.cashAmount) }}</b-td> -->
                    </b-tr>
                </b-tbody>
            </b-table-simple>
        </div>
        <div class="mobile-show mobile-tb" v-if="tableData && tableData.length > 0">
            <el-table :data="mobileData" style="width: 100%" :show-header="false">
                <el-table-column class-name="tb-name" fixed prop="title">
                    <template slot-scope="scope">
                        <TextPopper v-if="needTip(scope.row.title)" :direction="'bottom'" :title="scope.row.title">
                            {{ needTip(scope.row.title) }}
                        </TextPopper>
                        <span v-else>
                            {{ scope.row.title }}
                        </span>
                    </template>
                </el-table-column>
                <el-table-column v-for="(item, index) in tableData" :key="index" :prop="`item${index}`" :class-name="getClass(index)"></el-table-column>
            </el-table>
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
import TextPopper from './common/textPopper.vue';

export default {
    components: { Title, TextPopper },
    props: {
        tableData: {
            type: Array,
            default: []
        }
    },
    data() {
        return {
            mobileData: [],
            titleList: [
                { title: this.$t('project') },
                { title: this.$t('cashSales') },
                { title: this.$t('cashRefunds') },
                { title: this.$t('cashExpenditure') },
                { title: this.$t('reallyAmount') }
                // { title: this.$t('cashBoxAmount') }
            ],
            moduleShow: true
        };
    },
    watch: {
        tableData: {
            handler() {
                this.transChange();
            }
        }
    },
    methods: {
        dealPrice,
        // 转换表格
        transChange() {
            const list = JSON.parse(JSON.stringify(this.titleList));
            this.tableData.map((item, index) => {
                list[0][`item${index}`] = item.cashName;
                list[1][`item${index}`] = this.dealPrice(item.totalAmount);
                list[2][`item${index}`] = this.dealPrice(item.refundAmount);
                list[3][`item${index}`] = this.dealPrice(item.cashCollected);
                // list[4][`item${index}`] = this.dealPrice(item.tip);
                // list[5][`item${index}`] = this.dealPrice(item.cashAmount);
            });
            this.mobileData = list;
        },
        getClass(index) {
            // 是否为合计
            const findIndex = this.tableData.findIndex((item) => ['合计', 'Total'].includes(String(item.cashName).trim()));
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
        },
        needTip(text) {
            if (text == this.$t('cashTip')) {
                return this.$t('cashTipTips');
            } else if (text == this.$t('cashBoxAmount')) {
                return this.$t('cashBoxAmountTips');
            }
            return false;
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
.fake-head {
    display: flex;
    background-color: #f3f2f7;
    border: 1px solid #ebe9f1;
    > div {
        padding: 0.72rem 2rem;
        border-bottom: unset;
        box-sizing: border-box;
    }
}
</style>
