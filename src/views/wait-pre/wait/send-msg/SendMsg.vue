<template>
  <div>
    <!--基础设置-->
    <BaseSet></BaseSet>
    <!--发送短信选项设置-->
    <MsgBtnSet></MsgBtnSet>
    <!--选择时间选项，将发送消息提醒客户餐桌还需要多长时间准备-->
    <SmsTemplate
      class="mt-12"
      id="prepareTime"
      :defaultSwitch="false"
      :showSwitch="false"
      title="选择时间选项，将发送消息提醒客户餐桌还需要多长时间准备"
      @saveBtn=""
      >
    </SmsTemplate>
    <!--餐桌准备就绪-单向短信，发送该消息。（应用于播音、单向短信）-->
    <SmsTemplate
      class="mt-12"
      id="oneWay"
      :defaultSwitch="false"
      :showSwitch="false"
      title="餐桌准备就绪-单向短信，发送该消息。（应用于播音、单向短信）"
      @saveBtn=""
    >
    </SmsTemplate>
    <!--一下为一个 模块-->
    <div class="default-card p-40 mt-12">
      <!--餐桌准备就绪-双向消息，发送该消息-->
      <SmsTemplate
        id="twoWay"
        noPadding
        :showSaveBtn="false"
        :defaultSwitch="false"
        :showSwitch="false"
        title="餐桌准备就绪-双向消息，发送该消息"
        @change=""
      >
      </SmsTemplate>
      <!--客户回复确认（点击1），发送该消息-->
      <SmsTemplate
        id="confirm"
        class="mt-40"
        noPadding
        :showSaveBtn="false"
        :defaultSwitch="false"
        :showSwitch="false"
        title="客户回复确认（点击1），发送该消息"
        @change=""
      >
      </SmsTemplate>
      <!--客户回复取消（点击0），发送该消息-->
      <SmsTemplate
        id="cancel"
        class="mt-40"
        noPadding
        :showSaveBtn="false"
        :defaultSwitch="false"
        :showSwitch="false"
        title="客户回复取消（点击0），发送该消息"
        @change=""
      >
      </SmsTemplate>
      <div class="mt-40 pl-40">
        <b-button class="w-95" variant="primary" @click="">保存</b-button>
      </div>
    </div>
    <SmsTemplate
      class="mt-12"
      id="moreTime"
      :defaultSwitch="false"
      :showSwitch="false"
      title="餐桌准备需要更多时间，发送该消息"
      @saveBtn=""
    >
    </SmsTemplate>
  </div>
</template>

<script>
  import BaseSet from './components/BaseSet'
  import MsgBtnSet from './components/MsgBtnSet'
  import SmsTemplate from '@/components/SmsTemplate/SmsTemplate'
  import {
    wait_sms_notice
  } from '@/api/modules/wait'

  export default {
    components: {
      MsgBtnSet,
      BaseSet,
      SmsTemplate
    },
    data() {
      return {

      }
    },
    computed: {

    },
    methods: {
      getWaitNotice() {
        wait_sms_notice().then(() => {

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
