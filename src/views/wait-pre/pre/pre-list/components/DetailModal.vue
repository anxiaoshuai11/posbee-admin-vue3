<template>
  <!--预约详情页-->
  <Modal
    v-model="visible"
    modalType="detail"
    :title="$t('bookingDetails')"
    @confirm=""
    @cancel="visible = false"
  >
    <div class="detail--header">
      <div class="detail--header--item fontBold">{{merchantName}}</div>
      <div class="detail--header--item">
        <div>
          <div class="fontBold">{{curItem.customerName}}</div>
          <div>{{curItem.mobile}}</div>
        </div>
      </div>
      <div class="detail--header--item">
        <div>
          <div class="fontBold">{{curItem.tableName || '-'}}({{curItem.customerNum}})</div>
          <!--<div>5号桌</div>-->
        </div>
      </div>
    </div>
    <div class="detail--contentWrp mb-40">
      <div class="detail--contentWrp--content">
        <div class="itemWrp">
          <!--订单状态-->
          <div class="itemWrp-title">{{$t('orderStatus')}}</div>
          <div class="itemWrp-text">{{orderStatus}}</div>
        </div>
        <div class="itemWrp">
          <!--订单单号-->
          <div class="itemWrp-title">{{$t('orderNumber')}}</div>
          <div class="itemWrp-text">{{curItem.rid}}</div>
        </div>
        <div class="itemWrp">
          <!--到店时间-->
          <div class="itemWrp-title">{{$t('arrivalTime')}}</div>
          <div class="itemWrp-text flex-column">
            <div class="color333">{{setTime(curItem.reservationTime).hhss}}</div>
            <div class="color999">{{setTime(curItem.reservationTime).year}}</div>
          </div>
        </div>
        <div class="itemWrp">
          <!--提交时间-->
          <div class="itemWrp-title">{{$t('creatTime')}}</div>
          <div class="itemWrp-text flex-column">
            <div class="color333">{{setTime(curItem.createTime).hhss}}</div>
            <div class="color999">{{setTime(curItem.createTime).year}}</div>
          </div>
        </div>
        <div class="itemWrp">
          <!--来源渠道-->
          <div class="itemWrp-title">{{$t('source')}}</div>
          <div class="itemWrp-text">{{source}}</div>
        </div>
        <div class="itemWrp">
          <!--到店方式-->
          <div class="itemWrp-title">{{$t('inStoreMode')}}</div>
          <div class="itemWrp-text">{{$t('independentArrival')}}</div>
        </div>
        <div class="itemWrp">
          <!--到达状态-->
          <div class="itemWrp-title">{{$t('arrivalState')}}</div>
          <div class="itemWrp-text">{{arrivalState}}</div>
        </div>
        <div class="itemWrp">
          <!--订单类型-->
          <div class="itemWrp-title">{{$t('orderType')}}</div>
          <!--预约订单-->
          <div class="itemWrp-text">{{$t('reservationOrder')}}</div>
        </div>
        <div class="itemWrp">
          <!--签到时间-->
          <div class="itemWrp-title">{{$t('signInTime')}}</div>
          <div class="itemWrp-text flex-column">
            <div class="color333">{{setTime(curItem.preSeatTime).hhss}}</div>
            <div class="color999">{{setTime(curItem.preSeatTime).year}}</div>
          </div>
        </div>
        <div class="itemWrp">
          <!--过号时间-->
          <div class="itemWrp-title">{{$t('signOverTime')}}</div>
          <div class="itemWrp-text flex-column" v-if="curItem.cancelTime">
            <div class="color333">{{setTime(curItem.cancelTime).hhss}}</div>
            <div class="color999">{{setTime(curItem.cancelTime).year}}</div>
          </div>
          <div class="itemWrp-text" v-if="!curItem.cancelTime">—</div>
        </div>
        <div class="itemWrp">
          <!--恢复预约时间-->
          <div class="itemWrp-title">{{$t('restoreReservationTime')}}</div>
          <div class="itemWrp-text flex-column">
            <div class="color333">{{setTime(curItem.reJoinTime).hhss}}</div>
            <div class="color999">{{setTime(curItem.reJoinTime).year}}</div>
          </div>
        </div>
        <div class="itemWrp">
          <div class="itemWrp-title"></div>
          <div class="itemWrp-text"></div>
        </div>
        <div class="itemWrp w-100">
          <!--备注-->
          <div class="itemWrp-title" style="width: 15%;">{{$t('remark')}}</div>
          <div class="itemWrp-text">{{curItem.remark}}</div>
        </div>
        <div class="itemWrp w-100">
          <!--标签-->
          <div class="itemWrp-title" style="width: 15%;">{{$t('tag')}}</div>
          <div class="itemWrp-text">
            <div class="itemWrp-text-tag" v-for="(item, index) in curItem.userTagDTOList" :key="index">{{item.tagName}}</div>
          </div>
        </div>
      </div>
    </div>
  </Modal>
</template>

<script>
  import {get_reservation_detail} from '@/api/modules/pre'
  import {mapState, mapGetters} from 'vuex'
  import {formatAMPM , dateFormate, formatSeconds} from '@/utils/time'
  export default {
    props: {
      rid: {
        type: [Number, String],
        default: ''
      }
    },
    data() {
      this.arrivalStateOption = [
        //未到达
        {label: this.$t('notArrived'), value: 1},
        //部分到达
        {label: this.$t('partArrive'), value: 4},
        //全部到达
        {label: this.$t('allArrive'), value: 5},
      ]
      return {
        visible: false,
        curItem: {}
      }
    },
    computed: {
      ...mapGetters('user', ['merchantName']),
      ...mapState('pre', ['orderStatusOption', 'sourceOption']),
      orderStatus() {
        const {curItem, orderStatusOption} = this
        let obj = orderStatusOption.find(item => item.value == curItem.status)
        return obj ? obj.label : ''
      },
      source() {
        const {curItem, sourceOption} = this
        let obj = sourceOption.find(item => item.value == curItem.joinType)
        return obj ? obj.label : ''
      },
      arrivalState() {
        const {curItem, arrivalStateOption} = this
        let obj = arrivalStateOption.find(item => item.value == curItem.status)
        return obj ? obj.label : '—'
      }
    },
    watch: {
      visible(newVal) {
        if(newVal && this.rid) {
          get_reservation_detail({rId: this.rid}).then((res) => {
            this.curItem = res
          })
        }
      }
    },
    methods: {
      setTime(time) {
        if(!time) {
          return '—'
        }
        return {
          hhss: formatAMPM(new Date(time), 'hh:mm:ss am/pm'),
          year: dateFormate(new Date(time), 'yyyy-MM-dd'),
        }
      },
    }
  }

</script>

<style lang="scss" scoped>
  .detail{
    &--header {
      width: 100%;
      margin-top: 2.85rem;
      display: flex;
      &--item{
        width: 33%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        .fontBold{
          font-weight: 400;
          color: #333333;
        }
        .remark{
          font-weight: 400;
          color: #999999;
        }
      }
    }
    &--contentWrp{
      width: 100%;
      margin-top: 1.42rem;
      &--content{
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        border: 1px solid #e6e6e6;
        .itemWrp{
          width: 50%;
          display: flex;
          justify-content: flex-start;
          &-title{
            width: 30%;
            background-color: #F5F5FA;
            text-align: right;
            display: flex;
            justify-content: flex-end;
            align-items: center;
            border-right:1px solid #e6e6e6;
            padding: 0.85rem 1.14rem 0.85rem 0;
            color: #999999;
            font-size: 1rem;
            line-height: 1.71rem;
            font-weight: 400;
          }
          &-text{
            display: flex;
            justify-content: flex-start;
            align-items: center;
            padding: 0.85rem 0 0.85rem 1.42rem;
            color: #333333;
            line-height: 1.71rem;
            font-weight: 400;
            &-main{
              color: #333333 !important;
            }
            &-remark{
              color: #999999;
            }
            &-tag{
              padding: 0.28rem 1rem;
              border-radius: 1.42rem;
              background-color: #695AFF;
              font-size:  0.85rem;
              line-height: 1.21rem;
              color: #FFFFFF;
            }
          }
          .flex-column{
            flex-direction: column;
            align-items: flex-start;
          }
          &:nth-child(n + 3){
            border-top: 1px solid #e6e6e6;
          }
          &:nth-child(2n){
            border-left: 1px solid #e6e6e6;
          }
        }
      }
    }
  }

  .closeBtn {
    font-size: 1rem;
    margin-bottom: 4.28rem;
  }
</style>
