<template>
    <div class="defalut-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="退款订单"></SubTitle>
            <div>
                <b-button size="md" variant="primary">导出</b-button>
            </div>
        </div>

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
                <!-- <b-col cols="12" md="4">
                    <b-form-group label="操作人" label-for="input-default">
                        <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')" />
                    </b-form-group>
                </b-col> -->
                <b-col class="d-flex align-items-center flex-wrap">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--提交时间-->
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
            </b-row>


            <b-row>

            </b-row>
        </b-form>

        <div>
            <b-table class="mt-40" :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id"
                no-sort-reset hover :empty-text="$t('tableNoData')">
                <template v-slot:head(check)="{ item }">
                    <b-form-checkbox v-model="keyword" @change=""></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox-group v-model="keywords" @change="checkboxChangeFun">
                        <b-form-checkbox :value="item.id"></b-form-checkbox>
                    </b-form-checkbox-group>
                </template>
                <template v-slot:head(actions)="{ item }">
                  <div class="d-flex justify-content-between">
                    <span>操作</span>
                    <TableSet :headerType="5" :defaultColumns="defaultColumns" @change="(val)=>tableColumns = val">
                    </TableSet>
                  </div>
                </template>
                <template #cell(customerInfo)="data">
                    <div>{{ data.item.customerInfo.username }}</div>
                    <small class="text-muted">+{{ data.item.customerInfo.mobile }}</small>
                </template>
                <template #cell(refundSataus)="item">
                    {{ status[0][item.refundSataus] }}
                </template>
                <template #cell(refundType)="item">
                    {{ status[1][item.refundType] }}
                </template>
                <template #cell(refundAmount)="item"> $ {{ item.refundAmount }}</template>
                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="visible = true">详情</b-button>
                    <b-button v-if="item.refundSataus === 3" variant="flat-primary" class="p-0" @click="">退款重试</b-button>
                </template>
                
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => {}" />

        </div>

        <Modal v-model="visible" modalType="detail" title="退款详情页" @confirm="" @cancel="visible = false">
            <LineTitle title="退款订单详情"></LineTitle>
            <b-form @submit.prevent class="mt-1">
                <b-row>
                    <b-col cols="12" v-for="(item, index) in refundInfoForm" :key="index">
                        <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                            <b-form-input id="refundmodalInput" v-model="item.text" />
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </Modal>
    </div>
</template>
<script>
import {
    refund_list,
    order_refund_post
} from '@/api/modules/order'
import { mapState } from 'vuex'
import vSelect from 'vue-select'
export default {
    components: {
        vSelect
    },
    data() {
        return {
            visible: false,
            datePicker: [],
            totalData: [],
            totalRows: 0,
            selectedArr: [],
            tableData: [],
            tableColumns: [
                { key: 'check', label: ''},
                { key: 'createdTime', label: '提交时间', i18Label: '提交时间', active: true },
                { key: 'refundSn', label: '退款单号', i18Label: '退款单号', active: true },
                { key: 'orderSn', label: '订单号', i18Label: '订单号', active: true },
                { key: 'customerInfo', label: '客户信息', i18Label: '客户信息', active: true },
                { key: 'refundAmount', label: '退款金额', i18Label: '退款金额', active: true },
                { key: 'refundStatus', label: '退款状态', i18Label: '退款状态', active: true },
                { key: 'refundType', label: '退款方式', i18Label: '退款方式', active: true },
                { key: 'refundReason', label: '退款原因', i18Label: '退款原因', active: true },
                { key: 'actions', label: '操作', i18Label: 'actions'},
            ],
            refundInfoForm: [
                { label: '退款单号', text: "20221231058265" },
                { label: '单号', text: "20221231058265" },
                { label: '订单号', text: "20221231058265" },
                { label: '客户信息', text: "20221231058265" },
                { label: '退款状态', text: "20221231058265" },
                { label: '退款方式', text: "20221231058265" },
                { label: '退款金额', text: "20221231058265" },
            ],
            defaultColumns: [],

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
            keyword: '',
            keywords: [],
            refundStatus: '',
            refundType: '',
            reufndReason: '',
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
    },
    methods: {
        mobileDateChange() { },
        tableHeaderChange() { },
        checkboxChangeFun() { },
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
                console.log(res);
                // if (res) {
                //     this.tableData = res.list
                //     this.totalRows = res.total || 0
                // }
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