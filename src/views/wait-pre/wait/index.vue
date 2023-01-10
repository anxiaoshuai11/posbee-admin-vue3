<template>
  <div class="wait">
    <Tabs @change="changeTab"></Tabs>
    <WaitList v-show="tabIndex === 0"></WaitList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
  </div>
</template>

<script>
  import Tabs from './components/Tabs'
  import WaitList from './WaitList/WaitList'
  import BaseSetting from './BaseSetting/BaseSetting'
  export default {
    components: {
      Tabs,
      WaitList,
      BaseSetting
    },
    data() {
      return {
        tabIndex: 1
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
