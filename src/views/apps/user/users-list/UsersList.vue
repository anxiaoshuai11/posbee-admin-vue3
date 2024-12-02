<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('customerManagement')"></SubTitle>
            <div class="d-flex align-items-center justify-content-end">
                <!--群发消息-->
                <!-- <b-button class="mr-2" variant="primary" @click="groupMsgBtn">
                  <span class="text-nowrap">{{ $t('groupMessage') }}</span>
                </b-button> -->
                <b-button variant="primary" @click="$refs.useraddModal.visible = true">
                    <!--Add Customer-->
                    <span class="text-nowrap">{{ $t('addCustomer') }}</span>
                </b-button>
                <b-button variant="primary" @click="$refs.useraddModal.visible = true">
                    <!--Add Customer-->
                    <span class="text-nowrap">{{ $t('export') }}</span>
                </b-button>
            </div>
        </div>
        <div class="default-card pb-24 mt-1">
            <!-- search form -->
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col cols="12" md="4">
                        <!--客户信息-->
                        <b-form-group :label="$t('customerInfo')" label-for="input-default">
                            <b-form-input v-model="queryParams.info" :placeholder="$t('placeholder.integralInput')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="4">
                        <!--客户类型-->
                        <b-form-group :label="$t('customerType')" label-for="input-default">
                            <v-select v-model="type" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="typeOPtions" :clearable="false" :placeholder="$t('customerType')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="4">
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
                                :default-time="['12:00:00', '08:00:00']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row>
                    <b-col cols="12" md="4">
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
                                :default-time="['12:00:00', '08:00:00']"
                            ></el-date-picker>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" md="4" class="d-flex flex-wrap">
                        <!-- 积分 -->
                        <b-form-group :label="$t('integral')" label-for="input-default" class="xs-dis-none">
                            <div class="d-flex align-items-center mt-xs-12">
                                <b-form-input v-model.number="queryParams.mixPoints" type="number" class="w-lg-112 w-md-90 w-sm-90 w-xs-90 flex-fill" :placeholder="$t('minNumber')" />
                                <span class="color333 mr-1 ml-1 mx-md-8">-</span>
                                <b-form-input v-model.number="queryParams.maxPoints" type="number" class="w-lg-112 w-md-90 w-sm-90 w-xs-90 flex-fill" :placeholder="$t('maxNumber')" />
                            </div>
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="4" class="d-flex justify-content-end justify-content-lg-start align-items-start pt-24">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-md-16 px-lg-16" @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn px-md-16 px-lg-16 cancel-btn" @click="resetSearchBtn" variant="outline-primary">
                            {{ $t('reset') }}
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
                <template v-slot:head(check)="{ item }">
                    <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox v-model="tableChecked" :value="item.userId"></b-form-checkbox>
                </template>
                <!-- Column: User -->
                <template #cell(username)="data">
                    <b-media vertical-align="center" style="align-items: center">
                        <template #aside>
                            <b-avatar
                                size="32"
                                :src="data.item.headImg"
                                variant="light-primary"
                                :to="{
                                    name: 'apps-users-view',
                                    params: { id: data.item.userId }
                                }"
                            />
                        </template>
                        <b-link
                            :to="{
                                name: 'apps-users-view',
                                params: { id: data.item.userId }
                            }"
                            class="font-weight-bold d-block text-nowrap"
                        >
                            {{ data.item.username }}
                        </b-link>
                    </b-media>
                </template>
                <template #cell(sex)="{ item }">
                    <div style="min-width: 50px">
                        {{ sexType(item) }}
                    </div>
                </template>
                <template #cell(birthday)="{ item }">
                    <div style="min-width: 70px">
                        {{ birthdayFormat(item) }}
                    </div>
                </template>
                <template #cell(type)="{ item }">
                    {{ selectDictLabel(typeOPtions, item.type) }}
                </template>
                <template #cell(createTime)="data">
                    <div style="width: 70px">
                        {{ utc2currTime(data.item.createTime) }}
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
                <template #cell(actions)="data">
                    <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL">
                        <template #button-content>
                            <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body" />
                        </template>
                        <b-dropdown-item
                            :to="{
                                name: 'apps-users-view',
                                params: { id: data.item.userId }
                            }"
                        >
                            <feather-icon icon="FileTextIcon" />
                            <!--Details-->
                            <span class="align-middle ml-50">{{ $t('details') }}</span>
                        </b-dropdown-item>

                        <b-dropdown-item @click="handleEditUser(data.item.userId)">
                            <!-- params: { id: data.item.userId }, -->
                            <feather-icon icon="EditIcon" />
                            <span class="align-middle ml-50">{{ $t('edit') }}</span>
                        </b-dropdown-item>
                    </b-dropdown>
                </template>
            </b-table>

            <Pagination :tableData="tableData" :totalRows="totalUsers" @pagination="paginationFun" />

            <ImportUserPopup ref="ImportUserPopup"></ImportUserPopup>

            <UserAddModal ref="useraddModal"></UserAddModal>
            <UserEditModal ref="editCustomerModal" :updateId="updateId"></UserEditModal>
        </div>
    </div>
</template>

<script>
import ImportUserPopup from '@/views/apps/user/users-list/components/ImportUserPopup.vue';
import UserAddModal from '../users-add/UsersAdd.vue';
import UserEditModal from '../users-edit/UsersEdit.vue';
import { getCustomerList, user_export } from '@/api/modules/customer';
import UsersListFilters from './UsersListFilters.vue';
import UserListAddNew from './UserListAddNew.vue';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { tableCheck } from '@/mixins/tableCheck';
import { formatAMPM, getDateTimeZone } from '@/utils/time';

export default {
    components: {
        UsersListFilters,
        UserListAddNew,
        ImportUserPopup,
        UserAddModal,
        UserEditModal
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
            queryParams: {
                isOpenSms: this.$t('all'),
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                },
                info: '',
                mixPoints: '',
                maxPoints: ''
            },
            firstdatePicker: [],
            lastdatePicker: [],
            totalUsers: 0,
            tableData: [],
            type: '',
            typeOPtions: [
                { label: this.$t('commomCust'), value: 1 },
                { label: this.$t('registerMember'), value: 2 }
            ],
            tableChecked: [],
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                //Name
                { key: 'username', label: this.$t('userName'), sortable: true },
                //Mobile
                { key: 'sex', label: this.$t('gender') },
                { key: 'birthday', label: this.$t('birthday') },
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'type', label: this.$t('customerType') },
                { key: 'email', label: this.$t('email') },
                { key: 'totalPoints', label: this.$t('integral'), sortable: true },
                //Visit Nums
                { key: 'orderNum', label: this.$t('orderNums'), sortable: false },
                { key: 'createTime', label: this.$t('registrationTime'), sortable: false },
                //First Active Time
                { key: 'firstOrderTime', label: this.$t('firstTimeofOrder'), sortable: false },
                //Last Active Time
                { key: 'lastOrderTime', label: this.$t('latelyTimeofOrder'), sortable: false },
                //actions
                { key: 'actions', label: this.$t('actions') }
            ],

            updateId: null,
            //排序类型
            sortBy: 'username',
            //默认降序
            sortDesc: true,
            orderType: 3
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
                return getDateTimeZone(this.firstdatePicker[0]?.getTime());
            }
            return '';
        },
        firstActEnd() {
            if (this.firstdatePicker?.length) {
                return getDateTimeZone(this.firstdatePicker[1]?.getTime());
            }
            return '';
        },
        lastActStart() {
            if (this.lastdatePicker?.length) {
                return getDateTimeZone(this.lastdatePicker[0]?.getTime());
            }
            return '';
        },
        lastActEnd() {
            if (this.lastdatePicker?.length) {
                return getDateTimeZone(this.lastdatePicker[1]?.getTime());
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
                firstActBegin: this.firstActStart,
                firstActEnd: this.firstActEnd,
                lastActBegin: this.lastActStart,
                lastActEnd: this.lastActEnd,
                merchantId: this.merchantDetail?.merchantId,
                info: this.queryParams.info,
                isOpenSms,
                maxPoints: this.queryParams.maxPoints,
                mixPoints: this.queryParams.mixPoints,
                orderType: this.orderType,
                type: this.userType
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
        this.getCustomerList();
        this.$bus.$on('customerList', this.getCustomerList);
    },
    beforeDestroy() {
        this.$bus.$off('customerList');
    },
    methods: {
        utc2currTime(timestr) {
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? timestr : Date(timestr.replace(/-/g, '/')).getTime();
            return formatAMPM(date, 'MM/dd/yyyy hh:mm AM/PM');
            // return (timestr) => {
            //     if (!timestr) return ''
            //     const date =
            //         typeof timestr === 'number'
            //             ? timestr
            //             : new Date(timestr.replace(/-/g, '/')).getTime()
            //     const { timeZone } = this.$store.state.user
            //     return new Intl.DateTimeFormat('en-US', {
            //         dateStyle: 'short',
            //         timeStyle: 'short',
            //     }).format(new Date(date + timeZone * 60 * 60 * 1000))
            // }
        },
        getCustomerList() {
            getCustomerList({
                ...this.listParams,
                pageVO: this.queryParams.pageVO
            }).then((res) => {
                this.totalUsers = res.total;
                this.tableData = res.list;
            });
        },
        //群发消息
        groupMsgBtn() {
            this.$router.push({
                path: '/apps/users/group'
            });
        },
        queryList() {
            this.getCustomerList();
        },
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [val.beginDate, val.endDate];
            }
        },
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate();

            (this.firstdatePicker = []),
                (this.lastdatePicker = []),
                (this.type = null),
                (this.queryParams = {
                    isOpenSms: this.$t('all'),
                    merchantId: this.$store.state.user.userInfo.merchantId,
                    pageVO: {
                        pageNum: 1,
                        pageSize: 10
                    },
                    info: '',
                    mixPoints: '',
                    maxPoints: ''
                });
            this.getCustomerList();
        },
        checkboxChangeFun() {},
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
        handleEditUser(id) {
            this.updateId = id;
            this.$refs.editCustomerModal.getCustomerDetail(id);
            this.$refs.editCustomerModal.visible = true;
        },
        sexType(item) {
            return item.sex ? (item.sex == 1 ? this.$t('maleAbbreviation') : item.sex == 2 ? this.$t('femaleAbbreviation') : '') : '';
        },
        birthdayFormat(item) {
            return formatAMPM(item.birthday, 'MM/dd/yyyy');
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
