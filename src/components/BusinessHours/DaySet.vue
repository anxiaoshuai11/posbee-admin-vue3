<template>
  <div class="daySet mt-2">
    <div class="daySet--item mt-1 d-flex align-items-center" v-for="(item, index) in timeArr" :key="index">
      <!--每天-->
      <div class="color333 font-small-4 mr-20">{{$t('everyDay')}}</div>
      <TimePicker v-model="item.startTime"></TimePicker>
      <div class="ml-lg-2 mr-lg-2  ml-md-1 mr-md-1">—</div>
      <TimePicker v-model="item.endTime"></TimePicker>
      <div class="d-flex align-items-center justify-content-between w-lg-98 w-md-90 ml-1">
        <div class="daySet--item-btn ml-lg-2 ml-md-2 ml-sm-1" @click="addBtn(index)">
          <feather-icon size="20" icon="PlusIcon"/>
        </div>
        <div class="daySet--item-btn ml-lg-2 ml-md-2 ml-sm-1" @click="deleteBtn(index)" v-show="timeArr.length > 1">
          <feather-icon size="20" icon="XIcon"/>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import TimePicker from '@/components/TimePicker/TimePicker'
  import {dateFormate} from '@/utils/time'

  export default {
    components: {
      TimePicker
    },
    props: {
      value: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return{
        timeArr: []
      }
    },
    watch: {
      timeArr: {
        handler(newVal) {
          this.$emit('input', newVal)
        },
        deep: true
      },
      value: {
        handler(newVal) {
          this.timeArr = newVal
        },
        immediate: true
      }
    },
    methods: {
      //对时间进行校验
      checkFrom() {
        return new Promise((resolve, reject) => {
          let error = {
            check: true,
            msg: ''
          }
          //当天
          let today = dateFormate(new Date(), 'yyyy/MM/dd')
          //保存开始时间和结束时间的时间戳，用于判断时间段重叠
          let intervalArr = []
          if(this.timeArr.length  === 1) {
            return resolve(error)
          }
          //是否都满足条件
          error.check = this.timeArr.every(item => {
            let startStamp = new Date(`${today} ${item.startTime}`).getTime()
            let endStamp = new Date(`${today} ${item.endTime}`).getTime()
            //判断开始时间不能大于结束时间
            if(startStamp > endStamp) {
              //单条时间段的设置中，结束时间不得早于开始时间，请检查
              error.msg = this.$t('startTimeError')
              return false
            }
            //判断时间段是否重叠
            let isOverlap = intervalArr.some(obj => {
              //当前的开始时间是否介于已有的时间之间
              if(startStamp > obj.startStamp && startStamp < obj.endStamp) {
                return true
              }
              //当前的结束时间是否介于已有的时间之间
              if(endStamp > obj.startStamp && endStamp < obj.endStamp) {
                return true
              }
              //历史的开始时间是否介于当前的时间之间
              if(obj.startStamp > startStamp && obj.startStamp < endStamp) {
                return true
              }
              //历史的结束时间是否介于当前的时间之间
              if(obj.endStamp > startStamp && obj.endStamp < endStamp) {
                return true
              }
              //存两个相同的对象
              if(startStamp === obj.startStamp && endStamp ===  obj.endStamp) {
                return true
              }
            })
            intervalArr.push({startStamp, endStamp})
            //时间重叠了
            if(isOverlap) {
              error.msg = this.$t('timeSettingsProcedure')
              return false
            }
            return true
          })
          if(error.check) {
            resolve(error)
          }else {
            reject(error)
            this.$message.error(error.msg)
          }
        })
      },
      addBtn(index) {
        this.timeArr.splice(index + 1, 0,   {startTime: '11:00', endTime: '23:00'})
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
        border: 2px solid #E6E6E6;
        background-color: #ffffff;
        cursor: pointer;
        display: flex;
        justify-content: center;
        align-items: center;
        &:hover{
          transform: scale(1.1);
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
