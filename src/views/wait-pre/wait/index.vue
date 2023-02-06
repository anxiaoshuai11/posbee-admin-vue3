<template>
  <div class="wait">
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0">
        <b-button class="" size="sm" variant="primary">等位URL</b-button>
      </div>
    </Tabs>
    <WaitList v-show="tabIndex === 0"></WaitList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
    <SMS v-show="tabIndex === 2"></SMS>
    <SendMsg v-show="tabIndex === 3"></SendMsg>
    <People v-show="tabIndex === 4"></People>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import WaitList from './wait-list/WaitList'
  import BaseSetting from './base-setting/BaseSetting'
  import SMS from './SMS/SMS'
  import SendMsg from './send-msg/SendMsg'
  import People from './people/People'

  export default {
    components: {
      Tabs,
      WaitList,
      BaseSetting,
      SMS,
      SendMsg,
      People
    },
    data() {
      return {
        tabIndex: 1,
        tabsArr: [
          {title: '等位列表'},
          {title: '基础设置'},
          {title: 'SMS信息设置'},
          {title: '手动发送信息设置'},
          {title: '人数规模设置'},
        ]
      }
    },
    mounted() {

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
