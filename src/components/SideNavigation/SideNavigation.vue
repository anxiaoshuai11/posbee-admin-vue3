<template>
  <div
    class="customizer d-none d-md-block"
    :class="{'open': isCustomizerOpen}"
  >
    22121122
  </div>
</template>

<script>
export default {
  data() {
    return {
      isCustomizerOpen: false
    }
  },
  mounted() {
    this.$bus.$on('openSlideNav', () => {
      this.isCustomizerOpen = true
    })
    document.addEventListener('click', () => {
      this.isCustomizerOpen = false
    })
  }
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>

<style lang="scss" scoped>
@import '~@core/scss/base/bootstrap-extended/include';
@import '~@core/scss/base/components/variables-dark';
.customizer{
  width: 150px;
}
</style>
