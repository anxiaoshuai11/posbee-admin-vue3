<template>
  <div class="mt-2">
    <div class="interval d-flex align-items-center"
         :class="index > 0 ? 'mt-1' : ''"
         v-for="(item, index) in intervalArr"
         :key="index"
    >
      <div class="d-flex align-items-center">
        <b-input-group
          style="width: 113px"
          append="分钟"
          class="input-group-merge"
        >
          <b-form-input v-model="item.start" placeholder="时长"/>
        </b-input-group>
        <span class="ml-2 mr-2">—</span>
        <b-input-group
          style="width: 113px"
          append="分钟"
          class="input-group-merge"
        >
          <b-form-input v-model="item.end" placeholder="时长"/>
        </b-input-group>
      </div>
      <div class="interval--close ml-2 mr-0 ml-auto" @click="deleteIntervalBtn(index)">
        <img src="../../../../assets/wait-pre/icon_close.png" alt="">
      </div>
    </div>
    <b-button
      v-ripple.400="'rgba(113, 102, 240, 0.15)'"
      variant="flat-primary"
      class="mt-2 p-0"
      @click="addIntervalFun"
    >
      + 添加时长区间
    </b-button>
  </div>
</template>

<script>

  export default {
    data() {
      return{
        intervalArr: [
          {start: 1, end: 20}
        ]
      }
    },
    watch: {
      intervalArr(newVal) {
        this.$emit('change', newVal)
      }
    },
    methods: {
      addIntervalFun() {
          this.intervalArr.push({start: 1, end: 20})
      },
      deleteIntervalBtn(index) {
        this.intervalArr = this.intervalArr.filter((item,i) => index !== i)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .interval {
    width: 456px;
    padding: 17px 20px;
    background-color: #F5F5FA;
    border-radius: 4px;
    &--close{
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid #E6E6E6;
      background-color: #ffffff;
      cursor: pointer;
      &:hover{
        box-shadow: 0 0 10px #d2d2d2;
      }
      img{
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
      }
    }
  }

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
