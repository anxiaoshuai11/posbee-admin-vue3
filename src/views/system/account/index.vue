<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex"></Tabs>
    <Personal v-show="tabIndex === 0"></Personal>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import Personal from './personal/Personal'
  export default {
    components: {
      Tabs,
      Personal
    },
    data() {
      return {
        tabIndex: 0,
        tabsArr: [
          {title: '个人资料'},
          {title: '套餐&账单'},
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

<style>

</style>
