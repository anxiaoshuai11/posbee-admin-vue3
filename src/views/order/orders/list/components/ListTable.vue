<template>
  <div>
    <b-table class="mt-40" :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id"
      :empty-text="$t('tableNoData')">
      <template v-slot:head(check)="{ item }">
        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
      </template>
      <template #cell(check)="{ item }">
        <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
          <b-form-checkbox :value="item.id"></b-form-checkbox>
        </b-form-checkbox-group>
      </template>
      <template #cell(customerInfo)="data">
        <div>{{ data.item.customerInfo.username }}</div>
        <small class="text-muted">+{{ data.item.customerInfo.mobile }}</small>
      </template>
      <template #cell(actions)="{ item }">
        <b-button variant="flat-primary" class="p-0 mr-1" @click="detailBtn(item)">详情</b-button>
        <b-dropdown variant="flat-primary" id="dropdown-1" text="更多">
          <b-dropdown-item @click="receiveOrderBtn">接单</b-dropdown-item>
          <b-dropdown-item @click="cancelOrderBtn">取消接单</b-dropdown-item>
          <b-dropdown-item @click="refundBtn">退款</b-dropdown-item>
          <b-dropdown-item @click="refundBtn">退款重试</b-dropdown-item>
        </b-dropdown>
      </template>
    </b-table>
    <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

    <!-- 详情弹层 -->
    <!-- <DetailModal ref="detailNodal"></DetailModal> -->
    <!-- 退款填写窗口 -->
    <RefundModal ref="refundModal"></RefundModal>



  </div>
</template>

<script>
import {
  order_list
} from '@/api/modules/order'
import DetailModal from './DetailModal.vue'
import RefundModal from "../../refundList/components/RefundModal.vue"
import { mapState } from 'vuex'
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
    tableData:{
      type: Array,
      default: () => []
    },
    totalRows:{
      type: [Number, String],
      default: 0
    }
  },
  data() {

    return {
      isCheckAll: false,
      selectedArr: [],
      // tableData: [
      //   {
      //     customerInfo: { username: "lili", mobile: "215011" },
      //     orderId: "212111654",
      //     orderDetail: "#1",
      //     orderSort: "#1",
      //     createTime: "2022-12-09 09:26 PM"
      //   },
      // ],
      isShowDialog: false,
      // totalRows: 0,
      pagination: {
        pageSize: 10,
        pageNum: 1
      },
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
    detailBtn(item) {

      let parms = {
        merchantId: this.userInfo.merchantId,
        orderId: item.orderId
      }
      this.$refs.detailNodal.getDetail(parms)
      this.$refs.detailNodal.visible = true
    },
    paginationFun(val) {
      this.pagination = val
      this.getOrderList()
    },
    //获取列表
    getOrderList(parms) {
      let data = {
        ...this.pagination,
        ...parms
      }

      order_list({
        ...data

      }).then(res => {
        console.log(res, "....");
        this.totalRows = res.total
        // this.tableData = res?.list.map(item => {
        //   item.createTime = formatAMPM(item.createTime)
        //   return item
        // }) || []

      }).catch(err => {
        this.showLoading = false
      })
    },
    //接单
    receiveOrderBtn() {
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否确认接单
        content: "确认要接单？",
        confirmCallback: () => {
          this.$bus.$emit('confirmModal', {visible: false,})
          this.$message.success()
        },
      })
    },
    //取消接单
    cancelOrderBtn(){
      this.$bus.$emit('confirmModal', {
        visible: true,
        // 是否取消接单
        content: "确认取消接单？",
        confirmCallback: () => {
          this.$bus.$emit('confirmModal', {visible: false,})
          this.$message.success()
        },
      })
    },
    //退款
    refundBtn(){
      this.$refs.refundModal.visible = true
      this.$refs.detailNodal11.visible = true
    }
  }
}

</script>
