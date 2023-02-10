<template>
  <div>
    <!--预约基础设置-->
    <BaseSet></BaseSet>
    <!--预约就餐人数限制-->
    <PeopleSet></PeopleSet>
    <!--预约时间限制-->
    <DayNumSet></DayNumSet>
    <!--预约到店时间限制-->
    <div class="default-card mt-12 p-4">
      <div class="color333 font-weight-bolder">预约时间限制（线上）</div>
      <b-row class="mt-2">
        <b-col cols="12" md="2">
          <v-select
            v-model="limitTmeType"
            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
            label="title"
            :options="limitTimeTypeOption"
            :clearable="false"
          />
        </b-col>
      </b-row>
      <b-row>
        <b-col sm="12" md="12" lg="8">
          <DaySet ref="DaySet" v-show="limitTmeType.type === 'day'" @change="daySetChange"></DaySet>
          <WeekSet ref="WeekSet" v-show="limitTmeType.type === 'week'" @change="weekSetChange"></WeekSet>
        </b-col>
      </b-row>
      <div class="d-flex align-items-center mt-20">
        <div>*客户可预约时间选项为：从开始时间开始每间隔</div>
        <v-select
          class="mr-16 ml-16"
          style="width: 110px"
          v-model="interval"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="title"
          :options="intervalOption"
          :clearable="false"
        />
        <div>展示一个</div>
      </div>
      <b-button class="w-95 mt-4"  variant="primary" @click="saveLimitTimeBtn">保存</b-button>
    </div>
  </div>
</template>

<script>
  import BaseSet from './components/BaseSet'
  import PeopleSet from './components/PeopleSet'
  import DayNumSet from './components/DayNumSet'
  import DaySet from './components/DaySet'
  import WeekSet from './components/WeekSet'
  import vSelect from 'vue-select'

  export default {
    components: {
      vSelect,
      BaseSet,
      PeopleSet,
      DayNumSet,
      DaySet,
      WeekSet
    },
    data() {
      this.limitTimeTypeOption = [
        {type: 'day', title: '按天设置', active: true},
        {type: 'week', title: '按周设置', active: false},
      ]
      this.intervalOption = [
        {title: '15分钟'},
        {title: '30分钟'},
        {title: '60分钟'},
      ]
      return {
        waitSwitch: true,
        limitTmeType: {type: 'day', title: '按天设置', active: true},
        //按天设置
        daySetTimeArr: [
          {startTime: '11:00', endTime: '23:00'},
        ],
        //按周设置
        weekSetTimeArr: [
          {
            title: '星期一',
            dateOfWeek: 'Mon',
            dayNum: 1,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期二',
            dateOfWeek: 'Tue',
            dayNum: 2,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期三',
            dateOfWeek: 'Wed',
            dayNum: 3,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期四',
            dateOfWeek: 'Thur',
            dayNum: 4,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期五',
            dateOfWeek: 'Fri',
            dayNum: 5,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期六',
            dateOfWeek: 'Sat',
            dayNum: 6,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期日',
            dateOfWeek: 'Sun',
            dayNum: 7,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
        ],
        interval:  {title: '15分钟'}
      }
    },
    methods: {
      //按天设置的的时间发生变化
      daySetChange(val) {
        this. daySetTimeArr =  val
      },
      weekSetChange(val) {
        this.weekSetTimeArr = val
      },
      saveLimitTimeBtn() {
        if(this.limitTmeType.type === 'day') {
          this.$refs['DaySet'].checkFrom().then(res => {
            console.log('===校验通过了DaySet', res)
          }).catch(error =>  {
            console.log('===失败DaySet', error)
          })
        }else if(this.limitTmeType.type === 'week') {
          this.$refs['WeekSet'].checkFrom().then(res => {
            console.log('===校验WeekSet通过了', res)
          }).catch(error =>  {
            console.log('===失败WeekSet', error)
          })
        }
      },
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
