<template>
  <div class="base">
    <div class="default-card p-4">
      <div class="font-small-4 font-weight-bolder color333">等位开关设置</div>
      <div class="mt-2 d-flex color333 flex-start">
        <span class="mr-1">在线等位功能开关</span>
        <b-form-checkbox
          :checked="waitSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
    </div>
    <!--等位就餐人数限制（线上）-->
    <div class="default-card mt-1 p-4">
      <div class="color333 font-weight-bolder">等位就餐人数限制（线上）</div>
      <div class="d-flex align-items-center mt-2">
        <span class="color333 mr-1">人数</span>
        <b-form-input
          type="number"
          style="width: 113px"
          placeholder="最小人数"
        />
        <span class="color333 mr-1 ml-1">至</span>
        <b-form-input
          type="number"
          style="width: 113px"
          placeholder="最大人数"
        />
      </div>
      <div class="mt-2 font-small-2 color999">*设置成功后，在线排队取号页面的就餐人数选项就会根据以上配置展示。门店IPad、后台不受限制</div>
      <b-button class="w-95 mt-4"  variant="primary" @click="">保存</b-button>
    </div>
    <!--添加等位时间限制（线上）-->
    <div class="default-card mt-1 p-4">
      <div class="color333 font-weight-bolder">添加等位时间限制（线上）</div>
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
        <b-col sm="12" md="12" lg="7">
          <DaySet ref="DaySet" v-show="limitTmeType.type === 'day'" @change="daySetChange"></DaySet>
          <WeekSet ref="WeekSet" v-show="limitTmeType.type === 'week'" @change="weekSetChange"></WeekSet>
        </b-col>
      </b-row>
      <div class="mt-2 font-small-2 color999">*设置成功后，线上等位的排队取号页面中，客户可以在以上配置的时间段提交等位订单</div>
      <b-button class="w-95 mt-4"  variant="primary" @click="saveLimitTimeBtn">保存</b-button>
    </div>
    <!--客户等待时长区间设置-->
    <div class="default-card mt-1 p-4">
      <div class="color333 font-weight-bolder">客户等待时长区间设置</div>
      <IntervalSet ref="IntervalSet" @change="intervalChange"></IntervalSet>
      <b-button class="w-95 mt-2"  variant="primary" @click="saveIntervalBtn">保存</b-button>
    </div>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import DaySet from '../components/DaySet'
  import WeekSet from '../components/WeekSet'
  import IntervalSet from  '../components/IntervalSet'

  export default {
    components: {
      vSelect,
      DaySet,
      WeekSet,
      IntervalSet
    },
    data() {
      this.limitTimeTypeOption = [
        {type: 'day', title: '按天设置', active: true},
        {type: 'week', title: '按周设置', active: false},
      ]
      return {
        waitSwitch: true,
        limitTmeType: {type: 'day', title: '按天设置', active: true},
        //按天设置
        daySetTimeArr: [],
        //按周设置
        weekSetTimeArr: [],
        //客户等待时长区间
        intervalArr: []
      }
    },
    methods: {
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
      saveIntervalBtn() {
        this.$refs['IntervalSet'].checkFrom().then(res => {
          console.log('===等位时长校验成功', res)
        }).catch(error => {
          console.log('===等位时长校验失败', error)
        })
      },
      //按天设置的的时间发生变化
      daySetChange(val) {
        this. daySetTimeArr =  val
      },
      weekSetChange(val) {
        this.weekSetTimeArr = val
      },
      intervalChange(val) {
        this.intervalArr = val
      }
    }
  }

</script>

<style lang="scss" scoped>
  .base {
    width: 100%;
  }
</style>
