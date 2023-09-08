<template>
  <div class="base">
    <div class="default-card p-40 p-sm-32 p-xs-28">
      <!--等位开关设置-->
      <LineTitle :title="$t('waitSwitchSetting')"></LineTitle>
      <div class="mt-2 d-flex color333 flex-start">
        <!--在线等位功能开关-->
        <span class="mr-1">{{$t('storePadAllelicSwitch')}}</span>
        <b-form-checkbox
          v-model="padSwitch"
          name="check-button"
          v-permiss="$route.name"
          switch
          inline
          @change="padSwitchChange"
        >
        </b-form-checkbox>
      </div>
      <div class="mt-2 d-flex color333 flex-start">
        <!--在线等位功能开关-->
        <span class="mr-1">{{$t('onlineAllelicSwitch')}}</span>
        <b-form-checkbox
          v-model="waitSwitch"
          name="check-button"
          v-permiss="$route.name"
          switch
          inline
          @change="waitSwitchChange"
        >
        </b-form-checkbox>
      </div>
    </div>
    <!--等位就餐人数限制（线上）-->
    <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
      <LineTitle :title="$t('onlineTableLimit')"></LineTitle>
      <div class="d-sm-flex align-items-center mt-2">
        <!--人数-->
        <div class="color333 mr-1">{{$t('numPeople')}}</div>
        <div class="d-flex align-items-center mt-xs-12">
          <b-form-input
            v-model="peopleLimit.minNum"
            type="number"
            class="w-lg-112 w-md-112 w-sm-112 w-xs-94"
            :placeholder="$t('minNumPeople')"
          />
          <!--至-->
          <span class="color333 mr-1 ml-1">{{$t('to')}}</span>
          <b-form-input
            v-model="peopleLimit.maxNum"
            type="number"
            class="w-lg-112 w-md-112 w-sm-112 w-xs-94"
            :placeholder="$t('maxNumPeople')"
          />
        </div>
      </div>
      <!--设置成功后，在线排队取号页面的就餐人数选项就会根据以上配置展示。门店IPad、后台不受限制-->
      <div class="mt-2 font-small-2 color999">{{$t('peopleRemark')}}</div>
      <b-button class="w-94 mt-4" variant="primary" @click="savePeopleLimitBtn">{{$t('save')}}</b-button>
    </div>
    <!--添加等位时间限制（线上）-->
    <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
      <LineTitle :title="$t('addWaitingTimeLimit')"></LineTitle>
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
      <b-row v-show="limitTmeType.type === 'day'">
        <b-col sm="12" md="12" lg="">
          <DaySet ref="DaySet" v-model="daySetTimeArr"></DaySet>
        </b-col>
      </b-row>
      <b-row v-show="limitTmeType.type === 'week'">
        <b-col sm="12" md="12" lg="">
          <WeekSet ref="WeekSet" v-model="weekSetTimeArr" ></WeekSet>
        </b-col>
      </b-row>

      <!--设置成功后，线上等位的排队取号页面中，客户可以在以上配置的时间段提交等位订单-->
      <div class="mt-2 font-small-2 color999">{{$t('waitLimitRemark')}}</div>
      <!--保存-->
      <b-button class="w-94 mt-4" variant="primary" @click="saveBusinessBtn">{{$t('save')}}</b-button>
    </div>
    <!--添加等位页的选项设置-->
    <WaitConfig></WaitConfig>
    <!--客户等待时长区间设置-->
    <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
      <LineTitle :title="$t('customerWaitSetting')"></LineTitle>
      <IntervalSet v-model="intervalArr" ref="IntervalSet"></IntervalSet>
      <!--保存-->
      <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{$t('save')}}</b-button>
    </div>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import DaySet from '@/components/BusinessHours/DaySet'
  import WeekSet from '@/components/BusinessHours/WeekSet'
  import IntervalSet from './components/IntervalSet'
  import WaitConfig from './components/WaitConfig'
  import {dateFormate} from '@/utils/time'
  import {mapState} from 'vuex'
  import {
    get_wait_base_setting,
    set_wait_store_pad_open,
    set_wait_online_open,
    set_people_limit,
    set_wait_timer,
    get_wait_timer,
    merchant_business
  } from '@/api/modules/wait'
  import {businessHours} from '@/mixins/businessHours'

  export default {
    components: {
      vSelect,
      DaySet,
      WeekSet,
      IntervalSet,
      WaitConfig
    },
    mixins: [businessHours],
    data() {
      this.limitTimeTypeOption = [
        //按天设置
        {type: 'day', title: this.$t('dailySetting'),availableType: 1, active: true},
        //按周设置
        {type: 'week', title: this.$t('weeklySetting'),availableType: 2, active: false},
      ]
      return {
        padSwitch: false,
        waitSwitch: false,
        peopleLimit: {
          minNum: '',
          maxNum: ''
        },
        limitTmeType:  {type: 'day', title: this.$t('dailySetting'),availableType: 1, active: true},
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
        if (this.$permissionIntercept(this.$route.name)) return
        let baseParams = {
          availableType: this.limitTmeType.availableType,
          merchantId: this.userInfo.merchantId,
          // reservationInterval
          type: 2,
        }
        if (this.limitTmeType.type === 'day') {

          this.$refs['DaySet'].checkFrom().then(res => {
            this.dayBusiness(baseParams)
          }).catch(error => {
            console.log('按天设置校验失败', error)
          })

        } else if (this.limitTmeType.type === 'week') {

          this.$refs['WeekSet'].checkFrom().then(res => {
            this.weekBusiness(baseParams)
          }).catch(error => {
            console.log('按周设置校验失败', error)
          })
        }
      },
      //保存按天设置
      dayBusiness(baseParams) {
        let businessTimeList =  this.getDayBusiness()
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
      weekBusiness(baseParams) {
        let businessTimeList = this.getWeekBusiness()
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
        if (this.$permissionIntercept(this.$route.name)) return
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
          const {onlineWaitlistOpen,padWaitlistOpen,merchantWaitList,dayAvailableTimeVO, weekAvailableTimeVO} = res
          
          this.waitSwitch = onlineWaitlistOpen && padWaitlistOpen
          this.padSwitch = !!merchantWaitList
          this.peopleLimit.minNum = res.minNum
          this.peopleLimit.maxNum = res.maxNum
          //按天或按周
          this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === res.availableByType)
          //按天
          if(dayAvailableTimeVO?.length) {
            this.setDayAvailableTimeVO(dayAvailableTimeVO)
          }

          //按周
          if(weekAvailableTimeVO.hasOwnProperty('1')) {
            this.setWeekAvailableTimeVO(weekAvailableTimeVO)
          }
        })
        //获取客户等待时长区间配置
        get_wait_timer(params).then(res => {
          this.intervalArr = JSON.parse(res)
        })
      },
      padSwitchChange(val) {
        if (this.$permissionIntercept(this.$route.name)) return
        let params = {
          merchantId: this.userInfo.merchantId,
          merchantWaitList: val ? 1 : 0
        }
        console.log(JSON.stringify(params))
        set_wait_store_pad_open(params).then(res => {
          this.$message.success()
        }, (err) => {
          this.padSwitch = !val
        })
      },
      //门店 PAD等位开关设置
      waitSwitchChange(val) {
        if (this.$permissionIntercept(this.$route.name)) return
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
        if (this.$permissionIntercept(this.$route.name)) return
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
