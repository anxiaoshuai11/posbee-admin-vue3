<template>
  <div>
    <!--基础设置-->
    <BaseSet id="BaseSet" class="waitMsgPosition" :baseSet="baseSet"></BaseSet>
    <!--发送短信选项设置-->
    <MsgBtnSet id="MsgBtnSet" class="waitMsgPosition" :msgBtnSet="msgBtnSet"></MsgBtnSet>
    <!--选择时间选项，将发送消息提醒客户餐桌还需要多长时间准备-->
    <SmsTemplate
      id="prepareTime"
      class="mt-12 waitMsgPosition"
      smsId="prepareTime"
      :defaultHTML="SMSsetting.remindEnSmsHtml"
      :showSwitch="false"
      :title="$t('template.prepareTime')"
      :defaultVariable="['merchant_name', 'customer_name', 'people_num', 'time']"
      @saveBtn="(val) => saveBtn(val, 'prepareTime')"
      >
    </SmsTemplate>
    <!--餐桌准备就绪-单向短信，发送该消息。（应用于播音、单向短信）-->
    <SmsTemplate
      id="oneWay"
      class="mt-12 waitMsgPosition"
      smsId="oneWay"
      :defaultHTML="SMSsetting.oneWayEnSmsHtml"
      :showSwitch="false"
      :title="$t('template.oneWay')"
      :defaultVariable="['merchant_name', 'customer_name', 'people_num']"
      @saveBtn="(val) => saveBtn(val, 'oneWay')"
    >
    </SmsTemplate>
    <!--一下为一个 模块-->
    <div class="default-card p-40 mt-12">
      <!--餐桌准备就绪-双向消息，发送该消息-->
      <SmsTemplate
        id="twoWay"
        class="waitMsgPosition"
        smsId="twoWay"
        noPadding
        :showSaveBtn="false"
        :defaultHTML="SMSsetting.twoWayEnSmsHtml"
        :defaultSwitch="false"
        :showSwitch="false"
        :title="$t('template.twoWay')"
        :defaultVariable="['merchant_name', 'customer_name', 'people_num', 'noshow_time']"
        @change="twoWayEdit"
      >
      </SmsTemplate>
      <!--客户回复确认（点击1），发送该消息-->
      <SmsTemplate
        id="confirm"
        smsId="confirm"
        class="mt-40 "
        noPadding
        :defaultHTML="SMSsetting.twoWayConfirmEnSmsHtml"
        :showSaveBtn="false"
        :defaultSwitch="false"
        :showSwitch="false"
        :title="$t('template.confirm')"
        :defaultVariable="['merchant_name', 'customer_name', 'people_num']"
        @change="confirmEdit"
      >
      </SmsTemplate>
      <!--客户回复取消（点击0），发送该消息-->
      <SmsTemplate
        id="cancel"
        smsId="cancel"
        class="mt-40"
        noPadding
        :defaultHTML="SMSsetting.twoWayCancelEnSmsHtml"
        :showSaveBtn="false"
        :defaultSwitch="false"
        :showSwitch="false"
        :title="$t('template.cancel')"
        :defaultVariable="['merchant_name', 'customer_name', 'people_num']"
        @change="cancelEdit"
      >
      </SmsTemplate>
      <div class="mt-40 pl-40">
        <!--保存-->
        <b-button class="w-95" variant="primary" @click="waySaveBtn">{{$t('save')}}</b-button>
      </div>
    </div>
    <!--餐桌准备需要更多时间，发送该消息-->
    <SmsTemplate
      id="moreTime"
      class="mt-12 waitMsgPosition"
      smsId="moreTime"
      :defaultSwitch="false"
      :defaultHTML="SMSsetting.moreTimeEnSmsHtml"
      :showSwitch="false"
      :title="$t('template.moreTime')"
      :defaultVariable="['merchant_name', 'customer_name', 'people_num']"
      @saveBtn="(val) => saveBtn(val, 'moreTime')"
    >
    </SmsTemplate>
    <SideNavigation :positionId="positionId" :positionArr="positionArr"></SideNavigation>
  </div>
</template>

<script>
  import BaseSet from './components/BaseSet'
  import MsgBtnSet from './components/MsgBtnSet'

  import {mapState} from 'vuex'
  import {
    wait_sms_notice,
    wait_remind_time,
    wait_sms_one_way,
    wait_sms_two_way,
    wait_sms_two_confirm,
    wait_sms_two_cancel,
    wait_sms_more_time
  } from '@/api/modules/wait'
  import {pagePosition} from '@/mixins/pagePosition'

  export default {
    components: {
      MsgBtnSet,
      BaseSet,
    },
    mixins: [pagePosition],
    data() {
      return {
        twoWayObj: {},
        confirmObj: {},
        cancelObj: {},
        baseSet: {},
        msgBtnSet: {},
        //保存html
        SMSsetting: {},
        positionId: '',
        positionArr: [
          //基础设置
          {id: 'BaseSet', label: this.$t('position.BaseSet'), active: false},
          //发送短信选项设置
          {id: 'MsgBtnSet', label: this.$t('position.MsgBtnSet'), active: false},
          //发送方式选择
          {id: '', label: this.$t('position.sendMode'), active: false},
          //选择时间
          {id: 'prepareTime', label: this.$t('position.prepareTime'), secondTitle: true, active: false},
          //广播&单向短信
          {id: 'oneWay', label: this.$t('position.oneWay'), secondTitle: true, active: false},
          //双向短信
          {id: 'twoWay', label: this.$t('position.twoWay'), secondTitle: true, active: false},
          //更多时间准备
          {id: 'moreTime', label: this.$t('position.moreTime'), secondTitle: true, active: false},
        ]
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    mounted() {
      this.getWaitNotice()
      let positionDom = document.querySelectorAll('.waitMsgPosition')
      this.setPagePositionFun(positionDom)
    },
    methods: {
      getWaitNotice() {
        wait_sms_notice({
          merchantId: this.userInfo.merchantId
        }).then((res) => {
          const {
            autoAfterReplyNoShowEnable,
            autoAfterReplyNoShowTime,
            autoNoReplyNoShowEnable,
            autoNoReplyNoShowTime,
            noticeOption,
            remindTimeOption,
            remindTableReadyNum,
            remindTableReadyEnable,
          } = res
          //基础设置
          this.baseSet = {
            remindTableReadyNum,
            remindTableReadyEnable,
            autoAfterReplyNoShowEnable,
            autoAfterReplyNoShowTime,
            autoNoReplyNoShowEnable,
            autoNoReplyNoShowTime,
          }
          //短信选项设置
          this.msgBtnSet = {
            noticeOption,
            remindTimeOption
          }
          this.SMSsetting = res.waitlistNoticeSmsHtmlVO || {}
        })
      },
      saveBtn(val, type) {
        if(!val.submitText.trim()) {
          return
        }
        let params = {
          merchantId: this.userInfo.merchantId,
          text: val.submitText || '',
          htmlText: val.editorHTML
        }
        if(type === 'prepareTime') {
          wait_remind_time(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'oneWay'){
          wait_sms_one_way(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'moreTime') {
          wait_sms_more_time(params).then(() => {
            this.$message.success()
          })
        }
      },
      twoWayEdit(val) {
        this.twoWayObj = val
      },
      confirmEdit(val){
        this.confirmObj = val
      },
      cancelEdit(val) {
        this.cancelObj =  val
      },
      waySaveBtn() {
        const twoWay = new Promise((resolve, reject) => {
          wait_sms_two_way({
            merchantId: this.userInfo.merchantId,
            text: this.twoWayObj.submitText || '',
            htmlText: this.twoWayObj.editorHTML
          }).then(() => {
            resolve()
          }).catch(() => {
            reject()
          })
        })
        const confirm  = new Promise((resolve, reject) => {
          wait_sms_two_confirm({
            merchantId: this.userInfo.merchantId,
            text: this.confirmObj.submitText || '',
            htmlText: this.confirmObj.editorHTML
          }).then(() => {
            resolve()
          }).catch(() => {
            reject()
          })
        })
        const cancel = new Promise((resolve, reject) => {
          wait_sms_two_cancel({
            merchantId: this.userInfo.merchantId,
            text: this.cancelObj.submitText || '',
            htmlText: this.cancelObj.editorHTML
          }).then(() => {
            resolve()
          }).catch(() => {
            reject()
          })
        })
        Promise.all([twoWay, confirm, cancel]).then(() => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
