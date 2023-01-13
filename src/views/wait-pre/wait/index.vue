<template>
  <div class="wait">
    <Tabs @change="changeTab" :activeIndex="tabIndex"></Tabs>
    <WaitList v-show="tabIndex === 0"></WaitList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
    <SMS v-show="tabIndex === 2"></SMS>
    <SendMsg v-show="tabIndex === 3"></SendMsg>
    <People v-show="tabIndex === 4"></People>
  </div>
</template>

<script>
  import Tabs from './components/Tabs'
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
        tabIndex: 4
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
