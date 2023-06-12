<template>
  <section>
    <HomeMenu :title="$t('order')" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
  </section>
</template>

<script>
  import {orderOption} from './option'

  export default {
    components: {
    },
    data() {
      return {
        menuOptions: [...orderOption]
      }
    },
    methods: {
      clickItemFun(item) {
        if(item.name) {
          this.$router.push({
            ...item
          })
        }else if(item.popupRef) {
          this.$refs[item.popupRef].visible = true
        }
      }
    }
  }

</script>

<style>

</style>
