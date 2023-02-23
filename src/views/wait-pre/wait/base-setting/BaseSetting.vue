<template>
  <div class="base">
    <div class="default-card p-4">
      <!--等位开关设置-->
      <div class="font-small-4 font-weight-bolder color333">{{$t('waitSwitchSetting')}}</div>
      <div class="mt-2 d-flex color333 flex-start">
        <!--在线等位功能开关-->
        <span class="mr-1">{{$t('onlineAllelicSwitch')}}</span>
        <b-form-checkbox
          v-model="waitSwitch"
          name="check-button"
          switch
          inline
          @change="waitSwitchChange"
        >
        </b-form-checkbox>
      </div>
      <!--<TimePicker></TimePicker>-->
    </div>
    <!--等位就餐人数限制（线上）-->
    <div class="default-card mt-12 p-4">
      <div class="color333 font-weight-bolder">{{$t('onlineTableLimit')}}</div>
      <div class="d-flex align-items-center mt-2">
        <!--人数-->
        <span class="color333 mr-1">{{$t('numPeople')}}</span>
        <b-form-input
          v-model="peopleLimit.minNum"
          type="number"
          style="width: 113px"
          :placeholder="$t('minNumPeople')"
        />
        <!--至-->
        <span class="color333 mr-1 ml-1">{{$t('to')}}</span>
        <b-form-input
          v-model="peopleLimit.maxNum"
          type="number"
          style="width: 113px"
          :placeholder="$t('maxNumPeople')"
        />
      </div>
      <!--设置成功后，在线排队取号页面的就餐人数选项就会根据以上配置展示。门店IPad、后台不受限制-->
      <div class="mt-2 font-small-2 color999">{{$t('peopleRemark')}}</div>
      <b-button class="w-95 mt-4" variant="primary" @click="savePeopleLimitBtn">{{$t('save')}}</b-button>
    </div>
    <!--添加等位时间限制（线上）-->
    <div class="default-card mt-12 p-4">
      <div class="color333 font-weight-bolder">{{$t('addWaitingTimeLimit')}}</div>
      <b-row class="mt-2">
        <b-col cols="12" lg="2" md="4">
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
      <!--设置成功后，线上等位的排队取号页面中，客户可以在以上配置的时间段提交等位订单-->
      <div class="mt-2 font-small-2 color999">{{$t('waitLimitRemark')}}</div>
      <!--保存-->
      <b-button class="w-95 mt-4" variant="primary" @click="saveBusinessBtn">{{$t('save')}}</b-button>
    </div>
    <!--客户等待时长区间设置-->
    <div class="default-card mt-12 p-4">
      <div class="color333 font-weight-bolder">{{$t('customerWaitSetting')}}</div>
      <IntervalSet v-model="intervalArr" ref="IntervalSet"></IntervalSet>
      <!--保存-->
      <b-button class="w-95 mt-2" variant="primary" @click="saveIntervalBtn">{{$t('save')}}</b-button>
    </div>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import DaySet from './components/DaySet'
  import WeekSet from './components/WeekSet'
  import IntervalSet from './components/IntervalSet'
  import {dateFormate} from '@/utils/time'
  import {mapState} from 'vuex'
  import {
    get_wait_base_setting,
    set_wait_online_open,
    set_people_limit,
    set_wait_timer,
    get_wait_timer,
    merchant_business
  } from '@/api/modules/wait'
  import TimePicker from '@/components/TimePicker2/TimePicker'

  export default {
    components: {
      vSelect,
      DaySet,
      WeekSet,
      IntervalSet,
      TimePicker
    },
    data() {
      this.limitTimeTypeOption = [
        //按天设置
        {type: 'day', title: this.$t('dailySetting'),availableType: 1, active: true},
        //按周设置
        {type: 'week', title: this.$t('weeklySetting'),availableType: 2, active: false},
      ]
      return {
        waitSwitch: false,
        peopleLimit: {
          minNum: '',
          maxNum: ''
        },
        limitTmeType:  {type: 'day', title: this.$t('dailySetting'),availableType: 1, active: true},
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
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Tuesday'),
            dateOfWeek: 'Tue',
            dayNum: 2,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Wednesday'),
            dateOfWeek: 'Wed',
            dayNum: 3,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Thursday'),
            dateOfWeek: 'Thur',
            dayNum: 4,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Friday'),
            dateOfWeek: 'Fri',
            dayNum: 5,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Saturday'),
            dateOfWeek: 'Sat',
            dayNum: 6,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
          {
            title: this.$t('Sunday'),
            dateOfWeek: 'Sun',
            dayNum: 7,
            enable: true,
            timeArr: [
              {startTime: '11:00', endTime: '23:00'}
            ],
          },
        ],
        //客户等待时长区间
        intervalArr: [
          {start: 1, end: 20}
        ]
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    created() {
      this.getWaitSetting()
    },
    methods: {
      saveBusinessBtn() {
        let baseParams = {
          availableType: this.limitTmeType.availableType,
          merchantId: this.userInfo.merchantId,
          // reservationInterval
          type: 2,
        }
        let today = dateFormate(new Date(), 'yyyy/MM/dd')
        if (this.limitTmeType.type === 'day') {

          this.$refs['DaySet'].checkFrom().then(res => {
            this.dayBusiness(baseParams, today)
          }).catch(error => {
            console.log('按天设置校验失败', error)
          })

        } else if (this.limitTmeType.type === 'week') {

          this.$refs['WeekSet'].checkFrom().then(res => {
            this.weekBusiness(baseParams, today)
          }).catch(error => {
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
            enable: 1,
            startTime,
            endTime
          }
        })
        let params = {
          ...baseParams,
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
              enable: obj.enable ? 1 : 0,
              startTime,
              endTime
            })
          })
        })
        let params = {
          ...baseParams,
          updateBusinessTime: {
            businessTimeList
          }
        }
        merchant_business(params).then(res => {
          this.$message.success()
        })
      },
      saveIntervalBtn() {
        this.$refs['IntervalSet'].checkFrom().then(obj => {
          let timerOptionStr = this.intervalArr.map((item, index) => {
              return {
                id: index + 1,
                text: `${item.start}-${item.end}mins`,
                ...item
              }
          })
          let params = {
            merchantId:  this.userInfo.merchantId,
            timerOptionStr: JSON.stringify(timerOptionStr)
          }
          set_wait_timer(params).then(res => {
            this.$message.success()
          })
        }).catch(error => {
          console.log('等位时长校验失败', error)
        })
      },
      //获取页面配置
      async getWaitSetting() {
        let params = {
          merchantId: this.userInfo.merchantId
        }
        get_wait_base_setting(params).then(res => {
          if(!res) {
            return
          }
          const {onlineWaitlistOpen,padWaitlistOpen,dayAvailableTimeVO, weekAvailableTimeVO} = res
          if (onlineWaitlistOpen && padWaitlistOpen) {
            this.waitSwitch = true
          }
          this.peopleLimit.minNum = res.minNum
          this.peopleLimit.maxNum = res.maxNum
          //按天或按周
          this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === res.availableByType)
          //按天
          if(dayAvailableTimeVO?.length) {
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
              week.status = weekAvailableTimeVO[week.dayNum][0].status === 1
              //时间的数组
              week.timeArr = weekAvailableTimeVO[week.dayNum].map(obj => {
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
          }
        })
        //获取客户等待时长区间配置
        get_wait_timer(params).then(res => {
          this.intervalArr = JSON.parse(res)
        })
      },
      //等位开关设置
      waitSwitchChange(val) {
        let params = {
          merchantId: this.userInfo.merchantId,
          status: val ? 1 : 0
        }
        set_wait_online_open(params).then(res => {
          this.$message.success()
        }, (err) => {
          this.waitSwitch = !val
        })
      },
      savePeopleLimitBtn() {
        let params = {
          ...this.peopleLimit,
          merchantId: this.userInfo.merchantId
        }
        set_people_limit(params).then(res => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .base {
    width: 100%;
  }
</style>
