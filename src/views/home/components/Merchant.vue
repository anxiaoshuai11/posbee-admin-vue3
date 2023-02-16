<template>
  <div class="pb-24">
    <div class="default-card pt-40 pr-52 pb-40 pl-40" style="min-height: 22rem">
      <div class="d-flex justify-content-between">
        <div class="d-flex align-items-center">
          <b-avatar
            size="4.57rem"
            :src="merchantDetail.headImg"
            variant="light-primary"
            class="badge-minimal"
          >
            <feather-icon v-if="!merchantDetail.headImg" icon="UserIcon" size="40" />
          </b-avatar>
          <div class="ml-16">
            <div class="font-weight-bolder color333">{{merchantDetail.merchantName}}</div>
            <div class="mt-8 color999">{{merchantDetail.concatMobile}}</div>
            <div class="mt-8 color999">{{merchantDetail.address}}</div>
          </div>
        </div>
        <div class="d-flex align-items-center">
          <b-button
            v-ripple.400="'rgba(113, 102, 240, 0.15)'"
            variant="flat-primary"
            class="p-0"
            @click="toEditMerchant"
          >
            前往编辑
          </b-button>
          <div class="icon"></div>
        </div>
      </div>

      <!--营业时间-->
      <div class="mt-40">
        <div class="font-weight-bolder color333">营业时间</div>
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
        {dayNum: 1, label: '星期一'},
        {dayNum: 2, label: '星期二'},
        {dayNum: 3, label: '星期三'},
        {dayNum: 4, label: '星期四'},
        {dayNum: 5, label: '星期五'},
        {dayNum: 6, label: '星期六'},
        {dayNum: 7, label: '星期日'},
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
          const {businessTimeList} = newVal
          this.businessTimeList = []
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
