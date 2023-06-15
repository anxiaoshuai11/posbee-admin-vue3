<template>
  <div>
    <b-table class="table_1" :items="tableData" responsive  :fields="tableColumns" show-empty primary-key="id"
      :empty-text="$t('tableNoData')">
      <template v-slot:head(check)="{ item }">
        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
      </template>
      <template #cell(check)="{ item }">
        <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
          <b-form-checkbox :value="item.id"></b-form-checkbox>
        </b-form-checkbox-group>
      </template>
      <template #cell(createTime)="{ item }">
        <div class="ws-noWrp">
          <div class="color333">{{ item.createTime | formatAMPM() }}</div>
        </div>
      </template>
      <template #cell(orderSort)="{ item }">
        #{{ item.orderSort }}
      </template>
      <template #cell(totalAmount)="{ item }"> {{ item.totalAmount / 100 }} </template>
      <template #cell(userInfo)="data">
        <div>{{ data.item.username }}</div>
        <small class="text-muted">+{{ data.item.mobile }}</small>
      </template>
      <template #cell(orderWay)="data">
        <div>{{ $t('onlineOrder') }}</div>
      </template>
      <template #cell(orderStatus)="data">
        <div v-if="data.item.refundStatus">{{ status[3][data.item.refundStatus] }}
          <small class="text-danger md-ellipsis">({{ data.item.refundResptext }})</small>
        </div>
        <div v-else>
          <div>{{ status[0][data.item.orderType] }}</div>
          <div>{{ status[1][data.item.payStatus] }}</div>
        </div>

      </template>
      <template #cell(orderDetail)="data">
        <div>{{ data.item.address }}</div>
      </template>
      <template #cell(payType)="data">
        <div>{{ status[2][data.item.payType] }}</div>
      </template>
      <template #cell(actions)="{ item }">
        <div class="ws-noWrp">
          <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">{{$t('details')}}</b-button>
        <b-dropdown variant="flat-primary" id="dropdown-1" :text="$t('more')" v-if="item.payStatus !== 5">
          <!-- <div v-if="item.orderType === 1"> -->
            <b-dropdown-item  v-if="item.orderType === 1" @click="receiveOrderBtn(item.orderId)">{{$t('received')}}</b-dropdown-item>
            <b-dropdown-item v-if="item.orderType === 1 || item.payStatus === 1" @click="cancelOrderBtn(item.orderId)">{{$t('cancelReceive')}}</b-dropdown-item>
          <!-- </div> -->
          <div v-if="item.payStatus === 2 && !item.refundStatus">
            <b-dropdown-item @click="refundBtn(item)">{{ $t('refunded') }}</b-dropdown-item>
          </div>
          <div v-if="item.refundStatus">
            <b-dropdown-item @click="refundRetry(item)">{{ $t('refundRetry') }}</b-dropdown-item>
          </div>

        </b-dropdown>
        </div>
      </template>
    </b-table>
    <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => $bus.$emit('updateOrderList', val)" />

    <!-- 详情弹层 -->
    <DetailModal ref="detailModal" :formData="list"></DetailModal>
    <!-- 退款 和 详情 -->
    <RefundModal ref="refundModal" :formData="list" :refundtype.sync="refundtype" :orderId.sync="orderId"></RefundModal>

    <!--  -->
    <showTipCallBack ref="showTipCallBack" :showTipCallBack="refundCallBackInfo"></showTipCallBack>
  </div>
</template>

<script>
import {
  order_status_update,
  order_list_detail,
  order_retry_batch
} from '@/api/modules/order'
import DetailModal from './DetailModal.vue'
import RefundModal from "../../refundList/components/RefundAndDetailModal.vue"
import showTipCallBack from '../../refundList/components/DetailFormList.vue'
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'
export default {
  components: {
    DetailModal,
    RefundModal,
    showTipCallBack
  },
  props: {
    tableColumns: {
      type: Array,
      dafault: () => []
    },
    tableData: {
      type: Array,
      default: () => []
    },
    totalRows: {
      type: [Number, String],
      default: 0
    }
  },
  filters: {
    formatAMPM
  },
  data() {

    return {
      isCheckAll: false,
      selectedArr: [],
      isShowDialog: false,
      pagination: {
        pageSize: 10,
        pageNum: 1
      },
      status: [
        // 订单状态
        { 1: this.$t('pendingOrder'), 2: this.$t('receiveOrder'), 3: this.$t('bebooked'), 4: this.$t('inProduct'), 5: this.$t('waitMeal'), 6: this.$t('delivered'), 7: this.$t('closed'), 8: this.$t('completed'), 9: this.$t('cancelled') },
        //支付状态
        { 1: this.$t('unpaid'), 2: this.$t('paid'), 3: this.$t('refunding'), 4: this.$t('rebates'), 5: this.$t('fullRefund') },
        //支付方式
        { 1: this.$t('money'), 2: this.$t('CardPoint') },
        //退款状态  为null就是没有退款
        { '1': this.$t('rebates'), '2': this.$t('fullRefund'), '3': this.$t('refundFailed') },
        // 就餐方式
        { 1: this.$t('dine'), 2: this.$t('pickup'), 3: this.$t('carPickUp'), 4: this.$t('delivery') },
      ],
      list: {},
      refundtype: null,
      orderId: '',
      refundCallBackInfo: {},


      orderID: ''
    };
  },
  computed: {
    ...mapState('user', ['userInfo']),
  },
  methods: {
    checkAllChange() { },
    checkboxChangeFun() { },
    // 详情
    detailBtn(item) {

      this.$refs.detailModal.getForm(item)
      setTimeout(() => {
        this.$refs.detailModal.visible = true
      }, 1000);
    },

    //接单
    receiveOrderBtn(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val,
        status: 2
      }
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否确认接单
        content: this.$t('template.confirmReceive'),
        confirmCallback: ({ hideModal, showSubmitLoading }) => {
          showSubmitLoading(true)
          order_status_update(data).then(res => {
            showSubmitLoading(false)
            this.$message.success()
            hideModal()
          })

        },
      })
    },
    //取消订单
    cancelOrderBtn(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val,
        status: 9
      }
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否取消订单
        content: this.$t('template.confirmCancelOrder'),
        confirmCallback: ({ hideModal, showSubmitLoading }) => {
          showSubmitLoading(true)
          order_status_update(data).then(res => {
            showSubmitLoading(false)
            this.$message.success()
            hideModal()
          })
        },
      })
    },
    //退款
    refundBtn(item) {
      this.$refs.refundModal.getRefundInfo({ orderId: item.orderId })
      this.$refs.refundModal.getForm(item)
      setTimeout(() => {
        this.$refs.refundModal.visible = true
      }, 1000);
    },
    refundRetry(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val.orderId
      }
      order_retry_batch(data).then(res => {
        this.refundCallBackInfo = res
        console.log(res, 'cshi1');
        this.$refs.showTipCallBack.showtip = true
      }).catch(err => {
        this.refundCallBackInfo = err
        console.log(err, 'cshi1');
        this.$refs.showTipCallBack.showtip = true
      })
    },

  }
}

</script>


<style lang="scss" scoped>
</style>

