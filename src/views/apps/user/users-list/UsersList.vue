<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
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

                <b-dropdown id="dropdown-1" :text="$t('batchActions')" variant="primary" class="m-md-2">
                    <b-dropdown-item @click="$refs.ImportUserPopup.visible = true">{{ $t('import') }}</b-dropdown-item>
                    <b-dropdown-item @click="exportFun">{{ $t('export') }}</b-dropdown-item>
                </b-dropdown>
            </div>
        </div>


        <!-- search form -->
        <b-form class="px-40 pt-40">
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
                        <v-select v-model="type" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                            :options="typeOPtions" :clearable="false" :placeholder="$t('customerType')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--首次活跃时间-->
                    <b-form-group :label="$t('firstActiveTime')" label-for="input-default" class="xs-dis-none">
                        <el-date-picker class="w-100" v-model="firstdatePicker" type="datetimerange" align="right"
                            :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A" :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col cols="12" md="4">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--最近活跃时间-->
                    <b-form-group :label="$t('lastActiveTime')" label-for="input-default" class="xs-dis-none">
                        <el-date-picker class="w-100" v-model="lastdatePicker" type="datetimerange" align="right"
                            :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A" :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                </b-col>

                <b-col class="d-flex align-items-center flex-wrap">
                    <!-- 积分 -->
                    <b-form-group :label="$t('integral')" label-for="input-default" class="xs-dis-none">
                        <div class="d-flex align-items-center mt-xs-12">
                            <b-form-input v-model.number="queryParams.mixPoints" type="number"
                                class="w-lg-112 w-md-112 w-sm-112 w-xs-94" :placeholder="$t('minNumber')" />
                            <span class="color333 mr-1 ml-1">-</span>
                            <b-form-input v-model.number="queryParams.maxPoints" type="number"
                                class="w-lg-112 w-md-112 w-sm-112 w-xs-94" :placeholder="$t('maxNumber')" />
                        </div>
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

        <b-table ref="refUserListTable" class="position-relative" :items="tableData" responsive :fields="tableColumns"
            primary-key="id" show-empty :empty-text="$t('tableNoData')">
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
                        <b-avatar size="32" :src="data.item.headImg" variant="light-primary" :to="{
                            name: 'apps-users-view',
                            params: { id: data.item.userId },
                        }" />
                    </template>
                    <b-link :to="{
                        name: 'apps-users-view',
                        params: { id: data.item.userId },
                    }" class="font-weight-bold d-block text-nowrap">
                        {{ data.item.username }}
                    </b-link>
                </b-media>
            </template>
            <template #cell(type)="{ item }">
                {{ selectDictLabel(typeOPtions, item.type) }}
            </template>
            <template #cell(firstActive)="data">
                {{ utc2currTime(data.item.firstActive) }}
            </template>

            <template #cell(lastActive)="data">
                {{ utc2currTime(data.item.lastActive) }}
            </template>

            <!-- Column: Actions -->
            <template #cell(actions)="data">
                <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL">
                    <template #button-content>
                        <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body" />
                    </template>
                    <b-dropdown-item :to="{
                        name: 'apps-users-view',
                        params: { id: data.item.userId }
                    }">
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
</template>

<script>
import ImportUserPopup from '@/views/apps/user/users-list/components/ImportUserPopup.vue'
import UserAddModal from "../users-add/UsersAdd.vue"
import UserEditModal from "../users-edit/UsersEdit.vue"
import {
    getCustomerList,
    user_export
} from '@/api/modules/customer'
import UsersListFilters from './UsersListFilters.vue'
import UserListAddNew from './UserListAddNew.vue'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import { tableCheck } from '@/mixins/tableCheck'
import { formatAMPM } from '@/utils/time'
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
        this.smsOptions = [this.$t('all'), this.$t('Yes'), this.$t('No')]
        return {
            queryParams: {
                isOpenSms: this.$t('all'),
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10,
                },
                info: '',
                mixPoints:'',
                maxPoints:''
            },
            type: '',
            firstdatePicker: [],
            lastdatePicker: [],
            totalUsers: 0,
            tableData: [],
            tableChecked: [],
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                //Name
                { key: 'username', label: this.$t('userName'), sortable: true },
                //Mobile
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'type', label: this.$t('customerType') },
                { key: 'email', label: this.$t('email') },
                { key: 'totalPoints', label: this.$t('integral') },
                //Visit Nums
                { key: 'visitNum', label: this.$t('activeNums') },
                //First Active Time
                { key: 'firstActive', label: this.$t('firstActiveTime'), },
                //Last Active Time
                { key: 'lastActive', label: this.$t('lastActiveTime'), },
                //actions
                { key: 'actions', label: this.$t('actions'), },
            ],
            typeOPtions: [
                { label: this.$t('commomCust'), value: 1 },
                { label: this.$t('registerMember'), value: 2 },
            ],
            updateId: null,
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        isOpenSms() {
            return this.queryParams.isOpenSms
        },
        dataMeta() {
            const localItemsCount = this.tableData?.length
            return {
                from:
                    this.queryParams.pageVO.pageSize *
                    (this.queryParams.pageVO.pageNum - 1) +
                    (localItemsCount ? 1 : 0),
                to:
                    this.queryParams.pageVO.pageSize *
                    (this.queryParams.pageVO.pageNum - 1) +
                    localItemsCount,
                of: this.totalUsers,
            }
        },
        firstActStart() {
            if (this.firstdatePicker?.length) {
                return this.firstdatePicker[0]?.getTime()
            }
            return ''
        },
        firstActEnd() {
            if (this.firstdatePicker?.length) {
                return this.firstdatePicker[1]?.getTime()
            }
            return ''
        },
        lastActStart() {
            if (this.lastdatePicker?.length) {
                return this.lastdatePicker[0]?.getTime()
            }
            return ''
        },
        lastActEnd() {
            if (this.lastdatePicker?.length) {
                return this.lastdatePicker[1]?.getTime()
            }
            return ''
        },
        userType() {
            let obj = this.typeOPtions.find(item => item.label === this.type?.label)
            return obj?.value || ''
        },
        listParams() {
            const { queryParams } = this
            let isOpenSms = 2
            if (queryParams.isOpenSms == this.$t('Yes')) {
                //Yes
                isOpenSms = 1
            } else if (queryParams.isOpenSms == this.$t('No')) {
                //No
                isOpenSms = 0
            }
            return {
                firstActBegin: this.firstActStart,
                firstActEnd: this.firstActEnd,
                lastActBegin: this.lastActStart,
                lastActEnd: this.lastActEnd,
                type: this.userType,
                merchantId: this.merchantDetail.merchantId,
                info: this.queryParams.info,
                isOpenSms,
                maxPoints: this.queryParams.maxPoints,
                mixPoints: this.queryParams.mixPoints
            }
        },
    },
    watch: {
        isOpenSms() {
            this.getCustomerList()
        },
    },
    mounted() {
        this.getCustomerList()
    },
    methods: {
        utc2currTime(timestr) {
            if (!timestr) return ''
            const date = typeof timestr === 'number' ? timestr : Date(timestr.replace(/-/g, '/')).getTime()
            return formatAMPM(date, 'MM/dd/yyyy hh:mm AM/PM')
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
                this.totalUsers = res.total
                this.tableData = res.list
                this.tableData.map(el => {
                    el.headImg ? el.headImg = JSON.parse(el.headImg)[0].url : el.headImg = ''
                })
            })
        },
        //群发消息
        groupMsgBtn() {
            this.$router.push({
                path: '/apps/users/group'
            })
        },
        queryList() {
            this.getCustomerList()
        },
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [
                    val.beginDate,
                    val.endDate
                ]
            }
        },
        resetSearchBtn() {
            this.$refs['MobileDatePicker'].clearDate()
            this.firstdatePicker = [],
                this.lastdatePicker = [],
                this.type = null,
                this.queryParams = {
                    isOpenSms: this.$t('all'),
                    merchantId: this.$store.state.user.userInfo.merchantId,
                    pageVO: {
                        pageNum: 1,
                        pageSize: 10,
                    },
                    info: '',
                    mixPoints:'',
                    maxPoints:''
                }
            this.getCustomerList()
        },
        checkboxChangeFun() {
        },
        paginationFun(val) {
            this.isCheckAll = false
            this.tableChecked = []
            this.queryParams.pageVO = val
            this.getCustomerList()
        },
        exportFun() {
            user_export({
                ...this.listParams,
                //导出符合条件的所有数据
                isOpenSms: 2
            }).then(response => {
                exportFileFun(response, 'Customer.xlsx')
            })
        },
        handleEditUser(id) {
            this.updateId = id
            this.$refs.editCustomerModal.getCustomerDetail(id)
            this.$refs.editCustomerModal.visible = true
        }
    },
}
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
