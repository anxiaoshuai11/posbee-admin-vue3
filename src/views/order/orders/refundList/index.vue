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
                        <b-form-input v-model="reufndReason" />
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
                    <b-form-checkbox v-model="keyword" @change=""></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox-group>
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
                <template #cell(refundAmount)="{ item }"> $ {{ item.refundAmount }}</template>
                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="handleDetail(item)">详情</b-button>
                    <b-button v-if="item.refundStatus === 3" variant="flat-primary" @click="refundRetry">退款重试</b-button>
                </template>

            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => { }" />

        </div>

        <Modal v-model="visible" title="退款详情页" confirmText="确定" @confirm="visible = false" @cancel="visible = false">
            <LineTitle title="退款订单详情"></LineTitle>
            <b-form @submit.prevent class="mt-1" inline>
                <b-row>
                    <b-col cols="12" v-for="(item, index) in refundInfoForm" :key="index">
                        <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                            <div v-if="item.prop === 'customerInfo'">{{ refundInfo.username }} (+ {{ refundInfo.mobile }})</div>
                            <div v-else-if="item.prop === 'refundStatus'">{{ status[0][refundInfo[item.prop]] }}</div>
                            <div v-else-if="item.prop === 'refundType'">{{ status[1][refundInfo[item.prop]] }}</div>
                            <div v-else-if="item.prop === 'createTime'">{{ refundInfo[item.prop] | formatAMPM() }}</div>
                            <div v-else>{{ refundInfo[item.prop] }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </Modal>

        <RefundModal ref="RefundModal"></RefundModal>
    </div>
</template>
<script>
import {
    refund_list,
    order_refund_post
} from '@/api/modules/order'
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'
import vSelect from 'vue-select'
import RefundModal from './components/RefundModal.vue'
export default {
    components: {
        vSelect,
        RefundModal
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
            selectedArr: [],
            tableData: [
                {
                    mobile: "22553355",
                    orderId: 0,
                    orderSn: "#222222111545",
                    refundAmount: 30.99,
                    refundId: 0,
                    refundReason: "不想要了",
                    refundSn: "#222222222222",
                    refundStatus: 3,
                    refundType: 2,
                    username: "Test 11",
                    createTime: 1685079509882
                }
            ],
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
            refundInfo:{},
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
        // this.getList()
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
                reufndReason: this.reufndReason,
                createEndTime: this.endTime,
                createStartTime: this.startTime,
                pageVo: {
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
        handleDetail(val) { 
            this.visible = true
            this.refundInfo = val
            console.log(this.refundInfo, '11');
        },
        refundRetry(){
            this.$refs.RefundModal.visible = true
        }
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