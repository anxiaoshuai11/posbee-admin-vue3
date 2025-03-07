<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <div>
                <SubTitle :title="$t('merchant')"></SubTitle>
            </div>
            <div>
                <b-link :to="{ name: 'apps-merchant-add' }">
                    <b-button variant="primary">
                        <span class="text-nowrap">{{ $t('addMerchant') }}</span>
                    </b-button>
                </b-link>
            </div>
        </div>
        <b-card no-body class="mb-0 mt-1">
            <b-table ref="refUserListTable" class="position-relative" :items="merchantList" responsive :fields="tableColumns" primary-key="id" show-empty :empty-text="$t('tableNoData')">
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

                        <!-- <b-dropdown-item>
              <feather-icon icon="TrashIcon" />
              <span class="align-middle ml-50">Delete</span>
            </b-dropdown-item> -->
                    </b-dropdown>
                </template>
            </b-table>
        </b-card>
    </div>
</template>

<script>
import UsersListFilters from './UsersListFilters.vue';
import useUsersList from './useUsersList';
import userStoreModule from '../userStoreModule';
import UserListAddNew from './UserListAddNew.vue';
import { get_merchant_list } from '@/api/modules/merchant';

export default {
    components: {
        UsersListFilters,
        UserListAddNew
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
            ]
        };
    },
    computed: {
        merchantList() {
            return this.$store.state.user.merchantList;
        }
    },
    mounted() {
        this.getMerchant();
    },
    methods: {
        getMerchant() {
            get_merchant_list().then((list) => {
                this.$store.commit('user/UPDATE_MERCHANT_LIST', list);
            });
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
