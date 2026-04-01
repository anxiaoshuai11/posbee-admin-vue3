<template>
    <div>
        <!-- Table Container Card -->
        <b-row>
            <b-col cols="12" xl="8" lg="12" class="mb-2">
                <b-card no-body class="mb-0">
                    <div class="m-2">
                        <!-- Table Top -->
                        <b-row>
                            <!-- Per Page -->
                            <b-col cols="12" md="6" sm="12" class="d-flex align-items-center justify-content-start mb-1 mb-md-0">
                                <label>Show</label>
                                <v-select v-model="queryParams.pageVO.pageSize" :options="[10, 25, 50, 100]" :clearable="false" class="per-page-selector d-inline-block mx-50" />
                                <label>entries</label>
                            </b-col>

                            <!-- Search -->
                            <b-col cols="12" md="6">
                                <div class="d-flex align-items-center justify-content-end">
                                    <b-button-group>
                                        <b-button :variant="isToday ? 'primary' : 'outline-primary'" @click="isToday = true">Today</b-button>
                                        <b-button :variant="!isToday ? 'primary' : 'outline-primary'" @click="isToday = false">History</b-button>
                                    </b-button-group>
                                </div>
                            </b-col>
                        </b-row>
                    </div>

                    <b-table ref="refUserListTable" class="position-relative" :items="list" responsive :fields="tableColumns" primary-key="id" show-empty :empty-text="$t('tableNoData')">
                        <template #cell(checkInTime)="data">
                            {{ utc2currTime(data.item.checkInTime) }}
                        </template>

                        <template #cell(finishTime)="data">
                            {{ utc2currTime(data.item.finishTime) }}
                        </template>
                    </b-table>
                    <div class="mx-2 mb-2">
                        <b-row>
                            <b-col cols="12" sm="6" class="d-flex align-items-center justify-content-center justify-content-sm-start">
                                <span class="text-muted">Showing {{ dataMeta.from }} to {{ dataMeta.to }} of {{ dataMeta.of }} entries</span>
                            </b-col>
                            <!-- Pagination -->
                            <b-col cols="12" sm="6" class="d-flex align-items-center justify-content-center justify-content-sm-end">
                                <b-pagination
                                    v-model="queryParams.pageVO.pageNum"
                                    :total-rows="total"
                                    :per-page="queryParams.pageVO.pageSize"
                                    first-number
                                    last-number
                                    class="mb-0 mt-1 mt-sm-0"
                                    prev-class="prev-item"
                                    next-class="next-item"
                                >
                                    <template #prev-text>
                                        <feather-icon icon="ChevronLeftIcon" size="18" />
                                    </template>
                                    <template #next-text>
                                        <feather-icon icon="ChevronRightIcon" size="18" />
                                    </template>
                                </b-pagination>
                            </b-col>
                        </b-row>
                    </div>
                </b-card>
            </b-col>
            <b-col cols="12" xl="4" lg="12">
                <b-card>
                    <div class="d-flex mb-1">
                        <feather-icon icon="CodesandboxIcon" size="19" />
                        <h4 class="mb-0 ml-50">Checkin QR Code</h4>
                    </div>
                    <canvas id="checkin-qrcode" style="width: 150px; height: 150px"></canvas>
                    <div class="d-flex mb-1 mt-2">
                        <feather-icon icon="CodeIcon" size="19" />
                        <h4 class="mb-0 ml-50">Checkin Link</h4>
                    </div>
                    <!-- v-clipboard:copy="checkInUrl" v-clipboard:success="onCopy" -->
                    <b-link @click="openCheckInUrl">
                        {{ checkInUrl }}
                    </b-link>
                </b-card>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import { get_checkin_history, get_checkin_today } from '@/api/modules/checkin';
import { get_merchant_detail } from '@/api/modules/merchant';

import { BCard, BRow, BButtonGroup, BCol, BFormInput, BButton, BTable, BMedia, BAvatar, BLink, BBadge, BDropdown, BDropdownItem, BPagination } from 'bootstrap-vue';
import QRCode from 'qrcode';

import vSelect from 'vue-select';
import store from '@/store';
import { ref, onUnmounted } from '@vue/composition-api';
import { avatarText } from '@core/utils/filter';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';

export default {
    components: {
        BCard,
        BRow,
        BCol,
        BButtonGroup,
        BFormInput,
        BButton,
        BTable,
        BMedia,
        BAvatar,
        BLink,
        BBadge,
        BDropdown,
        BDropdownItem,
        BPagination,

        vSelect
    },
    data() {
        return {
            queryParams: {
                merchantId: this.$store.state.user.userInfo.merchantId,
                pageVO: {
                    pageNum: 1,
                    pageSize: 10
                }
            },
            total: 0,
            list: [],
            isToday: true,
            tableColumns: [
                { key: 'userName', label: this.$t('userName') },
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'checkInTime', label: this.$t('signInTime') },
                {
                    key: 'finishTime',
                    label: 'Finish Time'
                },
                {
                    key: 'money',
                    label: 'Amount'
                }
            ],
            checkInUrl: '',
            qrcode: null
        };
    },
    computed: {
        utc2currTime() {
            return (timestr) => {
                if (!timestr) return '';
                const date = typeof timestr === 'number' ? timestr : new Date(timestr.replace(/-/g, '/')).getTime();
                const { timeZone } = this.$store.state.user;
                return new Intl.DateTimeFormat('en-US', {
                    dateStyle: 'short',
                    timeStyle: 'short'
                }).format(new Date(date + timeZone * 60 * 60 * 1000));
            };
        },
        pageSize() {
            return this.queryParams.pageVO.pageSize;
        },
        pageNum() {
            return this.queryParams.pageVO.pageNum;
        },
        dataMeta() {
            const localItemsCount = this.list.length;
            return {
                from: this.queryParams.pageVO.pageSize * (this.queryParams.pageVO.pageNum - 1) + (localItemsCount ? 1 : 0),
                to: this.queryParams.pageVO.pageSize * (this.queryParams.pageVO.pageNum - 1) + localItemsCount,
                of: this.total
            };
        }
    },
    watch: {
        isToday() {
            this.queryParams.pageVO.pageNum = 1;
            this.getCheckinList();
        },
        isOpenSms() {
            this.getCheckinList();
        },
        pageNum() {
            this.getCheckinList();
        },
        pageSize() {
            this.getCheckinList();
        },
        checkInUrl() {
            this.$nextTick(() => {
                this.generateQRCode();
            });
        }
    },
    mounted() {
        this.getCheckinList();
        this.getMerchantDetail();
    },
    methods: {
        openCheckInUrl() {
            window.open(this.checkInUrl, '_blank');
        },
        async generateQRCode() {
            if (!this.checkInUrl || this.qrcode) return;
            const qrcodeCanvas = document.getElementById('checkin-qrcode');
            if (!qrcodeCanvas) return;

            try {
                await QRCode.toCanvas(qrcodeCanvas, this.checkInUrl, {
                    width: 150,
                    margin: 0,
                    color: {
                        dark: '#000000',
                        light: '#ffffff'
                    }
                });
                this.qrcode = true;
            } catch (error) {
                console.error('生成二维码失败:', error);
            }
        },
        getMerchantDetail() {
            get_merchant_detail(this.queryParams).then((res) => {
                this.checkInUrl = `https://checkin.posbee.app/#/c/${res.mid}`;
            });
        },
        onCopy() {
            this.$toast(
                {
                    component: ToastificationContent,
                    props: {
                        title: 'Success',
                        icon: 'InfoIcon',
                        text: 'Checkin Link is Copied to Clipboard',
                        variant: 'success'
                    }
                },
                {
                    position: 'top-center'
                }
            );
        },
        getCheckinList() {
            const d1 = new Date();
            if (this.isToday) {
                get_checkin_today({
                    ...this.queryParams,
                    startTime: new Date(d1.getFullYear(), d1.getMonth(), d1.getDate(), 0, 0, 0).getTime(),
                    endTime: new Date(d1.getFullYear(), d1.getMonth(), d1.getDate(), 23, 59, 59).getTime()
                }).then((res) => {
                    this.total = res.total || res.checkInListIPage.total;
                    this.list = res.records || res.checkInListIPage.records;
                });
            } else {
                get_checkin_history({
                    ...this.queryParams,
                    startTime: new Date(d1.getFullYear(), d1.getMonth(), d1.getDate(), 0, 0, 0).getTime(),
                    endTime: new Date(d1.getFullYear(), d1.getMonth(), d1.getDate(), 23, 59, 59).getTime()
                }).then((res) => {
                    this.total = res.total;
                    this.list = res.records;
                });
            }
        }
    }
    // setup() {
    //   const USER_APP_STORE_MODULE_NAME = 'app-user'

    //   // Register module
    //   if (!store.hasModule(USER_APP_STORE_MODULE_NAME)) {
    //     store.registerModule(USER_APP_STORE_MODULE_NAME, userStoreModule)
    //   }

    //   // UnRegister on leave
    //   onUnmounted(() => {
    //     if (store.hasModule(USER_APP_STORE_MODULE_NAME)) {
    //       store.unregisterModule(USER_APP_STORE_MODULE_NAME)
    //     }
    //   })

    //   const isAddNewUserSidebarActive = ref(false)

    //   const roleOptions = [
    //     { label: 'Admin', value: 'admin' },
    //     { label: 'Author', value: 'author' },
    //     { label: 'Editor', value: 'editor' },
    //     { label: 'Maintainer', value: 'maintainer' },
    //     { label: 'Subscriber', value: 'subscriber' },
    //   ]

    //   const planOptions = [
    //     { label: 'Basic', value: 'basic' },
    //     { label: 'Company', value: 'company' },
    //     { label: 'Enterprise', value: 'enterprise' },
    //     { label: 'Team', value: 'team' },
    //   ]

    //   const statusOptions = [
    //     { label: 'Pending', value: 'pending' },
    //     { label: 'Active', value: 'active' },
    //     { label: 'Inactive', value: 'inactive' },
    //   ]

    //   const {
    //     fetchUsers,
    //     tableColumns,
    //     perPage,
    //     currentPage,
    //     totalUsers,
    //     dataMeta,
    //     perPageOptions,
    //     searchQuery,
    //     sortBy,
    //     isSortDirDesc,
    //     refUserListTable,
    //     refetchData,

    //     // UI
    //     resolveUserRoleVariant,
    //     resolveUserRoleIcon,
    //     resolveUserStatusVariant,

    //     // Extra Filters
    //     roleFilter,
    //     planFilter,
    //     statusFilter,
    //   } = useUsersList()

    //   return {
    //     // Sidebar
    //     isAddNewUserSidebarActive,

    //     fetchUsers,
    //     tableColumns,
    //     perPage,
    //     currentPage,
    //     totalUsers,
    //     dataMeta,
    //     perPageOptions,
    //     searchQuery,
    //     sortBy,
    //     isSortDirDesc,
    //     refUserListTable,
    //     refetchData,

    //     // Filter
    //     avatarText,

    //     // UI
    //     resolveUserRoleVariant,
    //     resolveUserRoleIcon,
    //     resolveUserStatusVariant,

    //     roleOptions,
    //     planOptions,
    //     statusOptions,

    //     // Extra Filters
    //     roleFilter,
    //     planFilter,
    //     statusFilter,
    //   }
    // },
};
</script>

<style lang="scss" scoped>
.per-page-selector {
    min-width: 100px;
}
</style>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>
