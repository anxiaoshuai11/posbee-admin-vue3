<template>
  <Modal v-model="visible" size="lg" title="退款"  modal-class="refund-modal">
    <div class="container">
      <b-col cols="12" lg="5" md="6" sm="12">
        <div class="left">
          <b-form>
            <b-form-group label="退款金额">
              <b-input-group>
                <b-form-input v-model="refundAmount" />
                <b-input-group-append>
                  <b-button variant="outline-primary" @click="handleMaxReturn(refunInfo.balanceAmount)">
                    最多可退
                  </b-button>
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
            <small class="color999" v-if="formData.subTotal">实付金额: $ {{ formData.subTotal }}，最多可退<span class="colorFF3A3A">$ {{refunInfo.balanceAmount }}</span></small>

            <b-form-group label="退款原因" class="mt-2">
              <v-select v-model="refundReason" label="name" :options="refundWayOptions" :clearable="false"
                @input="refundOptionChange" />
            </b-form-group>
            <b-form-group label="其他原因" class="mt-2" v-show="refundOtherReason">
              <b-form-input placeholder="请输入" v-model="otherRefundReason" />
            </b-form-group>

            <b-form-group label="退款方式" class="mt-2">
              <v-select v-model="refundChannel" label="label" :options="modeOption" :clearable="false" />
            </b-form-group>
          </b-form>
        </div>
      </b-col>
      <b-col cols="12" md="6" sm="12">
        <div class="right">
          <DetailComponent :formData="formData"></DetailComponent>
        </div>
      </b-col>
    </div>

    <div slot="footer">
      <b-button variant="outline-primary" @click="onReset">关闭</b-button>
      <b-button variant="outline-primary" class="ml-1" @click="onSubmit">
        退款金额 ${{ refunInfo.balanceAmount }}
        <div v-if="refundtype===2">
          <small class="text-muted">已退总额 ${{ refunInfo.orderRefundAmount }}</small>
        </div>
      </b-button>
    </div>
  </Modal>
</template>
<script>
import {
  order_list_detail,
  order_refund_post,
  order_refund_info
} from '@/api/modules/order'
import { mapState } from 'vuex'
import vSelect from 'vue-select'
import { quick_online_post } from '@/api/modules/pay'
import DetailComponent from './DetailFormList.vue'

export default {
  components: {
    vSelect,
    DetailComponent
  },
  props: {
    formData: {
      type: Object,
      default: () => { }
    },
    refundtype:{
      type:[Number,String],
      default:1
    }
  },
  data() {
    return {
      visible: false,
      modeOption: [
        { label: '现金', value: 1 },
        { label: 'cardPoint', value: 2 }
      ],

      refundAmount: '',
      refundChannel: '',
      refundReason: '',

      //退款原因option
      refundWayOptions: [],
      // 是否显示其他退款原因输入框
      refundOtherReason: false,
      //其他退款原因
      otherRefundReason: '',

      payInfoForm: [
        { label: '积分抵现', prop: "discountAmount" },
        { label: '优惠券', prop: "discountAmount" },
        { label: '小计', prop: "modifierAmount" },
        { label: '税', prop: "taxFee" },
        { label: '小费', prop: "tip" },
        { label: '打包费', prop: "boxFee" },
        { label: '配送费', prop: "deliveryFee" },
        { label: '平台费用', prop: "convFee" },
        { label: '信用卡手续费', prop: "transactionFee" },
        { label: '总计', prop: "mealAmount" },
      ],
      refundInfoForm: [
        { label: '退款订单', prop: "orderId" },
        { label: '退款时间', prop: "refundTime" },
        { label: '退款金额', prop: "refundAmount" },
        { label: '退款状态', prop: "refundStatus" },
        { label: '退款方式', prop: "refundStatus" },
        // { label: '操作人', prop: "" },
        { label: '退款原因', prop: "refundType" },
      ],
      status: [
        // 订单状态
        { 1: '待接单', 2: '已接单', 3: '待取餐', 4: '已关闭', 5: '已完成', 6: '已取消' },
        //支付状态
        { 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' },
        //就餐方式
        { 1: '堂食', 2: '自提', 3: '车道自提', 4: '外卖' },
        // 支付方式
        { 1: '到店支付', 2: 'cardPoint' },
      ],
      list: {},
      refunInfo:{}
    };
  },
  computed: {
    ...mapState('user', ['userInfo']),
    channel() {
      let obj = this.modeOption.find(item => item.label === this.refundChannel.label)
      return obj?.value || ''
    },
    reason() {
      let obj = this.refundWayOptions.find(item => item.id === this.refundReason.id)
      return obj?.name || ''
    }
  },
  mounted() {
    this.getReason()
  },
  methods: {
    getRefundInfo(params){
      order_refund_info(params).then(res =>{
        if(res){
          this.refunInfo = res
        }
      })
    },
    //获取 退款原因
    getReason() {
      let data = {
        merchantId: this.userInfo.merchantId,
        type: 2
      }
      quick_online_post(data).then(res => {
        res.push({ id: 0, name: '其他原因' })
        this.refundWayOptions = res
      })
    },
    //退款
    onSubmit({ hideModal, showSubmitLoading }) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: this.list.orderId,
        refundAmount: this.refundAmount,
        refundChannel: this.channel,
        reasonId: this.refundReason.id,
        refundText: this.reason === '其他原因' ? this.otherRefundReason : this.reason,
      }
      console.log(data, 'this.refundForm');
      showSubmitLoading(true)
      order_refund_post(data).then(res => {
        showSubmitLoading(false)
        this.$message.success()
        hideModal()
      })
    },
    onReset() {
      this.form = {}
      this.otherRefundReason = ''
      this.visible = false
    },
    refundOptionChange(val) {
      if (val.name === '其他原因') {
        this.refundOtherReason = true
      } else {
        this.refundOtherReason = false
      }
    },
    //最多可退
    handleMaxReturn(val) {
      this.refundAmount = val
    },
    //获取详情
    getList(id) {
      let params = {
        merchantId: this.userInfo.merchantId,
        orderId: id
      }
      order_list_detail(params).then(res => {
        console.log(res);
        this.list.userInfo = `${res.username}(${res.mobile})`
        this.list = res

      }).catch(err => { })
    },

  }
}


</script>

<style lang="scss">
.refund-modal {
  .modal-lg {
    max-width: 1200px;
  }
}

.container {
  width: 100%;
  display: flex;
  justify-content: space-around;

  .left {
    margin-right: 20px;

  }

  .right {
    height: 70vh;
    overflow-x: hidden;
    overflow-y: scroll;
  }
}
</style>
