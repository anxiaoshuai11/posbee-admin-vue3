<template>
    <layout-vertical>
        <div>
            <MaskMenu v-show="showMaskMenu" :options="menuOptions" />
            <keep-alive :include="keepAliveList">
                <router-view />
            </keep-alive>

            <app-customizer v-if="showCustomizer" slot="customizer" />
        </div>
    </layout-vertical>
</template>

<script>
import LayoutVertical from '@core/layouts/layout-vertical/LayoutVertical.vue';
import AppCustomizer from '@core/layouts/components/app-customizer/AppCustomizer.vue';
import { $themeConfig } from '@themeConfig';
import { mapState } from 'vuex';
import MaskMenu from '@/components/MaskMenu/MaskMenu.vue';
import { reportOption } from '@/views/report/option';
export default {
    components: {
        AppCustomizer,
        LayoutVertical,
        MaskMenu
    },
    computed: {
        ...mapState('menu', ['keepAliveList']),
        // 获取当前路由名
        currentRouteName() {
            return this.$route.name;
        },
        // 控制MaskMenu显示的条件
        showMaskMenu() {
            let routeList = ['sales-report', 'sales-chart', 'menu-meal-sale-report', 'meal-analysis', 'taste-analysis', 'saleClass-analysis', 'pay-method', 'pay-card', 'user-analysis'];
            return routeList.includes(this.currentRouteName);
        }
    },
    data() {
        return {
            showCustomizer: $themeConfig.layout.customizer,
            menuOptions: [...reportOption]
        };
    }
};
</script>
