<template>
  <ul>
    <component
      :is="resolveNavItemComponent(i18Fun(menu))"
      v-for="menu in items"
      :key="menu.header || menu.title"
      :item="menu"
    />
  </ul>
</template>

<script>
import { resolveVerticalNavMenuItemComponent as resolveNavItemComponent } from '@core/layouts/utils'
import { provide, ref } from '@vue/composition-api'
import VerticalNavMenuHeader from '../vertical-nav-menu-header'
import VerticalNavMenuLink from '../vertical-nav-menu-link/VerticalNavMenuLink.vue'
import VerticalNavMenuGroup from '../vertical-nav-menu-group/VerticalNavMenuGroup.vue'

export default {
  components: {
    VerticalNavMenuHeader,
    VerticalNavMenuLink,
    VerticalNavMenuGroup,
  },
  props: {
    items: {
      type: Array,
      required: true,
    },
  },
  setup() {
    provide('openGroups', ref([]))

    return {
      resolveNavItemComponent,
    }
  },
  methods:{
    //处理菜单栏的国际化
    i18Fun(menu){
      if(menu.i18nKey){
        menu.title = this.$t(menu.i18nKey)
      }
      if(menu.children?.length){
        menu.children.forEach(item => {
          if(menu.i18nKey){
            item.title = this.$t(item.i18nKey)
            console.log("===item.title===", item.title)
          }
        })
      }
      return  menu
    }
  }
}
</script>
