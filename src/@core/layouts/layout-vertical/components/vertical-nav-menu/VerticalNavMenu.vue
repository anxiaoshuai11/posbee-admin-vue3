<template>
    <div
        class="main-menu menu-fixed menu-accordion menu-shadow"
        :class="[
            {
                expanded: !isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered)
            },
            skin === 'semi-dark' ? 'menu-dark' : 'menu-light'
        ]"
        @mouseenter="updateMouseHovered(true)"
        @mouseleave="updateMouseHovered(false)"
    >
        <!-- main menu header-->
        <div class="navbar-header expanded">
            <slot name="header" :toggleVerticalMenuActive="toggleVerticalMenuActive" :toggleCollapsed="toggleCollapsed" :collapseTogglerIcon="collapseTogglerIcon">
                <ul class="nav navbar-nav flex-row">
                    <!-- Logo & Text -->
                    <li class="nav-item mr-auto">
                        <b-link class="navbar-brand">
                            <div class="admin-logo">
                                <b-img :src="appLogoImage" alt="appName" />
                            </div>
                        </b-link>
                    </li>

                    <!-- Toggler Button -->
                    <!-- <li class="nav-item nav-toggle">
            <b-link class="nav-link modern-nav-toggle">
              <feather-icon
                icon="XIcon"
                size="20"
                class="d-block d-xl-none"
                @click="toggleVerticalMenuActive"
              />
              <feather-icon
                :icon="collapseTogglerIconFeather"
                size="20"
                class="d-none d-xl-block collapse-toggle-icon"
                @click="toggleCollapsed"
              />
            </b-link>
          </li> -->
                </ul>
            </slot>
        </div>
        <!-- / main menu header-->

        <!-- Shadow -->
        <div :class="{ 'd-block': shallShadowBottom }" class="shadow-bottom" />
        <!--左侧菜单容器-->
        <vue-perfect-scrollbar
            v-if="visitToken || merchantList.length"
            :settings="perfectScrollbarSettings"
            class="main-menu-content scroll-area menu-wrp"
            tagname="ul"
            @ps-scroll-y="
                (evt) => {
                    shallShadowBottom = evt.srcElement.scrollTop > 0;
                }
            "
        >
            <!--菜单-->
            <vertical-nav-menu-items :items="navMenuItems" class="navigation navigation-main" />
            <!--短信用量Dosage of SMS-->
            <SmsProgress />
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
// import navMenuItems from '@/navigation/vertical'
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { BLink, BImg } from 'bootstrap-vue';
import { provide, computed, ref } from '@vue/composition-api';
import useAppConfig from '@core/app-config/useAppConfig';
import { $themeConfig } from '@themeConfig';
import VerticalNavMenuItems from './components/vertical-nav-menu-items/VerticalNavMenuItems.vue';
import useVerticalNavMenu from './useVerticalNavMenu';
import SmsProgress from './components/sms-progress/SmsProgress';
import { mapState } from 'vuex';

/*
 * 左侧菜单栏
 * */
export default {
    components: {
        VuePerfectScrollbar,
        VerticalNavMenuItems,
        BLink,
        BImg,
        SmsProgress
    },
    props: {
        isVerticalMenuActive: {
            type: Boolean,
            required: true
        },
        toggleVerticalMenuActive: {
            type: Function,
            required: true
        }
    },
    computed: {
        ...mapState('user', ['visitToken', 'userInfo', 'switchPermission', 'merchantList']),
        ...mapState('menu', ['meuns']),
        navMenuItems() {
            const { meuns, switchPermission } = this;
            return meuns.map((m) => {
                let item = Object.assign({}, m);
                //如果是静默登录，则直接显示店铺的详情页面
                if (this.visitToken && item.title === 'Merchant') {
                    item.route = 'apps-merchant-view';
                }
                const flag = switchPermission.onlineOrdering || switchPermission.posEnable || switchPermission.kioskEnable || switchPermission.thirdParty;
                switch (item.title) {
                    case 'waitAndReservation':
                        if (switchPermission && switchPermission.reservation === 0 && switchPermission.waitList === 0) {
                            item.title = `${item.title}(unopened)`;
                        }
                        break;
                    case 'menu':
                        if (switchPermission && !flag) {
                            item.title = `${item.title}(unopened)`;
                        }
                        break;
                    case 'order':
                        if (switchPermission && !flag) {
                            item.title = `${item.title}(unopened)`;
                        }
                        break;
                }
                return item;
            });
        }
    },
    setup(props) {
        const { isMouseHovered, isVerticalMenuCollapsed, collapseTogglerIcon, toggleCollapsed, updateMouseHovered } = useVerticalNavMenu(props);

        const { skin } = useAppConfig();

        // Shadow bottom is UI specific and can be removed by user => It's not in `useVerticalNavMenu`
        const shallShadowBottom = ref(false);

        provide('isMouseHovered', isMouseHovered);

        const perfectScrollbarSettings = {
            maxScrollbarLength: 60,
            wheelPropagation: false
        };

        const collapseTogglerIconFeather = computed(() => (collapseTogglerIcon.value === 'unpinned' ? 'CircleIcon' : 'DiscIcon'));

        // App Name
        const { appName, appLogoImage } = $themeConfig.app;

        return {
            // navMenuItems,
            perfectScrollbarSettings,
            isVerticalMenuCollapsed,
            collapseTogglerIcon,
            toggleCollapsed,
            isMouseHovered,
            updateMouseHovered,
            collapseTogglerIconFeather,

            // Shadow Bottom
            shallShadowBottom,

            // Skin
            skin,

            // App Name
            appName,
            appLogoImage
        };
    }
};
</script>

<style lang="scss">
@import '~@core/scss/base/core/menu/menu-types/vertical-menu.scss';

.menu-wrp {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.admin-logo {
    width: 114px;
    margin-left: 11px;

    img {
        width: 100%;
        height: 100%;
    }
}

.admin-logo {
    width: 114px;
    margin-left: 11px;
    img {
        width: 100%;
        height: 100%;
    }
}
</style>
