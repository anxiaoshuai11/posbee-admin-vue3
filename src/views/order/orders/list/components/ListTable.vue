<template>
    <div class="position-relative">
        <!-- class="table_1" -->
        <b-table
            :items="tableData"
            :responsive="tableData.length >= 1"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            class="ws-noWrp"
            :empty-text="$t('tableNoData')"
            no-sort-reset
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            no-local-sorting
        >
            <template v-slot:head(check)>
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template v-slot:head(actions)>
                <div class="d-flex justify-content-between algin-items-center" style="min-width: 10rem">
                    <span class="mr-1">{{ $t('actions') }}</span>
                </div>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-model="tableChecked" :value="item.orderId"></b-form-checkbox>
            </template>
            <template #cell(createTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setCreatTime(item.createTime) }}</div>
                </div>
            </template>
            <template #cell(orderSort)="{ item }">#{{ item.orderSort }}</template>
            <template #cell(totalAmount)="{ item }">{{ item.payStatus == 5 || !item.paymentAmount || item.paymentAmount <= 0 ? '-' : dealPrice(item.paymentAmount) }}</template>
            <template #cell(userInfo)="data">
                <div>
                    {{ data.item.accountUsername ? data.item.accountUsername : '--' }}
                </div>
                <div class="color999" v-if="data.item.accountMobile">+{{ data.item.accountMobile }}</div>
            </template>
            <template #cell(orderWay)="data">
                <div>
                    {{ data.item.thirdChannelName ? data.item.thirdChannelName : selectDictLabel(orderChanelOptions, data.item.orderChannel) }}
                </div>
            </template>
            <template #cell(orderStatus)="data">
                <div v-if="data.item.refundStatus == '3'">
                    {{ selectDictLabel(refundOPtions, data.item.refundStatus) }}
                    <small class="text-danger md-ellipsis" v-if="data.item.refundResptext">({{ data.item.refundResptext }})</small>
                </div>
                <div v-else>
                    <div>
                        {{ getOrderStatus(orderStatusOPtions, data.item) }}
                    </div>
                    <div>
                        {{ selectDictLabel(payStatusOptions, data.item.payStatus) }}
                    </div>
                </div>
            </template>
            <template #cell(mealName)="{ item }">
                <div class="mealClass">{{ item.mealName }}</div>
            </template>
            <template #cell(orderType)="data">
                <div>{{ selectDictLabel(returMealTypeOPtions, data.item.orderType) }}</div>
            </template>
            <template #cell(paymentDetail)="{ item }">
                <div>
                    {{ item.cardLastNum ? `${item.cardType}(****${item.cardLastNum})` : '----' }}
                </div>
            </template>
            <template #cell(payType)="data">
                <div v-if="data.item.payStatus != 1">
                    {{ getPayType([...payTypeOption, ...posPayTypeOption], data.item) }}
                </div>
                <div v-else>----</div>
            </template>
            <template #cell(actions)="{ item }">
                <div class="ws-noWrp">
                    <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">{{ $t('details') }}</b-button>
                    <b-dropdown variant="flat-primary" id="dropdown-1" :text="$t('more')" v-if="showMoreAction(item)">
                        <!-- 接单 -->
                        <b-dropdown-item v-if="item.orderStatus === 1" @click="receiveOrderBtn(item.orderId)">
                            {{ $t('received') }}
                        </b-dropdown-item>
                        <!-- 退款-->
                        <b-dropdown-item v-if="showRefundFun(item)" @click="refundBtn(item)">
                            {{ $t('refunded') }}
                        </b-dropdown-item>
                        <!-- 退款-->
                        <b-dropdown-item v-if="showMarkRefundFun(item)" @click="markRefundFun(item)">
                            {{ $t('markRefund') }}
                        </b-dropdown-item>
                        <!-- 退款重试 -> 退款失败才会显示 -->
                        <b-dropdown-item v-if="item.refundStatus == 3" @click="refundRetry(item)">
                            {{ $t('refundRetry') }}
                        </b-dropdown-item>
                        <!-- 取消接单 -->
                        <b-dropdown-item v-if="[1, 3, 4, 5, 6].includes(item.orderStatus)" @click="cancelOrderBtn(item)">
                            {{ item.thirdChannelName ? $t('cancelReceiveThird') : $t('cancelReceive') }}
                        </b-dropdown-item>
                    </b-dropdown>
                </div>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

        <div class="position-absolute d-flex align-items-center px-2 right-0 top-0" style="border-top: 1px solid #ebe9f1; background-color: #f3f2f7; height: 38.5px">
            <TableSet :headerType="4" :defaultColumns="defaultColumns" @change="(val) => (tableColumns = val)"></TableSet>
        </div>

        <!-- 详情弹层 -->
        <DetailModal ref="detailModal" :formData="list"></DetailModal>
        <!-- pos详情弹层 -->
        <POSDetailModal ref="posDetailModal"></POSDetailModal>
        <!-- 退款 和 详情 -->
        <RefundModal ref="refundModal" :formData="list" :refundtype.sync="refundtype" :orderId.sync="orderId"></RefundModal>

        <!-- 退款提示语 -->
        <showTipCallBack></showTipCallBack>

        <!-- 标记退款 -->
        <Modal v-model="markRefundShow" :title="$t('markOrderRefund')" :confirmText="$t('sure')" @confirm="submitRefund" @cancel="markRefundShow = false">
            <div class="color999">{{ $t('markOrderRefundTips') }}</div>
            <div class="order-refund-box">
                <el-input type="number" v-model="refundAmount" @input="priceInputFun" :placeholder="stringJoint($t('pleaseEnter'), $t('refundPrice'))"></el-input>
                <div style="margin-top: 20px">
                    {{ $t('upToReturn') }}：
                    <span class="colorFF3A3A">${{ canRefundAmount }}</span>
                </div>
            </div>
        </Modal>
        <CancelOrderModal ref="CancelOrderModal"></CancelOrderModal>
    </div>
</template>

<script>
import { order_status_update, order_list_detail, order_retry_batch, order_refund_info, markRefund } from '@/api/modules/order';
import DetailModal from './DetailModal.vue';
import POSDetailModal from '../../offlineList/components/DetailModal.vue';
import RefundModal from '../../refundList/components/RefundAndDetailModal.vue';
import showTipCallBack from '../../refundList/components/RefundToolTip.vue';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { orderAllStatus } from '@/mixins/orderStatus';
import CancelOrderModal from './CancelOrderModal.vue';
import { priceLimit } from '@/utils/validators';
import { dealPrice } from '@/utils/calculate';
export default {
    components: {
        DetailModal,
        POSDetailModal,
        RefundModal,
        showTipCallBack,
        CancelOrderModal
    },
    props: {
        // tableColumns: {
        //   type: Array,
        //   dafault: () => [],
        // },
        tableData: {
            type: Array,
            default: () => []
        },
        totalRows: {
            type: [Number, String],
            default: 0
        }
    },
    mixins: [orderAllStatus, tableCheck],
    data() {
        return {
            tableColumns: [
                { key: 'check', label: '', i18Label: '' },
                { key: 'createTime', label: this.$t('timeofOrder'), i18Label: 'timeofOrder', sortable: true, active: true },
                { key: 'orderSort', label: this.$t('number'), i18Label: 'number', sortable: true, active: true },
                { key: 'orderSn', label: this.$t('orderNumber'), i18Label: 'orderNumber', active: false },
                { key: 'channelOrderId', label: this.$t('channelNumber'), i18Label: 'channelNumber', active: true },
                { key: 'userInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
                { key: 'mealName', label: this.$t('mealName'), i18Label: 'mealName', active: false },
                { key: 'totalAmount', label: this.$t('total'), i18Label: 'total', sortable: true, active: true },
                { key: 'orderType', label: this.$t('eatWay'), i18Label: 'eatWay', active: true },
                { key: 'orderWay', label: this.$t('orderWay'), i18Label: 'orderWay', active: true },
                { key: 'orderStatus', label: this.$t('orderStatus'), i18Label: 'orderStatus', active: true },
                { key: 'paymentDetail', label: this.$t('paymentDetail'), i18Label: 'paymentDetail', active: true },
                { key: 'payType', label: this.$t('paymentMethods'), i18Label: 'paymentMethods', active: true },
                { key: 'note', label: this.$t('remark'), i18Label: 'remark', active: false },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            defaultColumns: [],
            isShowDialog: false,
            tableChecked: [],
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            list: {},
            refundtype: null,
            orderId: '',
            refundCallBackInfo: {},
            orderID: '',
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            preDesc: true,
            markRefundShow: false,
            refundAmount: '',
            canRefundAmount: '',
            currentItem: {},
            save: false
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        sortBy(newVal) {
            // 处理不同排序名称 同升序或降序时不触发调用
            if (this.preDesc == this.sortDesc) {
                let orderby = this.sortDesc ? `${newVal} desc` : `${newVal} asc`;
                this.$bus.$emit('updateOrderList', undefined, orderby);
            }
        },
        sortDesc(newVal) {
            // 处理异步问题 即 从A排序到B排序 传参sortBy为上一次名称
            setTimeout(() => {
                let orderby = newVal ? `${this.sortBy} desc` : `${this.sortBy} asc`;
                this.$bus.$emit('updateOrderList', undefined, orderby);
                this.preDesc = newVal;
            });
        }
    },
    mounted() {
        if (this.$route.params?.orderId) {
            this.detailBtn(this.$route.params);
        }
        this.defaultColumns = this.tableColumns;
        this.$store.commit('order/SET_infoData_POPUP', { visible: false });
    },
    methods: {
        dealPrice,
        setCreatTime(createTime) {
            return Date.intlDateTimeFormat({ timestamp: new Date(createTime).getTime(), format: 'MM/dd/yyyy hh:mm a' });
        },
        // 详情
        detailBtn(item) {
            if (item.originType == 0) {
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
        },

        //接单
        receiveOrderBtn(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val,
                status: 2
            };
            this.$bus.$emit('confirmModal', {
                visible: true,
                // 是否确认接单
                content: this.$t('template.confirmReceive'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    order_status_update(data).then((res) => {
                        showSubmitLoading(false);
                        this.$message.success();
                        this.$bus.$emit('updateOrderList');
                        hideModal();
                    });
                }
            });
        },
        //取消订单
        cancelOrderBtn(val) {
            if (val.orderStatus === 1) {
                if (this.$permissionIntercept(this.$route.name)) return;
                let data = {
                    merchantId: this.userInfo.merchantId,
                    orderId: val.orderId,
                    status: 9
                };
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    // 是否取消订单
                    content: this.$t('template.confirmCancelOrder'),
                    confirmCallback: ({ hideModal, showSubmitLoading }) => {
                        showSubmitLoading(true);
                        order_status_update(data).then((_) => {
                            showSubmitLoading(false);
                            this.$message.success();
                            this.$bus.$emit('updateOrderList');
                            hideModal();
                        });
                    }
                });
            } else {
                this.$refs.CancelOrderModal.visible = true;
                this.$refs.CancelOrderModal.orderInfo = val;
            }
        },
        //退款
        refundBtn(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.refundModal.getRefundInfo({ orderId: item.orderId });
            this.$refs.refundModal.getForm(item);
            setTimeout(() => {
                this.$refs.refundModal.visible = true;
            }, 1000);
        },
        refundRetry(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            };
            order_retry_batch(data)
                .then((res) => {
                    this.$store.commit('order/SET_infoData_POPUP', {
                        visible: true,
                        info: res[0]
                    });
                })
                .catch((err) => {
                    this.$store.commit('order/SET_infoData_POPUP', {
                        visible: false,
                        info: {}
                    });
                });
        },
        paginationFun(val) {
            this.pagination = val;
            this.$bus.$emit('updateOrderList', val);
        },
        markRefundFun(item) {
            this.currentItem = item;
            order_refund_info({ orderId: item.orderId }).then((res) => {
                if (res) {
                    this.refunInfo = res;
                    this.canRefundAmount = res.balanceAmount === null ? this.except100(item.totalAmount) : this.except100(res.balanceAmount);
                    this.refundAmount = this.canRefundAmount;
                    this.markRefundShow = true;
                }
            });
        },
        priceInputFun(value) {
            this.$nextTick(() => {
                //只能输入数字和小数
                this.refundAmount = priceLimit(value);
                if (this.except100(value) > this.except100(this.canRefundAmount)) {
                    this.refundAmount = this.canRefundAmount;
                }
            });
        },
        submitRefund() {
            if (!Number(this.refundAmount)) {
                this.$message.error(this.stringJoint(this.$t('pleaseEnter'), this.$t('markRefund'), this.$t('price')));
                return;
            }
            // 防连点
            if (!this.save) {
                this.save = true;
                const params = {
                    merchantId: this.userInfo.merchantId,
                    orderId: this.currentItem.orderId,
                    refundAmount: this.formatBy100(this.refundAmount),
                    refundChannel: this.currentItem.orderChannel,
                    reasonId: 0,
                    refundText: localStorage.getItem('posbee_lang') == 'en' ? 'Mark Refund' : '手动标记退款'
                };
                markRefund(params)
                    .then((res) => {
                        this.$message.success(this.$t('refundSuccess'));
                        this.markRefundShow = false;
                        this.$bus.$emit('updateOrderList');
                    })
                    .finally(() => {
                        this.save = false;
                    });
            }
        },
        showRefundFun(item) {
            //POS端的订单单笔支付允许退款
            if (item.payType >= 21) {
                return true;
            }
            return (
                (!item.thirdChannelName && item.orderStatus !== 1 && [2, 3, 4].includes(item.payStatus)) || (!item.thirdChannelName && item.payStatus === 6 && item.refundAmount !== item.totalAmount)
            );
        },
        showMarkRefundFun(item) {
            return (item.thirdChannelName && item.orderStatus !== 1 && [2, 3, 4].includes(item.payStatus)) || (item.thirdChannelName && item.payStatus === 6 && item.refundAmount !== item.totalAmount);
        },
        showMoreAction(item) {
            //组合支付
            if (item.isPos) {
                return false;
            }
            return [1, 3, 4, 5, 6].includes(item.orderStatus) || [2, 3, 4].includes(item.payStatus) || item.refundStatus == 3;
        },
        getOrderStatus(options, orderInfo) {
            if (orderInfo.orderStatus == 9 && orderInfo.thirdChannelName) {
                return this.$t('cancelledThirdOrder');
            }
            return this.selectDictLabel(options, orderInfo.orderStatus);
        },
        getPayType(options, orderInfo) {
            // 三方外卖支付
            if (orderInfo.thirdChannelName) {
                return orderInfo.thirdChannelName;
            }
            // 组合支付特殊处理
            if (orderInfo.payType == 11 && orderInfo.multiplePayType != 0) {
                return this.selectDictLabel(options, orderInfo.multiplePayType);
            }
            return this.selectDictLabel(options, orderInfo.payType);
        }
    }
};
</script>

<style lang="scss" scoped>
.mealClass {
    width: 6rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.order-refund-box {
    padding: 30px;
    text-align: center;
}
</style>
