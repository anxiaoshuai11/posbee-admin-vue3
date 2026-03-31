<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('merchant')"></SubTitle>

            <b-button v-if="isDefaultOrganization" variant="primary" @click="createMerchantFun()">
                <span class="text-nowrap">{{ $t('addStore') }}</span>
            </b-button>
        </div>
        <div v-for="(org, index) in organizationList" :key="index">
            <div class="organization-title" v-if="!isDefaultOrganization">
                <div>
                    {{ org.name }}
                </div>

                <b-button variant="primary" @click="createMerchantFun(org)">
                    <span class="text-nowrap">{{ $t('addStore') }}</span>
                </b-button>
            </div>
            <b-card no-body class="mb-0 mt-1">
                <b-table ref="refUserListTable" class="position-relative" :items="org.merchantDetails" responsive :fields="tableColumns" primary-key="id" show-empty :empty-text="$t('tableNoData')">
                    <!-- Column: User -->
                    <template #cell(merchantName)="data">
                        <b-media vertical-align="center" style="align-items: center">
                            <template #aside>
                                <b-avatar
                                    size="32"
                                    :src="data.item.avatar"
                                    :variant="`light-primary`"
                                    :to="{
                                        name: 'apps-merchant-view',
                                        params: { id: data.item.merchantId }
                                    }"
                                />
                            </template>
                            <b-link
                                :to="{
                                    name: 'apps-merchant-view',
                                    query: { id: data.item.merchantId }
                                }"
                                class="font-weight-bold d-block text-nowrap"
                            >
                                {{ data.item.merchantName }}
                            </b-link>
                        </b-media>
                    </template>
                    <template #cell(mid)="{ item }">
                        <div style="width: 80px">{{ item.mid }}</div>
                    </template>
                    <template #cell(level)="{ item }">
                        <div style="width: 50px">{{ item.level }}</div>
                    </template>

                    <template #cell(address)="{ item }">{{ item.address }} {{ item.floor }}</template>

                    <!-- Column: Status -->
                    <template #cell(status)="data">
                        <b-badge v-if="data.item.status == '1'" pill :variant="`light-primary`" class="text-capitalize">Active</b-badge>
                        <!--Inactive-->
                        <b-badge v-else pill class="text-capitalize">{{ $t('inactive') }}</b-badge>
                    </template>

                    <!-- Column: Actions -->
                    <template #cell(actions)="data">
                        <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL">
                            <template #button-content>
                                <feather-icon icon="MoreVerticalIcon" size="16" class="align-middle text-body" />
                            </template>
                            <!---->
                            <b-dropdown-item
                                :to="{
                                    name: 'apps-merchant-view',
                                    query: { id: data.item.merchantId }
                                }"
                            >
                                <feather-icon icon="FileTextIcon" />
                                <!--Details-->
                                <span class="align-middle ml-50">{{ $t('details') }}</span>
                            </b-dropdown-item>

                            <b-dropdown-item
                                :to="{
                                    name: 'apps-merchant-edit',
                                    params: { id: data.item.merchantId }
                                }"
                            >
                                <feather-icon icon="EditIcon" />
                                <!--Edit-->
                                <span class="align-middle ml-50">{{ $t('edit') }}</span>
                            </b-dropdown-item>
                        </b-dropdown>
                    </template>
                </b-table>
            </b-card>
        </div>
        <AddStores ref="addStoresModal" :defaultOrganization="defaultOrganization"></AddStores>
    </div>
</template>

<script>
import AddStores from '@/views/apps/organization/components/AddStores';
import { organization_list } from '@/api/modules/organization';
import { merchant_create_tip } from '@/api/modules/merchant';

export default {
    components: {
        AddStores
    },
    data() {
        return {
            tableColumns: [
                //'Merchant Name
                { key: 'merchantName', label: this.$t('merName') },
                //'Merchant id
                { key: 'mid', label: this.$t('merID') },
                //Contact Mobile
                { key: 'concatMobile', label: this.$t('contactMobile') },
                //Address
                { key: 'address', label: this.$t('address') },
                // {
                //   key: 'level',
                //   //Level
                //   label: this.$t('level')
                // },
                // {
                //   key: 'status',
                //   //Status
                //   label: this.$t('status'),
                // },
                //actions
                { key: 'actions', label: this.$t('actions') }
            ],
            organizationList: [],
            defaultOrganization: {}
        };
    },
    computed: {
        isDefaultOrganization() {
            return Array.isArray(this.organizationList) && this.organizationList.length === 1 && this.organizationList[0]?.name === 'Default';
        }
    },
    mounted() {
        this.getOrganization();
    },
    methods: {
        getOrganization() {
            organization_list().then((list) => {
                this.organizationList = Array.isArray(list) ? list : [];
            });
        },
        async createMerchantFun(org) {
            // 判断是否符合打开弹窗条件
            const flag = await merchant_create_tip();
            const firstOrganization = Array.isArray(this.organizationList) ? this.organizationList[0] : null;
            if (!firstOrganization && !org) {
                return;
            }
            if (flag) {
                this.defaultOrganization = org || firstOrganization || {};
                this.$refs.addStoresModal.visible = true;
                return;
            }
            if (org) {
                this.$router.push({
                    path: `/apps/merchant/add`,
                    query: {
                        oId: org.id
                    }
                });
            } else {
                this.$router.push({
                    path: `/apps/merchant/add`,
                    query: {
                        oId: firstOrganization.id
                    }
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.organization-title {
    margin: 20px 10px 20px 30px;
    display: flex;
    justify-content: space-between;
    font-size: 20px;
    font-weight: bold;
}
.per-page-selector {
    min-width: 100px;
}
</style>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>
