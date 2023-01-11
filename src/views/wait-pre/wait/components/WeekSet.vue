<template>
 <div>
   <div class="weekSet mt-2" v-for="(week, weekIndex) in weekTime" :key="weekIndex">
     <div class="d-flex justify-content-between align-items-center">
       <div class="color333 font-small-4">{{week.title}}</div>
       <div class="d-flex">
         <b-button
           class="cancel-btn all-btn d-flex align-items-center justify-content-center mr-2"
           variant="outline-primary"
           @click="applyToAll(weekIndex)">
           <span class="color333 font-small-4">应用到全部</span>
         </b-button>
         <b-form-checkbox
           :checked="week.switch"
           name="check-button"
           switch
           inline
         >
         </b-form-checkbox>
       </div>
     </div>
     <div class="weekSet--item mt-1 d-flex align-items-center" v-for="(item, index) in week.timeArr" :key="index">
       <TimePicker v-model="item.startTime"></TimePicker>
       <div class="ml-2 mr-2">—</div>
       <TimePicker v-model="item.endTime"></TimePicker>
       <div class="weekSet--item-btn ml-5" @click="addBtn(weekIndex, index)">
         <img src="../../../../assets/wait-pre/icon_add.png" alt="">
       </div>
       <div class="weekSet--item-btn ml-2" @click="deleteBtn(weekIndex, index)" v-show="week.timeArr.length > 1">
         <img src="../../../../assets/wait-pre/icon_close.png" alt="">
       </div>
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
        weekTime: [
          {
            title: '星期一',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期二',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期三',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期四',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期五',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期六',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期日',
            switch: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
        ]
      }
    },
    watch: {
      weekTime: {
        handler(newVal) {
          this.$emit('change', newVal)
        },
        deep: true
      }
    },
    methods: {
      addBtn(weekIndex, index) {
        this.weekTime[weekIndex].timeArr.splice(index, 0,   {startTime: '11:00', endTime: '23:00'})
      },
      deleteBtn(weekIndex, index) {
        this.weekTime[weekIndex].timeArr = this.weekTime[weekIndex].timeArr.filter((item, i) => index !== i)
      },
      applyToAll(weekIndex) {
        let arr = this.weekTime[weekIndex].timeArr
        this.weekTime = this.weekTime.map(item => {
          item.timeArr = arr
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-flatpicker.scss';
  .weekSet{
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
  .all-btn{
    height: 28px;
  }
</style>
