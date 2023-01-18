<template>
  <div>
    <!--预约成功后，自动发送该信息-->
    <SmsTemplate
      id="addAuto"
      :defaultSwitch="false"
      title="预约成功后，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--修改预约内容，自动发送该信息-->
    <SmsTemplate
      id="editAuto"
      class="mt-12"
      :defaultSwitch="false"
      title="修改预约内容，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--商家取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantCancelAuto"
      class="mt-12"
      :defaultSwitch="false"
      title="商家取消预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--客户取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancelAuto"
      class="mt-12"
      :defaultSwitch="false"
      title="客户取消预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--商家删除预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDeleteAuto"
      class="mt-12"
      :defaultSwitch="false"
      title="商家删除预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seatAuto"
      class="mt-12"
      :defaultSwitch="false"
      title="已入座，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--提醒已预约的客户准时到店-->
    <div class="default-card mt-12 p-40">
      <div class="font-small-4 font-weight-bolder color333 mb-20">提醒已预约的客户准时到店</div>
      <div class="d-flex align-items-center mb-20">
        <div class="mr-20 color333">提前提醒已预约客户准时到店，发送给该消息</div>
        <b-form-checkbox
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <!--发送信息时间点-->
      <div class="d-flex align-items-center mb-40">
        <div class="mr-16 color333">发送信息时间点</div>
        <CheckBtn
          :active="item.active"
          @click="sendInfoChange(index)"
          v-for="(item, index) in sendInfoTimerArr"
          :key="index">
          {{item.text}}
        </CheckBtn>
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
        v-show="SMStype === 1"
        id="oneWay"
        noPadding
        @saveBtn=""
        @switchChange="">
      </SmsTemplate>
      <!--双向短信-->
      <div v-show="SMStype === 2">
        <SmsTemplate
          id="twoWay"
          noPadding
          :showSaveBtn="false"
          @saveBtn=""
          @switchChange="">
        </SmsTemplate>
        <SmsTemplate
          id="ok"
          class="mt-40"
          noPadding
          :showSaveBtn="false"
          @saveBtn=""
          @switchChange="">
          <div slot="top" class="mb-20  color333">客户回复确认（点击1），发送该消息</div>
        </SmsTemplate>
        <SmsTemplate
          id="cancel"
          class="mt-40"
          noPadding
          :showSaveBtn="false"
          @saveBtn=""
          @switchChange="">
          <div slot="top" class="mb-20  color333">客户回复取消（点击0），发送该消息</div>
        </SmsTemplate>
        <b-button class="w-95 mt-40"  variant="primary" @click="">保存</b-button>
      </div>
    </div>
    <!--预约的时间已到点，发送该消息-->
    <SmsTemplate
      id="arrivalPoint"
      class="mt-12"
      :defaultSwitch="false"
      title="预约的时间已到点，发送该消息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
  </div>
</template>

<script>
  import SmsTemplate from '@/components/SmsTemplate/SmsTemplate'
  import CheckBtn from '@/components/CheckBtn/CheckBtn'

  export default {
    components: {
      SmsTemplate,
      CheckBtn
    },
    data() {
      return {
        smsSwitch: true,
        //发送信息的时间点
        sendInfoTimerArr: [
          {text: '提前15分钟', active: false},
          {text: '提前1小时', active: false},
          {text: '提前6小时', active: false},
          {text: '提前24小时', active: false},
        ],
        SMStype: 2,
        SMStypeArr: [
          {text: '单向短信', value: 1, type: 'oneWay'},
          {text: '双向短信', value: 2, type: 'twoWay'},
        ]
      }
    },
    methods: {
      //排队取号短信模板
      takeNumSaveBtn(val) {
        console.log("-----va", val)
      },
      //发送信息时间点
      sendInfoChange(index) {
        this.sendInfoTimerArr = this.sendInfoTimerArr.map((item, i) => {
          if(index === i) {
            item.active = !item.active
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
