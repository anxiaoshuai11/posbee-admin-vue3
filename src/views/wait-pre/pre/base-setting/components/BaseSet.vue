<template>
  <div class="default-card p-40">
    <div class="color333 mb-20 font-weight-bolder">预约基础设置</div>
    <div class="d-flex align-items-center">
      <div class="mr-12 color333">在线预约功能开关</div>
      <b-form-checkbox
        :checked="onlineEnable"
        name="check-button"
        switch
        inline
        @change="onlinePreChange"
      >
      </b-form-checkbox>
    </div>
    <!--分割线-->
    <div class="line mb-40 mt-40"></div>
    <b-row>
      <!--预约短信验证-->
      <b-col lg="2" md="4" sm="12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">预约短信验证</div>
          <b-form-checkbox
            :checked="onlineVerifyEnable"
            name="check-button"
            switch
            inline
            @change="authenticationChange"
          >
          </b-form-checkbox>
        </div>
        <div class="color999 font-small-2 mt-12">*仅适用于客户预约界面</div>
      </b-col>
      <!--预约备注功能-->
      <b-col lg="2" md=4 sm="12">
        <div class="d-flex align-items-center">
          <div class="mr-12 color333">预约备注功能</div>
          <b-form-checkbox
            :checked="onlineRemarkEnable"
            name="check-button"
            switch
            inline
            @change="remarkChange"
          >
          </b-form-checkbox>
        </div>
        <div class="color999 font-small-2 mt-12">*仅适用于客户预约界面</div>
      </b-col>
    </b-row>
    <!--在等位列表页，提前多久展示临近的预约信息-->
    <div class="d-flex align-items-center mt-40">
      <div class="color333 mr-16">在等位列表页，提前多久展示临近的预约信息</div>
      <v-select
        style="width: 170px"
        v-model="preShow"
        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
        label="title"
        :options="preOption"
        :clearable="false"
      />
      <b-button class="w-95 ml-20"  variant="primary" @click="preShowSave">保存</b-button>
    </div>
    <div class="mt-12 color999 font-small-2">*仅适用于门店IPad端</div>
    <!--每天一个手机号允许预约的次数-->
    <div class="d-flex align-items-center mt-40">
      <div class="color333 mr-16">每天一个手机号允许预约的次数</div>
      <AppendInput v-model="limitNum" appendVal="次" placeholder="次数"></AppendInput>
      <b-button class="w-95 ml-20"  variant="primary" @click="limitNumSave">保存</b-button>
    </div>
    <div class="mt-12 color999 font-small-2">*仅适用于客户预约界面</div>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import {mapState} from 'vuex'
  import {
    set_online_enable,
    set_online_verify_enable,
    set_online_remark_enable,
    set_show_reservation_enable,
    set_online_mobile_limit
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
        onlineEnable: false,
        onlineVerifyEnable: false,
        onlineRemarkEnable: false,
        limitNum: '',
        preOption: [
          {title: '不展示', value: 0},
          {title: '15分钟', value: 15},
          {title: '30分钟', value: 30},
          {title: '60分钟', value: 60},
        ],
        preShow: {title: '不展示', value: 0}
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    watch: {
      baseSetting(newVal) {
        this.onlineEnable = newVal.onlineEnable === 1
        this.onlineRemarkEnable = newVal.onlineRemarkEnable === 1
        this.onlineVerifyEnable = newVal.onlineVerifyEnable === 1
        //防止showReservation为null
        newVal.showReservation = newVal.showReservation || 0
        this.preShow = this.preOption.find(item => item.value === newVal.showReservation)
        this.limitNum = newVal.mobileLimitNum ? String(newVal.mobileLimitNum) : ''
      }
    },
    methods: {
      onlinePreChange(val) {
        const {merchantId} = this.userInfo
        set_online_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineEnable = !this.onlineEnable
        })
      },
      authenticationChange(val) {
        const {merchantId} = this.userInfo
        set_online_verify_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineVerifyEnable = !this.onlineVerifyEnable
        })
      },
      remarkChange() {
        const {merchantId} = this.userInfo
        set_online_remark_enable(merchantId).then(() => {
          this.$message.success()
        }).catch(() => {
          this.onlineRemarkEnable = !this.onlineRemarkEnable
        })
      },
      preShowSave() {
        const {preShow} = this
        let obj = this.preOption.find(item => item.value === preShow.value)
        set_show_reservation_enable({
          merchantId: this.userInfo.merchantId,
          time: obj.value,
        }).then(() => {
          this.$message.success()
        })
      },
      limitNumSave() {
        if(!this.limitNum.trim()) {
          return
        }
        set_online_mobile_limit({
          merchantId: this.userInfo.merchantId,
          limitNum: this.limitNum,
        }).then(() => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
