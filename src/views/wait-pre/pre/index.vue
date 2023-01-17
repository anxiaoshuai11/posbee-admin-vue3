<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0">
        <b-button class="" size="sm" variant="primary">预约URL</b-button>
      </div>
    </Tabs>
    <PreList v-show="tabIndex === 0"></PreList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import PreList from './pre-list/PreList'
  import BaseSetting from './base-setting/BaseSetting'

  export default {
    components: {
      Tabs,
      PreList,
      BaseSetting
    },
    data() {
      return {
        tabIndex: 1,
        tabsArr: [
          {title: '预约列表'},
          {title: '基础设置'},
          {title: 'SMS信息设置'},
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
