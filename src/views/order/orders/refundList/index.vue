<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('refundList')"></SubTitle>
        </div>
        <div class="defalut-card mt-1">
            <!-- search -->
            <b-form class="px-40 px-xs-20 pt-20">
                <b-row>
                    <b-col cols="12" md="3">
                        <!--退款单号、订单号-->
                        <b-form-group :label="$t('orderNumber')" label-for="input-default">
                            <b-form-input v-model="refundSn" :placeholder="$t('placeholder.refundAndOrderNumber')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--客户信息、订单号-->
                        <b-form-group :label="$t('customerInfo')" label-for="input-default">
                            <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameMobileAndOrder')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--退款状态-->
                        <b-form-group :label="$t('refundStatus')" label-for="input-default">
                            <v-select v-model="refundStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="refundStatusOPtions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--退款方式-->
                        <b-form-group :label="$t('refundWay')" label-for="input-default">
                            <v-select v-model="refundType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="payTypeOption" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--退款原因-->
                        <b-form-group :label="$t('refundReason')" label-for="input-default">
                            <b-form-input v-model="refundReason" :placeholder="$t('placeholder.refundReason')" />
                        </b-form-group>
                    </b-col>

                    <!--提交时间-->
                    <b-col cols="12" md="3" class="d-flex flex-wrap">
                        <MobileDatePicker ref="MobileDatePicker" class="d-none" @change="mobileDateChange"></MobileDatePicker>
                        <b-form-group :label="$t('creatTime')" label-for="input-default" class="xs-dis-none">
                            <el-date-picker
                                v-model="datePicker"
                                type="datetimerange"
                                class="w-100"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['12:00:00', '08:00:00']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3" class="d-flex flex-wrap">
                        <!--退款时间-->
                        <MobileDatePicker ref="MobileDatePicker" class="d-none" @change="mobileDateChange"></MobileDatePicker>
                        <b-form-group :label="$t('refundTime')" label-for="input-default" class="xs-dis-none">
                            <el-date-picker
                                v-model="refunDatePicker"
                                type="datetimerange"
                                class="w-100"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['00:00:00', '23:59:59']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <!--    <b-col cols="12" md="3">
                    <!~~ 操作人 ~~>
                    <b-form-group label="操作人" label-for="input-default">
                        <b-form-input v-model="roots" :placeholder="$t('placeholder.enterOperator')" />
                    </b-form-group>
                </b-col>-->
                    <b-col cols="12" md="3" sm="6">
                        <div class="ml-sm-0 mt-2 d-md-flex">
                            <!--查询-->
                            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                                {{ $t('query') }}
                            </b-button>
                            <!--重置-->
                            <b-button class="resetBtn cancel-btn w-94" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                        </div>
                    </b-col>
                </b-row>
            </b-form>
            <!-- table -->
            <div class="position-relative mt-20">
                <b-table
                    :items="tableData"
                    responsive
                    :fields="tableColumns"
                    show-empty
                    primary-key="id"
                    hover
                    :empty-text="$t('tableNoData')"
                    no-sort-reset
                    :sort-by.sync="sortBy"
                    :sort-desc.sync="sortDesc"
                    no-local-sorting
                >
                    <template v-slot:head(check)>
                        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                    </template>
                    <template #cell(check)="{ item }">
                        <b-form-checkbox v-model="tableChecked" :value="item.orderId"></b-form-checkbox>
                    </template>
                    <template v-slot:head(actions)>
                        <div class="d-flex justify-content-between algin-items-center" style="min-width: 10rem">
                            <span class="mr-1">{{ $t('actions') }}</span>
                        </div>
                    </template>
                    <template #cell(createTime)="{ item }">
                        <div class="ws-noWrp">
                            <div class="color333">{{ item.createTime | formatAMPM() }}</div>
                        </div>
                    </template>
                    <template #cell(orderSort)="{ item }">#{{ item.orderSort }}</template>
                    <template #cell(customerInfo)="data">
                        <div>{{ data.item.username }}</div>
                        <small class="color999" v-if="data.item.mobile">+{{ data.item.mobile }}</small>
                    </template>
                    <template #cell(refundStatus)="{ item }">
                        <div>{{ selectDictLabel(refundOPtions, item.refundStatus) }}</div>
                    </template>
                    <template #cell(refundType)="{ item }">
                        <div>{{ selectDictLabel(payTypeOption, item.refundType) }}</div>
                    </template>
                    <template #cell(refundAmount)="{ item }">
                        <div class="ws-noWrp">$ {{ item.refundAmount / 100 }}</div>
                    </template>
                    <template #cell(refundReason)="{ item }">
                        <div class="refund_reason_class">{{ item.refundReason }}</div>
                    </template>
                    <template #cell(actions)="{ item }">
                        <div class="ws-noWrp">
                            <b-button variant="flat-primary" class="p-0" @click="handleDetail(item)">{{ $t('details') }}</b-button>
                            <b-button v-if="item.refundStatus === 3" variant="flat-primary" @click="refundRetry(item)">{{ $t('refundRetry') }}</b-button>
                        </div>
                    </template>
                </b-table>
                <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
                <div class="position-absolute d-flex align-items-center px-2 right-0 top-0" style="border-top: 1px solid #ebe9f1; background-color: #f3f2f7; height: 38.5px">
                    <TableSet :headerType="5" :defaultColumns="defaultColumns" @change="(val) => (tableColumns = val)"></TableSet>
                </div>
            </div>

            <!-- 退款详情 -->
            <Modal v-model="visible" :title="$t('refundDetails')" :confirmText="$t('confirmBtn')" @confirm="visible = false" @cancel="visible = false">
                <LineTitle :title="$t('refundOrderDetail')"></LineTitle>
                <b-form @submit.prevent class="mt-1">
                    <el-row style="margin-bottom: 20px">
                        <b-col cols="12">
                            <b-form-group :label="$t('refundPrice')" label-cols-md="2">
                                <div class="flex-box">
                                    <div class="mt-half" v-show="!refundCheck">${{ refundInfo.refundAmount / 100 }}</div>
                                    <!-- <img v-show="!refundCheck" src="@/assets/image/common/icon_edit.png" @click="refundCheck = true" alt="">
                  <el-input style="width: 200px;margin-right: 20px;" v-show="refundCheck" v-model="refundAmount" :placeholder="stringJoint($t('pleaseEnter'), $t('refundPrice'))" @input="priceInputFun" ></el-input>
                  <b-button variant="primary" v-show="refundCheck" @click="refundCheck = false">{{ $t('sure') }}</b-button> -->
                                </div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('creatTime')" label-cols-md="2">
                                <div class="mt-half">{{ refundInfo.createTime | formatAMPM() }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundReason')" label-cols-md="2">
                                <div class="mt-half">{{ refundInfo.refundReason }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundWay')" label-cols-md="2">
                                <div class="mt-half">{{ selectDictLabel(payTypeOption, refundInfo.refundType) }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundStatus')" label-cols-md="2">
                                <div class="mt-half">{{ selectDictLabel(refundOPtions, refundInfo.refundStatus) }}</div>
                            </b-form-group>
                        </b-col>
                    </el-row>

                    <el-row>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundNumber')" label-cols-md="2">
                                <div class="mt-half">{{ refundInfo.refundSn }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('channelNumber')" label-cols-md="2">
                                <div class="mt-half">{{ refundInfo.channelOrderId }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('number')" label-cols-md="2">
                                <div class="mt-half">#{{ refundInfo.orderSort }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('orderNumber')" label-cols-md="2">
                                <div class="mt-half">{{ refundInfo.orderSn }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('customerInfo')" label-cols-md="2">
                                <div class="mt-half" v-if="refundInfo.username || refundInfo.mobile">
                                    {{ refundInfo.username }}
                                    <span v-if="refundInfo.mobile">(+1 {{ refundInfo.mobile }})</span>
                                </div>
                                <div class="mt-half" v-else>----</div>
                            </b-form-group>
                        </b-col>

                        <b-col cols="12">
                            <b-form-group :label="$t('pointDes')" label-cols-md="2">
                                <div class="mt-half" v-for="(item, index) in refundInfo.points" :key="index">
                                    <div v-if="item.earnType === 1">{{ langReplace($t('rootActionIntegralAdd'), [item.operatorName, item.points, item.note ? item.note : '']) }}</div>
                                    <div v-else-if="item.earnType === 2">{{ langReplace($t('rootActionIngeReduce'), [item.operatorName, item.points, item.note ? item.note : '']) }}</div>
                                    <div v-else-if="item.earnType === 3">{{ langReplace($t('orderGet'), [item.operatorName, item.points]) }}</div>
                                    <div v-else-if="item.earnType === 4">{{ langReplace($t('orderDCF'), [item.operatorName, item.points]) }}</div>
                                    <div v-else-if="item.earnType === 5">{{ langReplace($t('orderRefund'), [item.operatorName, item.points]) }}</div>
                                    <div v-else-if="item.earnType === 6">{{ langReplace($t('orderDCFRefund'), [item.operatorName, item.points]) }}</div>
                                    <div v-else-if="item.earnType === 7">{{ langReplace($t('pointPast'), [item.points]) }}</div>
                                </div>
                            </b-form-group>
                        </b-col>
                    </el-row>
                </b-form>
            </Modal>

            <!-- 退款提示语 -->
            <showTipCallBack ref="showTipCallBack" :showTipCallBack="refundCallBackInfo"></showTipCallBack>
        </div>
    </div>
</template>
<script>
import { refund_list, refund_retry, order_refund_info, refund_points } from '@/api/modules/order';
import { mapState } from 'vuex';
import { formatAMPM } from '@/utils/time';
import vSelect from 'vue-select';
import showTipCallBack from './components/RefundToolTip.vue';
import { orderAllStatus } from '@/mixins/orderStatus';
import { tableCheck } from '@/mixins/tableCheck';
import { priceLimit } from '@/utils/validators';
export default {
    components: {
        vSelect,
        showTipCallBack
    },
    filters: {
        formatAMPM
    },
    mixins: [orderAllStatus, tableCheck],
    data() {
        return {
            visible: false,
            datePicker: [],
            refunDatePicker: [],
            totalData: [],
            // roots: '', 搜索条件 操作人 本期不需要
            totalRows: 0,
            keyword: '',
            refundSn: '',
            refundStatus: { label: this.$t('allStates'), value: '' },
            refundType: { label: this.$t('all'), value: '' },
            refundReason: '',
            tableChecked: [],
            refundId: '',
            list: {},
            tableData: [],
            defaultColumns: [],
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'createTime', label: this.$t('creatTime'), i18Label: 'creatTime', sortable: true, active: true },
                { key: 'refundSn', label: this.$t('refundNumber'), i18Label: 'refundNumber', active: false },
                { key: 'orderSort', label: this.$t('number'), i18Label: 'number', sortable: true, active: true },
                { key: 'channelNumber', label: this.$t('channelNumber'), i18Label: 'channelNumber', active: true },
                { key: 'orderSn', label: this.$t('orderNumber'), i18Label: 'orderNumber', active: false },
                { key: 'customerInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
                { key: 'refundAmount', label: this.$t('refundPrice'), i18Label: 'refundPrice', sortable: true, active: true },
                { key: 'refundStatus', label: this.$t('refundStatus'), i18Label: 'refundStatus', active: true },
                { key: 'refundType', label: this.$t('refundWay'), i18Label: 'refundWay', active: true },
                { key: 'refundReason', label: this.$t('refundReason'), i18Label: 'refundReason', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            refundInfo: {},
            refundStatusOPtions: [
                { label: this.$t('allStates'), value: '' },
                { label: this.$t('rebates'), value: '1' },
                { label: this.$t('fullRefund'), value: '2' },
                { label: this.$t('refundFailed'), value: '3' }
            ],
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            refundCallBackInfo: {},
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            orderBy: 'createTime desc',
            refundCheck: false,
            refundAmount: '',
            canRefundAmount: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        startTime() {
            if (this.datePicker?.length) {
                return Date.getDateTimeZone(this.datePicker[0]?.getTime());
            }
            return null;
        },
        endTime() {
            if (this.datePicker?.length) {
                return Date.getDateTimeZone(this.datePicker[1]?.getTime());
            }
            return null;
        },
        //-- 退款时间
        refundstartTime() {
            if (this.refunDatePicker?.length) {
                return Date.getDateTimeZone(this.refunDatePicker[0]?.getTime());
            }
            return null;
        },
        refundendTime() {
            if (this.refunDatePicker?.length) {
                return Date.getDateTimeZone(this.refunDatePicker[1]?.getTime());
            }
            return null;
        },
        refundstatus() {
            let obj = this.refundStatusOPtions.find((item) => item.label === this.refundStatus.label);
            return obj?.value || '';
        },
        refundtype() {
            let obj = this.payTypeOption.find((item) => item.label === this.refundType.label);
            return obj?.value || '';
        }
    },
    watch: {
        sortDesc(newVal) {
            this.orderBy = newVal ? `${this.sortBy} desc` : `${this.sortBy} asc`;
            this.getList();
        }
    },
    mounted() {
        this.defaultColumns = this.tableColumns;
        this.getList();
    },
    methods: {
        mobileDateChange() {},
        tableHeaderChange() {},
        getList() {
            let data = {
                merchantId: this.userInfo.merchantId,
                keyword: this.keyword,
                refundSn: this.refundSn,
                refundStatus: this.refundstatus,
                refundType: this.refundtype,
                refundReason: this.refundReason,
                createEndTime: this.endTime,
                createStartTime: this.startTime,
                orderBy: this.orderBy,
                refundStartTime: this.refundstartTime,
                refundEndTime: this.refundendTime,
                pageVO: {
                    ...this.pagination
                }
            };
            refund_list(data).then((res) => {
                if (res) {
                    this.tableData = res.list || [];
                    this.totalRows = res.total || 0;
                }
            });
        },
        checkboxChangeFun(arr) {},
        queryList() {
            this.getList();
        },
        resetSearchBtn() {
            this.keyword = '';
            this.refundStatus = { label: this.$t('allStates'), value: '' };
            this.refundType = { label: this.$t('all'), value: '' };
            this.refundReason = '';
            this.refundSn = '';
            this.datePicker = [];
            this.refunDatePicker = [];
            this.pagination = {
                pageSize: 10,
                pageNum: 1
            };
            this.getList();
        },
        handleDetail(val) {
            this.refundInfo = val;
            refund_points({ refundId: val.refundId }).then((res) => {
                let data = res.map((item) => {
                    item.points = String(item.points).includes('-') ? Number(String(item.points).split('-')[1]) : item.points;
                    return item;
                });
                this.$set(this.refundInfo, 'points', data);
            });
            this.visible = true;
            order_refund_info({ orderId: val.orderId }).then((res) => {
                this.canRefundAmount = this.except100(res.balanceAmount) + this.except100(val.refundAmount);
                this.refundAmount = this.canRefundAmount;
            });
        },

        refundRetry(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let data = {
                merchantId: this.userInfo.merchantId,
                refundId: val.refundId
            };
            refund_retry(data)
                .then((res) => {
                    this.refundCallBackInfo = res;
                    this.$store.commit('order/SET_infoData_POPUP', { visible: true, info: res });
                })
                .catch((err) => {
                    this.refundCallBackInfo = err;
                    this.$store.commit('order/SET_infoData_POPUP', { visible: false });
                });
        },
        getDetail(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            };

            order_list_detail(data)
                .then((res) => {
                    if (res.data) {
                        res.data.userInfo = `${res.data.username}(${res.data.mobile})`;
                        this.list = res.data;
                    }
                })
                .catch((err) => {});
        },
        paginationFun(val) {
            this.pagination = val;
            this.getList();
        },
        priceInputFun(value) {
            this.$nextTick(() => {
                //只能输入数字和小数
                this.refundAmount = priceLimit(value);
                if (this.except100(value) > this.except100(this.canRefundAmount)) {
                    this.refundAmount = this.canRefundAmount;
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';

.resetBtn {
    margin-left: 20px;
}
.flex-box {
    display: flex;
    align-items: flex-end;
    img {
        cursor: pointer;
        width: 25px;
        height: 25px;
        margin-left: 5px;
    }
}
#refundmodalInput {
    border: none !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
    justify-content: start;
}

.defalut-card {
    background-color: #fff;
}

.refund_reason_class {
    width: 6rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.mt-half {
    margin-top: 0.5rem;
}
</style>
