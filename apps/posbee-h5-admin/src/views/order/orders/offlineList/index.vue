<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('posOrderingOrders')"></SubTitle>
            <div>
                <b-button size="md" variant="primary" @click="handleExport">{{ $t('export') }}</b-button>
            </div>
        </div>
        <div class="default-card mt-1">
            <b-form class="px-40 px-xs-20 pt-20">
                <b-row>
                    <b-col cols="12" md="4" sm="12" class="d-flex align-items-center flex-wrap">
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
                            <p-select v-model="orderStatus" multiple collapse-tags style="width: 100%">
                                <p-option v-for="item in orderStatusOPtions" :key="item.id" :label="item.label" :value="item.id"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--就餐方式-->
                        <b-form-group :label="$t('eatWay')" label-for="input-default">
                            <p-select v-model="mealType" multiple collapse-tags adaptive-collapse just-one style="width: 100%">
                                <p-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--支付方式-->
                        <b-form-group :label="$t('paymentMethods')" label-for="input-default">
                            <p-select v-model="payMethod" multiple collapse-tags style="width: 100%">
                                <p-option v-for="item in payTypeOption" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--点餐渠道-->
                        <b-form-group :label="$t('orderWay')" label-for="input-default">
                            <p-select v-model="orderChannel" multiple style="width: 100%">
                                <p-option v-for="item in orderChanelOptions" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--服务生-->
                        <b-form-group :label="$t('waiter')" label-for="input-default">
                            <p-select v-model="waiter" clearable style="width: 100%">
                                <p-option v-for="item in waitersList" :key="item.accountId" :label="item.nickName" :value="item.accountId"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="2">
                        <!--订单号/银行卡号-->
                        <b-form-group :label="$t('orderNumCard')" label-for="input-default">
                            <b-form-input v-model="orderNo" :placeholder="$t('placeholder.enterOrderNumCard')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" lg="2" md="2" sm="12">
                        <!--订单金额-->
                        <b-form-group :label="$t('orderAmount_3')" label-for="input-default">
                            <div class="d-flex align-items-center justify-content-between">
                                <b-form-input v-model="minPrice" :placeholder="$t('minAmount')" @input="handleInput(minPrice, 'minPrice')" />
                                <span class="ml-8 mr-8">~</span>
                                <b-form-input v-model="maxPrice" :placeholder="$t('maxAmount')" @input="handleInput(maxPrice, 'maxPrice')" />
                            </div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" lg="2" md="2" sm="12">
                        <div class="d-flex pt-24">
                            <!--查询-->
                            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                                {{ $t('query') }}
                            </b-button>
                            <!--重置-->
                            <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                        </div>
                    </b-col>
                </b-row>
            </b-form>

            <div class="orderList mt-20">
                <AllistTable
                    :tableData.sync="tableData"
                    @addChildren="getSplitOrderList"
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
import { offline_order_list, offline_order_split_list, account_employee_list, offline_order_export } from '@/api/modules/order';
import { validatorNum } from '@/utils/validators';
import AllistTable from './components/newListTable.vue';
import TableSet from '@/components/TableSet/TableSet';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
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
            tableData: [],
            totalRows: 0,
            activeIndex: 0,
            // 订单状态
            orderStatus: [],
            // 支付方式
            payMethod: [],
            // 就餐方式
            mealType: [],
            datePicker: timeCount(0, 1),
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            // 搜索
            orderNo: '',
            keyword: '',
            //点餐渠道
            orderChannel: [],
            waitersList: [],
            //服务生
            waiter: [],
            // 最小金额
            minPrice: null,
            // 最大金额
            maxPrice: null,
            paymentStatuses: [],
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
        lang() {
            return localStorage.getItem('posbee_lang');
        },
        //订单状态
        statuses() {
            let list = JSON.parse(JSON.stringify(this.orderStatus));
            this.paymentStatuses = [];
            if (list.length === this.orderStatusOPtions.length) {
                return [];
            } else {
                list = list.filter((item) => {
                    //部分结账
                    if (item === 3) {
                        this.paymentStatuses.push(2);
                        return false; // 从数组中移除该项
                    }
                    //部分退款
                    if (item === 5) {
                        this.paymentStatuses.push(3);
                        return false; // 从数组中移除该项
                    }
                    // 已退款
                    if (item === 2) {
                        this.paymentStatuses.push(4);
                        return false; // 从数组中移除该项
                    }
                    return true;
                });
                return list;
            }
        },
        //就餐方式
        types() {
            const mealList = this.deepClone(this.mealType);
            if (this.mealType.includes(2)) {
                mealList.push(13);
            }
            return this.mealType.length === this.typeOptions.length ? [] : mealList;
        },
        //支付方式
        payMethodTitles() {
            return this.payMethod.length === this.payTypeOption.length ? [] : this.payMethod;
        },
        //点餐渠道
        orderChannels() {
            return this.orderChannel.length === this.orderChanelOptions.length ? [] : this.orderChannel;
        }
    },
    created() {
        this.getOrderTypeMap();
    },
    mounted() {
        this.getWaitersList();
        this.getOrderList();
        this.$bus.$on('updateOfflineOrderList', (pagination) => {
            if (pagination) {
                this.pagination = pagination;
            }
            this.getOrderList();
        });
    },
    beforeDestroy() {
        this.$bus.$off('updateOfflineOrderList');
    },
    methods: {
        async getOrderTypeMap() {
            const res = await language_dingstyle_map(this.merchantDetail.merchantId);
            const array = [
                { label: this.$t('dine'), value: 2, key: 'dineIn' }, // 堂食
                { label: this.$t('pickup'), value: 1, key: 'pickup' }, //自提
                { label: this.$t('walkIn'), value: 11, key: 'walkIn' },
                { label: this.$t('delivery'), value: 12, key: 'delivery' }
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
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [val.beginDate, val.endDate];
            }
        },
        getWaitersList() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                status: '1,2,4',
                leaveMonth: 3
            };
            account_employee_list(params).then((res) => {
                if (res) {
                    this.waitersList = res;
                }
            });
        },
        //查询
        queryList() {
            this.pagination.pageNum = 1;
            this.getOrderList();
        },
        buildListParams(pageNum = this.pagination.pageNum, pageSize = this.pagination.pageSize) {
            return {
                orderChannels: this.orderChannels,
                statuses: this.statuses,
                paymentStatuses: this.paymentStatuses,
                types: this.types,
                payMethodTitles: this.payMethodTitles,
                endTime: this.endTime,
                orderNo: this.orderNo,
                keyword: this.keyword,
                shopId: this.merchantDetail.merchantId,
                userName: this.waiter,
                startTime: this.startTime,
                minPrice: this.minPrice,
                maxPrice: this.maxPrice,
                pageNum,
                pageSize
            };
        },
        //获取列表
        async getOrderList(forcePageNum, forcePageSize) {
            const pageNum = forcePageNum || this.pagination.pageNum;
            const pageSize = forcePageSize || this.pagination.pageSize;
            const params = this.buildListParams(pageNum, pageSize);
            this.tableData = [];
            const res = await offline_order_list(params);
            if (res?.list) {
                res.list.map((item) => {
                    item.id = item.orderId;
                    // 标记数据来源：false 表示主列表接口（offline/order/list）
                    item.__fromSplitApi = false;
                });
                this.tableData = res.list;
                this.totalRows = res.total || 0;
            }
            this.pagination.pageNum = pageNum;
            this.pagination.pageSize = pageSize;
            return this.tableData;
        },
        async fetchOrderPage(pageNum, pageSize = this.pagination.pageSize) {
            const params = this.buildListParams(pageNum, pageSize);
            const res = await offline_order_list(params);
            if (res?.total !== undefined) {
                this.totalRows = res.total;
            }
            const list = Array.isArray(res?.list)
                ? res.list.map((item) => ({
                      ...item,
                      id: item.orderId,
                      // 标记数据来源：false 表示主列表接口（offline/order/list）
                      __fromSplitApi: false
                  }))
                : [];
            if (pageNum !== this.pagination.pageNum || pageSize !== this.pagination.pageSize) {
                this.tableData = list;
                this.pagination.pageNum = pageNum;
                this.pagination.pageSize = pageSize;
            }
            return {
                list,
                total: res?.total || 0
            };
        },
        getSplitOrderList(tree, resolve) {
            let params = {
                shopId: this.merchantDetail.merchantId,
                orderId: tree.orderId
            };
            offline_order_split_list(params)
                .then((res) => {
                    if (res) {
                        res.map((item) => {
                            item.id = item.customerId;
                            // 标记数据来源：true 表示分单接口（offline/order/split/list）
                            item.__fromSplitApi = true;
                        });
                        resolve(res);
                    }
                })
                .catch((err) => {
                    resolve([]);
                });
        },
        //重置
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate();
            this.orderStatus = [];
            this.mealType = [];
            this.payMethod = [];
            this.orderChannel = [];
            this.waiter = '';
            this.orderNo = '';
            this.keyword = '';
            this.minPrice = null;
            this.maxPrice = null;
            this.datePicker = timeCount(0, 1);
        },
        handleExport() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                orderChannels: this.orderChannels,
                statuses: this.statuses,
                paymentStatuses: this.paymentStatuses,
                types: this.types,
                payMethodTitles: this.payMethodTitles,

                endTime: this.endTime,
                orderNo: this.orderNo,
                keyword: this.keyword,
                minPrice: this.minPrice,
                maxPrice: this.maxPrice,
                shopId: this.merchantDetail.merchantId,
                userName: this.waiter,
                startTime: this.startTime
            };
            offline_order_export(params).then((response) => {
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
    padding-left: 40px;
    width: 100%;
    background-color: #fff;

    &--header {
        width: 100%;
        padding: 0 24px;
        box-sizing: border-box;
    }
}
</style>
