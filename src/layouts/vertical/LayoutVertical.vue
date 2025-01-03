<template>
    <layout-vertical>
        <keep-alive :include="keepAliveList">
            <router-view />
        </keep-alive>

        <app-customizer v-if="showCustomizer" slot="customizer" />
    </layout-vertical>
</template>

<script>
import LayoutVertical from '@core/layouts/layout-vertical/LayoutVertical.vue';
import AppCustomizer from '@core/layouts/components/app-customizer/AppCustomizer.vue';
import { $themeConfig } from '@themeConfig';
import { mapState } from 'vuex';
export default {
    components: {
        AppCustomizer,
        LayoutVertical
    },
    computed: {
        ...mapState('menu', ['keepAliveList'])
    },
    data() {
        return {
            showCustomizer: $themeConfig.layout.customizer
        };
    }
};
</script>
