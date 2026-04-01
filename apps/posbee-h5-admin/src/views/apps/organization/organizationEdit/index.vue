<template>
    <div>
        <div class="d-flex align-items-center">
            <svg class="cursor-pointer" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" @click="goBackFun">
                <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h2 class="title">{{ organizationObj.name }}</h2>
            <feather-icon icon="Edit3Icon" size="16" class="ml-20 cursor-pointer" @click="openEdit" />
        </div>
        <div class="main">
            <div class="header">
                <h2 class="store-num">{{ langReplace($t('storeStatistics'), [tableList.length]) }}</h2>
                <b-button variant="primary" @click="addFun">{{ $t('addStore') }}</b-button>
            </div>

            <b-table
                class="my-table"
                :items="tableList"
                responsive="lg"
                :fields="tableColumns"
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                show-empty
                primary-key="id"
                no-sort-reset
                no-local-sorting
                sticky-header
                no-border-collapse
                hover
                :empty-text="$t('tableNoData')"
                style="width: 100%; margin-top: 20px; overflow: visible"
            >
                <template #cell(merchantName)="{ item }">
                    <b-media vertical-align="center" style="align-items: center">
                        <template #aside>
                            <b-avatar size="32" :src="item.logo" variant="light-primary" />
                        </template>
                        <b-link class="font-weight-bold d-block text-nowrap">
                            {{ item.merchantName }}
                        </b-link>
                    </b-media>
                </template>

                <template #cell(actions)="{ item }">
                    <div style="min-width: 120px">
                        <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL" append-to-body>
                            <template #button-content>
                                <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body" />
                            </template>
                            <b-dropdown-item
                                :to="{
                                    name: 'apps-merchant-view',
                                    query: { id: item.merchantId }
                                }"
                            >
                                <feather-icon icon="FileTextIcon" />
                                <span class="align-middle ml-50">{{ $t('details') }}</span>
                            </b-dropdown-item>
                            <b-dropdown-item
                                :to="{
                                    name: 'apps-merchant-edit',
                                    params: { id: item.merchantId }
                                }"
                            >
                                <feather-icon icon="EditIcon" />
                                <span class="align-middle ml-50">{{ $t('edit') }}</span>
                            </b-dropdown-item>
                            <b-dropdown-item v-if="$route.query.oTotal > 1" @click="changeOrganizationFun(item)">
                                <feather-icon icon="RepeatIcon" />
                                <span class="align-middle ml-50">{{ $t('changeOrganization') }}</span>
                            </b-dropdown-item>
                        </b-dropdown>
                    </div>
                </template>
            </b-table>
        </div>
        <AddStores ref="addStoresModal" :defaultOrganization="defaultOrganization" @updateList="getOrganizationMerchantList"></AddStores>
        <ChangeOrganization ref="changeOrganizationModal" :organizationList="organizationList" :selectMerchant="selectMerchant" @updateList="getOrganizationMerchantList"></ChangeOrganization>
        <EditOrganizationModal ref="editOrganizationModal" :title="$t('edit')" :item="organizationObj" @confirm="submitEdit"></EditOrganizationModal>
    </div>
</template>
<script>
import { organization_merchant_list, organization_detail, update_organization, organization_list } from '@/api/modules/organization';
import { get_merchant_list } from '@/api/modules/merchant';
import AddStores from '../components/AddStores';
import ChangeOrganization from '../components/ChangeOrganization';
import EditOrganizationModal from '../components/EditOrganizationModal';
import { mapState } from 'vuex';
import { merchantLoginType } from '@/mixins/merchantLoginType';
export default {
    mixins: [merchantLoginType],
    components: {
        AddStores,
        ChangeOrganization,
        EditOrganizationModal
    },
    data() {
        return {
            //默认降序
            sortBy: 'createTime',
            sortDesc: true,
            tableColumns: [
                { key: 'merchantName', label: this.$t('merName'), i18Label: 'merName' },
                { key: 'mid', label: this.$t('merID'), i18Label: 'merID' },
                { key: 'concatMobile', label: this.$t('contactMobile'), i18Label: 'contactMobile' },
                { key: 'address', label: this.$t('address'), i18Label: 'address' },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            defaultOrganization: {},
            organizationObj: {},
            organizationList: [],
            selectMerchant: {},
            tableList: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    async created() {
        this.getOrganizationMerchantList();
        await this.getOrganizationDetail();
        this.getOrganizationList();
    },

    methods: {
        //组织内门店列表
        getOrganizationMerchantList() {
            organization_merchant_list({ organizationId: this.$route.query.oId }).then((res) => {
                this.tableList = res;
            });
        },
        //组织详情
        async getOrganizationDetail() {
            const res = await organization_detail({ id: this.$route.query.oId });
            this.organizationObj = res;
        },
        //组织列表
        getOrganizationList() {
            organization_list(this.userInfo.merchantId).then((res) => {
                this.organizationList = res.filter((i) => i.id != this.organizationObj.id);
            });
        },
        goBackFun() {
            this.$router.go(-1);
        },
        //打开新增门店
        async addFun() {
            // 只有一个组织 且 当前创建的是第二个门店
            if (this.$route.query.oTotal === 1 && this.organizationObj.name == 'Default' && this.tableList.length === 1) {
                const res = await organization_list();
                this.defaultOrganization = res[0];
                this.$refs.addStoresModal.visible = true;
            } else {
                this.$router.push({
                    path: `/apps/merchant/add`,
                    query: {
                        oId: this.organizationObj.id
                    }
                });
            }
        },
        //打开修改组织信息
        openEdit() {
            this.$refs.editOrganizationModal.visible = true;
        },
        //提交修改
        submitEdit(item, showSubmitLoading) {
            showSubmitLoading(true);
            const params = {
                organizationId: item.id,
                name: item.name
            };
            update_organization(params)
                .then(async () => {
                    this.getOrganizationDetail();
                    const rawOrganizationList = await get_merchant_list();
                    const organizationList = this.filterLoginTypeOrganizations(rawOrganizationList);
                    this.$store.commit('user/UPDATE_ORGANIZATION_LIST', organizationList);
                    this.$message.success();
                    this.$refs.editOrganizationModal.visible = false;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        // 切换组织
        changeOrganizationFun(item) {
            this.selectMerchant = item;
            this.$refs.changeOrganizationModal.visible = true;
        }
    }
};
</script>
<style lang="scss" scoped>
.title {
    font-weight: bold;
    margin-top: 5px;
    font-size: 24px;
}
.main {
    margin: 20px 0 0 20px;
    padding: 20px 20px 0 20px;
    background: #fff;
    .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
    }
    .store-num {
        font-weight: bold;
        font-size: 16px;
    }
}
.my-table {
    margin-top: 20px;
}
::v-deep .b-table-sticky-header {
    max-height: 65vh; /* 根据需要调整高度 */
}
</style>
