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
      <div class="color333 font-weight-bolder">{{$t('onlineAppointmentTimeLimit')}}</div>
      <b-row class="mt-2">
        <b-col cols="12" lg="2" md="2">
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
          <DaySet ref="DaySet" v-model="daySetTimeArr" v-show="limitTmeType.type === 'day'"></DaySet>
          <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-show="limitTmeType.type === 'week'"></WeekSet>
        </b-col>
      </b-row>
      <div class="d-flex align-items-center mt-20 flex-wrap">
        <!--客户可预约时间选项为：从开始时间开始每间隔-->
        <div>{{$t('optionsBookingTimeRemark')}}</div>
        <v-select
          class="mr-16 ml-16"
          style="width: 150px"
          v-model="interval"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="title"
          :options="intervalOption"
          :clearable="false"
        />
        <!--展示一个-->
        <div>{{$t('showOne')}}</div>
      </div>
      <!--保存-->
      <b-button class="w-95 mt-4"  variant="primary" @click="saveBusinessBtn">{{$t('save')}}</b-button>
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
        //按天设置
        {type: 'day', title: this.$t('dailySetting'),availableType: 1},
        //按周设置
        {type: 'week', title: this.$t('weeklySetting'),availableType: 2},
      ]
      this.intervalOption = [
        //15分钟
        {title: `15${this.$t('minutes')}`, value: 15},
        //30分钟
        {title: `30${this.$t('minutes')}`, value: 30},
        //60分钟
        {title: `60${this.$t('minutes')}`, value: 60},
      ]
      return {
        waitSwitch: true,
        limitTmeType:  {type: 'day', title: this.$t('dailySetting'),availableType: 1},
        //按天设置
        daySetTimeArr: [
          {startTime: '11:00', endTime: '23:00'},
        ],
        //按周设置
        weekSetTimeArr: [
          {
            title: this.$t('Monday'),
            dateOfWeek: 'Mon',
            dayNum: 1,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Tuesday'),
            dateOfWeek: 'Tue',
            dayNum: 2,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Wednesday'),
            dateOfWeek: 'Wed',
            dayNum: 3,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Thursday'),
            dateOfWeek: 'Thur',
            dayNum: 4,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Friday'),
            dateOfWeek: 'Fri',
            dayNum: 5,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Saturday'),
            dateOfWeek: 'Sat',
            dayNum: 6,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Sunday'),
            dateOfWeek: 'Sun',
            dayNum: 7,
            status: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
        ],
        interval:  {title: `15${this.$t('minutes')}`, value: 15},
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
          }
          //按周
          if(weekAvailableTimeVO) {
            let weekSetTimeArr = [
              {title: this.$t('Monday'),  dateOfWeek: 'Mon', dayNum: 1, status: false, timeArr: []},
              {title: this.$t('Tuesday'),  dateOfWeek: 'Tue', dayNum: 2, status: false, timeArr: []},
              {title: this.$t('Wednesday'),  dateOfWeek: 'Wed', dayNum: 3, status: false, timeArr: []},
              {title: this.$t('Thursday'),  dateOfWeek: 'Thur', dayNum: 4, status: false, timeArr: []},
              {title: this.$t('Friday'),  dateOfWeek: 'Fri', dayNum: 5, status: false, timeArr: []},
              {title: this.$t('Saturday'),  dateOfWeek: 'Sat', dayNum: 6, status: false, timeArr: []},
              {title: this.$t('Sunday'),  dateOfWeek: 'Sun', dayNum: 7, status: false, timeArr: []},
            ]
            this.weekSetTimeArr = weekSetTimeArr.map(week => {
              //weekAvailableTimeVO[week.dayNum]获取当前的星期对应的数据
              //判断是否开启
              week.status = weekAvailableTimeVO[week.dayNum][0]?.status === 1
              //时间的数组
              week.timeArr = weekAvailableTimeVO[week.dayNum]?.map(obj => {
                let startTime = dateFormate(new Date(obj.startTime), 'hh:mm')
                let endTime = dateFormate(new Date(obj.endTime), 'hh:mm')
                return {
                  startTime,
                  endTime
                }
              })
              if(week.timeArr.length === 0){
                week.timeArr = [{startTime: '11:00', endTime: '23:00'}]
              }
              return week
            })
            console.log("==this.weekSetTimeArr", this.weekSetTimeArr)
          }
        })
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
