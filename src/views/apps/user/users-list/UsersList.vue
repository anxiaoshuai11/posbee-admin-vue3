<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle :title="$t('customerManagement')"></SubTitle>
            <div class="d-flex align-items-center justify-content-end">
                <!-- <b-form-input
                   v-model="searchQuery"
                   class="d-inline-block mr-1"
                   placeholder="Search..."
                 /> -->
                <!--群发消息-->
                <!-- <b-button class="mr-2" variant="primary" @click="groupMsgBtn">
                  <span class="text-nowrap">{{ $t('groupMessage') }}</span>
                </b-button> -->
                <b-link :to="{ name: 'apps-users-add' }">
                    <b-button variant="primary" @click="isAddNewUserSidebarActive = true">
                        <!--Add Customer-->
                        <span class="text-nowrap">{{ $t('addCustomer') }}</span>
                    </b-button>
                </b-link>
                <b-dropdown id="dropdown-1" :text="$t('batchActions')" variant="primary" class="m-md-2">
                    <b-dropdown-item @click="$refs.ImportUserPopup.visible = true">{{$t('import')}}</b-dropdown-item>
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
                        <b-form-input v-model="queryParams.info" :placeholder="$t('placeholder.nameAndMobile')"/>
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4">
                    <!--客户类型-->
                    <b-form-group :label="$t('customerType')" label-for="input-default">
                        <v-select
                            v-model="type"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="typeOPtions" :clearable="false"
                            :placeholder="$t('customerType')"
                        />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="4" md="4">
                    <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none"
                                      @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--提交时间-->
                    <b-form-group :label="$t('firstActiveTime')" label-for="input-default" class="xs-dis-none">
                        <!--开始日期 / 结束日期-->
                        <el-date-picker
                            v-model="firstdatePicker"
                            type="datetimerange"
                            align="right"
                            :start-placeholder="$t('startDate')"
                            :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A"
                            :default-time="['12:00:00', '08:00:00']">
                        </el-date-picker>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col class="d-flex align-items-center flex-wrap">
                    <MobileDatePicker
                        ref="MobileDatePicker"
                        class="lg-dis-none md-dis-none sm-dis-none"
                        @change="mobileDateChange">
                    </MobileDatePicker>
                    <!--提交时间-->
                    <b-form-group :label="$t('lastActiveTime')" label-for="input-default" class="xs-dis-none">
                        <!--开始日期 / 结束日期-->
                        <el-date-picker v-model="lastdatePicker" type="datetimerange" align="right"
                                        :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')"
                                        format="yyyy-MM-dd hh:mm:ss A"
                                        :default-time="['12:00:00', '08:00:00']">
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

        <b-table ref="refUserListTable" class="position-relative" :items="list" responsive :fields="tableColumns"
                 primary-key="id" show-empty :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <!-- Column: User -->
            <template #cell(username)="data">
                <b-media vertical-align="center" style="align-items: center">
                    <template #aside>
                        <b-avatar size="32" :src="data.item.avatar" variant="light-primary" :to="{
              name: 'apps-users-view',
              params: { id: data.item.userId },
            }"/>
                    </template>
                    <b-link :to="{
            name: 'apps-users-view',
            params: { id: data.item.userId },
          }" class="font-weight-bold d-block text-nowrap">
                        {{ data.item.username }}
                    </b-link>
                    <!-- <small class="text-muted">@{{ data.item.username }}</small> -->
                </b-media>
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
                        <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body"/>
                    </template>
                    <b-dropdown-item :to="{
                        name: 'apps-users-view',
                        params: { id: data.item.userId },
                      }">
                        <feather-icon icon="FileTextIcon"/>
                        <!--Details-->
                        <span class="align-middle ml-50">{{ $t('details') }}</span>
                    </b-dropdown-item>

                    <b-dropdown-item :to="{
            name: 'apps-users-edit',
            params: { id: data.item.userId },
          }">
                        <feather-icon icon="EditIcon"/>
                        <!--Edit-->
                        <span class="align-middle ml-50">{{ $t('edit') }}</span>
                    </b-dropdown-item>

                    <!-- <b-dropdown-item>
                        <feather-icon icon="TrashIcon" />
                        <span class="align-middle ml-50">Delete</span>
                      </b-dropdown-item> -->
                </b-dropdown>
            </template>
        </b-table>
        <div class="mx-2 mb-2">
            <b-row>
                <b-col cols="12" sm="6"
                       class="d-flex align-items-center justify-content-center justify-content-sm-start">
                    <!--Showing xxx to xxx of xx entries-->
                    <!--<span class="text-muted">Showing {{ dataMeta.from }} to {{ dataMeta.to }} of
                        {{ dataMeta.of }} entries</span
                      >-->
                </b-col>
                <!-- Pagination -->
                <!-- <b-col cols="12" sm="6" class="d-flex align-items-center justify-content-center justify-content-sm-end">
                  <b-pagination v-model="queryParams.pageVO.pageNum" :total-rows="totalUsers"
                    :per-page="queryParams.pageVO.pageSize" first-number last-number class="mb-0 mt-1 mt-sm-0"
                    prev-class="prev-item" next-class="next-item">
                    <template #prev-text>
                      <feather-icon icon="ChevronLeftIcon" size="18" />
                    </template>
                    <template #next-text>
                      <feather-icon icon="ChevronRightIcon" size="18" />
                    </template>
                  </b-pagination>
                </b-col> -->

            </b-row>
        </div>
        <Pagination :tableData="list" :totalRows="totalUsers" @pagination="paginationFun"/>


        <ImportUserPopup ref="ImportUserPopup"></ImportUserPopup>
        <!-- <div class="m-2">
         <b-row>

           <b-col cols="12" md="3" sm="12" class="d-flex align-items-center justify-content-start mb-1 mb-md-0">

             <label>{{ $t('show') }}</label>
             <v-select v-model="queryParams.pageVO.pageSize" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
               :options="[10, 25, 50, 100]" :clearable="false" class="per-page-selector d-inline-block mx-50" />

             <label>{{ $t('entries') }}</label>
           </b-col>
           <b-col cols="12" md="3" sm="12" class="d-flex align-items-center justify-content-start mb-1 mb-md-0">

             <label>{{ $t('SMSOpen') }}</label>
             <v-select v-model="queryParams.isOpenSms" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
               :options="smsOptions" :clearable="false" class="per-page-selector d-inline-block" />
           </b-col>

         </b-row>
       </div> -->
    </div>
</template>

<script>
    import ImportUserPopup from '@/views/apps/user/users-list/components/ImportUserPopup.vue'
    import {
        getCustomerList,
        user_export
    } from '@/api/modules/customer'
    import vSelect from 'vue-select'
    import {avatarText} from '@core/utils/filter'
    import UsersListFilters from './UsersListFilters.vue'
    import useUsersList from './useUsersList'
    import userStoreModule from '../userStoreModule'
    import UserListAddNew from './UserListAddNew.vue'
    import {mapState} from 'vuex'
    import {exportFileFun} from '@/utils/export'

    export default {
        components: {
            UsersListFilters,
            UserListAddNew,
            vSelect,
            ImportUserPopup
        },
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
                    info: ''
                },
                type: '',
                firstdatePicker: [],
                lastdatePicker: [],
                selectedArr: [],
                isCheckAll: false,
                totalUsers: 0,
                list: [],
                tableColumns: [
                    {key: 'check', label: '', width: '50px'},
                    //Name
                    {key: 'username', label: this.$t('userName'), sortable: true},
                    //Mobile
                    {key: 'mobile', label: this.$t('mobile')},
                    {key: 'type', label: this.$t('customerType')},
                    {key: 'emil', label: this.$t('email')},
                    {key: 'inter', label: this.$t('integral')},
                    //Visit Nums
                    {key: 'visitNum', label: this.$t('activeNums')},
                    //First Active Time
                    {key: 'firstActive', label: this.$t('firstActiveTime'),},
                    //Last Active Time
                    {key: 'lastActive', label: this.$t('lastActiveTime'),},
                    //actions
                    {key: 'actions', label: this.$t('actions'),},
                ],
                typeOPtions: [
                    {label: this.$t('commomCust'), value: 1},
                    {label: this.$t('registerMember'), value: 2},
                ]
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            utc2currTime() {
                return (timestr) => {
                    if (!timestr) return ''
                    const date =
                        typeof timestr === 'number'
                            ? timestr
                            : new Date(timestr.replace(/-/g, '/')).getTime()
                    const {timeZone} = this.$store.state.user
                    return new Intl.DateTimeFormat('en-US', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                    }).format(new Date(date + timeZone * 60 * 60 * 1000))
                }
            },
            isOpenSms() {
                return this.queryParams.isOpenSms
            },
            dataMeta() {
                const localItemsCount = this.list?.length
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
                let obj = this.typeOPtions.find(item => item.label === this.type.label)
                return obj?.value || ''
            },
            listParams() {
                const {queryParams} = this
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
                    isOpenSms
                }
            }
        },
        watch: {
            isOpenSms() {
                this.getCustomerList()
            }
        },
        mounted() {
            this.getCustomerList()
        },
        methods: {
            getCustomerList() {
                getCustomerList({
                    ...this.listParams,
                    pageVO: this.queryParams.pageVO
                }).then((res) => {
                    this.totalUsers = res.total
                    // this.list = res.records
                    this.list = res.list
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
                        info: ''
                    }
                this.getCustomerList()
            },
            checkAllChange() {
            },
            checkboxChangeFun() {
            },
            paginationFun(val) {
                this.pagination = val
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
