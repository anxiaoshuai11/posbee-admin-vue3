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
        <div>在线点餐</div>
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
          <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">详情</b-button>
        <b-dropdown variant="flat-primary" id="dropdown-1" text="更多" v-if="item.payStatus !== 5">
          <div v-if="item.orderType === 1">
            <b-dropdown-item @click="receiveOrderBtn(item.orderId)">接单</b-dropdown-item>
            <b-dropdown-item @click="cancelOrderBtn(item.orderId)">取消接单</b-dropdown-item>
          </div>
          <div v-if="item.payStatus === 2 && !item.refundStatus">
            <b-dropdown-item @click="refundBtn(item)">退款</b-dropdown-item>
          </div>
          <div v-if="item.refundStatus">
            <b-dropdown-item @click="refundRetry(item)">退款重试</b-dropdown-item>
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
        { 1: '待接单', 2: '已接单', 3: '已预定', 4: '制作中', 5: '待取餐', 6: '已交付', 7: '已关闭', 8: '已完成', 9: '已取消' },
        //支付状态
        { 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' },
        //支付方式
        { 1: '现金', 2: 'cardPoint' },
        //退款状态  为null就是没有退款
        { '1': '部分退款', '2': '全部退款', '3': '退款失败' },
        // 就餐方式
        { 1: '堂食', 2: '自提', 3: '车道自提', 4: '外卖' },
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
        content: "确认要接单？",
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
    //取消接单
    cancelOrderBtn(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val,
        status: 9
      }
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否取消接单
        content: "确认取消接单？",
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

