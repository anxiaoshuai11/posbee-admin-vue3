<template>
  <div class="daySet mt-2">
    <div class="color333 font-small-4">每天</div>
    <div class="daySet--item mt-1 d-flex align-items-center" v-for="(item, index) in timeArr" :key="index">
      <TimePicker v-model="item.startTime"></TimePicker>
      <div class="ml-2 mr-2">—</div>
      <TimePicker v-model="item.endTime"></TimePicker>
      <div class="daySet--item-btn ml-5" @click="addBtn(index)">
        <img src="../../../../assets/wait-pre/icon_add.png" alt="">
      </div>
      <div class="daySet--item-btn ml-2" @click="deleteBtn(index)" v-show="timeArr.length > 1">
        <img src="../../../../assets/wait-pre/icon_close.png" alt="">
      </div>
    </div>
  </div>
</template>

<script>
  import TimePicker from '@/components/TimePicker/TimePicker'
  export default {
    components: {
      TimePicker
    },
    data() {
      return{
        timeArr: [
          {startTime: '11:00', endTime: '23:00'},
        ]
      }
    },
    watch: {
      timeArr: {
        handler(newVal) {
          this.$emit('change', newVal)
        },
        deep: true
      }
    },
    methods: {
      addBtn(index) {
        this.timeArr.splice(index, 0,   {startTime: '11:00', endTime: '23:00'})
      },
      deleteBtn(index) {
        this.timeArr = this.timeArr.filter((item, i) => index !== i)
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-flatpicker.scss';
  .daySet{
    &--item{
      width: 100%;
      background-color: #F5F5FA;
      border-radius: 4px;
      padding: 17px 20px;
      &-btn{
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
  }
</style>
