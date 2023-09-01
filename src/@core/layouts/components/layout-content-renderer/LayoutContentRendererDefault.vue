<template>
  <div
    class="app-content content d-flex flex-column overflow-y-scroll"
    :class="[{'show-overlay': $store.state.app.shallShowOverlay}, $route.meta.contentClass]"
  >
    <div class="content-overlay" />
    <div class="header-navbar-shadow" />
    <div
      class="content-wrapper d-flex flex-column flex-fill"
      :class="contentWidth === 'boxed' ? 'container p-0' : null"
    >
      <slot name="breadcrumb">
        <app-breadcrumb />
      </slot>
      <div class="content-body d-flex flex-column flex-fill">
        <transition
          :name="routerTransition"
          mode="out-in"
        >
          <slot />
        </transition>
      </div>
    </div>
    <footer
      class="footer footer-light position-fixed"
      :class="[footerTypeClass]"
    >
      <slot name="footer">
        <app-footer />
      </slot>
    </footer>
  </div>
</template>

<script>
import AppBreadcrumb from '@core/layouts/components/AppBreadcrumb.vue'
import AppFooter from '@core/layouts/components/AppFooter.vue'
import useAppConfig from '@core/app-config/useAppConfig'

export default {
  components: {
    AppBreadcrumb,
    AppFooter
  },
  setup() {
    const { routerTransition, contentWidth } = useAppConfig()

    return {
      routerTransition, contentWidth,
    }
  },
}
</script>

<style lang="scss">
@import "~@core/scss/base/themes/bordered-layout.scss";
.footer {
  position: static !important;
  bottom: 0;
  left: 0;
  right: 0;
  margin-top: 2rem;
}
</style>

<style scoped>
  .content {
    min-height: calc(100% - 4.5rem);
    max-height: calc(100% - 4.5rem);
    overflow-x: hidden;
    top: 4.45rem;
    padding: 2rem 2rem 0 !important;
  }
</style>
