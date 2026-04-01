<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('memberList')"></SubTitle>
            <div class="d-flex align-items-center justify-content-end">
                <v-select
                    class="mr-2 w-184"
                    style="background: #fff"
                    v-model="selectPage"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    :clearable="false"
                    label="name"
                    :options="pageList"
                    :reduce="(option) => option.path"
                    :placeholder="$t('more')"
                ></v-select>
                <b-button class="mr-2" style="background: #fff" variant="outline-primary" @click="$refs.CustomerInfoImportModal.visible = true">
                    <span class="text-nowrap">{{ $t('customerInfoImport') }}</span>
                </b-button>
                <b-button variant="primary" @click="handleAddUser">
                    <!--Add Customer-->
                    <span class="text-nowrap">{{ $t('addCustomer') }}</span>
                </b-button>
                <!-- <b-button variant="primary" @click="$refs.useraddModal.visible = true">
                    <span class="text-nowrap">{{ $t('export') }}</span>
                </b-button> -->
            </div>
        </div>
        <div class="default-card pb-24 mt-1">
            <!-- search form -->
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col cols="12" md="3">
                        <!--顾客信息-->
                        <b-form-group :label="$t('customerInfo')" label-for="input-default">
                            <b-form-input v-model="queryParams.info" :placeholder="$t('placeholder.integralInput')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--顾客类型-->
                        <b-form-group :label="$t('customerType')" label-for="input-default">
                            <v-select v-model="type" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="typeOPtions" :clearable="false" :placeholder="$t('all')" />
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="3">
                        <MobileDatePicker ref="MobileDatePicker" class="d-none" @change="mobileDateChange"></MobileDatePicker>
                        <!--首次活跃时间-->
                        <b-form-group :label="$t('firstActiveTime')" label-for="input-default" class="xs-dis-none">
                            <el-date-picker
                                class="w-100"
                                v-model="firstdatePicker"
                                type="datetimerange"
                                align="right"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['00:00:00', '23:59:59']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--活跃状态-->
                        <b-form-group :label="$t('activeStatus')" label-for="input-default">
                            <v-select
                                v-model="activeStatus"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="activeStateOptions"
                                :reduce="(option) => option.value"
                                :clearable="false"
                                :placeholder="$t('all')"
                            />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <MobileDatePicker ref="MobileDatePicker" class="d-none" @change="mobileDateChange"></MobileDatePicker>
                        <!--最近活跃时间-->
                        <b-form-group :label="$t('lastActiveTime')" label-for="input-default" class="xs-dis-none">
                            <el-date-picker
                                class="w-100"
                                v-model="lastdatePicker"
                                type="datetimerange"
                                align="right"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['00:00:00', '23:59:59']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3">
                        <!--创建门店-->
                        <b-form-group :label="$t('createStore')" label-for="input-default">
                            <v-select
                                v-model="createMerchantId"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="merchantName"
                                :reduce="(item) => item.merchantId"
                                :options="createStoreList"
                                :clearable="false"
                                :placeholder="$t('all')"
                            />
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="3">
                        <!--创建时间-->
                        <b-form-group :label="$t('createdTime')" label-for="input-default" class="xs-dis-none">
                            <el-date-picker
                                class="w-100"
                                v-model="createdatePicker"
                                type="datetimerange"
                                align="right"
                                :start-placeholder="$t('startDate')"
                                :end-placeholder="$t('endDate')"
                                format="yyyy-MM-dd hh:mm:ss A"
                                :default-time="['00:00:00', '23:59:59']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <!--地址-->
                    <b-col cols="12" md="3">
                        <b-form-group :label="$t('address')" label-for="input-default">
                            <b-form-input v-model="queryParams.address" :placeholder="$t('address')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="3" class="d-flex flex-wrap">
                        <!-- 积分 -->
                        <b-form-group :label="$t('integral')" label-for="input-default" class="xs-dis-none">
                            <div class="d-flex align-items-center mt-xs-12">
                                <b-form-input v-model.number="queryParams.mixPoints" type="number" :placeholder="$t('minNumber')" />
                                <span class="color333 mr-1 ml-1 mx-md-8">-</span>
                                <b-form-input v-model.number="queryParams.maxPoints" type="number" :placeholder="$t('maxNumber')" />
                            </div>
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="3" class="d-flex justify-content-end justify-content-lg-start align-items-start pt-24">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-md-16 px-lg-16" @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn px-md-16 px-lg-16 cancel-btn" @click="resetSearchBtn" variant="outline-primary">
                            {{ $t('reset') }}
                        </b-button>
                    </b-col>
                    <b-col cols="12" md="3" offset="3" class="d-flex justify-content-end align-items-start pt-24">
                        <b-button variant="primary" @click="mulEditTag">
                            {{ $t('mulEditTag') }}
                        </b-button>
                    </b-col>
                </b-row>
            </b-form>

            <b-table
                ref="refUserListTable"
                class="position-relative mt-2"
                :items="tableData"
                :responsive="true"
                :fields="tableColumns"
                primary-key="id"
                show-empty
                :empty-text="$t('tableNoData')"
                no-sort-reset
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                no-local-sorting
            >
                <template v-slot:head(checkbox)>
                    <div class="d-flex justify-content-center align-items-center">
                        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                    </div>
                </template>
                <template #cell(checkbox)="{ item }">
                    <div class="d-flex justify-content-center align-items-center">
                        <b-form-checkbox v-model="tableChecked" :value="item.userId"></b-form-checkbox>
                    </div>
                </template>
                <template #cell(num)="{ index }">
                    {{ index + 1 + (queryParams.pageVO.pageNum - 1) * queryParams.pageVO.pageSize }}
                </template>
                <!-- Column: User -->
                <template #cell(username)="{ item }">
                    <b-media vertical-align="center" style="align-items: center">
                        <template #aside>
                            <b-avatar size="32" :src="item.headImg" variant="light-primary" @click="toDetail(item)" />
                        </template>
                        <b-link @click="toDetail(item)" class="font-weight-bold d-block text-nowrap">
                            {{ item.username }}
                        </b-link>
                    </b-media>
                </template>
                <!-- <template #cell(sex)="{ item }">
                    <div style="min-width: 50px">
                        {{ sexType(item) }}
                    </div>
                </template>
                <template #cell(birthday)="{ item }">
                    <div style="min-width: 70px">
                        {{ birthdayFormat(item) }}
                    </div>
                </template> -->
                <template #cell(type)="{ item }">
                    <div style="min-width: 70px">
                        {{ selectDictLabel(typeOPtions, item.type) }}
                    </div>
                </template>
                <template #cell(createTime)="data">
                    <div style="width: 70px">
                        {{ utc2currTime(data.item.createTime) }}
                    </div>
                </template>
                <template #cell(activeStatus)="{ item }">
                    <div style="min-width: 70px">
                        {{ selectDictLabel(activeStateOptions, item.activeStatus) }}
                    </div>
                </template>
                <template #cell(firstOrderTime)="data">
                    <div style="width: 70px">
                        {{ utc2currTime(data.item.firstOrderTime) }}
                    </div>
                </template>

                <template #cell(lastOrderTime)="data">
                    <div style="width: 70px">
                        {{ utc2currTime(data.item.lastOrderTime) }}
                    </div>
                </template>

                <!-- Column: Actions -->
                <template #cell(actions)="{ item }">
                    <div style="width: 80px">
                        <b-button variant="flat-primary" class="p-0" @click="toDetail(item)">{{ $t('details') }}</b-button>
                        <b-button variant="flat-primary" class="p-0 ml-8" @click="handleEditUser(item.userId)">{{ $t('edit') }}</b-button>
                    </div>
                </template>
            </b-table>

            <Pagination :tableData="tableData" :totalRows="totalUsers" @pagination="paginationFun" />

            <UserChangeModal ref="UserChangeModal" :title="userChangeTitle" :userId="userId" @confirm="getCustomerList"></UserChangeModal>
            <CustomerInfoImportModal ref="CustomerInfoImportModal"></CustomerInfoImportModal>
            <MulEditTag ref="MulEditTag" :selectedIds="tableChecked"></MulEditTag>
        </div>
    </div>
</template>

<script>
import CustomerInfoImportModal from './components/CustomerInfoImportModal.vue';
import UserChangeModal from './components/UserChangeModal.vue';
import { get_customer_list, user_export } from '@/api/modules/customer';
import { merchant_list_by_organization } from '@/api/modules/organization';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { tableCheck } from '@/mixins/tableCheck';
import MulEditTag from './components/MulEditTag.vue';
export default {
    name: 'apps-users-list',
    components: {
        CustomerInfoImportModal,
        UserChangeModal,
        MulEditTag
    },
    mixins: [tableCheck],
    data() {
        //'All', 'Yes', 'No'
        this.smsOptions = [this.$t('all'), this.$t('Yes'), this.$t('No')];
        // 1: 创建时间升序 2：创建时间降序 3：名称升 4：名称降 5-6：积分 7-8：访问次数 9-10：首次活跃次数 11-12：最近活跃时间   true 降序 false 升序
        this.sortArr = [
            { sort: 3, sortBy: 'username', sortDesc: false },
            { sort: 4, sortBy: 'username', sortDesc: true },
            { sort: 5, sortBy: 'totalPoints', sortDesc: false },
            { sort: 6, sortBy: 'totalPoints', sortDesc: true },
            { sort: 7, sortBy: 'visitNum', sortDesc: false },
            { sort: 8, sortBy: 'visitNum', sortDesc: true },
            { sort: 9, sortBy: 'firstActive', sortDesc: false },
            { sort: 10, sortBy: 'firstActive', sortDesc: true },
            { sort: 11, sortBy: 'lastActive', sortDesc: false },
            { sort: 12, sortBy: 'lastActive', sortDesc: true }
        ];
        return {
            selectPage: null,
            pageList: [
                { name: this.$t('blackList'), path: '/black/list' },
                { name: this.$t('customerTags'), path: '/tag' }
            ],
            queryParams: {
                isOpenSms: this.$t('all'),
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                },
                info: '',
                mixPoints: '',
                maxPoints: '',
                address: ''
            },
            createMerchantId: '',
            createStoreList: [],
            firstdatePicker: [],
            lastdatePicker: [],
            createdatePicker: [],
            totalUsers: 0,
            tableData: [],
            type: '',
            typeOPtions: [
                { label: this.$t('commomCust'), value: 1 },
                { label: this.$t('registerMember'), value: 2 }
            ],
            //活跃状态
            activeStatus: '',
            activeStateOptions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('lessThan7'), value: 1 },
                { label: this.$t('lessThan30'), value: 2 },
                { label: this.$t('moreThan30'), value: 3 },
                { label: this.$t('moreThan60'), value: 4 },
                { label: this.$t('moreThan90'), value: 5 }
            ],
            tableChecked: [],
            tableColumns: [
                { key: 'checkbox', label: '#', width: '50px' },
                { key: 'num', label: '#', width: '50px' },
                //Name
                { key: 'username', label: this.$t('customerName'), sortable: true },
                //Mobile
                // { key: 'sex', label: this.$t('gender') },
                // { key: 'birthday', label: this.$t('birthday') },
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'email', label: this.$t('email') },
                { key: 'type', label: this.$t('customerType') },
                { key: 'activeStatus', label: this.$t('activeStatus'), sortable: false },
                { key: 'totalPoints', label: this.$t('integral'), sortable: true },
                //Visit Nums
                { key: 'orderNum', label: this.$t('orderNums'), sortable: false },
                { key: 'merchantName', label: this.$t('createStore'), sortable: false },
                { key: 'createTime', label: this.$t('createdTime'), sortable: false },
                //First Active Time
                { key: 'firstOrderTime', label: this.$t('firstTimeofOrder'), sortable: false },
                //Last Active Time
                { key: 'lastOrderTime', label: this.$t('latelyTimeofOrder'), sortable: false },
                //actions
                { key: 'actions', label: this.$t('actions') }
            ],

            updateId: null,
            //排序类型
            sortBy: 'userId',
            //默认降序
            sortDesc: true,
            orderType: 14,
            userChangeTitle: this.$t('addCustomer'),
            userId: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        isOpenSms() {
            return this.queryParams.isOpenSms;
        },
        dataMeta() {
            const localItemsCount = this.tableData?.length;
            return {
                from: this.queryParams.pageVO.pageSize * (this.queryParams.pageVO.pageNum - 1) + (localItemsCount ? 1 : 0),
                to: this.queryParams.pageVO.pageSize * (this.queryParams.pageVO.pageNum - 1) + localItemsCount,
                of: this.totalUsers
            };
        },
        userType() {
            let obj = this.typeOPtions.find((item) => item.label === this.type?.label);
            return obj?.value || '';
        },
        firstActStart() {
            if (this.firstdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.firstdatePicker[0]?.getTime() });
            }
            return '';
        },
        firstActEnd() {
            if (this.firstdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.firstdatePicker[1]?.getTime() });
            }
            return '';
        },
        lastActStart() {
            if (this.lastdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.lastdatePicker[0]?.getTime() });
            }
            return '';
        },
        lastActEnd() {
            if (this.lastdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.lastdatePicker[1]?.getTime() });
            }
            return '';
        },
        startTime() {
            if (this.createdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.createdatePicker[0]?.getTime() });
            }
            return '';
        },
        endTime() {
            if (this.createdatePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.createdatePicker[1]?.getTime() });
            }
            return '';
        },
        listParams() {
            const { queryParams } = this;
            let isOpenSms = 2;
            if (queryParams.isOpenSms == this.$t('Yes')) {
                //Yes
                isOpenSms = 1;
            } else if (queryParams.isOpenSms == this.$t('No')) {
                //No
                isOpenSms = 0;
            }
            return {
                activeStatus: this.activeStatus,
                firstActBegin: this.firstActStart,
                firstActEnd: this.firstActEnd,
                lastActBegin: this.lastActStart,
                lastActEnd: this.lastActEnd,
                createStartTime: this.startTime,
                createEndTime: this.endTime,
                merchantId: this.merchantDetail?.merchantId,
                info: this.queryParams.info,
                isOpenSms,
                address: this.queryParams.address,
                maxPoints: this.queryParams.maxPoints,
                mixPoints: this.queryParams.mixPoints,
                orderType: this.orderType,
                type: this.userType,
                createMerchantId: this.createMerchantId
            };
        },
        orderby() {
            return {
                sortBy: this.sortBy,
                sortDesc: this.sortDesc
            };
        }
    },
    watch: {
        selectPage(newVal) {
            //跳转黑名单/顾客标签
            if (newVal) {
                this.$router.push({
                    path: newVal
                });
            }
        },
        isOpenSms() {
            this.getCustomerList();
        },
        orderby(newVal) {
            let obj = this.sortArr.find((item) => item.sortBy === newVal.sortBy && item.sortDesc === newVal.sortDesc);
            this.orderType = obj.sort;
            this.getCustomerList();
        }
    },
    mounted() {
        this.getCreateStoreList();
        this.getCustomerList();
        this.$bus.$on('customerList', this.getCustomerList);
    },
    beforeRouteLeave(to, from, next) {
        if (to.name !== 'apps-users-view') {
            this.$bus.$off('customerList');
            //去掉该页面的缓存
            this.$store.commit('menu/REMOVE_KEEP_ALIVE_LIST', 'apps-users-list');
        }
        next();
    },
    methods: {
        utc2currTime(timestr) {
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? timestr : Date(timestr.replace(/-/g, '/')).getTime();
            return Date.intlDateTimeFormat({ timestamp: date, format: 'MM/DD/YYYY hh:mm a' });
        },
        getCreateStoreList() {
            merchant_list_by_organization({
                organizationId: this.merchantDetail.organizationId
            }).then((res) => {
                this.createStoreList = [{ merchantName: this.$t('all'), merchantId: '' }, ...res];
            });
        },
        getCustomerList() {
            get_customer_list({
                ...this.listParams,
                pageVO: this.queryParams.pageVO
            }).then((res) => {
                this.totalUsers = res.total;
                this.tableData = res.list;
            });
        },

        queryList() {
            this.queryParams.pageVO.pageNum = 1;
            this.getCustomerList();
        },
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [val.beginDate, val.endDate];
            }
        },
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate();
            this.firstdatePicker = [];
            this.lastdatePicker = [];
            this.createdatePicker = [];
            this.type = null;
            this.queryParams = {
                isOpenSms: this.$t('all'),
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                },
                info: '',
                mixPoints: '',
                maxPoints: ''
            };
            this.createMerchantId = '';
            this.getCustomerList();
        },
        paginationFun(val) {
            this.queryParams.pageVO = val;
            this.getCustomerList();
        },
        exportFun() {
            user_export({
                ...this.listParams,
                //导出符合条件的所有数据
                isOpenSms: 2
            }).then((response) => {
                exportFileFun(response, 'Customer.xlsx');
            });
        },
        handleAddUser() {
            this.userId = null;
            this.userChangeTitle = this.$t('addCustomer');
            this.$refs.UserChangeModal.visible = true;
        },
        handleEditUser(userId) {
            this.userId = userId;
            this.userChangeTitle = this.$t('editCustomer');
            this.$refs.UserChangeModal.visible = true;
        },
        sexType(item) {
            return item.sex ? (item.sex == 1 ? this.$t('maleAbbreviation') : item.sex == 2 ? this.$t('femaleAbbreviation') : '') : '';
        },
        birthdayFormat(item) {
            return Date.intlDateTimeFormat({ timestamp: item.birthday, format: 'MM/DD/YYYY' });
        },
        toDetail(item) {
            //将该页面进行缓存
            this.$store.commit('menu/PUSH_KEEP_ALIVE_LIST', 'apps-users-list');
            this.$router.push({ name: 'apps-users-view', params: { id: item.userId, merchantId: item.merchantId } });
        },
        mulEditTag() {
            if (this.tableChecked.length === 0) {
                this.$message.error(this.$t('pleaseSelectCustomer'));

                return;
            }
            this.$refs.MulEditTag.open();

            // TODO: 在这里实现批量编辑标签的逻辑，selectedIds 就是选中的用户ID数组
        }
    }
};
</script>

<style lang="scss" scoped>
.per-page-selector {
    min-width: 100px;
}

.resetBtn {
    margin-left: 20px;
}
</style>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>
