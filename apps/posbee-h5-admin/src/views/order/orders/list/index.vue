<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('onlineOrderList')"></SubTitle>
            <div>
                <b-button size="md" variant="primary" @click="handleExport">{{ $t('export') }}</b-button>
            </div>
        </div>
        <div class="default-card mt-1">
            <b-form class="px-40 px-xs-20 pt-20">
                <b-row>
                    <b-col cols="12" md="4" sm="12">
                        <MobileDatePicker ref="MobileDatePicker" class="d-none" @change="mobileDateChange"></MobileDatePicker>
                        <!--提交时间-->
                        <b-form-group :label="$t('timeofOrder')" label-for="input-default" class="xs-dis-none w-100">
                            <!--开始日期 / 结束日期-->
                            <el-date-picker
                                v-model="datePicker"
                                type="datetimerange"
                                align="left"
                                class="w-100"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                :picker-options="pickerOptions"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['00:00:00', '23:59:59']"
                                :clearable="false"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--客户信息-->
                        <b-form-group :label="$t('customerInfoPhone')" label-for="input-default">
                            <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameMobile')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--订单状态-->
                        <b-form-group :label="$t('orderStatus')" label-for="input-default">
                            <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="selectOrderStatusOptions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--就餐方式-->
                        <b-form-group :label="$t('eatWay')" label-for="input-default">
                            <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="typeOptions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--支付状态-->
                        <b-form-group :label="$t('paymentStatus')" label-for="input-default">
                            <v-select v-model="payStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="payStatusOptions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--支付方式-->
                        <b-form-group :label="$t('paymentMethods')" label-for="input-default">
                            <p-select class="mb-16 w-full" v-model="payType" :placeholder="$t('selectPlease')">
                                <p-option v-for="item in paytypeOptions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--收货地址-->
                        <b-form-group :label="$t('shippingAddress')" label-for="input-default">
                            <b-form-input v-model="address" :placeholder="$t('shippingAddress')" />
                        </b-form-group>
                    </b-col>

                    <!-- 点餐渠道 -->
                    <b-col cols="12" md="2" sm="12">
                        <b-form-group :label="$t('orderWay')" label-for="input-default">
                            <p-select class="mb-16 w-full" v-model="payWay" multiple collapse-tags :placeholder="$t('selectPlease')" @change="changePayWay">
                                <p-option v-for="item in payWayOptions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--订单号/银行卡号-->
                        <b-form-group :label="$t('orderNumCard')" label-for="input-default">
                            <b-form-input v-model="orderSn" :placeholder="$t('placeholder.enterOrderNumCard')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--订单金额-->
                        <b-form-group :label="$t('orderAmount_3')" label-for="input-default">
                            <div class="d-flex align-items-center justify-content-between">
                                <b-form-input v-model="minPrice" :placeholder="$t('minAmount')" @input="handleInput(minPrice, 'minPrice')" />
                                <span class="ml-8 mr-8">~</span>
                                <b-form-input v-model="maxPrice" :placeholder="$t('maxAmount')" @input="handleInput(maxPrice, 'maxPrice')" />
                            </div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2" sm="12">
                        <!--服务生-->
                        <b-form-group :label="$t('waiter')" label-for="input-default">
                            <p-select class="mb-16 w-full" v-model="serverId" :placeholder="$t('selectPlease')">
                                <p-option v-for="item in waitersList" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col class="d-flex">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="search">{{ $t('query') }}</b-button>
                        <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                    </b-col>
                </b-row>
            </b-form>

            <div class="orderList mt-20">
                <AllistTable
                    ref="orderTable"
                    :tableData.sync="tableData"
                    :totalRows="totalRows"
                    :page-num="pagination.pageNum"
                    :page-size="pagination.pageSize"
                    :fetch-page="fetchOrderPage"
                    :typeOptions="typeOptions"
                ></AllistTable>
            </div>
        </div>
    </div>
</template>

<script>
import { order_list, export_order_list, get_filte_methods, account_employee_list } from '@/api/modules/order';
import { validatorNum } from '@/utils/validators';
import { multiply100 } from '@/utils/calculate.js';
import AllistTable from './components/ListTable.vue';
import TableSet from '@/components/TableSet/TableSet';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { orderAllStatus } from '@/mixins/orderStatus';
import { timeCount } from '@/utils/time';
import { language_dingstyle_map } from '@/api/modules/language';
export default {
    components: {
        AllistTable,
        TableSet
    },
    mixins: [orderAllStatus],
    data() {
        return {
            // 在线点餐订单-筛选点餐渠道
            payWayOptions: [],
            paytypeOptions: [],
            tableData: [],
            totalRows: 0,
            activeIndex: 0,
            // 订单状态
            orderStatus: { label: this.$t('allStates') },
            // 支付方式
            payType: '',
            // 支付状态
            payStatus: { label: this.$t('allStates'), value: '' },
            // 就餐方式
            mealType: { label: this.$t('all'), value: '' },
            payWay: [''],
            datePicker: timeCount(0, 1),
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            // 搜索
            orderSn: '',
            address: '',
            keyword: '',
            status: '',
            orderBy: 'createTime desc',
            // 最小金额
            minPrice: null,
            // 最大金额
            maxPrice: null,
            selectDate: '',
            pickerOptions: {
                disabledDate: (time) => {
                    if (this.selectDate !== '') {
                        const oneDay = 24 * 3600 * 1000;
                        const disabledDays = 179 * oneDay;
                        const minTime = this.selectDate - disabledDays;
                        const maxTime = this.selectDate + disabledDays;
                        return time.getTime() < minTime || time.getTime() > maxTime;
                    }
                },
                onPick: ({ maxDate, minDate }) => {
                    this.selectDate = minDate ? minDate.getTime() : '';
                    if (maxDate) {
                        this.selectDate = '';
                    }
                }
            },
            //服务生列表
            waitersList: [],
            serverId: '',
            typeOptions: []
        };
    },
    watch: {
        datePicker: {
            handler(newVal, oldVal) {
                // 大于 180 天 报错 恢复上一次值
                if (new Date(newVal[1]).getTime() - new Date(newVal[0]).getTime() > 180 * 24 * 60 * 60 * 1000) {
                    this.datePicker = oldVal;
                    this.$message.error(this.langReplace(this.$t('exceed180daysTip'), [180]));
                }
            }
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
            }
            return null;
        },
        endTime() {
            if (this.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
            }
            return null;
        },
        orderstatus() {
            let obj = this.selectOrderStatusOptions.find((item) => item.label === this.orderStatus.label);
            return obj?.value || '';
        },
        mealtype() {
            let obj = this.typeOptions.find((item) => item.label === this.mealType.label);
            return obj?.value || '';
        },
        paystatus() {
            let obj = this.payStatusOptions.find((item) => item.label === this.payStatus.label);
            return obj?.value || '';
        }
    },
    created() {
        this.getOrderTypeMap();
        get_filte_methods({
            merchantId: this.merchantDetail.merchantId,
            needOrderChannelConfig: true,
            orderChannelType: 1
        }).then((data) => {
            this.paytypeOptions = [{ label: this.$t('all'), value: '' }, ...data?.find((it) => it.selectType == 'payType')?.paramList];
            this.payWayOptions = [{ label: this.$t('all'), value: '' }, ...data?.find((it) => it.selectType == 'orderChannel')?.paramList];
        });
    },
    mounted() {
        this.keyword = this.$route.params?.mobile;
        this.$bus.$on('updateOrderList', (pagination, orderby) => {
            if (pagination) {
                this.pagination = pagination;
            }
            if (orderby) {
                this.orderBy = orderby;
            }
            this.getOrderList();
        });
        this.accountEmployeeList();
        this.getOrderList();
    },
    beforeDestroy() {
        this.$bus.$off('updateOrderList');
    },
    methods: {
        async getOrderTypeMap() {
            const res = await language_dingstyle_map(this.merchantDetail.merchantId);
            const array = [
                { label: this.$t('all'), value: '', key: 'all' },
                { label: this.$t('dine'), value: [1, 7, 14], key: 'dineIn' }, // 堂食
                { label: this.$t('delivery'), value: [2], key: 'delivery' }, // 自营外卖
                { label: this.$t('pickup'), value: [3], key: 'pickup' }, // 门店自提
                { label: this.$t('carPickUp'), value: [4], key: 'curbside' }, // 车道自提
                { label: this.$t('walkIn'), value: [5], key: 'walkIn' } // 来取
            ];
            Object.keys(res).forEach((key) => {
                array.forEach((item) => {
                    if (item.key == key) {
                        item.label = res[key];
                    }
                });
            });
            this.typeOptions = array;
        },
        //获取服务生列表
        accountEmployeeList() {
            account_employee_list({
                merchantId: this.merchantDetail.merchantId,
                status: '1,2,4',
                leaveMonth: 3
            }).then((res) => {
                this.waitersList = [
                    { label: this.$t('all'), value: '' },
                    { label: 'Online', value: 'sys_online' },
                    ...res.map((item) => {
                        return {
                            label: item.nickName,
                            value: item.accountId.toString()
                        };
                    })
                ];
            });
        },
        changePayWay(val) {
            this.payWay = val[val.length - 1] ? this.payWay.filter((item) => item) : [''];
        },
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [val.beginDate, val.endDate];
            }
        },
        buildListParams(pageNum = this.pagination.pageNum, pageSize = this.pagination.pageSize) {
            return {
                endTime: this.endTime,
                orderSn: this.orderSn,
                address: this.address,
                keyword: this.keyword,
                orderStatus: this.orderstatus,
                orderType: Array.isArray(this.mealtype) ? this.mealtype.join(',') : this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                payStatus: this.paystatus,
                payType: this.payType,
                startTime: this.startTime,
                orderBy: this.orderBy,
                orderChannel: this.payWay.join(','),
                minPrice: this.minPrice ? multiply100(Number(this.minPrice)) : this.minPrice,
                maxPrice: this.maxPrice ? multiply100(Number(this.maxPrice)) : this.maxPrice,
                serverId: this.serverId,
                pageVO: {
                    pageNum,
                    pageSize
                }
            };
        },
        async getOrderList(forcePageNum, forcePageSize) {
            const pageNum = forcePageNum || this.pagination.pageNum;
            const pageSize = forcePageSize || this.pagination.pageSize;
            const params = this.buildListParams(pageNum, pageSize);
            this.tableData = [];
            const res = await order_list(params);
            if (res.list) {
                this.tableData = res.list;
                this.totalRows = res.total || 0;
            }
            this.pagination.pageNum = pageNum;
            this.pagination.pageSize = pageSize;
            return this.tableData;
        },
        async fetchOrderPage(pageNum, pageSize = this.pagination.pageSize) {
            const params = this.buildListParams(pageNum, pageSize);
            const res = await order_list(params);
            if (res?.total !== undefined) {
                this.totalRows = res.total;
            }
            const list = res.list || [];
            if (pageNum !== this.pagination.pageNum || pageSize !== this.pagination.pageSize) {
                this.tableData = list;
                this.pagination.pageNum = pageNum;
                this.pagination.pageSize = pageSize;
            }
            return {
                list,
                total: res.total || 0
            };
        },
        search() {
            this.pagination.pageNum = 1;
            this.getOrderList(1, this.pagination.pageSize);
        },
        getOrderListInit() {
            this.getOrderList();
        },
        //重置
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate();
            this.orderStatus = { label: this.$t('allStates') };
            this.mealType = { label: this.$t('all'), value: [] };
            this.payStatus = { label: this.$t('allStates'), value: '' };
            this.payType = '';
            this.keyword = '';
            this.orderSn = '';
            this.minPrice = null;
            this.maxPrice = null;
            this.payWay = [''];
            this.address = '';
            this.serverId = '';
            this.datePicker = timeCount(0, 1);
        },
        handleExport() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                endTime: this.endTime,
                orderSn: this.orderSn,
                keyword: this.keyword,
                minPrice: this.minPrice ? multiply100(Number(this.minPrice)) : this.minPrice,
                maxPrice: this.maxPrice ? multiply100(Number(this.maxPrice)) : this.maxPrice,
                merchantId: this.merchantDetail.merchantId,
                orderStatus: this.orderstatus,
                orderType: Array.isArray(this.mealtype) ? this.mealtype.join(',') : this.mealtype,
                payStatus: this.paystatus,
                payType: this.payType,
                startTime: this.startTime,
                //服务生id
                serverId: this.serverId,
                pageVO: {
                    ...this.pagination
                }
            };
            export_order_list(params).then((response) => {
                exportFileFun(response, 'Order.xlsx');
            });
        },
        handleInput(value, key) {
            if (value > 999999.99) {
                setTimeout(() => {
                    this[key] = 999999.99;
                }, 0);
                return;
            }
            validatorNum(this, key);
        }
    }
};
</script>

<style lang="scss">
.el-picker-panel .el-picker-panel__footer .el-picker-panel__link-btn.el-button--text {
    display: none;
}
</style>

<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}
.orderList {
    width: 100%;
    background-color: #fff;

    &--header {
        width: 100%;
        padding: 0 24px;
        box-sizing: border-box;
    }
}
</style>
