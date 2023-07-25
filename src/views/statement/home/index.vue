<template>
  <section>
    <HomeMenu :title="$t('reportForm')" :options="menuOptions" :is-switch="true" @clickItem="clickItemFun"></HomeMenu>
  </section>
</template>

<script>
import { statementOption } from '../option'

export default {
  data() {
    return {
      menuOptions: [...statementOption],
    }
  },
  methods: {
    clickItemFun(item) {
      if (item.name) {
        this.$router.push({
          ...item,
        })
      } else if (item.popupRef) {
        this.$refs[item.popupRef].visible = true
      }
    },
  },
}
</script>

<style>

</style>
