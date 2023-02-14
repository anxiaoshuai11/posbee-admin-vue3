<template>
  <div>
    <!--预约基础设置-->
    <BaseSet :baseSetting="reservationBaseSetting"></BaseSet>
    <!--预约就餐人数限制-->
    <PeopleSet :baseSetting="reservationBaseSetting"></PeopleSet>
    <!--预约时间限制-->
    <DayNumSet :baseSetting="reservationBaseSetting"></DayNumSet>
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
          <DaySet ref="DaySet" v-model="daySetTimeArr" v-show="limitTmeType.type === 'day'" @change="daySetChange"></DaySet>
          <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-show="limitTmeType.type === 'week'" @change="weekSetChange"></WeekSet>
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
      <b-button class="w-95 mt-4"  variant="primary" @click="saveBusinessBtn">保存</b-button>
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
  import {mapState} from 'vuex'
  import {dateFormate} from '@/utils/time'
  import {merchant_business} from '@/api/modules/wait'
  import {get_base_setting} from '../../../../api/modules/pre'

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
        {type: 'day', title: '按天设置',availableType: 1},
        {type: 'week', title: '按周设置',availableType: 2},
      ]
      this.intervalOption = [
        {title: '15分钟', value: 15},
        {title: '30分钟', value: 30},
        {title: '60分钟', value: 60},
      ]
      return {
        waitSwitch: true,
        limitTmeType:  {type: 'day', title: '按天设置',availableType: 1},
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
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期二',
            dateOfWeek: 'Tue',
            dayNum: 2,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期三',
            dateOfWeek: 'Wed',
            dayNum: 3,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期四',
            dateOfWeek: 'Thur',
            dayNum: 4,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期五',
            dateOfWeek: 'Fri',
            dayNum: 5,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期六',
            dateOfWeek: 'Sat',
            dayNum: 6,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: '星期日',
            dateOfWeek: 'Sun',
            dayNum: 7,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
        ],
        interval: {title: '15分钟', value: 15},
        //预约基础设置
        reservationBaseSetting: {},
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    mounted() {
      this.getBaseSetting()
    },
    methods: {
      getBaseSetting() {
        //获取页面配置
        get_base_setting({merchantId: this.userInfo.merchantId}).then((res) => {
          const {reservationBaseSetting,dayAvailableTimeVO, weekAvailableTimeVO} = res
          this.reservationBaseSetting = reservationBaseSetting
          this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === reservationBaseSetting.availableByType)

          //按天
          if (dayAvailableTimeVO?.length) {
            this.daySetTimeArr = dayAvailableTimeVO?.map(item => {
              let startTime = dateFormate(new Date(item.startTime), 'hh:mm')
              let endTime = dateFormate(new Date(item.endTime), 'hh:mm')

              return{
                startTime,
                endTime,
              }
            })
            //按周
            if(weekAvailableTimeVO?.length) {
              let weekAvailableTime = weekAvailableTimeVO?.map(item => {
                item.startTime = dateFormate(new Date(item.startTime), 'hh:mm')
                item.endTime = dateFormate(new Date(item.endTime), 'hh:mm')
                return item
              })
              this.weekSetTimeArr = [
                {title: '星期一',  dateOfWeek: 'Mon', dayNum: 1, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 1)},
                {title: '星期二',  dateOfWeek: 'Tue', dayNum: 2, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 2)},
                {title: '星期三',  dateOfWeek: 'Wed', dayNum: 3, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 3)},
                {title: '星期四',  dateOfWeek: 'Thur', dayNum: 4, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 4)},
                {title: '星期五',  dateOfWeek: 'Fri', dayNum: 5, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 5)},
                {title: '星期六',  dateOfWeek: 'Sat', dayNum: 6, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 6)},
                {title: '星期日',  dateOfWeek: 'Sun', dayNum: 7, status: false, timeArr: weekAvailableTime.filter(item => item.dayNum === 7)},
              ]
            }
          }
        })
      },
      //按天设置的的时间发生变化
      daySetChange(val) {
        this.daySetTimeArr =  val
      },
      weekSetChange(val) {
        this.weekSetTimeArr = val
      },
      saveBusinessBtn() {
        let baseParams = {
          availableType: this.limitTmeType.availableType,
          merchantId: this.userInfo.merchantId,
          // reservationInterval
          //1->营业时间 2->等位 3->预约 4->网络点餐
          type: 3,
        }
        let today = dateFormate(new Date(), 'yyyy/MM/dd')

        if(this.limitTmeType.type === 'day') {
          this.$refs['DaySet'].checkFrom().then(res => {
            this.dayBusiness(baseParams, today)
          }).catch(error =>  {
            console.log('按天设置校验失败', error)
          })
        }else if(this.limitTmeType.type === 'week') {
          this.$refs['WeekSet'].checkFrom().then(res => {
            this.weekBusiness(baseParams, today)
          }).catch(error =>  {
            console.log('按周设置校验失败', error)
          })
        }
      },
      //保存按天设置
      dayBusiness(baseParams, today) {
        const {daySetTimeArr} = this
        let businessTimeList = daySetTimeArr.map(item => {
          let startTime = new Date(`${today} ${item.startTime}`).getTime()
          let endTime = new Date(`${today} ${item.endTime}`).getTime()
          return {
            dateOfWeek: item.dateOfWeek,
            dayNum: 0,
            // enable: 1,
            startTime,
            endTime
          }
        })
        let params = {
          ...baseParams,
          reservationInterval: this.interval?.value,
          updateBusinessTime: {
            businessTimeList
          }
        }
        merchant_business(params).then(res => {
          this.$message.success()
        })
      },
      //保存按周设置
      weekBusiness(baseParams, today) {
        const {weekSetTimeArr} = this
        let businessTimeList = []
        weekSetTimeArr.map(obj => {
          obj.timeArr.map(item => {
            let startTime = new Date(`${today} ${item.startTime}`).getTime()
            let endTime = new Date(`${today} ${item.endTime}`).getTime()

            businessTimeList.push({
              dateOfWeek: obj.dateOfWeek,
              dayNum: obj.dayNum,
              status: obj.status ? 1 : 0,
              startTime,
              endTime
            })
          })
        })
        let params = {
          ...baseParams,
          reservationInterval: this.interval?.value,
          updateBusinessTime: {
            businessTimeList
          }
        }
        merchant_business(params).then(res => {
          this.$message.success()
        })
      },
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
