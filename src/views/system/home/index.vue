<template>
  <section>
    <HomeMenu title="系统" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
  </section>
</template>

<script>
  import {systemOption} from './option'

  export default {
    components: {
    },
    data() {
      return {
        menuOptions: [...systemOption]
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
