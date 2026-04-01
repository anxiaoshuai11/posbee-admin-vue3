<template>
    <b-nav-item-dropdown right no-caret toggle-class="d-flex align-items-center dropdown-user-link" class="dropdown-user ml-1">
        <template #button-content v-if="!visitToken">
            <div class="d-sm-flex d-none user-nav">
                <p class="user-name font-weight-bolder mb-0">
                    {{ displayName }}
                </p>
                <!-- <span class="user-status">{{ userData.role }}</span> -->
            </div>
            <!-- badge
              badge-variant="success" -->
            <b-avatar size="40" :src="userData.headImg" variant="light-primary" class="badge-minimal">
                <feather-icon v-if="!userData.headImg" icon="UserIcon" size="22" />
            </b-avatar>
            <i class="el-icon-arrow-down user-arrow-icon"></i>
        </template>
        <web-socket />

        <!-- <b-dropdown-item
          :to="{ name: 'pages-profile' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="UserIcon" class="mr-50" />
          <span>Profile</span>
        </b-dropdown-item>
        <b-dropdown-item
          :to="{ name: 'apps-email' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="MailIcon" class="mr-50" />
          <span>Inbox</span>
        </b-dropdown-item>
        <b-dropdown-item
          :to="{ name: 'apps-todo' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="CheckSquareIcon" class="mr-50" />
          <span>Task</span>
        </b-dropdown-item>
        <b-dropdown-item
          :to="{ name: 'apps-chat' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="MessageSquareIcon" class="mr-50" />
          <span>Chat</span>
        </b-dropdown-item>

        <b-dropdown-divider />

        <b-dropdown-item
          :to="{ name: 'pages-account-setting' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="SettingsIcon" class="mr-50" />
          <span>Settings</span>
        </b-dropdown-item>
        <b-dropdown-item
          :to="{ name: 'pages-pricing' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="CreditCardIcon" class="mr-50" />
          <span>Pricing</span>
        </b-dropdown-item>
        <b-dropdown-item
          :to="{ name: 'pages-faq' }"
          link-class="d-flex align-items-center"
        >
          <feather-icon size="16" icon="HelpCircleIcon" class="mr-50" />
          <span>FAQ</span>
        </b-dropdown-item> -->
        <b-dropdown-item v-if="showAccount" :to="{ name: 'personal-center' }" link-class="d-flex align-items-center">
            <feather-icon size="16" icon="UserIcon" class="mr-50" />
            <span>{{ $t('personalCenter') }}</span>
        </b-dropdown-item>
        <b-dropdown-item link-class="d-flex align-items-center" @click="logout">
            <feather-icon size="16" icon="LogOutIcon" class="mr-50" />
            <span>Logout</span>
        </b-dropdown-item>
    </b-nav-item-dropdown>
</template>

<script>
import { BNavItemDropdown, BDropdownItem, BDropdownDivider, BAvatar } from 'bootstrap-vue';
import { initialAbility } from '@/libs/acl/config';
import useJwt from '@/auth/jwt/useJwt';
import { avatarText } from '@core/utils/filter';
import WebSocket from './WebSocket.vue';
import { mapState } from 'vuex';

export default {
    components: {
        BNavItemDropdown,
        BDropdownItem,
        BDropdownDivider,
        BAvatar,
        WebSocket
    },
    props: {
        showAccount: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            // userData: JSON.parse(localStorage.getItem('userData')),
            avatarText
        };
    },
    computed: {
        ...mapState('user', ['visitToken']),
        userData() {
            return this.$store.state.user.userInfo || {};
        },
        displayName() {
            const username = (this.userData && this.userData.username ? String(this.userData.username) : '').trim();
            if (username) return username;
            return this.userData && this.userData.mobile ? this.userData.mobile : '';
        }
    },
    methods: {
        logout() {
            // Remove userData from localStorage
            // ? You just removed token from localStorage. If you like, you can also make API call to backend to blacklist used token
            // localStorage.removeItem(useJwt.jwtConfig.storageTokenKeyName)
            // localStorage.removeItem(useJwt.jwtConfig.storageRefreshTokenKeyName)

            // Remove userData from localStorage
            // localStorage.removeItem('userData')

            // Reset ability
            // this.$ability.update(initialAbility)
            //重置vuex中所有数据
            this.$store.commit('user/UPDATE_PREROUTE', '');
            this.$resetStoreState().then(() => {
                // 跳转到登录页面
                // Redirect to login page
                this.$router.push({ name: 'auth-login' });
            });
        }
    }
};
</script>

<style scoped lang="scss">
.user-arrow-icon {
    margin-left: 6px;
    font-size: 12px;
    color: #6e6b7b;
}
</style>
