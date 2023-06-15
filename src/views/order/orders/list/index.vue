<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle :title="$t('onlineOrderList')"></SubTitle>
            <div>
                <b-button size="md" variant="primary" @click="handleExport">{{ $t('export') }}</b-button>
            </div>
        </div>

        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" md="4">
                    <!--订单号-->
                    <b-form-group :label="$t('orderNumber')" label-for="input-default">
                        <b-form-input v-model="orderId" :placeholder="$t('placeholder.orderNumber')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--客户信息-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameAndMobile')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--订单状态-->
                    <b-form-group :label="$t('orderStatus')" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--就餐方式-->
                    <b-form-group :label="$t('eatWay')" label-for="input-default">
                        <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="mealTypeOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--支付状态-->
                    <b-form-group :label="$t('paymentStatus')" label-for="input-default">
                        <v-select v-model="payStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="payStatusOptions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--支付方式-->
                    <b-form-group :label="$t('paymentMethods')" label-for="input-default">
                        <v-select v-model="payType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="payTypeOption" :clearable="false" />
                    </b-form-group>
                </b-col>
            </b-row>

            <b-row>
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
        </b-form>

        <div class="orderList">
            <div class="d-flex justify-content-end algin-items-center mr-2 mb-1 orderList--header">
                <!-- <b-tabs>
                    <b-tab :title-item-class="['w-lg-120', 'w-md-112', 'w-sm-90']" :title="item.title" :active="item.active"
                        v-for="(item, index) in statusTabs" :key="index" @click="changeTableTab(index)">
                    </b-tab> 本期不需要
                </b-tabs> -->
                <TableSet :headerType="4" :defaultColumns="defaultColumns" @change="(val) => tableColumns = val"></TableSet>

            </div>
            <AllistTable :tableColumns="tableColumns" :tableData="tableData" :totalRows="totalRows"></AllistTable>
        </div>


    </div>
</template>

<script>
import {
    order_list,
    export_order_list
} from '@/api/modules/order'
import AllistTable from './components/ListTable.vue'
import TableSet from '@/components/TableSet/TableSet'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
export default {
    components: {
        AllistTable,
        TableSet
    },
    data() {
        return {
            // statusTabs: [ 本期不需要
            //     { status: '', title: '全部记录', active: true },
            //     { status: '1', title: '在线点餐', active: false },
            //     { status: '2', title: '门店POS点餐', active: false },
            // ],
            tableColumns: [
                { key: 'check', label: '', i18Label: '' },
                { key: 'createTime', label: this.$t('timeofOrder'), i18Label: 'timeofOrder', active: true },
                { key: 'orderSort', label: this.$t('number'), i18Label: 'number', active: true },
                { key: 'orderSn', label: this.$t('orderNumber'), i18Label: 'orderNumber', active: true },
                { key: 'userInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
                { key: 'mealName', label: this.$t('mealName'), i18Label: 'mealName', active: true },
                { key: 'totalAmount', label: this.$t('total'), i18Label: 'total', active: true },
                { key: '', label: this.$t('eatWay'), i18Label: 'eatWay', active: true },
                { key: 'orderWay', label: this.$t('orderWay'), i18Label: 'orderWay', active: true },
                { key: 'orderStatus', label: this.$t('orderStatus'), i18Label: 'orderStatus', active: true },
                { key: 'payType', label: this.$t('paymentMethods'), i18Label: 'paymentMethods', active: true },
                { key: 'note', label: this.$t('remark'), i18Label: 'remark', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions', stickyColumn: true },
            ],
            tableData: [],
            defaultColumns: [],
            totalRows: 0,
            activeIndex: 0,
            // 订单状态
            orderStatus: { label: this.$t('allStates') },
            orderStatusOPtions: [
                { label: this.$t('pendingOrder'), value: '1' },
                { label: this.$t('receiveOrder'), value: '2' },
                { label: this.$t('bebooked'), value: '3' },
                { label: this.$t('inProduct'), value: '4' },
                { label: this.$t('waitMeal'), value: '5' },
                { label: this.$t('delivered'), value: '6' },
                { label: this.$t('closed'), value: '7' },
                { label: this.$t('completed'), value: '8' },
                { label: this.$t('cancelled'), value: '9' },
            ],
            // 支付方式
            payType: '',
            payTypeOption: [
                { label: this.$t('payInStore'), value: '1' },
                { label: this.$t('CardPoint'), value: '2' },
            ],
            // 支付状态
            payStatus: '',
            payStatusOptions: [
                { label: this.$t('unpaid'), value: '1' },
                { label: this.$t('paid'), value: '2' },
                { label: this.$t('refunding'), value: '3' },
                { label: this.$t('rebates'), value: '4' },
                { label: this.$t('fullRefund'), value: '5' },
            ],
            // 就餐方式
            mealType: '',
            mealTypeOPtions: [
                { label: this.$t('dine'), value: '1' },
                { label: this.$t('pickup'), value: '2' },
                { label: this.$t('carPickUp'), value: '3' },
                { label: this.$t('delivery'), value: '4' },
            ],
            datePicker: [],
            pagination: {
                pageSize: 10,
                pageNum: 1,
            },
            // 搜索
            orderId: '',
            keyword: '',
            status: ''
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
        orderstatus() {
            let obj = this.orderStatusOPtions.find(item => item.label === this.orderStatus.label)
            return obj?.value || ''
        },
        mealtype() {
            let obj = this.mealTypeOPtions.find(item => item.label === this.mealType.label)
            return obj?.value || ''
        },
        paystatus() {
            let obj = this.payStatusOptions.find(item => item.label === this.payStatus.label)
            return obj?.value || ''
        },
        paytype() {
            let obj = this.payTypeOption.find(item => item.label === this.payType.label)
            return obj?.value || ''
        }
    },
    mounted() {
        this.defaultColumns = this.tableColumns
        let routerMobile = this.$route.params?.mobile
        this.keyword = routerMobile
        this.$bus.$on('updateOrderList', (pagination, orderby) => {
            if (pagination) {
                this.pagination = pagination
            }
            if (orderby) {
                this.orderby = orderby
            }
            this.getOrderList()
        });
        this.getOrderList()
    },
    methods: {
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [
                    val.beginDate,
                    val.endDate
                ]
            }
        },
        //查询
        queryList() {
            this.getOrderList()
        },
        //获取列表
        getOrderList(routerMobile) {
            let params = {
                endTime: this.endTime,
                keyword: this.keyword || routerMobile,
                orderStatus: this.orderstatus,
                orderType: this.mealtype,
                merchantId: this.userInfo.merchantId,
                payStatus: this.paystatus,
                payType: this.paytype,
                startTime: this.startTime,
                pageVO: {
                    ...this.pagination
                }

            }
            order_list(params).then(res => {
                console.log(res, '订单列表');
                if (res.list) {

                    this.tableData = res.list
                    this.totalRows = res.total || 0
                }
            })
        },
        //重置
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate()
            this.orderStatus = { label: this.$t('allStates') }
            this.mealType = ''
            this.payStatus = ''
            this.payType = ''
            this.keyword = ''
            this.datePicker = []
            this.getOrderList()
        },
        //切换tab
        changeTableTab(index) {
            this.statusTabs.map((item, i) => {
                item.active = false
                if (index === i) {
                    item.active = true
                    this.pagination.pageNum = 1
                    this.status = item.status
                    this.getOrderList(item.status)
                }
                return item
            })
        },
        handleExport() {
            let params = {
                endTime: this.endTime,
                keyword: this.keyword,
                merchantId: this.userInfo.merchantId,
                orderStatus: this.orderstatus,
                orderType: this.mealtype,
                payStatus: this.paystatus,
                payType: this.paytype,
                startTime: this.startTime,
                pageVO: {
                    ...this.pagination
                }
            }
            export_order_list(params).then(response => {
                exportFileFun(response, 'Order.xlsx')
            })
        }

    }
}

</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}

.orderList {
    width: 100%;
    background-color: #fff;
    padding: 20px 0;

    &--header {
        width: 100%;
        padding: 0 24px;
        box-sizing: border-box;
    }
}
</style>
