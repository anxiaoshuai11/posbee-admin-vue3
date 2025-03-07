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
                    <user-view-user-info-card :user-data="userData" />
                </b-col>
            </b-row>
        </template>
    </div>
</template>

<script>
import { get_customer_detail } from '@/api/modules/customer';
import { BRow, BCol, BAlert, BLink } from 'bootstrap-vue';
import UserViewUserInfoCard from './UserViewUserInfoCard.vue';
import { mapState } from 'vuex';

export default {
    components: {
        BRow,
        BCol,
        BAlert,
        BLink,
        // Local Components
        UserViewUserInfoCard
    },
    data() {
        return {
            userData: null
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getCustomerDetail();
        this.$bus.$on('customerDetail', this.getCustomerDetail);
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
            get_customer_detail(params).then((res) => {
                this.userData = res;
                this.userData.userId = params.userId;
                this.userData.headImg = res.headImg ? [{ url: res.headImg }] : [];
            });
        }
    }
};
</script>

<style></style>
