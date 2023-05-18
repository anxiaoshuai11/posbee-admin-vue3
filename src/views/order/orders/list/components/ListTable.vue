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
        <div>{{ data.item.userInfo.username }}</div>
        <small class="text-muted">+{{ data.item.userInfo.mobile }}</small>
      </template>
      <template #cell(orderStatus)="data">
        <div>{{ status[0][data.item.orderStatus.orderType] }}</div>
        <div>{{ status[1][data.item.orderStatus.payStatus] }}</div>
      </template>
      <template #cell(actions)="{ item }">
        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">详情</b-button>
        <b-dropdown variant="flat-primary" id="dropdown-1" text="更多" v-if="item.orderStatus.orderType !== 2 || item.orderStatus.payStatus !== 1">
          <div v-if="item.orderStatus.orderType === 1">
            <b-dropdown-item @click="receiveOrderBtn">接单</b-dropdown-item>
            <b-dropdown-item @click="cancelOrderBtn">取消接单</b-dropdown-item>
          </div>
          <div v-if="item.orderStatus.payStatus === 2">
            <b-dropdown-item @click="refundBtn">退款</b-dropdown-item>
            <b-dropdown-item @click="refundBtn">退款重试</b-dropdown-item>
          </div>

        </b-dropdown>
      </template>
    </b-table>
    <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => $bus.$emit('updateOrderList', val)" />

    <!-- 详情弹层 -->
    <DetailModal ref="detailNodal"></DetailModal>
    <!-- 退款填写窗口 -->
    <RefundModal ref="refundModal"></RefundModal>



  </div>
</template>

<script>
import {
  order_list_detail
} from '@/api/modules/order'
import DetailModal from './DetailModal.vue'
import RefundModal from "../../refundList/components/RefundModal.vue"
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'
export default {
  components: {
    // RefundModal,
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
        { 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' }
      ]
    };
  },
  computed: {
    ...mapState('user', ['userInfo']),
  },
  mounted() {
    // this.getOrderList()
  },
  methods: {
    checkAllChange() { },
    checkboxChangeFun() { },
    // 详情
    detailBtn(item) {
      let parms = {
        merchantId: this.userInfo.merchantId,
        orderId: +item.orderId
      }
      this.$refs.detailNodal.getDetail(parms)
      this.$refs.detailNodal.visible = true
    },
    //接单
    receiveOrderBtn() {
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否确认接单
        content: "确认要接单？",
        confirmCallback: () => {
          this.$bus.$emit('confirmModal', { visible: false, })
          this.$message.success()
        },
      })
    },
    //取消接单
    cancelOrderBtn() {
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否取消接单
        content: "确认取消接单？",
        confirmCallback: () => {
          this.$bus.$emit('confirmModal', { visible: false, })
          this.$message.success()
        },
      })
    },
    //退款
    refundBtn() {
      this.$refs.refundModal.visible = true
      this.$refs.detailNodal11.visible = true
    }
  }
}

</script>
