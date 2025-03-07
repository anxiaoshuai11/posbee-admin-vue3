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
                style="width: 100%; margin-top: 20px; overflow-y: auto"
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
                        <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL">
                            <template #button-content>
                                <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body" />
                            </template>
                            <b-dropdown-item @click="openDel(item)">
                                <span class="align-middle ml-50">{{ $t('removeFromOrganization') }}</span>
                            </b-dropdown-item>
                        </b-dropdown>
                    </div>
                </template>
            </b-table>
        </div>
        <AddStores ref="addStoresModal" :organizationId="$route.query.oId" @updateList="getOrganizationMerchantList"></AddStores>
        <EditOrganizationModal ref="editOrganizationModal" :title="$t('edit')" :item="organizationObj" @confirm="submitEdit"></EditOrganizationModal>
    </div>
</template>
<script>
import { organization_merchant_list, organization_detail, update_organization, organization_merchant_remove } from '@/api/modules/organization';
import AddStores from '../addStores';
import EditOrganizationModal from '../components/EditOrganizationModal';
import { mapState } from 'vuex';
export default {
    components: {
        AddStores,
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
            organizationObj: {},
            tableList: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.getOrganizationDetail();
        this.getOrganizationMerchantList();
    },

    methods: {
        //组织内门店列表
        getOrganizationMerchantList() {
            organization_merchant_list({ organizationId: this.$route.query.oId }).then((res) => {
                this.tableList = res;
            });
        },
        //组织详情
        getOrganizationDetail() {
            organization_detail({ id: this.$route.query.oId }).then((res) => {
                this.organizationObj = res;
            });
        },
        goBackFun() {
            this.$router.go(-1);
        },
        //打开新增门店
        addFun() {
            this.$refs.addStoresModal.visible = true;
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
                .then(() => {
                    this.getOrganizationDetail();
                    this.$message.success();
                    this.$refs.editOrganizationModal.visible = false;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //打开删除
        openDel(item) {
            if (this.tableList.length === 1 && this.organizationObj.cardNums > 0) {
                this.$confirm(this.$t('lastStoreDelTips'), this.$t('tips'), {
                    confirmButtonText: this.$t('sure'),
                    cancelButtonText: this.$t('cancel'),
                    type: 'warning'
                })
                    .then(() => {
                        this.submitDel(item);
                    })
                    .catch(() => {});
            } else {
                this.submitDel(item);
            }
        },
        //提交删除
        submitDel(item) {
            const params = {
                merchantId: item.merchantId,
                organizationId: this.$route.query.oId
            };
            organization_merchant_remove(params)
                .then(() => {
                    this.$message.success();
                    this.getOrganizationMerchantList();
                })
                .catch((err) => {
                    console.log(err);
                });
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
