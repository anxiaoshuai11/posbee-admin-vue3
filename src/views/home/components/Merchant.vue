<template>
  <div class="pb-24">
    <div class="default-card pt-40 pr-52 pb-40 pl-40" style="min-height: 22rem">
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
        <div class="d-flex align-items-center">
          <!--前往编辑-->
          <b-button
            v-ripple.400="'rgba(113, 102, 240, 0.15)'"
            variant="flat-primary"
            class="p-0"
            @click="toEditMerchant"
          >
            {{$t('goToEdit')}}
          </b-button>
          <div class="icon"></div>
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

  export default {
    data() {
      this.weekArr = [
        //星期一
        {dayNum: 1, label: this.$t('Monday')},
        //星期二
        {dayNum: 2, label: this.$t('Tuesday')},
        //星期三
        {dayNum: 3, label: this.$t('Wednesday')},
        //星期四
        {dayNum: 4, label: this.$t('Thursday')},
        //星期五
        {dayNum: 5, label: this.$t('Friday')},
        //星期六
        {dayNum: 6, label: this.$t('Saturday')},
        //星期日
        {dayNum: 7, label: this.$t('Sunday')},
      ]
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
          const {businessTimeList, businessTimeType, businessTime} = newVal
          this.businessTimeList = []
          //按天
          if(businessTimeType === 1) {
            let business = ''
            JSON.parse(businessTime).map((obj, index) => {
              let time = formatAMPM(new Date(obj.startTime), 'hh:mm am')
              if(index === 0) {
                business = `${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
              }else {
                business = ` / ${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
              }
            })
            this.weekArr.map(item => {
              this.businessTimeList.push(`${item.label}: ${business}`)
            })
          }else{
            //按周
            for (let key in businessTimeList) {
              let week = this.weekArr.find(obj => obj.dayNum === Number(key))
              let business = `${week.label}: `

              businessTimeList[key].map((obj, index) => {
                let time = formatAMPM(new Date(obj.startTime), 'hh:mm am')
                if(index === 0) {
                  business = `${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
                }else {
                  business = ` / ${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
                }
              })
              this.businessTimeList.push(business)
            }
          }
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
  .icon{
    width: 1.14rem;
    height: 1.14rem;
    background-color: #D9D9D9;
    cursor: pointer;
    margin-left: 0.28rem;
  }
</style>
