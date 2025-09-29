<template>
    <div class="default-card pb-24">
        <!-- serch -->
        <b-form class="px-40 pt-40">
            <b-row>
                <b-col cols="12" md="4">
                    <!--客户信息-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="keyword" :placeholder="$t('placeholder.integralInput')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--关联订单-->
                    <b-form-group :label="$t('relatedOrder')" label-for="input-default">
                        <b-form-input v-model="orderSn" :placeholder="$t('placeholder.relatedOrderNumber')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--操作类型-->
                    <b-form-group :label="$t('actionsType')" label-for="input-default">
                        <v-select v-model="earnType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="earnTypeOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col cols="12" md="4">
                    <!--相关门店-->
                    <b-form-group :label="$t('relatedStores')" label-for="input-default">
                        <v-select
                            v-model="createMerchantId"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="merchantName"
                            :reduce="(item) => item.merchantId"
                            :options="pointsStoreList"
                            :clearable="false"
                            :placeholder="$t('all')"
                        />
                    </b-form-group>
                </b-col>
                <b-col cols="8" md="4" class="d-flex align-items-center flex-wrap">
                    <!--积分变动时间-->
                    <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none w-100">
                        <!--开始日期 / 结束日期-->
                        <el-date-picker
                            v-model="datePicker"
                            type="datetimerange"
                            class="w-100"
                            align="right"
                            :start-placeholder="$t('startDate')"
                            :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A"
                            :default-time="['00:00:00', '23:59:59']"
                        ></el-date-picker>
                    </b-form-group>
                </b-col>
                <b-col cols="4">
                    <div class="d-flex justify-content-end justify-content-lg-start pt-24 ml-lg-4 ml-md-1 ml-sm-0">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-md-16 px-lg-24" @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn px-md-16 px-lg-24 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                    </div>
                </b-col>
            </b-row>
        </b-form>

        <!-- table -->
        <b-table ref="refUserListTable" class="position-relative" :items="tableData" responsive :fields="tableColumns" primary-key="id" show-empty :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
            </template>
            <!-- Column: User -->
            <template #cell(customerInfo)="data">
                <b-media vertical-align="center" style="align-items: center">
                    <template #aside>
                        <b-avatar size="32" :src="data.item.headImg" variant="light-primary" />
                    </template>
                    <div>{{ data.item.username }}</div>
                    <div class="color999">{{ data.item.mobile }}</div>
                </b-media>
            </template>
            <template #cell(createTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ Date.intlDateTimeFormat({ timestamp: item.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}</div>
                </div>
            </template>
            <template #cell(earnType)="{ item }">
                {{ selectDictLabel(earnTypeOPtions, item.earnType) }}
            </template>
            <template #cell(points)="{ item }">
                <div v-if="[1, 3, 6, 8, 11, 13].includes(item.earnType)">{{ item.points > 0 ? '+' + item.points : item.points }}</div>
                <div v-else>{{ item.points > 0 ? '-' + item.points : item.points }}</div>
            </template>
            <template #cell(operationDetails)="{ item }">
                <div v-if="item.earnType === 1">{{ langReplace($t('rootActionIntegralAdd'), [setOperatorName(item.operatorName), item.points, item.note ? item.note : '']) }}</div>
                <div v-else-if="item.earnType === 2">{{ langReplace($t('rootActionIngeReduce'), [item.operatorName, item.points, item.note ? item.note : '']) }}</div>
                <div v-else-if="item.earnType === 3">{{ langReplace($t('orderGet'), [item.operatorName, item.points]) }}</div>
                <div v-else-if="item.earnType === 4">{{ langReplace($t('orderDCF'), [item.operatorName, item.points]) }}</div>
                <div v-else-if="item.earnType === 5">{{ langReplace($t('orderRefund'), [item.operatorName, item.points]) }}</div>
                <div v-else-if="item.earnType === 6">{{ langReplace($t('orderDCFRefund'), [item.operatorName, item.points]) }}</div>
                <div v-else-if="item.earnType === 7">{{ langReplace($t('pointPast'), [item.points]) }}</div>
                <div v-else-if="item.earnType === 8">{{ langReplace($t('pos_automaticallyBased'), [item.operatorName]) }}</div>
                <div v-else-if="item.earnType === 9">{{ langReplace($t('pos_deductedAmountRedemption'), [item.operatorName]) }}</div>
                <div v-else-if="item.earnType === 10">{{ langReplace($t('pos_backRefundUsing'), [item.operatorName]) }}</div>
                <div v-else-if="item.earnType === 11">{{ langReplace($t('pos_inceasedDue'), [item.operatorName]) }}</div>
                <div v-else-if="item.earnType === 12">{{ setItemAction(item, 'onlineListForPoint') }}</div>
                <div v-else-if="item.earnType === 13">{{ langReplace($t('posSystemPaymentDetail'), [item.operatorName]) }}</div>
                <!-- <div v-else-if="item.earnType === 14">{{ setItemAction(item, 'refuseListForPoint') }}</div> -->
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </div>
</template>
<script>
import vSelect from 'vue-select';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { point_merchant_list } from '@/api/modules/customer';
import { merchant_list_by_organization } from '@/api/modules/organization';

export default {
    components: {
        vSelect
    },
    mixins: [tableCheck],
    data() {
        return {
            createMerchantId: '',
            pointsStoreList: [],
            keyword: '',
            orderSn: '',
            earnType: { label: this.$t('allTypes'), value: 0 },
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            totalRows: 0,
            datePicker: [],
            tableChecked: [],
            tableData: [],
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                { key: 'customerInfo', label: this.$t('customerInfo') },
                { key: 'earnType', label: this.$t('actionsType') },
                { key: 'merchantName', label: this.$t('relatedStores') },
                { key: 'points', label: this.$t('pointsChanges') },
                { key: 'remainPoint', label: this.$t('excess') },
                { key: 'createTime', label: this.$t('dayTime') },
                { key: 'operationDetails', label: this.$t('operationDetails') }
            ],
            earnTypeOPtions: [
                // 所有类型
                { label: this.$t('allTypes'), value: 0 },
                // 系统增加
                { label: this.$t('rootAdd'), value: 1 },
                // 系统减少
                { label: this.$t('rootCut'), value: 2 },
                // 下单赠送积分
                { label: this.$t('orderACQ'), value: 3 },
                // 下单积分抵现
                { label: this.$t('orderUse'), value: 4 },
                // 获取积分扣除
                { label: this.$t('refundGet'), value: 5 },
                // 抵现积分退回
                { label: this.$t('orderUseBack'), value: 6 },
                // 过期
                { label: this.$t('pastDue'), value: 7 },
                //POS消费积分增加 value-3
                { label: this.$t('pos_spendingPointsIncrease'), value: 8 },
                //POS使用积分抵扣 value-4
                { label: this.$t('pos_deductPoints'), value: 9 },
                //POS获得积分因退款减少的积分value-5
                { label: this.$t('pos_refundIncreasedUsingPoints'), value: 10 },
                //POS取消抵扣积分增加value-6
                { label: this.$t('pos_deductionPointsIncrease'), value: 11 },
                //积分兑换餐品
                { label: this.$t('pointsRedeem'), value: 12 },
                // 首次绑定银行卡赠送积分
                { label: this.$t('firstBindSendPoints'), value: 13 }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        earntype() {
            let obj = this.earnTypeOPtions.find((item) => item.label === this.earnType.label);
            return obj?.value || '';
        },
        startTime() {
            if (this.datePicker?.length && this.datePicker[0]) {
                return Date.localTimestampToTimezone({ timestamp: this.datePicker[0].getTime() });
            }
            return null;
        },
        endTime() {
            if (this.datePicker?.length && this.datePicker[1]) {
                return Date.localTimestampToTimezone({ timestamp: this.datePicker[1].getTime() });
            }
            return null;
        },
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    mounted() {
        this.getPointsStoreList();
        this.getPointList();
    },
    methods: {
        getPointsStoreList() {
            merchant_list_by_organization({
                organizationId: this.organizationId
            }).then((res) => {
                this.pointsStoreList = [{ merchantName: this.$t('all'), merchantId: '' }, ...res];
            });
        },
        getPointList() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword,
                orderSn: this.orderSn,
                startTime: this.startTime,
                endTime: this.endTime,
                earnType: this.earntype,
                createMerchantId: this.createMerchantId,
                pageVO: this.pageVO
            };
            point_merchant_list(data).then((res) => {
                this.totalRows = res.total;
                this.tableData = res.list.map((item) => {
                    item.points = String(item.points).includes('-') ? Number(String(item.points).split('-')[1]) : item.points;
                    return item;
                });
            });
        },
        queryList() {
            this.getPointList();
        },
        setOperatorName(str) {
            if (!str) return '';
            const language = localStorage.getItem('posbee_lang');
            if (language === 'zh-hans') {
                return `【${str}】`;
            } else {
                return ` [${str}] `;
            }
        },
        resetSearchBtn() {
            (this.keyword = ''), (this.orderSn = '');
            this.datePicker = [];
            this.earnType = '';
            this.pageVO = {
                pageNum: 1,
                pageSize: 10
            };
            this.getPointList();
        },
        paginationFun(val) {
            this.pageVO = val;
            this.getPointList();
        },
        setItemAction(item, name) {
            try {
                let format = JSON.parse(item.extInfo);
                let str = '';
                format.map((tar) => {
                    str += `【${tar.specificationNameLang ? `${tar.mealNameLang}(${tar.specificationNameLang})` : tar.mealNameLang}】${tar.quantity}${this.$t('part')}，`;
                });
                return this.langReplace(this.$t(name), {
                    body: str,
                    orderId: item.operatorName
                });
            } catch (error) {
                console.log('报错');
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}
</style>
