<template>
    <div class="defalut-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="退款订单"></SubTitle>
            <div>
                <b-button size="md" variant="primary">导出</b-button>
            </div>
        </div>
        <!-- search -->
        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" md="4">
                    <!--客户信息、订单号-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="keyword" placeholder="请输入客户名称/手机或订单号" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款状态-->
                    <b-form-group label="退款状态" label-for="input-default">
                        <v-select v-model="refundStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="refundStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款方式-->
                    <b-form-group label="退款方式" label-for="input-default">
                        <v-select v-model="refundType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="refundTypeOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--退款原因-->
                    <b-form-group label="退款原因" label-for="input-default">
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
                        <span>操作</span>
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
                    <b-button variant="flat-primary" class="p-0" @click="handleDetail(item)">详情</b-button>
                    <b-button v-if="item.refundStatus === 3" variant="flat-primary"
                        @click="refundRetry(item)">退款重试</b-button>
                </template>

            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

        </div>

        <Modal v-model="visible" title="退款详情页" confirmText="确定" @confirm="visible = false" @cancel="visible = false">
            <LineTitle title="退款订单详情"></LineTitle>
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
import showTipCallBack from './components/DetailFormList.vue'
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
                { key: 'createTime', label: '提交时间', i18Label: '提交时间', active: true },
                { key: 'refundSn', label: '退款单号', i18Label: '退款单号', active: true },
                { key: 'orderSn', label: '订单号', i18Label: '订单号', active: true },
                { key: 'customerInfo', label: '客户信息', i18Label: '客户信息', active: true },
                { key: 'refundAmount', label: '退款金额', i18Label: '退款金额', active: true },
                { key: 'refundStatus', label: '退款状态', i18Label: '退款状态', active: true },
                { key: 'refundType', label: '退款方式', i18Label: '退款方式', active: true },
                { key: 'refundReason', label: '退款原因', i18Label: '退款原因', active: true },
                { key: 'actions', label: '操作', i18Label: 'actions' },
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
                { label: '部分退款', value: '1' },
                { label: '全部退款', value: '2' },
                { label: '退款失败', value: '3' },
            ],
            status: [
                { 1: '部分退款', 2: '全部退款', 3: '退款失败' },
                { 1: '现金', 2: 'cardPoint' }
            ],
            refundTypeOPtions: [
                { label: '现金', value: '1' },
                { label: 'cardPoint', value: '2' },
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
        //--------- 退款时间， 暂时不展示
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
                console.log(res, '退款列表');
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
                this.$refs.showTipCallBack.showtip = true
            }).catch(err => {
                this.refundCallBackInfo = err
                console.log(err, 'cshi1');
                this.$refs.showTipCallBack.showtip = true
            })
        },
        getDetail(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            }
            // 假数据
            let res = {
                accountMobile: 1235552,
                accountUsername: "lili",
                address: "100 S San GAbriel Blvd ",
                merchantId: 7,
                boxFee: 60,
                createTime: "12/8/2022, 8:58:11 AM",
                deliveryFee: 12,
                discountAmount: 10,
                estimatesTime: '12/8/2022, 8:58:11 AM',
                mealAmount: 90,
                mobile: '2002121002',
                modifierAmount: 67,
                note: '无',
                orderId: 112,
                orderSn: "012244242",
                orderSort: "1",
                orderStatus: 1,
                orderType: 1,
                payType: 1,
                payStatus: 2,
                mealType: 2,
                subTotal: 200,
                ticketNum: 22,
                taxFee: 15,
                taxFeeVOList: {
                    rate: "8%",
                    taxFee: "12"
                },
                tip: 11,
                transactionFee: 13,
                userId: 3,
                username: 'lili',
                convFee: 12,
                orderMealInfoVOList: [
                    { mealName: "水煮牛肉", mealId: 1, note: '不要辣', orderId: 1, orderModifierInfoVOList: [{ modifierName: 1, quantify: 2 }], quantity: 2, taxFee: 1, totalAmount: 122, unitPrice: 12 },
                ],
                orderRefundVO: [
                    {
                        refundAmount: "112",
                        orderId: 1,
                        refundReason: '超时',
                        refundStatus: 1,
                        refundTime: 222222,
                        refundType: 1
                    }
                ]
            }

            res.userInfo = `${res.username}(${res.mobile})`
            this.list = res
            // order_list_detail(data).then(res => {
            //   if (res.data) {
            //     res.data.userInfo = `${res.data.username}(${res.data.mobile})`
            //     this.list = res.data
            //   }

            // }).catch(err => { })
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