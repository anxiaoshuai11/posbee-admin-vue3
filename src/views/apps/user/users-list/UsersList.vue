<template>
  <div>
    <!-- Table Container Card -->
    <b-card no-body class="mb-0">
      <div class="m-2">
        <!-- Table Top -->
        <b-row>
          <!-- Per Page -->
          <b-col
            cols="12"
            md="3"
            sm="12"
            class="d-flex align-items-center justify-content-start mb-1 mb-md-0"
          >
            <!--Show-->
            <label>{{$t('show')}}</label>
            <v-select
              v-model="queryParams.pageVO.pageSize"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              :options="[10, 25, 50, 100]"
              :clearable="false"
              class="per-page-selector d-inline-block mx-50"
            />
            <!--entries-->
            <label>{{$t('entries')}}</label>
          </b-col>
          <b-col
            cols="12"
            md="3"
            sm="12"
            class="d-flex align-items-center justify-content-start mb-1 mb-md-0"
          >
            <!--SMS Open-->
            <label>{{$t('SMSOpen')}}</label>
            <v-select
              v-model="queryParams.isOpenSms"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              :options="['All', 'Yes', 'No']"
              :clearable="false"
              class="per-page-selector d-inline-block mx-50"
            />
          </b-col>

          <!-- Search -->
          <b-col cols="12" md="6">
            <div class="d-flex align-items-center justify-content-end">
              <!-- <b-form-input
                v-model="searchQuery"
                class="d-inline-block mr-1"
                placeholder="Search..."
              /> -->
              <!--群发消息-->
              <b-button
                class="mr-2"
                variant="primary"
                @click="groupMsgBtn"
              >
                <!--Group message-->
                <span class="text-nowrap">{{$t('groupMessage')}}</span>
              </b-button>
              <b-link :to="{ name: 'apps-users-add' }">
                <b-button
                  variant="primary"
                  @click="isAddNewUserSidebarActive = true"
                >
                  <!--Add Customer-->
                  <span class="text-nowrap">{{$t('addCustomer')}}</span>
                </b-button>
              </b-link>
            </div>
          </b-col>
        </b-row>
      </div>

      <b-table
        ref="refUserListTable"
        class="position-relative"
        :items="list"
        responsive
        :fields="tableColumns"
        primary-key="id"
        show-empty
        empty-text="No matching records found"
      >
        <!-- Column: User -->
        <template #cell(username)="data">
          <b-media vertical-align="center" style="align-items: center">
            <template #aside>
              <b-avatar
                size="32"
                :src="data.item.avatar"
                variant="light-primary"
                :to="{
                  name: 'apps-users-view',
                  params: { id: data.item.userId },
                }"
              />
            </template>
            <b-link
              :to="{
                name: 'apps-users-view',
                params: { id: data.item.userId },
              }"
              class="font-weight-bold d-block text-nowrap"
            >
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
          <b-dropdown
            variant="link"
            no-caret
            :right="$store.state.appConfig.isRTL"
          >
            <template #button-content>
              <feather-icon
                icon="MoreVerticalIcon"
                size="16"
                class="align-middle text-body"
              />
            </template>
            <b-dropdown-item
              :to="{
                name: 'apps-users-view',
                params: { id: data.item.userId },
              }"
            >
              <feather-icon icon="FileTextIcon" />
              <!--Details-->
              <span class="align-middle ml-50">{{$t('details')}}</span>
            </b-dropdown-item>

            <b-dropdown-item
              :to="{
                name: 'apps-users-edit',
                params: { id: data.item.userId },
              }"
            >
              <feather-icon icon="EditIcon" />
              <!--Edit-->
              <span class="align-middle ml-50">{{$t('edit')}}</span>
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
          <b-col
            cols="12"
            sm="6"
            class="d-flex align-items-center justify-content-center justify-content-sm-start"
          >
            <!--Showing xxx to xxx of xx entries-->
            <!--<span class="text-muted">Showing {{ dataMeta.from }} to {{ dataMeta.to }} of
              {{ dataMeta.of }} entries</span
            >-->
          </b-col>
          <!-- Pagination -->
          <b-col
            cols="12"
            sm="6"
            class="d-flex align-items-center justify-content-center justify-content-sm-end"
          >
            <b-pagination
              v-model="queryParams.pageVO.pageNum"
              :total-rows="totalUsers"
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
  </div>
</template>

<script>
import { getCustomerList } from '@/api/modules/customer'
import {
  BCard,
  BRow,
  BCol,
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
} from 'bootstrap-vue'
import vSelect from 'vue-select'
import store from '@/store'
import { ref, onUnmounted } from '@vue/composition-api'
import { avatarText } from '@core/utils/filter'
import UsersListFilters from './UsersListFilters.vue'
import useUsersList from './useUsersList'
import userStoreModule from '../userStoreModule'
import UserListAddNew from './UserListAddNew.vue'

export default {
  components: {
    UsersListFilters,
    UserListAddNew,

    BCard,
    BRow,
    BCol,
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

    vSelect,
  },
  data() {
    return {
      queryParams: {
        isOpenSms: 'All',
        merchantId: this.$store.state.user.userInfo.merchantId,
        pageVO: {
          pageNum: 1,
          pageSize: 10,
        },
      },
      totalUsers: 0,
      list: [],
      tableColumns: [
        //Name
        { key: 'username', label: this.$t('userName') },
        //Mobile
        { key: 'mobile', label: this.$t('mobile') },
        //Visit Nums
        { key: 'visitNum', label: this.$t('visitNums') },
        //First Active Time
        {
          key: 'firstActive',
          label: this.$t('firstActiveTime'),
        },
        //Last Active Time
        {
          key: 'lastActive',
          label: this.$t('lastActiveTime'),
        },
        //actions
        { key: 'actions' ,label: this.$t('actions'),},
      ],
    }
  },
  computed: {
    utc2currTime() {
      return (timestr) => {
        if (!timestr) return ''
        const date =
          typeof timestr === 'number'
            ? timestr
            : new Date(timestr.replace(/-/g, '/')).getTime()
        const { timeZone } = this.$store.state.user
        return new Intl.DateTimeFormat('en-US', {
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(new Date(date + timeZone * 60 * 60 * 1000))
      }
    },
    pageSize() {
      return this.queryParams.pageVO.pageSize
    },
    pageNum() {
      return this.queryParams.pageVO.pageNum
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
  },
  watch: {
    isOpenSms() {
      this.getCustomerList()
    },
    pageNum() {
      this.getCustomerList()
    },
    pageSize() {
      this.getCustomerList()
    },
  },
  mounted() {
    this.getCustomerList()
  },
  methods: {
    getCustomerList() {
      const params = JSON.parse(JSON.stringify(this.queryParams))
      if (params.isOpenSms == 'All') {
        params.isOpenSms = 2
      } else if (params.isOpenSms == 'Yes') {
        params.isOpenSms = 1
      } else if (params.isOpenSms == 'No') {
        params.isOpenSms = 0
      }
      getCustomerList(params).then((res) => {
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
    }
  },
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
}
</script>

<style lang="scss" scoped>
.per-page-selector {
  width: 90px;
}
</style>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>
