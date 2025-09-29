<template>
    <div class="w-100">
        <SubTitle :title="$t('userDetail')"></SubTitle>
        <div class="default-card px-40 pb-40 pt-20 mt-1">
            <b-row class="mt-1">
                <b-col cols="12" xl="12">
                    <div class="d-flex justify-content-start">
                        <PUpload :limit="1" :fileList.sync="userData.headImg" cropper autoUpload @autoUpload="handleAutoLoad" />
                        <div class="d-flex flex-column ml-3">
                            <h4 class="mb-8 fw-600 w-full">
                                {{ userData.username }}
                            </h4>
                            <div class="mb-16 card-text text-muted">{{ userData.mobile }}</div>
                            <div class="d-flex flex-wrap">
                                <!-- :to="{ name: 'apps-users-edit', params: { id: userData.userId } }" -->
                                <b-button variant="primary" size="sm" @click="handleEditUser">
                                    {{ $t('edit') }}
                                </b-button>

                                <!-- <b-button variant="outline-success" class="ml-1" @click="startChat">
                                    {{ $t('chat') }}  本期不要
                                </b-button> -->
                            </div>
                        </div>
                    </div>
                    <!-- <hr class="invoice-spacing mt-lg-40 mt-md-24 mb-lg-40 mb-md-24" /> -->
                </b-col>
            </b-row>
            <b-tabs v-model="tabIndex" class="mt-lg-40">
                <b-tab>
                    <template #title>
                        <span class="d-none d-sm-inline">{{ $t('customerInfo') }}</span>
                    </template>
                    <div class="mt-2 mt-xl-0 w-100 usertable">
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('email') }}</div>
                            <div class="ml-20">{{ userData.email }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('address') }}</div>
                            <div class="ml-20">{{ addressFormat() }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('remark') }}</div>
                            <div class="ml-20">{{ userData.note }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">Private Note</div>
                            <div class="ml-20">{{ userData.privateNote }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('gender') }}</div>
                            <div class="ml-20">{{ userData.sex ? (userData.sex == 1 ? $t('maleAbbreviation') : userData.sex == 2 ? $t('femaleAbbreviation') : $t('secrecy')) : $t('secrecy') }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('birthday') }}</div>
                            <div class="ml-20">{{ userData.birthday }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('bankCardNumber') }}</div>
                            <div class="ml-20">
                                <div v-for="(item, index) in userData.posOrganizationUserCardDetailVOList" :key="index">{{ item.cardType }} ****{{ item.cardLastNum }}</div>
                            </div>
                        </div>
                        <!-- <div class="pb-50">
                            <span class="font-weight-bolder">{{ $t('tags') }}</span>
                            <span class="ml-20">
                                <b-badge v-for="(item, index) in userData.userTagVOList" :key="index" :style="`background-color:${item.color}`" class="mr-1">
                                    {{ item.tag }}
                                </b-badge>
                            </span>
                        </div> -->
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('SMSOpen') }}</div>
                            <div class="ml-20">{{ userData.smsOpen === 1 ? $t('Yes') : $t('No') }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('orderNums') }}</div>
                            <div class="ml-20">{{ userData.orderNum }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('integral') }}</div>
                            <div class="ml-20">{{ userData.totalPoints }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('createdTime') }}</div>
                            <div class="ml-20">{{ utc2currTime(userData.createTime) }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('firstTimeofOrder') }}</div>
                            <div class="ml-20">{{ utc2currTime(userData.firstOrderTime) }}</div>
                        </div>
                        <div class="pb-50 d-flex">
                            <div class="font-weight-bolder">{{ $t('latelyTimeofOrder') }}</div>
                            <div class="ml-20">{{ utc2currTime(userData.lastOrderTime) }}</div>
                        </div>
                    </div>
                </b-tab>
                <b-tab>
                    <template #title>
                        <span class="d-none d-sm-inline">{{ $t('orderDetail') }}</span>
                    </template>

                    <b-table striped hover :fields="tableColumns" :items="tableData">
                        <template #cell(num)="{ index }">
                            {{ index + 1 + (queryParams.pageNum - 1) * queryParams.pageSize }}
                        </template>
                        <template #cell(createTime)="{ item }">
                            {{ utc2currTime(item.createTime) }}
                        </template>
                        <template #cell(totalAmount)="{ item }">
                            {{ dealPrice(item.totalAmount) }}
                        </template>
                        <template #cell(actions)="{ item }">
                            <b-button variant="flat-primary" class="p-0" @click="detailBtn(item)">{{ $t('details') }}</b-button>
                        </template>
                    </b-table>
                    <Pagination :tableData="tableData" :totalRows="orderTotal" @pagination="paginationFun" />
                </b-tab>
            </b-tabs>
        </div>
        <UserChangeModal
            ref="UserChangeModal"
            :title="$t('editCustomer')"
            :userId="userData.id"
            @confirm="
                $bus.$emit('customerDetail');
                $bus.$emit('customerList');
            "
        ></UserChangeModal>
        <!-- 详情弹层 -->
        <DetailModal ref="detailModal"></DetailModal>
        <!-- pos详情弹层 -->
        <POSDetailModal ref="posDetailModal"></POSDetailModal>
    </div>
</template>

<script>
import { userId_order_list } from '@/api/modules/order';
import UserChangeModal from '../users-list/components/UserChangeModal.vue';
import DetailModal from '@/views/order/orders/list/components/DetailModal.vue';
import POSDetailModal from '@/views/order/orders/offlineList/components/DetailModal.vue';
import { mapState, mapActions } from 'vuex';
import { update_user_avatar } from '@/api/modules/customer';
import { dealPrice } from '@/utils/calculate';
export default {
    components: { UserChangeModal, DetailModal, POSDetailModal },
    props: {
        userData: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            tabIndex: 0,
            tableColumns: [
                { key: 'num', label: this.$t('number') },
                { key: 'createTime', label: this.$t('timeofOrder') },
                { key: 'totalAmount', label: this.$t('total') },
                //actions
                { key: 'actions', label: this.$t('actions') }
            ],
            queryParams: {
                userId: this.$router.currentRoute.params.id,
                orderType: null,
                pageNum: 1,
                pageSize: 10
            },
            tableData: [{ orderNum: 1 }],
            orderTotal: 0
        };
    },
    computed: {
        ...mapState('user', ['currentOrganization', 'merchantDetail']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    mounted() {
        this.getOrderList();
    },
    methods: {
        dealPrice,
        //订单列表
        getOrderList() {
            let params = {
                organizationId: this.organizationId,
                merchantId: this.$route.params.merchantId,
                ...this.queryParams
            };
            userId_order_list(params).then((res) => {
                this.orderTotal = res.total;
                this.tableData = res.list;
            });
        },
        // 详情
        detailBtn(item) {
            if (item.originType == 0) {
                this.$refs.posDetailModal.getForm(item);
                setTimeout(() => {
                    this.$refs.posDetailModal.visible = true;
                }, 1000);
            } else {
                this.$refs.detailModal.getForm(item);
                setTimeout(() => {
                    this.$refs.detailModal.visible = true;
                }, 1000);
            }
        },
        //切页
        paginationFun(val) {
            this.queryParams.pageNum = val.pageNum;
            this.queryParams.pageSize = val.pageSize;
            this.getOrderList();
        },
        //编辑
        handleEditUser() {
            this.$refs.UserChangeModal.visible = true;
        },
        //上传头像
        handleAutoLoad(val) {
            let data = {
                headImg: this.userData.headImg[0].url,
                merchantId: this.$route.params.merchantId,
                userId: this.userData.id
            };
            update_user_avatar(data).then((res) => {
                this.$message.success();
            });
        },
        utc2currTime(timestr) {
            if (!timestr) return '';
            const date = typeof timestr === 'number' ? Number(timestr) : Date(timestr.replace(/-/g, '/')).getTime();
            return Date.intlDateTimeFormat({ timestamp: date, format: 'MM/DD/YYYY hh:mm a' });
        },
        addressFormat() {
            const address1 = this.userData.streetAddressOne ? `${this.userData.streetAddressOne} ` : '';
            const address2 = this.userData.streetAddressTwo ? `${this.userData.streetAddressTwo} ` : '';
            const city = this.userData.city ? `${this.userData.city} ` : '';
            const state = this.userData.state ? `${this.userData.state} ` : '';
            const zip = this.userData.zip ? `${this.userData.zip}` : '';
            return `${address1}${address2}${city}${state}${zip}`;
        }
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

.font-weight-bolder {
    width: 200px;
    flex-shrink: 0;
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
