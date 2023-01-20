<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex"></Tabs>
    <TagManage v-show="tabIndex === 0"></TagManage>
    <Device v-show="tabIndex === 1"></Device>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import TagManage from './tag-manage/TagManage'
  import Device from './device/Device'

  export default {
    components: {
      Tabs,
      TagManage,
      Device
    },
    data() {
      return {
        tabIndex: 1,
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
