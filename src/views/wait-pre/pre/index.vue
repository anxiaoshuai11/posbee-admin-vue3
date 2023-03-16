<template>
  <div>
    <Tabs :tabData="tabsArr" @change="changeTab" :activeIndex="tabIndex">
      <div slot="right" class="ml-auto mr-0">
        <!--预约URL-->
        <b-button class="" size="sm" variant="primary" @click="copyFun">{{$t('reservationURL')}}</b-button>
      </div>
    </Tabs>
    <PreList v-show="tabIndex === 0"></PreList>
    <BaseSetting v-show="tabIndex === 1"></BaseSetting>
    <SMS v-show="tabIndex === 2"></SMS>
  </div>
</template>

<script>
  import Tabs from '@/components/Tabs/Tabs'
  import PreList from './pre-list/PreList'
  import BaseSetting from './base-setting/BaseSetting'
  import SMS from './SMS/SMS'
  import {copyText} from '@/utils/copy'
  import {mapState} from 'vuex'

  export default {
    components: {
      Tabs,
      PreList,
      BaseSetting,
      SMS
    },
    data() {
      return {
        tabIndex: 0,
        tabsArr: [
          //预约列表
          {title: this.$t('reservationList')},
          //基础设置
          {title: this.$t('position.BaseSet')},
          //SMS信息设置
          {title: this.$t('smsInfoSet')},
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
          content: `https://wait.posbee.app/pbee/pages/reservation?mid=${this.merchantDetail.mid}`
        }).then(() => {
          //复制预约网址成功！
          this.$message.success(this.$t('copyReservationUrlSuccess'))
        }).catch(() => {
          this.$message.error('copyReservationUrlError')
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
