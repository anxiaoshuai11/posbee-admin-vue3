<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0">
        <b-button class="" size="sm" variant="primary">预约URL</b-button>
      </div>
    </Tabs>
    <PreList v-show="tabIndex === 0"></PreList>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import PreList from './pre-list/PreList'

  export default {
    components: {
      Tabs,
      PreList
    },
    data() {
      return {
        tabIndex: 0,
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
