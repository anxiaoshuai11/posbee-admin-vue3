<template>
  <div class="pb-24">
    <div class="default-card p-xs-24 p-sm-40 p-md-40 p-lg-40"
         style="min-height: 22rem">
      <div class="d-flex justify-content-between">
        <div class="d-flex align-items-center">
          <b-avatar
            size="4.57rem"
            :src="merchantDetail.logo"
            variant="light-primary"
            class="badge-minimal"
          >
            <feather-icon v-if="!merchantDetail.logo" icon="UserIcon" size="40" />
          </b-avatar>
          <div class="ml-16">
            <div class="font-weight-bolder color333">{{merchantDetail.merchantName}}</div>
            <div class="mt-8 color999">+1 {{merchantDetail.concatMobile}}</div>
            <div class="mt-8 color999">{{merchantDetail.address}}</div>
          </div>
        </div>
        <div class="d-flex align-items-center ml-sm-12"  @click="toEditMerchant">
          <!--前往编辑-->
          <b-button
            v-ripple.400="'rgba(113, 102, 240, 0.15)'"
            variant="flat-primary"
            class="p-0 xs-dis-none"
          >
            {{$t('goToEdit')}}
          </b-button>
          <feather-icon icon="ChevronRightIcon" size="20" />
        </div>
      </div>

      <!--营业时间-->
      <div class="mt-40">
        <div class="font-weight-bolder color333">{{$t('businessHours')}}</div>
        <div class="mt-16 color999" v-for="(item, index) in businessTimeList" :key="index">{{item}}</div>
      </div>
    </div>
  </div>
</template>

<script>
  import {mapState} from 'vuex'
  import {formatAMPM} from '@/utils/time'
  import {businessText} from '@/mixins/businessText'

  export default {
    mixins: [businessText],
    data() {
      return {
        businessTimeList: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
    },
    watch: {
      merchantDetail: {
        handler(newVal) {
          this.businessTimeList =  this.showBusinessTextFun(newVal)
        },
        immediate: true
      }
    },
    methods: {
      toEditMerchant() {
        this.$router.push({
          path: `/apps/merchant/edit/${this.merchantDetail.merchantId}`,
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
