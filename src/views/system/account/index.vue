<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex"></Tabs>
    <Personal v-show="tabIndex === 0"></Personal>
    <MealAndBill v-show="tabIndex === 1"></MealAndBill>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import Personal from './personal/Personal2'
  import MealAndBill from './meal-and-bill/MealAndBill'
  export default {
    components: {
      Tabs,
      Personal,
      MealAndBill
    },
    data() {
      return {
        tabIndex: 0,
        tabsArr: [
          //个人资料
          {title: this.$t('personalData')},
          //套餐&账单
          {title: this.$t('packageAndBill')},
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
