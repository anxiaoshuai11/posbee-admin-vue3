<template>
  <div class="default-card p-40">
    <!--基础设置-->
    <div class="font-small-4 font-weight-bolder color333">{{$t('position.BaseSet')}}</div>
    <div class="d-flex align-items-center mb-20 mt-20 flex-wrap">
      <!--当前面等待的剩余桌数为-->
      <div class="color333">{{$t('prepareTheTable')}}</div>
      <!--桌-->
      <b-input-group
        style="width: 113px"
        :append="$t('table')"
        class="input-group-merge ml-16 mr-16"
      >
        <b-form-input type="number" v-model="waitTableFrom.num"  :placeholder="$t('duration')"/>
      </b-input-group>
      <!--开始发送餐桌准备就绪提醒短信-->
      <div class="mr-20 color333">，{{$t('startSeatText')}}</div>
      <b-form-checkbox
        v-model="waitTableFrom.enable"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
      <!--保存-->
      <b-button class="w-95" variant="primary" @click="tableNumSave">{{$t('save')}}</b-button>
    </div>
    <!--自动过号（没有回复）-->
    <div class="d-flex align-items-center mb-20 mt-40 flex-wrap">
      <div class="color333">{{$t('automaticPassNoReply')}}</div>
      <div id="popover-noReplay" class="tip ml-8">
        <img src="../../../../../assets/image/svg/help-circle.svg" alt="">
      </div>
      <!--分钟-->
      <b-input-group
        style="width: 113px"
        :append="$t('minutes')"
        class="input-group-merge ml-16 mr-16"
      >
        <!--时长-->
        <b-form-input type="number" v-model="noReplyFrom.num"  :placeholder="$t('duration')"/>
      </b-input-group>
      <b-form-checkbox
        v-model="noReplyFrom.enable"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
      <!--保存-->
      <b-button class="w-95" variant="primary" @click="noReplySave">{{$t('save')}}</b-button>
    </div>
    <!--自动过号（回复后）-->
    <div class="d-flex align-items-center mb-20 mt-40">
      <div class="color333">{{$t('automaticPassReply')}}</div>
      <div id="popover-replay" class="tip ml-8">
        <img src="../../../../../assets/image/svg/help-circle.svg" alt="">
      </div>
      <!--分钟-->
      <b-input-group
        style="width: 113px"
        :append="$t('minutes')"
        class="input-group-merge ml-16 mr-16"
      >
        <!--时长-->
        <b-form-input type="number" v-model="replyFrom.num"  :placeholder="$t('duration')"/>
      </b-input-group>
      <b-form-checkbox
        v-model="replyFrom.enable"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
      <!--保存-->
      <b-button class="w-95" variant="primary" @click="replySave">{{$t('save')}}</b-button>
    </div>

    <!-- popover -->
    <b-popover
      target="popover-noReplay"
      triggers="hover"
      placement="top"
    >
      <!--发送餐桌准备就绪双向短信后，如果客户没有回复，则在几分钟时间 后自动过号。-->
      <span>{{$t('noReplayPopover')}}</span>
    </b-popover>
    <!-- popover -->
    <b-popover
      target="popover-replay"
      triggers="hover"
      placement="top"
    >
      <!--发送餐桌准备就绪双向短信后，如果客户有回复，则将在回复后的几分钟之后自动过号。-->
      <span>{{$t('replayPopover')}}</span>
    </b-popover>
  </div>
</template>

<script>
  import {
    wait_remind_table,
    wait_remind_expire_reply,
    wait_remind_expire_noreply
  } from '@/api/modules/wait'
  import {mapState} from 'vuex'
  export default {
    props: {
      baseSet: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        waitTableFrom: {
          enable: false,
          num: 0
        },
        noReplyFrom: {
          enable: false,
          num: 1
        },
        replyFrom: {
          enable: false,
          num: 1
        },
      }
    },
    computed:{
      ...mapState('user', ['userInfo'])
    },
    watch: {
      baseSet(newVal) {
        this.waitTableFrom = {
          enable: newVal.remindTableReadyEnable === 1,
          num: String(newVal.remindTableReadyNum)
        }
        this.noReplyFrom = {
          enable: newVal.autoNoReplyNoShowEnable === 1,
          num: String(newVal.autoNoReplyNoShowTime)
        }
        this.replyFrom = {
          enable: newVal.autoAfterReplyNoShowEnable === 1,
          num: String(newVal.autoAfterReplyNoShowTime)
        }
      }
    },
    methods: {
      tableNumSave() {
        const {waitTableFrom, userInfo} = this
        let params = {
          merchantId: userInfo.merchantId,
          enable: waitTableFrom.enable ? 1 : 0,
          num: waitTableFrom.num
        }
        wait_remind_table(params).then(() => {
          this.$message.success()
        })
      },
      noReplySave() {
        const {noReplyFrom, userInfo} = this
        let params = {
          merchantId: userInfo.merchantId,
          enable: noReplyFrom.enable ? 1 : 0,
          num: noReplyFrom.num
        }
        wait_remind_expire_noreply(params).then(() => {
          this.$message.success()
        })
      },
      //自动过号（回复后）
      replySave() {
        const {replyFrom, userInfo} = this
        let params = {
          merchantId: userInfo.merchantId,
          enable: replyFrom.enable ? 1 : 0,
          num: replyFrom.num
        }
        wait_remind_expire_reply(params).then(() => {
          this.$message.success()
        })
      },
    }
  }

</script>

<style lang="scss" scoped>
  .tip {
    width: 1.4rem;
    height: 1.4rem;
    cursor: pointer;
    img{
      width: 100%;
      height: 100%;
      margin: 0;
    }
  }
</style>
