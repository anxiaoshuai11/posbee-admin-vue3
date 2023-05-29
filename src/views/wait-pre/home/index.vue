<template>
  <section>
    <HomeMenu title="等位&预约" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
  </section>
</template>

<script>
  import {waitPreOptions} from './option'

  export default {
    components: {
    },
    data() {
      return {
        menuOptions: [...waitPreOptions]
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
