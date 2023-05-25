<template>
  <div class="meal-item min-h-60 d-flex justify-content-between align-items-center">
    <div class="d-flex align-items-center">
      <b-form-checkbox
        class="mr-12"
        v-model="tableChecked"
        :value="meal.id">
      </b-form-checkbox>
      <img style="width: 50px" v-if="meal.image" :src="item.image" alt="">
      <span>{{meal.name}}</span>
    </div>
    <div class="price-header d-flex align-items-center">2222</div>
  </div>
</template>

<script>

  export default {
    props: {
      meal: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return{
        tableChecked: []
      }
    }
  }

</script>

<style lang="scss" scoped>
  .price-header{
    width: 200px;
  }
  .meal-item{
    background-color: #F5F5FA;
    padding-left: 80px;
  }
</style>
