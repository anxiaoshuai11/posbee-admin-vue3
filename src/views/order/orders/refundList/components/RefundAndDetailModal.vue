<template>
  <Modal v-model="visible" size="lg" title="退款" modal-class="refund-modal">
    <div class="container">
      <b-col cols="12" lg="5" md="6" sm="12">
        <div class="left">
          <b-form>
            <b-form-group label="退款金额">
              <b-input-group>
                <b-form-input v-model="refundAmount" />
                <b-input-group-append>
                  <b-button variant="outline-primary" @click="handleMaxReturn">
                    最多可退
                  </b-button>
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
            <small v-if="formData && formData.subTotal" class="color999">
              实付金额: $ {{ formData.subTotal }}，
              最多可退
              <span v-if="!formData.refundStatus" class="colorFF3A3A">$ {{ formData.subTotal }}</span>
              <span v-else class="colorFF3A3A">$ {{ refunInfo.balanceAmount }}</span>
            </small>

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
          <div v-if="formData">
            <LineTitle title="订单详情"></LineTitle>
            <b-form @submit.prevent>
              <b-row>
                <b-col cols="12">
                  <b-form-group label="订单号" label-cols-md="2">
                    <div class="mt-half"> {{ formData.orderSn }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="单号" label-cols-md="2">
                    <div class="mt-half"># {{ formData.orderSort }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="客户信息" label-cols-md="2">
                    <div class="mt-half" v-if="formData.orderType != 1"> {{ formData.username }}(+ {{
                      formData.mobile }})</div>
                    <div v-else class="mt-half">----</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="点餐渠道" label-cols-md="2">
                    <div class="mt-half">在线点餐</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="就餐方式" label-cols-md="2">
                    <div class="mt-half">{{ status[2][formData.orderType] }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="订单状态" label-cols-md="2">
                    <div class="mt-half">{{ status[0][formData.orderStatus] }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="取餐码" label-cols-md="2">
                    <div class="mt-half" v-if="formData.ticketNum">{{ formData.ticketNum }}</div>
                    <div v-else class="mt-half">----</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="预计取餐时间" label-cols-md="3" label-for="vi-first-name">
                    <b-input-group class="input-group-merge">
                      <b-input-group-prepend is-text>
                        <div id="popover-time" class="popover-icon ml-8"></div>
                      </b-input-group-prepend>
                      <div class="mt-half">{{ formData.estimatesTime }}</div>
                    </b-input-group>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="联系信息" label-cols-md="2">
                    <div class="mt-half"> {{ formData.accountUsername }}(+ {{ formData.accountMobile }})</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="支付状态" label-cols-md="2">
                    <div class="mt-half">{{ status[1][formData.payStatus] }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="支付方式" label-cols-md="2">
                    <div class="mt-half">{{ status[2][formData.payType] }}</div>
                  </b-form-group>
                </b-col>
                <b-col cols="12">
                  <b-form-group label="下单时间" label-cols-md="2">
                    <div class="mt-half">{{ formData.createTime }}</div>
                  </b-form-group>
                </b-col>
              </b-row>
            </b-form>

            <LineTitle title="餐品详情"></LineTitle>
            <b-media class="my-1 p-16" v-for="(meal, index) in formData.orderMealInfoVOList" :key="index"
              style="border:1px solid #ccc;">
              <template v-slot:aside>
                <b-img blank blank-color="#cba" width="72" alt="placeholder"></b-img>
              </template>
              <div class="d-flex justify-content-between">
                <div>
                  <h5 class="mt-0 mb-1">{{ meal.mealName }}</h5>
                  <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index" class="mb-0 color999">
                    {{ itemVOList.modifierName }}</p>
                </div>
                <div class="d-flex font-weight-bolder">
                  <div>{{ 'x' + meal.quantity }}</div>
                  <div class="ml-2">{{ '$' + meal.unitPrice }}</div>
                </div>
              </div>
              <div class="color999 mt-1">{{ meal.note }}</div>
            </b-media>
            <div class="notes" v-if="formData.note">备注: {{ formData.note }}</div>
            <div class="line mt-1"></div>
            <div class="mt-1">
              <b-form @submit.prevent id="payForm">
                <b-row>
                  <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                    <b-form-group v-if="formData[item.prop] !== null" :label="item.label" label-cols-md="10">
                      <b-input-group v-if="formData[item.prop]" prepend="$" class="input-group-merge">
                        <div class="mt-half"> {{ formData[item.prop] }}</div>
                      </b-input-group>
                    </b-form-group>
                  </b-col>
                </b-row>
              </b-form>
            </div>
            <div class="line mt-1 mb-1"></div>
            <div v-if="formData.orderRefundVO.length !== 0">
              <LineTitle title="退款详情"></LineTitle>
              <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO" :key="index">
                <b-row>
                  <b-col cols="12">
                    <b-form-group label="退款订单" label-cols-md="2">
                      <div class="mt-half">{{ formData.orderSn }}</div>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12">
                    <b-form-group label="退款时间" label-cols-md="2">
                      <div class="mt-half">{{ refundVo.refundTime }}</div>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12">
                    <b-form-group label="退款金额" label-cols-md="2">
                      <div class="mt-half">{{ refundVo.refundAmount }}</div>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12">
                    <b-form-group label="退款状态" label-cols-md="2">
                      <div class="mt-half">{{ refundVo.refundStatus }}</div>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12">
                    <b-form-group label="退款方式" label-cols-md="2">
                      <div class="mt-half">{{ status[3][refundVo.refundType] }}</div>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12">
                    <b-form-group label="退款原因" label-cols-md="2">
                      <div class="mt-half">{{ refundVo.refundReason }}</div>
                    </b-form-group>
                  </b-col>
                </b-row>
                <div class="line mt-1 mb-1"></div>
              </b-form>
            </div>

            <b-popover target="popover-time" triggers="hover" placement="top">
              <span>原预计时间{{ formData.estimatesTime }}</span>
            </b-popover>
          </div>
        </div>
      </b-col>
    </div>

    <div slot="footer">
      <b-button variant="outline-primary" @click="onReset">关闭</b-button>
      <b-button variant="outline-primary" class="ml-1" @click="onSubmit">
        退款金额
      </b-button>
    </div>

    <!-- 提示语 -->
      <showTipCallBack ref="showTipCallBack" :showTipCallBack="showTipCallBack"></showTipCallBack>

  </Modal>
</template>
<script>
import {
  order_list_detail,
  order_refund_post,
  order_refund_info,
  order_retry_batch,
  refund_retry
} from '@/api/modules/order'
import { mapState } from 'vuex'
import vSelect from 'vue-select'
import showTipCallBack from './DetailFormList.vue'
import { quick_online_post } from '@/api/modules/pay'

export default {
  components: {
    vSelect,
    showTipCallBack
  },
  props: {

  },
  data() {
    return {
      visible: false,
      showtip:false,
      modeOption: [
        { label: '现金', value: 1 },
        { label: 'cardPoint', value: 2 }
      ],
      formData: {},
      refundAmount: '',
      refundChannel: '',
      refundReason: '',

      //退款原因option
      refundWayOptions: [],
      // 是否显示其他退款原因输入框
      refundOtherReason: false,
      //其他退款原因
      otherRefundReason: '',
      showTipCallBack:{},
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
      status: [
        // 订单状态 orderStatus
        { 0: '', 1: '待接单', 2: '已接单', 3: '已预定', 4: '制作中', 5: '待取餐', 6: '已交付', 7: '已关闭', 8: '已完成', 9: '已取消' },
        //支付状态 payStatus
        { 0: '', 1: '未支付', 2: '已支付', 3: '退款中', 4: '部分退款', 5: '全部退款' },
        //支付方式 payType
        { 1: '现金', 2: 'cardPoint' },
        //退款状态  为null就是没有退款
        { 0: '', '1': '部分退款', '2': '全部退款', '3': '退款失败' },
        // 就餐方式  orderType
        { 0: '', 1: '堂食', 2: '自提', 3: '车道自提', 4: '外卖' },
      ],
      list: {},
      refunInfo: {}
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
    getForm(val) {
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val.orderId
      }
      order_list_detail(data).then(res => {
        if (res) {
          this.formData = res
        }

      }).catch(err => { })
    },
    getRefundInfo(params) {
      order_refund_info(params).then(res => {
        if (res) {
          console.log(res, '退款信息');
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
    onSubmit() {
      let data = {
        // merchantId: this.userInfo.merchantId,
        merchantId: 126,
        orderId: this.formData.orderId,
        refundAmount: this.refundAmount,
        refundChannel: this.channel,
        reasonId: this.refundReason.id,
        refundText: this.reason === '其他原因' ? this.otherRefundReason : this.reason,
      }
      this.$bus.$emit('confirmModal', {
        visible: true,
        content: `确认使用[${this.refundChannel.label}]方式退款？`,
        confirmCallback: ({ hideModal, showSubmitLoading }) => {
          showSubmitLoading(true)
          order_refund_post(data).then(res => {
            showSubmitLoading(false)
            this.$message.success()
            hideModal()
            console.log(res, 'this.退款');
            this.showTipCallBack = res
            this.$refs.showTipCallBack.showtip = true
          })
          this.visible = false
        },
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
    handleMaxReturn() {
      if (!this.formData.refundStatus) {
        this.refundAmount = this.formData.subTotal
      } else {
        this.refundAmount = this.refunInfo.balanceAmount
      }

    },

  }
}


</script>

<style lang="scss">
.mt-half {
  margin-top: 0.5rem;
}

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

    .form-control {
      border: none !important;
    }

    .input-group-text {
      border: none !important;
      padding: 0.438rem 0.5rem 0.438rem 1rem !important;
    }

    ::v-deep .col-form-label {
      color: #999999 !important;
    }

    #payForm ::v-deep .col-form-label {
      text-align: right !important;
    }
  }
}
</style>
