<template>
    <div
        class="app-content content d-flex flex-column overflow-y-scroll"
        :class="[{ 'show-overlay': $store.state.app.shallShowOverlay }, { 'no-padding': $route.path.includes('/report/') }, $route.meta.contentClass]"
    >
        <div class="content-overlay" />
        <div class="header-navbar-shadow" />
        <div class="content-wrapper d-flex flex-column flex-fill" :class="contentWidth === 'boxed' ? 'container p-0' : null">
            <slot name="breadcrumb">
                <app-breadcrumb />
            </slot>
            <div class="content-body d-flex flex-column flex-fill">
                <transition :name="routerTransition" mode="out-in">
                    <slot />
                </transition>
            </div>
        </div>
        <footer class="footer footer-light" :class="[footerTypeClass]" v-if="showFooter">
            <slot name="footer">
                <app-footer />
            </slot>
        </footer>
    </div>
</template>

<script>
import AppBreadcrumb from '@core/layouts/components/AppBreadcrumb.vue';
import AppFooter from '@core/layouts/components/AppFooter.vue';
import useAppConfig from '@core/app-config/useAppConfig';
import useVerticalLayout from '@core/layouts/layout-vertical/useVerticalLayout';

export default {
    components: {
        AppBreadcrumb,
        AppFooter
    },
    data() {
        return {
            // 打印范围页面不要底部footer
            routeList: ['printerRange'],
            showFooter: true
        };
    },
    watch: {
        $route: {
            handler(newVal) {
                this.showFooter = !this.routeList.includes(newVal.name);
            },
            immediate: true
        }
    },
    setup() {
        const { routerTransition, contentWidth, navbarType, footerType } = useAppConfig();
        const { footerTypeClass } = useVerticalLayout(navbarType, footerType);

        return {
            routerTransition,
            contentWidth,
            footerTypeClass
        };
    }
};
</script>

<style lang="scss">
@import '~@core/scss/base/themes/bordered-layout.scss';
.footer {
    position: static !important;
    bottom: 0;
    left: 0;
    right: 0;
    margin-top: 2rem;
    margin-left: 0 !important;
}
</style>

<style scoped>
@media screen and (max-width: 576px) {
    .content {
        min-height: calc(100% - 4.5rem);
        max-height: calc(100% - 4.5rem);
        overflow-x: hidden;
        top: 4.45rem;
        padding: 1rem 1rem 0 !important;
        -webkit-overflow-scrolling: auto !important;
        overflow-y: auto;
    }
    .no-padding {
        padding: 0 !important;
    }
}
@media screen and (min-width: 576px) {
    .content {
        min-height: calc(100% - 4.5rem);
        max-height: calc(100% - 4.5rem);
        overflow-x: hidden;
        top: 4.45rem;
        padding: 2rem 2rem 0 !important;
        -webkit-overflow-scrolling: auto !important;
        overflow-y: auto;
    }
}
</style>
l
