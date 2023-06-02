<template>
  <div>
    <b-table class="mt-10" :items="tableData" responsive stacked="true" :fields="tableColumns" show-empty primary-key="id"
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
      <template #cell(userInfo)="data">
        <div>{{ data.item.username }}</div>
        <small class="text-muted">+{{ data.item.mobile }}</small>
      </template>
      <template #cell(orderStatus)="data">
        <div>{{ status[0][data.item.orderType] }}</div>
        <div>{{ status[1][data.item.payStatus] }}</div>
      </template>
      <template #cell(orderDetail)="data">
        <div>{{ data.item.address }}</div>
      </template>
      <template #cell(payType)="data">
        <div>{{ status[2][data.item.payType] }}</div>
      </template>
      <template #cell(actions)="{ item }">
        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">详情</b-button>
        <!-- v-if="item.orderType !== 2 || item.payStatus !== 1" -->
        <b-dropdown variant="flat-primary" id="dropdown-1" text="更多" >
          <div v-if="item.orderType === 1">
            <b-dropdown-item @click="receiveOrderBtn(item.orderId)">接单</b-dropdown-item>
            <b-dropdown-item @click="cancelOrderBtn(item.orderId)">取消接单</b-dropdown-item>
          </div>
          <div v-if="item.payStatus === 2">
            <b-dropdown-item @click="refundBtn(1,item)">退款</b-dropdown-item>
          </div>
          <div v-if="item.payStatus === 3 || item.payStatus === 4">
            <b-dropdown-item @click="refundBtn(2,item)">退款重试</b-dropdown-item>
          </div>

        </b-dropdown>
      </template>
    </b-table>
    <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => $bus.$emit('updateOrderList', val)" />

    <!-- 详情弹层 -->
    <DetailModal ref="detailModal" :formData="list"></DetailModal>
    <!-- 退款 和 详情 -->
    <RefundModal ref="refundModal" :formData="list" :refundtype="refundtype"></RefundModal>



  </div>
</template>

<script>
import {
  order_status_update,
  order_list_detail
} from '@/api/modules/order'
import DetailModal from './DetailModal.vue'
import RefundModal from "../../refundList/components/RefundAndDetailModal.vue"
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'
export default {
  components: {
    DetailModal,
    RefundModal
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
        { 1: '待接单', 2: '已接单', 3: '待取餐', 4: '已关闭', 5: '已完成', 6: '已取消' },
        //支付状态
        { 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' },
        //支付方式
        { 1: '现金', 2: 'cardPoint' }
      ],
      list: {},
      refundtype:null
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
      this.getDetail(item)
      this.$refs.detailModal.visible = true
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
    refundBtn(type, item) {
      this.refundtype = type
      this.getDetail(item)
      this.$refs.refundModal.getRefundInfo({ orderId: item.orderId })
      this.$refs.refundModal.visible = true
    },
    getDetail(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val.orderId
      }
      // 假数据
      // let res = {
      //   accountMobile: 1235552,
      //   accountUsername: "lili",
      //   address: "100 S San GAbriel Blvd ",
      //   merchantId: 7,
      //   boxFee: 60,
      //   createTime: "12/8/2022, 8:58:11 AM",
      //   deliveryFee: 12,
      //   discountAmount: 10,
      //   estimatesTime: '12/8/2022, 8:58:11 AM',
      //   mealAmount: 90,
      //   mobile: '2002121002',
      //   modifierAmount: 67,
      //   note: '无',
      //   orderId: 112,
      //   orderSn: "012244242",
      //   orderSort: "1",
      //   orderStatus: 1,
      //   orderType: 1,
      //   payType: 1,
      //   payStatus: 2,
      //   mealType: 2,
      //   subTotal: 200,
      //   ticketNum: 22,
      //   taxFee: 15,
      //   taxFeeVOList: {
      //     rate: "8%",
      //     taxFee: "12"
      //   },
      //   tip: 11,
      //   transactionFee: 13,
      //   userId: 3,
      //   username: 'lili',
      //   convFee: 12,
      //   orderMealInfoVOList: [
      //     { mealName: "水煮牛肉", mealId: 1, note: '不要辣', orderId: 1, orderModifierInfoVOList: [{ modifierName: 1, quantify: 2 }], quantity: 2, taxFee: 1, totalAmount: 122, unitPrice: 12 },
      //   ],
      //   orderRefundVO: [
      //     {
      //       refundAmount: "112",
      //       orderId: 1,
      //       refundReason: '超时',
      //       refundStatus: 1,
      //       refundTime: 222222,
      //       refundType: 1
      //     }
      //   ]
      // }

      // res.userInfo = `${res.username}(${res.mobile})`
      // this.list = res
      order_list_detail(data).then(res => {
        if (res.data) {
          res.data.userInfo = `${res.data.username}(${res.data.mobile})`
          this.list = res.data
        }

      }).catch(err => { })
    }
  }
}

</script>
