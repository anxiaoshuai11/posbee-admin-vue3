<template>
  <div class="default-card p-40 p-xs-28">
    <!--预约基础设置-->
    <LineTitle class="mb-20" :title="$t('reservationBaseSet')"></LineTitle>
    <div class="d-flex flex-column">
      <div class="d-flex align-items-center">
        <!--在线预约功能开关-->
        <div class="mr-12 color333">{{$t('storePadReservationSwitch')}}</div>
        <b-form-checkbox
          :checked="padEnable"
          name="check-button"
          v-permiss="$route.name"
          switch
          inline
          @change="padPreChange"
        >
        </b-form-checkbox>
      </div>
      <div class="d-flex align-items-center mt-12">
        <!--在线预约功能开关-->
        <div class="mr-12 color333">{{$t('onlineReservationSwitch')}}</div>
        <b-form-checkbox
          :checked="onlineEnable"
          name="check-button"
          v-permiss="$route.name"
          switch
          inline
          @change="onlinePreChange"
        >
        </b-form-checkbox>
      </div>
    </div>
    
    <!--分割线-->
    <div class="line mb-40 mt-40"></div>
    <b-row>
      <!--预约短信验证-->
      <b-col lg="3" md="6" sm="12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">{{$t('reservationSMSver')}}</div>
          <b-form-checkbox
            :checked="onlineVerifyEnable"
            name="check-button"
            v-permiss="$route.name"
            switch
            inline
            @change="authenticationChange"
          >
          </b-form-checkbox>
        </div>
        <!--仅适用于客户预约界面-->
        <div class="color999 font-small-2 mt-12">{{$t('onlyCustomerPre')}}</div>
      </b-col>
      <!--预约备注功能-->
      <b-col lg="4" md="6" sm="12" class="mt-xs-12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">{{$t('reservationRemarkFun')}}</div>
          <b-form-checkbox
            :checked="onlineRemarkEnable"
            name="check-button"
            v-permiss="$route.name"
            switch
            inline
            @change="remarkChange"
          >
          </b-form-checkbox>
        </div>
        <!--仅适用于客户预约界面-->
        <div class="color999 font-small-2 mt-12">{{$t('onlyCustomerPre')}}</div>
      </b-col>
    </b-row>
    <!--在等位列表页，提前多久展示临近的预约信息-->
    <div class="d-lg-flex align-items-center mt-40">
      <!--在等位列表页，提前多久展示临近的预约信息-->
      <div class="color333 mr-16">{{$t('longTimeShow')}}</div>
      <div class="d-flex align-items-center mt-12 mt-lg-0">
        <v-select
          style="width: 170px"
          v-model="preShow"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="title"
          :options="preOption"
          :clearable="false"
        />
        <!--保存-->
        <b-button class="w-94 ml-20"  variant="primary" @click="preShowSave">{{$t('save')}}</b-button>
      </div>
    </div>
    <!--仅适用于门店IPad端-->
    <div class="mt-12 color999 font-small-2">{{$t('storeIPadOnly')}}</div>
    <!--每天一个手机号允许预约的次数-->
    <div class="d-lg-flex align-items-center mt-40">
      <div class="color333 mr-16">{{$t('mobilePreNum')}}</div>
      <div class="d-flex align-items-center flex-wrap mt-12 mt-lg-0">
        <AppendInput v-model="limitNum" :classArr="['w-136', 'input-group-merge']" :appendVal="$t('time')" :placeholder="$t('frequency')"></AppendInput>
        <b-form-checkbox
          class="ml-1"
          :checked="mobileLimitEnable"
          name="check-button"
          v-permiss="$route.name"
          switch
          inline
          @change="mobileLimitEnableChange"
        ></b-form-checkbox>
        <!--保存-->
        <b-button class="w-94"  variant="primary" @click="limitNumSave">{{$t('save')}}</b-button>
      </div>
    </div>
    <!--仅适用于客户预约界面-->
    <div class="mt-12 color999 font-small-2">{{$t('onlyCustomerPre')}}</div>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import {mapState} from 'vuex'
  import {
    set_online_enable,
    set_online_verify_enable,
    set_online_remark_enable,
    set_store_pad_enable,
    set_show_reservation_enable,
    set_online_mobile_limit,
    set_online_mobile_enable
  } from '@/api/modules/pre'

  export default {
    components: {
      vSelect,
    },
    props: {
      baseSetting: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        padEnable: false,
        onlineEnable: false,
        onlineVerifyEnable: false,
        onlineRemarkEnable: false,
        mobileLimitEnable: false,
        limitNum: '',
        preOption: [
          //不展示
          {title: this.$t('notShow'), value: 0},
          //15分钟
          {title: `15${this.$t('minutes')}`, value: 15},
          //30分钟
          {title: `30${this.$t('minutes')}`, value: 30},
          //60分钟
          {title: `60${this.$t('minutes')}`, value: 60},
        ],
        preShow: {title: this.$t('notShow'), value: 0}
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    watch: {
      baseSetting(newVal) {
        this.padEnable = newVal.merchantReservation === 1
        this.onlineEnable = newVal.onlineEnable === 1
        this.onlineRemarkEnable = newVal.onlineRemarkEnable === 1
        this.onlineVerifyEnable = newVal.onlineVerifyEnable === 1
        this.mobileLimitEnable = newVal.mobileLimitEnable === 1
        //防止showReservation为null
        newVal.showReservation = newVal.showReservation || 0
        this.preShow = this.preOption.find(item => item.value === newVal.showReservation)
        this.limitNum = newVal.mobileLimitNum ? String(newVal.mobileLimitNum) : ''
      }
    },
    methods: {
      // 门店 PAD 预约功能开关
      padPreChange(val) {
        if (this.$permissionIntercept(this.$route.name)) return
        let params = {
          merchantId: this.userInfo.merchantId,
          merchantReservation: val ? 1 : 0
        }
        console.log(JSON.stringify(params))
        set_store_pad_enable(params).then(() => {
          this.$message.success()
        }).catch(() => {
          this.padEnable = !val
        })
      },
      onlinePreChange(val) {
        if(this.$permissionIntercept(this.$route.name)) return
        const {merchantId} = this.userInfo
        set_online_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineEnable = !this.onlineEnable
        })
      },
      authenticationChange(val) {
        if(this.$permissionIntercept(this.$route.name)) return
        const {merchantId} = this.userInfo
        set_online_verify_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineVerifyEnable = !this.onlineVerifyEnable
        })
      },
      remarkChange() {
        if(this.$permissionIntercept(this.$route.name)) return
        const {merchantId} = this.userInfo
        set_online_remark_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineRemarkEnable = !this.onlineRemarkEnable
        })
      },
      preShowSave() {
        if(this.$permissionIntercept(this.$route.name)) return
        const {preShow} = this
        let obj = this.preOption.find(item => item.value === preShow.value)
        set_show_reservation_enable({
          merchantId: this.userInfo.merchantId,
          time: obj.value,
        }).then(() => {
          this.$message.success()
        })
      },
      mobileLimitEnableChange(val) {
        if(this.$permissionIntercept(this.$route.name)) return
        this.mobileLimitEnable = val
      },
      limitNumSave() {
        if(this.$permissionIntercept(this.$route.name)) return
        if(!this.limitNum.trim()) {
          return
        }
        const {merchantId} = this.userInfo
        const p1 = new Promise((resolve, reject) => {
          set_online_mobile_limit({
            merchantId,
            limitNum: this.limitNum,
          }).then(() => {
            resolve()
          }).catch(() => {
            reject()
          })
        })
        //每天一个手机号允许预约的次数开关
        const p2 = new Promise((resolve, reject) => {
          let params = {
            enable: this.mobileLimitEnable ? 1 : 0
          }
          set_online_mobile_enable(merchantId, params).then(res => {
            resolve()
          }).catch(() => {
            this.mobileLimitEnable = !this.mobileLimitEnable
            reject()
          })
        })
        Promise.all([p1, p2]).then(() => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
