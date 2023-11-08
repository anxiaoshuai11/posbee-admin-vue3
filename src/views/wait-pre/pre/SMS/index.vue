<template>
  <div>
    <!--预约成功后，自动发送该信息-->
    <SmsTemplate
      id="addAuto"
      smsId="addAuto"
      class="smsPrePos"
      :defaultSwitch="addAutoSwitch"
      :title="$t('template.addAuto')"
      :defaultHTML="SMSsetting.confirmEnSms"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="(val) => saveBtn(val, 'addAuto')"
      @switchChange="(val) => switchChangeFun(val, 'addAuto')">
    </SmsTemplate>
    <!--修改预约内容，自动发送该信息-->
    <SmsTemplate
      id="editAuto"
      smsId="editAuto"
      class="mt-12 smsPrePos"
      :defaultSwitch="editAutoSwitch"
      :defaultHTML="SMSsetting.changeEneSms"
      :title="$t('template.editAuto')"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="(val) => saveBtn(val, 'editAuto')"
      @switchChange="(val) => switchChangeFun(val, 'editAuto')">
    </SmsTemplate>
    <!--商家取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantCancelAuto"
      smsId="merchantCancelAuto"
      class="mt-12 smsPrePos"
      :defaultSwitch="merchantCancelSwitch"
      :defaultHTML="SMSsetting.cancelAdminEnSms"
      :title="$t('template.merchantCancelAuto')"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="(val) => saveBtn(val, 'merchantCancelAuto')"
      @switchChange="(val) => switchChangeFun(val, 'merchantCancelAuto')">
    </SmsTemplate>
    <!--客户取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancelAuto"
      smsId="customerCancelAuto"
      class="mt-12 smsPrePos"
      :defaultSwitch="customerCancelAutoSwitch"
      :defaultHTML="SMSsetting.cancelGuestEnSms"
      :title="$t('template.customerCancelAuto')"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="(val) => saveBtn(val, 'customerCancelAuto')"
      @switchChange="(val) => switchChangeFun(val, 'customerCancelAuto')">
    </SmsTemplate>
    <!--商家删除预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDeleteAuto"
      smsId="merchantDeleteAuto"
      class="mt-12 smsPrePos"
      :defaultSwitch="merchantDeleteAutoSwitch"
      :defaultHTML="SMSsetting.deleteEnSms"
      :title="$t('template.merchantDeleteAuto')"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="(val) => saveBtn(val, 'merchantDeleteAuto')"
      @switchChange="(val) => switchChangeFun(val, 'merchantDeleteAuto')">
    </SmsTemplate>
    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seatAuto"
      smsId="seatAuto"
      class="mt-12 smsPrePos"
      :defaultSwitch="seatAutoSwitch"
      :defaultHTML="SMSsetting.seatEnSms"
      :title="$t('template.seat')"
      :defaultVariable="['merchant_name', 'customer_name']"
      @saveBtn="(val) => saveBtn(val, 'seatAuto')"
      @switchChange="(val) => switchChangeFun(val, 'seatAuto')">
    </SmsTemplate>
    <!--入座后，发送邀请评分信息 => 隐藏-->
<!--    <SmsTemplate
      id="seatAfter"
      smsId="seatAfter"
      class="mt-12 smsPrePos pt-40"
      :defaultHTML="SMSsetting.feedbackEnSms"
      previewRemark="Plz txt a number from 0~5"
      :defaultVariable="['merchant_name', 'customer_name', 'feedback_url']"
      :showSaveBtn="false"
      @change="seatAfterTemplateChange"
     >
      <!~~@saveBtn="(val) => saveBtn(val, 'seatAfter')"~~>
      <div slot="top">
        <b-row class="mb-1">
          <b-col lg="5" md="12" class="d-flex align-items-center">
            <LineTitle :title="$t('template.seatTime')"></LineTitle>
            <b-form-checkbox
              v-model="seatAfterSwitch"
              name="check-button"
              v-permiss="$route.name"
              switch
              inline
              @change="(val) => switchChangeFun(val,'seatAfter')"
            >
            </b-form-checkbox>
          </b-col>
          <b-col lg="7" md="12" class="d-flex align-items-center">
            <!~~入座后等待多久发送~~>
            <span class="mr-8">{{$t('seatTemplateSendTime')}}</span>
            <AppendInput v-model="feedbackTime" :appendVal="$t('minutes')" :placeholder="$t('minutes')"></AppendInput>
          </b-col>
        </b-row>
      </div>
    </SmsTemplate>-->
    <!--有回复时，自动发送该信息 => 隐藏-->
    <!-- <SmsTemplate
      id="replyPre"
      smsId="replyPre"
      class="smsPrePos"
      :showSwitch="false"
      :defaultHTML="SMSsetting.feedbackSecondEnSms"
      :title="$t('template.reply')"
      :defaultVariable="['feedback_url']"
      @saveBtn="(val) => saveBtn(val, 'replyPreAndSeatAfter')"
      @switchChange="(val) => switchChange(val, 'replyPre')">
    </SmsTemplate> -->
    <!--提醒已预约的客户准时到店-->
    <div id="arrivalPoint" class="default-card mt-12 p-40 p-xs-28 smsPrePos">
      <LineTitle class="mb-20" :title="$t('template.remindOnTime')"></LineTitle>
      <div class="d-flex align-items-center mb-20">
        <!--提前提醒已预约客户准时到店，发送给该消息-->
        <div class="mr-20 color333">{{$t('template.advanceWarning')}}</div>
        <b-form-checkbox
          name="check-button"
          v-permiss="$route.name"
          v-model="remindSwitch"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <!--发送信息时间点-->
      <div class="d-sm-flex flex-wrap align-items-center mb-40">
        <div class="mr-16 color333">{{$t('sendMsgTime')}}</div>
        <div class="d-flex flex-wrap">
          <CheckBtn
            class="mt-xs-12 mt-md-12"
            :active="item.active"
            @click="sendInfoChange(index)"
            v-for="(item, index) in sendInfoTimerArr"
            :key="index">
            {{item.text}}
          </CheckBtn>
        </div>
      </div>
      <div class="d-flex align-items-center mb-20">
        <b-form-radio
          class="mr-20"
          v-for="(item, index) in SMStypeArr"
          :key="index"
          v-model="SMStype"
          :name="item.type"
          :value="item.value"
        >
          {{item.text}}
        </b-form-radio>
      </div>
      <!--单项短信-->
      <SmsTemplate
        id="oneWay"
        v-show="SMStype === 1"
        smsId="oneWay"
        noPadding
        :defaultHTML="autoRemindHtml.autoOneWayRemindEnSms"
        :showSaveBtn="false"
        :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
        @change="oneWayChange">
      </SmsTemplate>
      <!--双向短信-->
      <div v-show="SMStype === 2">
        <SmsTemplate
          id="twoWay"
          smsId="twoWay"
          noPadding
          :showSaveBtn="false"
          :defaultHTML="autoRemindHtml.autoTwoWayRemindEnSms"
          :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
          @change="twoWayChange">
        </SmsTemplate>
        <!--客户回复确认（点击1），发送该消息-->
        <SmsTemplate
          id="ok"
          smsId="ok"
          class="mt-40"
          noPadding
          :showSaveBtn="false"
          :defaultHTML="autoRemindHtml.twoWayConfirmEnSms"
          :defaultVariable="['merchant_name', 'customer_name','customer_num','time']"
          @change="twoWayCanfirmChange">
          <div slot="top" class="mb-20  color333">{{$t('template.confirm')}}</div>
        </SmsTemplate>
        <!--客户回复取消（点击0），发送该消息-->
        <SmsTemplate
          id="cancelPre"
          smsId="cancelPre"
          class="mt-40"
          noPadding
          :showSaveBtn="false"
          :defaultHTML="autoRemindHtml.twoWayCancelEnSms"
          :defaultVariable="['merchant_name', 'customer_name','customer_num','time']"
          @change="twoWayCancelChange">
          <div slot="top" class="mb-20  color333">{{$t('template.cancel')}}</div>
        </SmsTemplate>
      </div>
      <!--保存-->
      <b-button class="w-94 mt-40"  variant="primary" @click="remindSaveBtn">{{$t('save')}}</b-button>
    </div>
    <!--预约的时间已到点，发送该消息-->
    <SmsTemplate
      id="onTime"
      smsId="arrivalPoint"
      class="mt-12 smsPrePos"
      :showSwitch="false"
      :defaultSwitch="false"
      :defaultHTML="SMSsetting.tableReadyEnSms"
      :title="$t('arrivalPoint')"
      :defaultVariable="['merchant_name', 'customer_name','reservation_time', 'customer_num']"
      @saveBtn="ontimeSave"
    >
    </SmsTemplate>
    <RightNavDrawer :positionId="positionId" :positionArr="positionArr"></RightNavDrawer>
  </div>
</template>

<script>
  import CheckBtn from '@/components/CheckBtn/CheckBtn'
  import {mapState} from 'vuex'
  import {
    reservation_confirm_enable,
    reservation_confirm_content,
    reservation_change_enable,
    reservation_change_content,
    reservation_admin_cancel_enable,
    reservation_admin_cancel_content,
    reservation_customer_cancel_enable,
    reservation_customer_cancel_content,
    reservation_admin_delete_enable,
    reservation_admin_delete_content,
    reservation_seated_enable,
    reservation_seated_content,
    reservation_feedback_enable,
    reservation_feedback_content,
    reservation_remind_setting,
    reservation_ontime_content,
    get_reservation_sms,
    reservation_feedback_second_content
  } from '@/api/modules/pre'
  import {pagePosition} from '@/mixins/pagePosition'

  export default {
    components: {
      CheckBtn
    },
    mixins: [pagePosition],
    data() {
      return {
        addAutoSwitch: false,
        editAutoSwitch: false,
        merchantCancelSwitch: false,
        customerCancelAutoSwitch: false,
        merchantDeleteAutoSwitch: false,
        seatAfterSwitch: false,
        seatAutoSwitch: false,
        //入座后
        seatAfterTemplate: {},
        SMSsetting: {},
        autoRemindSettingVO: {},
        feedbackTime: '',
        //发送信息的时间点
        sendInfoTimerArr: [
          //提前15分钟
          {text: this.langReplace(this.$t('minutesAdvance'), '15'), value: 15, active: false},
          //提前1小时
          {text: this.langReplace(this.$t('hoursAdvance'), '1'), value: 60, active: false},
          //提前6小时
          {text: this.langReplace(this.$t('hoursAdvance'), '6'), value: 360, active: false},
          //提前24小时
          {text: this.langReplace(this.$t('hoursAdvance'), '24'),value: 1440, active: false},
        ],
        SMStype: 1,
        remindSwitch: false,
        //单向短信
        oneWay: {},
        twoWay: {},
        twoWayConfirm: {},
        twoWayCancel: {},
        SMStypeArr: [
          //单向短信
          {text: this.$t('oneWay'), value: 1, type: 'oneWay'},
          //双向短信
          {text: this.$t('twowaySMS'), value: 2, type: 'twoWay'},
        ],
        positionId: '',
        positionArr: [
          //预约成功信息
          {id: 'addAuto', label:this.$t('position.addAuto'), active: false},
          //修改预约信息
          {id: 'editAuto', label:this.$t('position.editAuto'), active: false},
          //商家取消预约
          {id: 'merchantCancelAuto', label:this.$t('position.merchantCancelAuto'), active: false},
          //客户取消预约
          {id: 'customerCancelAuto', label:this.$t('position.customerCancelAuto'), active: false},
          //商家删除预约
          {id: 'merchantDeleteAuto', label:this.$t('position.merchantDeleteAuto'), active: false},
          //已入座信息
          {id: 'seatAuto', label: this.$t('position.seatAuto'), active: false},
          //入座一段时间后 --隐藏
          // {id: 'seatAfter', label: this.$t('position.seatAfter'), active: false},
          //有回复时 --隐藏
          // {id: 'replyPre', label: this.$t('position.reply'), active: false},
          //预约就餐提醒
          {id: '', label: this.$t('position.remindTime'), active: false},
          //预约提前提醒
          {id: 'arrivalPoint', label: this.$t('position.arrivalPoint'),secondTitle: true, active: false},
          //预约到点提醒
          {id: 'onTime', label: this.$t('position.onTime'),secondTitle: true, active: false},
        ],
        posClass: 'smsPrePos',
        rootMargin: "-55% 0% -45% 0%"
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      //提醒已预约的客户准时到店
      autoRemindHtml() {
        return this.SMSsetting?.autoRemindHtml || {}
      },
    },
    mounted() {
      //获取页面配置
      this.getPageSetting()
    },
    methods: {
      getPageSetting() {
        get_reservation_sms({merchantId: this.userInfo.merchantId}).then((res) => {
          const {autoRemindSettingVO} = res
          this.SMSsetting = res
          this.addAutoSwitch = res.confirmEnable === 1
          this.editAutoSwitch =  res.changeSmsEnable === 1
          this.merchantCancelSwitch = res.adminCancelEnable === 1
          this.customerCancelAutoSwitch = res.guestCancelEnable === 1
          this.merchantDeleteAutoSwitch = res.deleteSmsEnable === 1
          this.seatAutoSwitch = res.enableSeatSms === 1
          this.seatAfterSwitch = res.feedbackEnable === 1
          this.feedbackTime = String(res.seatSmsTime)
          //是否开启自动提醒短信 0->关闭 1->开启
          this.remindSwitch = autoRemindSettingVO.autoRemindEnable === 1
          //1->单向短信 2->双向短信
          this.SMStype = autoRemindSettingVO.autoRemindType
          this.sendInfoTimerArr = this.sendInfoTimerArr.map(item => {
            if(item.value === 15) {
              item.active = autoRemindSettingVO.advanceFifteenMin === 1
            }
            if(item.value === 60) {
              item.active = autoRemindSettingVO.advanceOneHour === 1
            }
            if(item.value === 360) {
              item.active = autoRemindSettingVO.advanceSixHour === 1
            }
            if(item.active === 1440) {
              item.active = autoRemindSettingVO.advanceOneDay === 1
            }
            return item
          })
        })
      },
      //发送信息时间点
      sendInfoChange(index) {
        this.sendInfoTimerArr = this.sendInfoTimerArr.map((item, i) => {
          if(index === i) {
            item.active = !item.active
          }
          return item
        })
      },
      switchChangeFun(val, type) {
        if(this.$permissionIntercept(this.$route.name)) return
        const {merchantId} = this.userInfo
        if(type === 'addAuto') {

          reservation_confirm_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.addAutoSwitch = !this.addAutoSwitch
          })

        }else if(type === 'editAuto'){

          reservation_change_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.editAutoSwitch = !this.editAutoSwitch
          })

        }else if(type === 'merchantCancelAuto')  {

          reservation_admin_cancel_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.merchantCancelSwitch = !this.merchantCancelSwitch
          })

        }else if (type === 'customerCancelAuto') {

          reservation_customer_cancel_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.customerCancelAutoSwitch = !this.customerCancelAutoSwitch
          })

        }else if(type === 'merchantDeleteAuto') {

          reservation_admin_delete_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.merchantDeleteAutoSwitch = !this.merchantDeleteAutoSwitch
          })

        }else if (type === 'seatAuto') {

          reservation_seated_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.seatAutoSwitch = !this.seatAutoSwitch
          })

        }else if(type === 'seatAfter') {
          reservation_feedback_enable(merchantId).then(() =>  {
            this.$message.success()
          }).catch(() => {
            this.seatAfterSwitch = !this.seatAfterSwitch
          })
        }
      },
      saveBtn(val, type) {
        const {merchantId} = this.userInfo
        let params = {
          merchantId,
          text: val.submitText || '',
          // htmlText: val.editorHTML
        }
        if(type === 'addAuto') {
          reservation_confirm_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'editAuto') {
          reservation_change_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'merchantCancelAuto') {
          reservation_admin_cancel_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'customerCancelAuto') {
          reservation_customer_cancel_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'merchantDeleteAuto') {
          reservation_admin_delete_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'seatAuto') {
          reservation_seated_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'replyPreAndSeatAfter') {
          const p1 = new Promise((resolve, reject) => {
            let params = {
              merchantId,
              text: this.seatAfterTemplate.submitText || '',
              feedbackTime: this.feedbackTime
            }
            reservation_feedback_content(params).then(() => {
              resolve()
            }).catch(() => {
              reject()
            })
          })
          const p2 = new Promise((resolve, reject) => {
            reservation_feedback_second_content(params).then(() => {
              resolve()
            }).catch(() => {
              reject()
            })
          })
          Promise.all([p1, p2]).then(() => {
            this.$message.success()
          })
        }
      },
      oneWayChange(val) {
        this.oneWay = val
      },
      twoWayChange(val) {
        this.twoWay = val
      },
      twoWayCanfirmChange(val) {
        this.twoWayConfirm = val
      },
      twoWayCancelChange(val) {
        this.twoWayCancel = val
      },
      remindSaveBtn() {
        if(this.$permissionIntercept(this.$route.name)) return
        let advanceFifteenMin = 0
        let advanceOneHour = 0
        let advanceSixHour = 0
        let advanceOneDay = 0
        if(this.remindSwitch) {
          this.sendInfoTimerArr.map(item => {
            if(item.value === 15 && item.active) {
              advanceFifteenMin = 1
            }
            if(item.value === 60 && item.active) {
              advanceOneHour = 1
            }
            if(item.value === 360 && item.active) {
              advanceSixHour = 1
            }
            if(item.value === 1440 && item.active) {
              advanceOneDay = 1
            }
          })
        }

        let textObj = {}
        //双向短信
        if(this.SMStype === 2) {
          textObj = {
            //双向短信
            autoTwoWayRemindEnHtmlSms: this.twoWay.editorHTML,
            autoTwoWayRemindEnSms: this.twoWay.submitText,
            //双向短信取消文案
            twoWayCancelEnHtmlSms: this.twoWayCancel.editorHTML,
            twoWayCancelEnSms: this.twoWayCancel.submitText,
            //双向短信确认文案
            twoWayConfirmEnHtmlSms: this.twoWayConfirm.editorHTML,
            twoWayConfirmEnSms: this.twoWayConfirm.submitText
          }
        }else {
          //单向短息
          textObj = {
            autoOneWayRemindEnSms: this.oneWay.submitText,
            autoOneWayRemindEnHtmlSms: this.oneWay.editorHTML,
          }
        }
        let params = {
          //提前15分钟提醒开启
          advanceFifteenMin,
          //提前1小时提醒开启
          advanceOneHour,
          //提前6小时提醒开启
          advanceSixHour,
          //提前1天提醒开启
          advanceOneDay,
          autoRemindEnable: this.remindSwitch ? 1 : 0,
          //短信文案
          ...textObj,
          //1->单向短信 2->双向短信
          autoRemindType: this.SMStype,
          merchantId: this.userInfo.merchantId,
        }
        reservation_remind_setting(params).then(() => {
          this.$message.success()
        })
      },
      ontimeSave(val) {
        const {merchantId} = this.userInfo
        let params = {
          merchantId,
          text: val.submitText || '',
          // htmlText: val.editorHTML
        }
        reservation_ontime_content(params).then(() => {
          this.$message.success()
        })
      },
      seatAfterTemplateChange(val) {
        this.seatAfterTemplate = val
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
