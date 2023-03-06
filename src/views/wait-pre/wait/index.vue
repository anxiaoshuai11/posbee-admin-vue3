<template>
  <div class="wait">
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0">
        <!--等位URL-->
        <b-button size="sm" variant="primary" @click="copyFun">{{$t('waitUrl')}}</b-button>
      </div>
    </Tabs>
    <WaitList v-show="tabIndex === 0"></WaitList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
    <SMS v-show="tabIndex === 2"></SMS>
    <SendMsg v-show="tabIndex === 3"></SendMsg>
    <People v-show="tabIndex === 4"></People>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import WaitList from './wait-list/WaitList'
  import BaseSetting from './base-setting/BaseSetting'
  import SMS from './SMS/SMS'
  import SendMsg from './send-msg/SendMsg'
  import People from './people/People'
  import {copyText} from '@/utils/copy'
  import {mapState} from 'vuex'

  export default {
    components: {
      Tabs,
      WaitList,
      BaseSetting,
      SMS,
      SendMsg,
      People
    },
    data() {
      return {
        tabIndex: 0,
        tabsArr: [
          //等位列表
          {title: this.$t('waitList')},
          //基础设置
          {title: this.$t('baseSetting')},
          //SMS信息设置
          {title: this.$t('smsInfoSet')},
          //手动发送信息设置
          {title: this.$t('manualTransmission')},
          //人数规模设置
          {title: this.$t('populationSize')},
        ]
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    methods: {
      changeTab(val) {
        this.tabIndex = val
      },
      copyFun() {
        copyText({
          //https://wait.posbee.app/wait/mid-Mto1C7Ht
          content: `https://wait.posbee.app/wait/mid-${this.merchantDetail.mid}`
        }).then(() => {
          //复制预约网址成功！
          this.$message.success(this.$t('copyWaitUrlSuccess'))
        }).catch(() => {
          //复制预约网址失败，请重试！
          this.$message.error(this.$t('copyWaitUrlError'))
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
