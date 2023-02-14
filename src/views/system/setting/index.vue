<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0" v-show="tabIndex === 1">
        <b-button class="" size="sm" variant="primary" @click="$refs['Device'].AddDeviceModalFun()">新建设备</b-button>
      </div>
    </Tabs>
    <TagManage v-show="tabIndex === 0"></TagManage>
    <Device v-show="tabIndex === 1" ref="Device"></Device>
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

<style lang="scss">
  @import '@core/scss/vue/libs/vue-wizard.scss';
</style>
