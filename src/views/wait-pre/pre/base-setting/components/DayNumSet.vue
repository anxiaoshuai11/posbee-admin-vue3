<template>
  <!--预约时间限制-->
  <div class="default-card mt-12 p-40 p-xs-28">
    <LineTitle :title="$t('appointmentTimeLimit')"></LineTitle>
    <div class="d-flex align-items-center flex-wrap mt-2">
      <!--允许提前预约的天数-->
      <div class="color333 mr-1 mb-xs-12">{{$t('daysAllowedAdvance')}}</div>
      <AppendInput v-model="availableDay" :appendVal="$t('day')" :placeholder="$t('dayNum')"></AppendInput>
    </div>
    <!--保存-->
    <b-button class="w-94 mt-4"  variant="primary" @click="limitSave">{{$t('save')}}</b-button>
  </div>
</template>

<script>
  import {set_online_available_limit} from '@/api/modules/pre'
  import {mapState} from 'vuex'
  export default {
    props: {
      baseSetting: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return{
        availableDay: ''
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    watch: {
      baseSetting(newVal) {
        this.availableDay = newVal.advanceReservationNum
      }
    },
    methods: {
      limitSave() {
        if(this.$permissionIntercept(this.$route.name)) return
        if(!String(this.availableDay).trim()) {
          return
        }
        set_online_available_limit({
          availableDay: this.availableDay,
          merchantId: this.userInfo.merchantId
        }).then(() => {
          this.$message.success()
        })
      }
    }
  }

</script>

<style>

</style>
