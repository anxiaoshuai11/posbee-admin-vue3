<template>
  <div class="container">
    <div class="step" v-for="(item, index) in stepArr" :key="index">
      <div class="stepNum">{{item.step}}</div>
      <div class="title ml-lg-1 ml-sm-1">{{item.title}}</div>
    </div>
  </div>
</template>

<script>

  export default {
    props:{
      stepArr: {
        type: Array,
        default: () => []
      }
    }
  }

</script>

<style lang="scss" scoped>
  .container{
    display: flex;
    align-items: center;
    .step{
      display: flex;
      justify-content: flex-start;
      align-items: center;
    }
    .stepNum{
      width: 2.28rem;
      height: 2.28rem;
      background-color: #695AFF;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #ffffff;
      font-size: 1.14rem;
      font-weight: bold;
      border-radius: 0.28rem;
    }
    .title{
      color: #695AFF;
      font-size: 1rem;
    }
    .step-active{

    }
  }
</style>
