<template>
    <div>
        <!-- Alert: No item found -->
        <b-alert variant="danger" :show="userData === undefined">
            <!--Error fetching user data-->
            <h4 class="alert-heading">{{ $t('errorFetchingUserData') }}</h4>
            <div class="alert-body">
                No user found with this user id. Check
                <b-link class="alert-link" :to="{ name: 'apps-users-list' }">User List</b-link>
                for other users.
            </div>
        </b-alert>

        <template v-if="userData">
            <!-- First Row -->
            <b-row>
                <b-col cols="12" xl="12" lg="12">
                    <user-view-user-info-card :user-data="userData" :categoryArr="categoryArr" />
                </b-col>
            </b-row>
        </template>
    </div>
</template>

<script>
import { getCustomerDetail } from '@/api/modules/customer';
import { get_tag_category } from '@/api/modules/setting';
import store from '@/store';
import router from '@/router';
import { ref, onUnmounted } from '@vue/composition-api';
import { BRow, BCol, BAlert, BLink } from 'bootstrap-vue';
import InvoiceList from '@/views/apps/invoice/invoice-list/InvoiceList.vue';
import userStoreModule from '../userStoreModule';
import UserViewUserInfoCard from './UserViewUserInfoCard.vue';
import UserViewUserPlanCard from './UserViewUserPlanCard.vue';
import UserViewUserTimelineCard from './UserViewUserTimelineCard.vue';
import UserViewUserPermissionsCard from './UserViewUserPermissionsCard.vue';
import { mapState } from 'vuex';

export default {
    components: {
        BRow,
        BCol,
        BAlert,
        BLink,
        // Local Components
        UserViewUserInfoCard,
        UserViewUserPlanCard,
        UserViewUserTimelineCard,
        UserViewUserPermissionsCard,
        InvoiceList
    },
    data() {
        return { userData: null, categoryArr: [] };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getCustomerDetail();
        this.$bus.$on('customerDetail', this.getCustomerDetail);
        this.getTagCategoryList();
    },
    beforeDestroy() {
        this.$bus.$off('customerDetail');
    },
    methods: {
        getCustomerDetail() {
            let params = {
                userId: this.$router.currentRoute.params.id,
                merchantId: this.userInfo.merchantId
            };
            getCustomerDetail(params).then((res) => {
                this.userData = res;
                this.userData.userId = params.userId;
                this.userData.headImg = res.headImg ? [{ url: res.headImg }] : [];
            });
        },
        getTagCategoryList() {
            get_tag_category({
                merchantId: this.userInfo.merchantId
            }).then((res) => {
                this.categoryArr = res.map((item) => {
                    item.tagName = item.categoryName;
                    item.tagId = item.categoryId;
                    item.tagList = item?.tagList || [];
                    return item;
                });
            });
        }
    }
    // setup() {
    //   const userData = ref(null)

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

    //   store
    //     .dispatch('app-user/fetchUser', { id: router.currentRoute.params.id })
    //     .then((response) => {
    //       userData.value = response.data
    //     })
    //     .catch((error) => {
    //       if (error.response.status === 404) {
    //         userData.value = undefined
    //       }
    //     })

    //   return {
    //     userData,
    //   }
    // },
};
</script>

<style></style>
