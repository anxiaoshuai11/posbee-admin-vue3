<template>
    <div class="modals">
        <div class="header">
            <div class="icons">
                <i v-if="source == 1" class="el-icon-bank-card"></i>
                <img style="width: 130px" src="@/assets/image/marketing/Factor4.svg" alt="factor4" v-else />
            </div>
            <div class="item">
                <div class="name">{{ $t('giftCardNum') }}</div>
                <div class="value">{{ detail.cardNumber }}</div>
            </div>
            <div class="item">
                <div class="name">{{ $t('currentBalance') }}</div>
                <div class="value">{{ (detail.remainAmount / 100).toFixed(2) }}</div>
            </div>
            <div class="item">
                <div class="name">{{ $t('createCardTime') }}</div>
                <div class="value">{{ formatTime(detail.createTime) }}</div>
            </div>
        </div>
        <div class="tabs">
            <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
                <el-tab-pane :label="$t('rechargeRecord')" name="rechargeRecord">
                    <p-table v-loading="payLoading" ref="filterTable" :data="payPageList.list" max-height="330px" @sort-change="sortChange">
                        <p-table-column :label="$t('rechargeTtime')" sortable="custom" width="200">
                            <template slot-scope="scope">
                                <div>
                                    {{ formatTime(scope.row.createTime) }}
                                </div>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('rechargeCount')" sortable="custom">
                            <template slot-scope="scope">
                                <div>${{ (scope.row.totalAmount / 100).toFixed(2) }}</div>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('amountGift')" sortable="custom">
                            <template slot-scope="scope">
                                <div>${{ (scope.row.bonusAmount / 100).toFixed(2) }}</div>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('cardBalance')" sortable="custom">
                            <template slot-scope="scope">
                                <div>${{ (scope.row.remainAmount / 100).toFixed(2) }}</div>
                            </template>
                        </p-table-column>

                        <p-table-column :label="$t('paymentMethods')">
                            <template slot-scope="scope">
                                <span>{{ selectDictLabel(payTypeListOption, scope.row.payMethodTitle) }}</span>
                                <span v-if="scope.row.payMethodTitle == '&_&_Swipe_Bank_Card'">(****{{ scope.row.cardLastNum }})</span>
                            </template>
                        </p-table-column>
                        <p-table-column property="merchantName" :label="$t('merchant')" width="200"></p-table-column>
                        <p-table-column :label="$t('orderNumber')">
                            <template slot-scope="scope">
                                <div v-if="scope.row.orderNo && scope.row.orderNo.length">#{{ scope.row.orderNo }}</div>
                            </template>
                        </p-table-column>
                    </p-table>

                    <div class="marketFooter">
                        <div>{{ langReplace($t('totalObj'), [payPageList.total]) }}</div>
                        <el-pagination
                            background
                            layout=" prev, pager, next,sizes"
                            :total="payPageList.total"
                            :page-sizes="[10, 25, 50, 100]"
                            :current-page.sync="payParam.pageVO.pageNum"
                            :page-size.sync="payParam.pageVO.pageSize"
                            @current-change="getPayPage(targetId)"
                            @size-change="getPayPage(targetId)"
                        ></el-pagination>
                    </div>
                </el-tab-pane>
                <el-tab-pane :label="$t('useRecord')" name="useRecord">
                    <p-table v-loading="useLoading" ref="filterTable" :data="usePageList.list" max-height="330px" @sort-change="sortChange2">
                        <p-table-column :label="$t('useTime')" sortable="custom">
                            <template slot-scope="scope" width="200">
                                <div>
                                    {{ formatTime(scope.row.createTime) }}
                                </div>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('useAmount')" sortable="custom">
                            <template slot-scope="scope">
                                <div :class="{ isWarn: scope.row.type == 2 }">
                                    <span style="font-size: 20px" v-if="scope.row.type == 2">-</span>
                                    ${{ (scope.row.cumulativeAmount / 100).toFixed(2) }}
                                </div>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('cardBalance')" sortable="custom">
                            <template slot-scope="scope">
                                <div>${{ (scope.row.remainAmount / 100).toFixed(2) }}</div>
                            </template>
                        </p-table-column>
                        <p-table-column property="merchantName" width="300" :label="$t('merchant')"></p-table-column>
                        <p-table-column :label="$t('orderNumber')">
                            <template slot-scope="scope">
                                <div v-if="scope.row.orderNo && scope.row.orderNo.length" @click="toDetail(scope.row)" style="color: #6b5aff; cursor: pointer">#{{ scope.row.orderNo }}</div>
                            </template>
                        </p-table-column>
                    </p-table>

                    <div class="marketFooter">
                        <div>{{ langReplace($t('totalObj'), [usePageList.total]) }}</div>
                        <el-pagination
                            background
                            layout=" prev, pager, next,sizes"
                            :total="usePageList.total"
                            :page-sizes="[10, 25, 50, 100]"
                            :current-page.sync="useParam.pageVO.pageNum"
                            :page-size.sync="useParam.pageVO.pageSize"
                            @current-change="getUsePage(targetId)"
                            @size-change="getUsePage(targetId)"
                        ></el-pagination>
                    </div>
                </el-tab-pane>
            </el-tabs>
        </div>

        <DetailModal ref="detailModal"></DetailModal>
        <POSDetailModal ref="posDetailModal"></POSDetailModal>
    </div>
</template>
<script>
import { gift_detail, gift_pay_page, gift_transaction_page } from '@/api/modules/giftCard.js';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
import DetailModal from './DetailModal.vue';
import POSDetailModal from './PosDetailModal.vue';
export default {
    components: {
        DetailModal,
        POSDetailModal
    },
    props: {
        itemDetail: {
            type: Object,
            default: ''
        },
        source: {
            type: Number,
            default: 1 // 默认1-礼品卡
        }
    },
    mixins: [orderAllStatus],
    data() {
        return {
            activeName: 'rechargeRecord',
            detail: {},
            payParam: {
                giftCardId: null,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                },
                orders: [
                    {
                        asc: false,
                        column: 'createTime'
                    }
                ]
            },
            useParam: {
                giftCardId: null,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                },
                orders: [
                    {
                        asc: false,
                        column: 'createTime'
                    }
                ]
            },
            payPageList: {},
            usePageList: {},
            targetId: null,
            payLoading: false,
            useLoading: false,
            showVisible: false
        };
    },
    watch: {
        itemDetail: {
            handler(val) {
                if (val && val.giftCardId) {
                    this.searchDetail(val.giftCardId);
                    this.getPayPage(val.giftCardId);
                    this.getUsePage(val.giftCardId);
                    this.targetId = val.giftCardId;
                }
            },
            immediate: true,
            deep: true
        },
        source: {
            handler() {
                // source变化时重新加载数据
                if (this.targetId) {
                    this.searchDetail(this.targetId);
                    this.getPayPage(this.targetId);
                    this.getUsePage(this.targetId);
                }
            }
        }
    },
    methods: {
        searchDetail(id) {
            gift_detail({
                giftCardId: id,
                source: this.source
            }).then((res) => {
                this.detail = res;
            });
        },
        formatTime(time) {
            return Date.intlDateTimeFormat({ timestamp: time, format: 'hh:mm a MM/DD/YYYY' });
        },
        //获取充值列表
        getPayPage(id) {
            this.payParam.giftCardId = id;
            this.payParam.source = this.source;

            this.payLoading = true;
            gift_pay_page(this.payParam).then((res) => {
                this.payPageList = res;
                this.payLoading = false;
            });
        },
        //获取使用记录
        getUsePage(id) {
            this.useParam.giftCardId = id;
            this.useParam.source = this.source;
            this.useLoading = true;
            gift_transaction_page(this.useParam).then((res) => {
                this.usePageList = res;
                this.useLoading = false;
            });
        },
        sortChange(val) {
            this.payParam.orders[0].asc = val.order == 'ascending';
            switch (val.column.label) {
                case `${this.$t('rechargeTtime')}`:
                    this.payParam.orders[0].column = 'createTime';
                    break;
                case `${this.$t('rechargeCount')}`:
                    this.payParam.orders[0].column = 'totalAmount';
                    break;
                case `${this.$t('amountGift')}`:
                    this.payParam.orders[0].column = 'bonusAmount';
                    break;
                case `${this.$t('cardBalance')}`:
                    this.payParam.orders[0].column = 'remainAmount';
                    break;
            }
            this.getPayPage(this.targetId);
        },
        sortChange2(val) {
            this.useParam.orders[0].asc = val.order == 'ascending';
            switch (val.column.label) {
                case `${this.$t('useTime')}`:
                    this.useParam.orders[0].column = 'createTime';
                    break;
                case `${this.$t('useAmount')}`:
                    this.useParam.orders[0].column = 'cumulativeAmount';
                    break;
                case `${this.$t('cardBalance')}`:
                    this.useParam.orders[0].column = 'remainAmount';
                    break;
            }
            this.getUsePage(this.targetId);
        },
        toDetail(item) {
            if (item.orderSnType == 1) {
                this.$refs.posDetailModal.getForm(item);
                setTimeout(() => {
                    this.$refs.posDetailModal.visible = true;
                }, 1000);
            } else {
                this.$refs.detailModal.getForm(item);
                setTimeout(() => {
                    this.$refs.detailModal.visible = true;
                }, 1000);
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.modals {
    .header {
        display: flex;
        .icons {
            font-size: 48px;
            color: grey;
        }
        .item {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-size: 18px;
            .value {
                font-size: 20px;
                margin-top: 10px;
                font-weight: bold;
            }
        }
    }
    .tabs {
        margin-top: 20px;
    }
}

.marketFooter {
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 20px;
}
.isWarn {
    color: red;
}
</style>
