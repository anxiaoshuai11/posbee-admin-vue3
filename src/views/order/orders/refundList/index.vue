<template>
    <div class="defalut-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle :title="$t('refundList')"></SubTitle>
            <div>
                <b-button size="md" variant="primary">{{$t('export')}}</b-button>
            </div>
        </div>
        <!-- search -->
        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" md="4">
                    <!--客户信息、订单号-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameMobileAndOrder')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款状态-->
                    <b-form-group :label="$t('refundStatus')" label-for="input-default">
                        <v-select v-model="refundStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="refundStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款方式-->
                    <b-form-group :label="$t('refundWay')" label-for="input-default">
                        <v-select v-model="refundType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="refundTypeOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款原因-->
                    <b-form-group :label="$t('refundReason')" label-for="input-default">
                        <v-select v-model="reufndReason" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="name"
                            :options="reufndReasonOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <!-- <b-col cols="12" md="4">  暂不需要
                    <b-form-group label="操作人" label-for="input-default">
                        <b-form-input v-model="roots" :placeholder="$t('placeholder.nameAndMobile')" />
                    </b-form-group>
                </b-col> -->
                <b-col class="d-flex align-items-center flex-wrap">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--创建时间-->
                    <b-form-group :label="$t('timeofOrder')" label-for="input-default" class="xs-dis-none">
                        <!--开始日期 / 结束日期-->
                        <el-date-picker v-model="datePicker" type="datetimerange" style="width: 460px" align="right"
                            :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A" :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                    <div class="ml-lg-4 ml-md-1 ml-sm-0">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                            @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{
                            $t('reset') }}
                        </b-button>
                    </div>
                </b-col>
                <!--退款时间   暂不需要-->
                <!-- <b-col class="d-flex align-items-center flex-wrap">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <b-form-group label="退款时间" label-for="input-default" class="xs-dis-none">
                        <el-date-picker v-model="refunDatePicker" type="datetimerange" style="width: 460px" align="right"
                            :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A" :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                </b-col> -->
            </b-row>


            <b-row>

            </b-row>
        </b-form>
        <!-- table -->
        <div>
            <b-table class="mt-40" :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id"
                no-sort-reset hover :empty-text="$t('tableNoData')">
                <template v-slot:head(check)="{ item }">
                    <b-form-checkbox v-model="isCheckAll" @change="checkboxChangeFun"></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox-group v-model="selectedArr">
                        <b-form-checkbox :value="item.id"></b-form-checkbox>
                    </b-form-checkbox-group>
                </template>
                <template v-slot:head(actions)="{ item }">
                    <div class="d-flex justify-content-between">
                        <span>{{ $t('actions') }}</span>
                        <TableSet :headerType="5" :defaultColumns="defaultColumns" @change="(val) => tableColumns = val">
                        </TableSet>
                    </div>
                </template>
                <template #cell(createTime)="{ item }">
                    <div class="ws-noWrp">
                        <div class="color333">{{ item.createTime | formatAMPM() }}</div>
                    </div>
                </template>
                <template #cell(customerInfo)="data">
                    <div>{{ data.item.username }}</div>
                    <small class="color999">+{{ data.item.mobile }}</small>
                </template>
                <template #cell(refundStatus)="{ item }">
                    {{ status[0][item.refundStatus] }}
                </template>
                <template #cell(refundType)="{ item }">
                    {{ status[1][item.refundType] }}
                </template>
                <template #cell(refundAmount)="{ item }"> $ {{ item.refundAmount / 100 }}</template>
                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="handleDetail(item)">{{$t('details')}}</b-button>
                    <b-button v-if="item.refundStatus === 3" variant="flat-primary"
                        @click="refundRetry(item)">{{ $t('refundRetry') }}</b-button>
                </template>

            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

        </div>

        <Modal v-model="visible" :title="$t('refundDetails')" :confirmText="$t('confirmBtn')" @confirm="visible = false" @cancel="visible = false">
            <LineTitle :title="$t('refundOrderDetail')"></LineTitle>
            <b-form @submit.prevent class="mt-1" inline>
                <b-row>
                    <b-col cols="12" v-for="(item, index) in refundInfoForm" :key="index">
                        <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                            <div v-if="item.prop === 'customerInfo'">{{ refundInfo.username }} (+ {{ refundInfo.mobile }})
                            </div>
                            <div v-else-if="item.prop === 'refundStatus'">{{ status[0][refundInfo[item.prop]] }}</div>
                            <div v-else-if="item.prop === 'refundType'">{{ status[1][refundInfo[item.prop]] }}</div>
                            <div v-else-if="item.prop === 'createTime'">
                                <span v-if="refundInfo[item.prop]">{{ refundInfo[item.prop] | formatAMPM() }}</span>
                            </div>
                            <div v-else>{{ refundInfo[item.prop] }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </Modal>

        <!-- 提示语 -->
        <showTipCallBack ref="showTipCallBack" :showTipCallBack="refundCallBackInfo"></showTipCallBack>
    </div>
</template>
<script>
import {
    refund_list,
    refund_retry
} from '@/api/modules/order'
import { quick_online_post } from '@/api/modules/pay'
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'
import vSelect from 'vue-select'
import showTipCallBack from './components/RefundToolTip.vue'
export default {
    components: {
        vSelect,
        showTipCallBack
    },
    filters: {
        formatAMPM
    },
    data() {
        return {
            visible: false,
            datePicker: [],
            refunDatePicker: [],
            totalData: [],
            roots: '',
            totalRows: 0,
            keyword: '',
            refundStatus: '',
            refundType: '',
            reufndReason: '',
            isCheckAll: false,
            selectedArr: [],
            reufndReasonOPtions: [],
            refundId: '',
            list: {},
            tableData: [],
            defaultColumns: [],
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'createTime', label: this.$t('creatTime'), i18Label: 'creatTime', active: true },
                { key: 'refundSn', label: this.$t('refundNumber'), i18Label: 'refundNumber', active: true },
                { key: 'orderSn', label: this.$t('orderNumber'), i18Label: 'orderNumber', active: true },
                { key: 'customerInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
                { key: 'refundAmount', label: this.$t('refundPrice'), i18Label: 'refundPrice', active: true },
                { key: 'refundStatus', label: this.$t('refundStatus'), i18Label: 'refundStatus', active: true },
                { key: 'refundType', label: this.$t('refundWay'), i18Label: 'refundWay', active: true },
                { key: 'refundReason', label: this.$t('refundReason'), i18Label: 'refundReason', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' },
            ],
            refundInfoForm: [
                { label: '退款单号', prop: "refundSn" },
                { label: '单号', prop: "orderId" },
                { label: '订单号', prop: "orderSn" },
                { label: '客户信息', prop: "customerInfo" },
                { label: '退款状态', prop: "refundStatus" },
                { label: '退款方式', prop: "refundType" },
                { label: '退款金额', prop: "refundAmount" },
                { label: '积分说明', prop: "" },
                { label: '提交时间', prop: "createTime" },
            ],
            refundInfo: {},
            refundStatusOPtions: [
                { label: this.$t('rebates'), value: '1' },
                { label: this.$t('fullRefund'), value: '2' },
                { label: this.$t('refundFailed'), value: '3' },
            ],
            status: [
                { 1: this.$t('rebates'), 2: this.$t('fullRefund'), 3: this.$t('refundFailed') },
                { 1: this.$t('money'), 2: this.$t('CardPoint') }
            ],
            refundTypeOPtions: [
                { label: this.$t('money'), value: '1' },
                { label: this.$t('CardPoint'), value: '2' },
            ],
            pagination: {
                pageSize: 10,
                pageNum: 1,
            },
            refundCallBackInfo: {}

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        startTime() {
            if (this.datePicker?.length) {
                return this.datePicker[0]?.getTime()
            }
            return null
        },
        endTime() {
            if (this.datePicker?.length) {
                return this.datePicker[1]?.getTime()
            }
            return null
        },
        //--------- 退款时间，本期不需要
        // refundstartTime() {
        //     if (this.refunDatePicker?.length) {
        //         return this.refunDatePicker[0]?.getTime()
        //     }
        //     return 0
        // },
        // refundendTime() {
        //     if (this.refunDatePicker?.length) {
        //         return this.refunDatePicker[1]?.getTime()
        //     }
        //     return 0
        // },
        refundstatus() {
            let obj = this.refundStatusOPtions.find(item => item.label === this.refundStatus.label)
            return obj?.value || ''
        },
        refundtype() {
            let obj = this.refundTypeOPtions.find(item => item.label === this.refundType.label)
            return obj?.value || ''
        }
    },

    mounted() {
        this.defaultColumns = this.tableColumns
        this.getList()
        this.getRefundReason()
    },
    methods: {
        mobileDateChange() { },
        tableHeaderChange() { },
        getList() {
            let data = {
                merchantId: this.userInfo.merchantId,
                keyword: this.keyword,
                refundStatus: this.refundstatus,
                refundType: this.refundtype,
                refundReason: this.reufndReason.name,
                createEndTime: this.endTime,
                createStartTime: this.startTime,
                pageVO: {
                    ...this.pagination
                }
            }
            refund_list(data).then(res => {
                if (res) {
                    this.tableData = res.list
                    this.totalRows = res.total || 0
                }
            })
        },
        checkboxChangeFun(arr) {
        },
        queryList() {
            this.getList()
        },
        resetSearchBtn() {
            this.keyword = ''
            this.refundStatus = ''
            this.refundType = ''
            this.reufndReason = ''
            this.refundStatus = ''
            this.datePicker = []
            this.pagination = {
                pageSize: 10,
                pageNum: 1,
            }


        },
        //获取退款原因
        getRefundReason() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                this.reufndReasonOPtions = res
            })
        },
        handleDetail(val) {
            this.visible = true
            this.refundInfo = val
        },
        refundRetry(val) {

            let data = {
                merchantId: this.userInfo.merchantId,
                refundId: val.refundId
            }
            refund_retry(data).then(res => {
                this.refundCallBackInfo = res
                console.log(res, 'cshi1');
                // this.$refs.showTipCallBack.showtip = true
                this.$store.commit('order/SET_infoData_POPUP', {visible: true, info: res})
            }).catch(err => {
                this.refundCallBackInfo = err
                console.log(err, 'cshi1');
                // this.$refs.showTipCallBack.showtip = true
                this.$store.commit('order/SET_infoData_POPUP', {visible: false})
            })
        },
        getDetail(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            }
      
            order_list_detail(data).then(res => {
              if (res.data) {
                res.data.userInfo = `${res.data.username}(${res.data.mobile})`
                this.list = res.data
              }

            }).catch(err => { })
        },
        paginationFun(val) {
            this.pagination = val
            this.getList()
        },
    }
}


</script>
<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';

.resetBtn {
    margin-left: 20px;
}

#refundmodalInput {
    border: none !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
}

.defalut-card {
    background-color: #fff;
}
</style>