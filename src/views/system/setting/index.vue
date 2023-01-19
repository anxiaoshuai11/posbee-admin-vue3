<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex"></Tabs>
    <TagManage v-show="tabIndex === 0"></TagManage>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import TagManage from './tag-manage/TagManage'

  export default {
    components: {
      Tabs,
      TagManage
    },
    data() {
      return {
        tabIndex: 0,
        tabsArr: [
          {title: '标签设置'},
          {title: '设备管理'},
        ]
      }
    },
    methods: {
      changeTab(val) {
        this.tabIndex = val
      }
    }
  }
</script>

<style lang="scss" scoped>

</style>
