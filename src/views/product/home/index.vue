<template>
  <section>
    <HomeMenu
      :title="$t('menu')"
      :options="menuOptions"
      @clickItem="clickItemFun"
    ></HomeMenu>
    <!--菜单-导入导出-->
    <ImportExportPopup ref="ImportExportPopup"></ImportExportPopup>
    <!--菜单-修改价格-->
    <EditPricePopup ref="EditPricePopup"></EditPricePopup>
  </section>
</template>

<script>
import { productOptions } from "./option";
import ImportExportPopup from "../components/ImportExportPopup";
import EditPricePopup from "../components/EditPricePopup";

export default {
  components: {
    ImportExportPopup,
    EditPricePopup,
  },
  data() {
    return {
      menuOptions: [...productOptions],
    };
  },
  methods: {
    clickItemFun(item) {
      if (item.name) {
        this.$router.push({
          ...item,
        });
      } else if (item.popupRef) {
        if (this.$permissionIntercept(this.$route.name)) return;
        this.$refs[item.popupRef].visible = true;
      }
    },
  },
};
</script>

<style></style>
