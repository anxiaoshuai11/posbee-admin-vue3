<template>
  <div class="wait">
    <Tabs @change="changeTab"></Tabs>
    <WaitList v-show="tabIndex === 0"></WaitList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
    <SMS v-show="tabIndex === 2"></SMS>
  </div>
</template>

<script>
  import Tabs from './components/Tabs'
  import WaitList from './wait-list/WaitList'
  import BaseSetting from './base-setting/BaseSetting'
  import SMS from './SMS/SMS'

  export default {
    components: {
      Tabs,
      WaitList,
      BaseSetting,
      SMS
    },
    data() {
      return {
        tabIndex: 2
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
