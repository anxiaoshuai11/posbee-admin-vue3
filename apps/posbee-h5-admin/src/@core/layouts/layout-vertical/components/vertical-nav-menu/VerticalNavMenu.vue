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

        <div class="navbar-header expanded" :style="!isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered) ? 'width:260px' : 'width:80px;display:flex;align-items: center;'">
            <slot name="header" :toggleVerticalMenuActive="toggleVerticalMenuActive" :toggleCollapsed="toggleCollapsed" :collapseTogglerIcon="collapseTogglerIcon">
                <ul class="nav navbar-nav flex-row">
                    <!-- Logo & Text -->
                    <li class="nav-item mr-auto" v-if="!isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered)">
                        <b-link class="navbar-brand">
                            <div class="admin-logo">
                                <b-img :src="appLogoImage" alt="appName" />
                            </div>
                        </b-link>
                    </li>
                    <li v-else>
                        <b-img :src="appLogoImageCollapsed" alt="appName" />
                    </li>
                    <!-- Toggler Button -->
                    <li class="nav-item nav-toggle" v-show="windowWidth >= 1200">
                        <b-link class="nav-link modern-nav-toggle">
                            <b-img v-if="isVerticalMenuCollapsed" src="@/assets/image/common/tab_left.svg" alt="appName" @click="toggleCollapsed" />
                            <b-img v-else src="@/assets/image/common/tab_right.svg" alt="appName" @click="toggleCollapsed" />
                        </b-link>
                    </li>
                </ul>
            </slot>
        </div>
        <!-- / main menu header-->

        <!-- Shadow -->
        <div :class="{ 'd-block': shallShadowBottom }" class="shadow-bottom" />
        <!--左侧菜单容器-->
        <vue-perfect-scrollbar
            v-if="visitToken || organizationList.length"
            :settings="perfectScrollbarSettings"
            class="main-menu-content scroll-area"
            tagname="ul"
            @ps-scroll-y="
                (evt) => {
                    shallShadowBottom = evt.srcElement.scrollTop > 0;
                }
            "
        >
            <!--菜单-->
            <vertical-nav-menu-items :isMouseHovered="isMouseHovered" :isVerticalMenuCollapsed="isVerticalMenuCollapsed" :items="navMenuItems" class="navigation navigation-main" />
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
import { mapState } from 'vuex';

/*
 * 左侧菜单栏
 * */
export default {
    components: {
        VuePerfectScrollbar,
        VerticalNavMenuItems,
        BLink,
        BImg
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
    provide() {
        return {
            isMouseHovered: this.isMouseHovered
        };
    },
    data() {
        return {
            windowWidth: 0
        };
    },
    computed: {
        ...mapState('user', ['visitToken', 'userInfo', 'switchPermission', 'organizationList']),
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
        },
        innerWidth() {
            return window.innerWidth;
        }
    },
    mounted() {
        this.windowWidth = window.innerWidth;
        this.$store.commit('app/TOGGLE_VERTICAL_MENU_COLLAPSED', false);
        window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize);
    },
    methods: {
        handleResize() {
            this.windowWidth = window.innerWidth;
            if (this.windowWidth < 1200 && this.isVerticalMenuCollapsed) {
                this.toggleCollapsed();
            }
            // 在这里添加你的响应逻辑
        }
    },
    setup(props) {
        const { isMouseHovered, isVerticalMenuCollapsed, collapseTogglerIcon, toggleCollapsed, updateMouseHovered } = useVerticalNavMenu(props);

        const { skin } = useAppConfig();

        // Shadow bottom is UI specific and can be removed by user => It's not in `useVerticalNavMenu`
        const shallShadowBottom = ref(false);

        // provide('isMouseHovered', isMouseHovered);

        const perfectScrollbarSettings = {
            maxScrollbarLength: 60,
            wheelPropagation: false
        };

        const collapseTogglerIconFeather = computed(() => (collapseTogglerIcon.value === 'unpinned' ? 'CircleIcon' : 'DiscIcon'));

        // App Name
        const { appName, appLogoImage, appLogoImageCollapsed } = $themeConfig.app;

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
            appLogoImage,
            appLogoImageCollapsed
        };
    }
};
</script>

<style lang="scss">
@import '~@core/scss/base/core/menu/menu-types/vertical-menu.scss';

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
