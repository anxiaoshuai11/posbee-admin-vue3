<template>
    <div class="w-100">
        <SubTitle :title="$t('userDetail')"></SubTitle>
        <div class="default-card px-40 pb-40 pt-20 mt-1">
            <b-row class="mt-1">
                <b-col cols="12" xl="12">
                    <div class="d-flex justify-content-start">
                        <PUpload :limit="1" :fileList.sync="userData.headImg" cropper autoUpload @autoUpload="handleAutoLoad" />
                        <div class="d-flex flex-column ml-3">
                            <div class="mb-1">
                                <h4 class="mb-1 font-weight-bolder">
                                    {{ userData.username }}
                                </h4>
                                <span class="card-text text-muted">{{ userData.mobile }}</span>
                            </div>
                            <div class="d-flex flex-wrap">
                                <!-- :to="{ name: 'apps-users-edit', params: { id: userData.userId } }" -->
                                <b-button variant="primary" size="sm" @click="handleEditUser(userData.userId)">
                                    {{ $t('edit') }}
                                </b-button>

                                <!-- <b-button variant="outline-success" class="ml-1" @click="startChat">
                                    {{ $t('chat') }}  本期不要
                                </b-button> -->
                            </div>
                        </div>
                    </div>
                    <hr class="invoice-spacing mt-lg-40 mt-md-24 mb-lg-40 mb-md-24" />
                </b-col>
            </b-row>
            <b-row>
                <b-col cols="12" xl="3" md="4" lg="6">
                    <table class="mt-2 mt-xl-0 w-100 usertable">
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('email') }}</span>
                            </th>
                            <td class="pb-50">
                                {{ userData.email }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('gender') }}</span>
                            </th>
                            <td class="pb-50 text-capitalize">
                                {{ userData.sex ? (userData.sex == 1 ? $t('maleAbbreviation') : userData.sex == 2 ? $t('femaleAbbreviation') : '') : '' }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('birthday') }}</span>
                            </th>
                            <td class="pb-50 text-capitalize">
                                {{ userData.birthday }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('tags') }}</span>
                            </th>
                            <td class="pb-50">
                                <b-badge v-for="(item, index) in userData.userTagVOList" :key="index" :style="`background-color:${item.color}`" class="mr-1">
                                    {{ item.tag }}
                                </b-badge>
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('SMSOpen') }}</span>
                            </th>
                            <td class="pb-50">
                                {{ userData.smsOpen === 1 ? $t('Yes') : $t('No') }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('orderNums') }}</span>
                            </th>
                            <td class="pb-50">
                                {{ userData.orderNum }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('registrationTime') }}</span>
                            </th>
                            <td class="pb-50 text-capitalize">
                                {{ utc2currTime(userData.createTime) }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('firstTimeofOrder') }}</span>
                            </th>
                            <td class="pb-50 text-capitalize">
                                {{ utc2currTime(userData.firstOrderTime) }}
                            </td>
                        </tr>
                        <tr>
                            <th class="pb-50">
                                <span class="font-weight-bolder">{{ $t('latelyTimeofOrder') }}</span>
                            </th>
                            <td class="pb-50 text-capitalize">
                                {{ utc2currTime(userData.lastOrderTime) }}
                            </td>
                        </tr>
                    </table>
                </b-col>
            </b-row>
            <hr class="invoice-spacing mt-lg-40 mt-md-24 mb-lg-40 mb-md-24" />
            <b-row>
                <b-col cols="12" lg="1">
                    <div>{{ $t('ordering') }}</div>
                </b-col>
                <b-col cols="12" lg="1">
                    <b-link :to="{ name: 'order-list', params: { mobile: userData.mobile } }">
                        <div class="color695AFF">{{ $t('lookOrder') }}</div>
                    </b-link>
                </b-col>
            </b-row>
            <div v-show="tableVisible">
                <b-table class="visit-times-table" striped hover :fields="tableColumns" :items="tableData" primary-key="id" show-empty :empty-text="$t('tableNoData')"></b-table>
                <!-- Pagination -->
                <Pagination :tableData="tableData" :totalRows="total" @pagination="getVisitTimeListAjax" />
            </div>
        </div>

        <UserEditModal ref="editCustomerModal" :updateId="updateId"></UserEditModal>
    </div>
</template>

<script>
import UserEditModal from '../users-edit/UsersEdit.vue';
import { avatarText } from '@core/utils/filter';
import useUsersList from '../users-list/useUsersList';
import { mapState, mapActions } from 'vuex';
import { updateUserAvatar } from '@/api/modules/customer';
import { formatAMPM } from '@/utils/time';
export default {
    components: {
        UserEditModal
    },
    props: {
        userData: {
            type: Object,
            required: true
        },
        categoryArr: {
            type: Array,
            required: true,
            default: () => []
        }
    },
    computed: {
        ...mapState('user', ['visitTimeObj', 'merchantDetail']),
        tableData() {
            return this.visitTimeObj?.list || [];
        },
        total() {
            return this.visitTimeObj?.total || 0;
        }
    },
    methods: {
        ...mapActions('user', ['getVisitTimeList']),
        //显示visit Times列表
        getVisitTimeListAjax(val = {}) {
            let pagination = val || { pageNum: 1, pageSize: 5 };
            const { userInfo } = this.$store.state.user;
            this.getVisitTimeList({
                ...pagination,
                userId: this.userData.id,
                merchantId: userInfo.merchantId
            }).then(() => {
                this.tableVisible = true;
            });
        },
        handleEditUser(id) {
            this.updateId = id;
            this.$refs.editCustomerModal.getCustomerDetail(id);
            this.$refs.editCustomerModal.visible = true;
        },
        handleAutoLoad(val) {
            let data = {
                headImg: this.userData.headImg[0].url,
                merchantId: this.merchantDetail.merchantId,
                userId: this.userData.id
            };
            updateUserAvatar(data).then((res) => {
                this.$message.success();
            });
        },
        utc2currTime(timestr) {
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? Number(timestr) : Date(timestr.replace(/-/g, '/')).getTime();
            return formatAMPM(date, 'MM/dd/yyyy hh:mm AM/PM');
            // return (timestr) => {
            //     if (!timestr) return ''
            //     const date =
            //         typeof timestr === 'number'
            //             ? timestr
            //             : new Date(timestr.replace(/-/g, '/')).getTime()
            //     const { timeZone } = this.$store.state.user
            //     return new Intl.DateTimeFormat('en-US', {
            //         dateStyle: 'medium',
            //     }).format(new Date(date + timeZone * 60 * 60 * 1000))
            // }
        }
        // selectLable(tag, data) { 根据id返回name
        //         for (let i = 0; i < data.length; i++) {
        //             if (data[i].tagId == tag) {
        //                 return data[i].tagName
        //             } else if (data[i].tagList && data[i].tagList.length > 0) {
        //                 let dd = this.selectLable(tag, data[i].tagList)
        //                 if (dd) {
        //                     return dd
        //                 }
        //             }
        //         }
        // }

        // startChat() {   //聊天跳转  本期不需要
        //     const contact = {
        //         content: '',
        //         createTime: '',
        //         headImg: '',
        //         merchantId: this.$store.state.user.userInfo.merchantId,
        //         unRead: 0,
        //         userId: this.userData.id,
        //         userMobile: this.userData.mobile,
        //         username: this.userData.username,
        //     }
        //     const { contacts } = this.$store.state.im
        //     if (!contacts.some((x) => x.userId == contact.userId)) {
        //         this.$store.commit('im/UPDATE_CONTACTS', [contact, ...contacts])
        //     }
        //     this.$store.commit('im/UPDATE_CURR_CONTACT', contact.userId)
        //     this.$router.push({ name: 'apps-chat' })
        // },
    },
    setup() {
        const { resolveUserRoleVariant } = useUsersList();
        return {
            avatarText,
            resolveUserRoleVariant,
            //是否显示table
            tableVisible: false,
            tableColumns: [],
            updateId: null
        };
    },
    mounted() {
        this.tableColumns = [
            //email
            { key: 'email', label: this.$t('email') },
            //isopensms
            { key: 'smsOpen', label: this.$t('SMSOpen') },
            //Birthday
            { key: 'birthday', label: this.$t('birthday') },
            //Mobile
            { key: 'mobile', label: this.$t('mobile') },
            //Start Time
            { key: 'startTime', label: this.$t('startTime') },
            // 活跃次数
            { key: 'visitNum', label: this.$t('activeNums') }
        ];
    }
};
</script>

<style lang="scss" scoped>
.visit-times-table {
    margin-top: 20px;
}

.visit-times-btn:hover {
    background: rgba(121, 118, 134, 0.05);
}

.usertable {
    line-height: 2.5rem;
}

::v-deep .el-upload--picture-card {
    width: 104px !important;
    height: 104px !important;
    line-height: 104px !important;
}

::v-deep .el-upload-list--picture-card .el-upload-list__item {
    width: 104px !important;
    height: 104px !important;
}
</style>
