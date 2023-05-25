<template>
  <section>
    <HomeMenu title="菜单" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
    <!--菜单-导入导出-->
    <ImportExportPopup ref="ImportExportPopup"></ImportExportPopup>
    <!--菜单-修改价格-->
    <EditPricePopup ref="EditPricePopup"></EditPricePopup>
  </section>
</template>

<script>
  import {productOptions} from './option'
  import ImportExportPopup from '../components/ImportExportPopup'
  import EditPricePopup from '../components/ImportExportPopup'

  export default {
    components: {
      ImportExportPopup,
      EditPricePopup
    },
    data() {
      return {
        menuOptions: [...productOptions]
      }
    },
    methods: {
      clickItemFun(item) {
        if(item.name){
          this.$router.push({
            name: item.name,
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
