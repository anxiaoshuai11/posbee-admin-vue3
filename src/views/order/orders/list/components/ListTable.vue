<template>
  <div>
    <!-- class="table_1" -->
<<<<<<< Updated upstream
    <b-table :items="tableData" responsive :fields="defaultColumns" show-empty primary-key="id"
      class="ws-noWrp" :empty-text="$t('tableNoData')" no-sort-reset :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" no-local-sorting>
      <template v-slot:head(check)>
        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
=======
    <b-table
      :items="tableData"
      :responsive="tableData.length >= 1"
      :fields="tableColumns"
      show-empty
      primary-key="id"
      class="ws-noWrp"
      :empty-text="$t('tableNoData')"
      no-sort-reset
      :sort-by.sync="sortBy"
      :sort-desc.sync="sortDesc"
      no-local-sorting
    >
      <template v-slot:head(check)="{ item }">
        <b-form-checkbox
          v-model="isCheckAll"
          @change="checkAllChange"
        ></b-form-checkbox>
>>>>>>> Stashed changes
      </template>
      <template v-slot:head(actions)>
        <div class="d-flex justify-content-between algin-items-center">
          <span class="mr-1">{{ $t('actions') }}</span>
          <div class="position-sticky overflow-visible top-0 bottom-0 right-0 px-2" style="border-left:1px solid #ddd;">
            <TableSet :headerType="4" :defaultColumns="tableColumns" 
              @change="(val) => defaultColumns = val">
            </TableSet>
          </div>
        </div>
      </template>
      <template #cell(check)="{ item }">
        <b-form-checkbox
          v-model="tableChecked"
          :value="item.orderId"
        ></b-form-checkbox>
      </template>
      <template #cell(createTime)="{ item }">
        <div class="ws-noWrp">
          <div class="color333">{{ setCreatTime(item).hhss }}</div>
          <div class="color999">{{ setCreatTime(item).year }}</div>
        </div>
      </template>
      <template #cell(orderSort)="{ item }"> #{{ item.orderSort }} </template>
      <template #cell(totalAmount)="{ item }">
        ${{ parseFloat((item.totalAmount / 100).toFixed(10)) }}
      </template>
      <template #cell(userInfo)="data">
        <div>
          {{ data.item.accountUsername ? data.item.accountUsername : "--" }}
        </div>
        <div class="color999" v-if="data.item.accountMobile">
          +{{ data.item.accountMobile }}
        </div>
      </template>
      <template #cell(orderWay)="data">
        <div>
          {{ selectDictLabel(orderChanelOptions, data.item.orderChannel) }}
        </div>
      </template>
      <template #cell(orderStatus)="data">
        <div v-if="data.item.refundStatus == '3'">
          {{ selectDictLabel(refundOPtions, data.item.refundStatus) }}
          <small class="text-danger md-ellipsis" v-if="data.item.refundResptext"
            >({{ data.item.refundResptext }})</small
          >
        </div>
        <div v-else>
          <div>
            {{ selectDictLabel(orderStatusOPtions, data.item.orderStatus) }}
          </div>
          <div>
            {{ selectDictLabel(payStatusOptions, data.item.payStatus) }}
          </div>
        </div>
      </template>
      <template #cell(mealName)="{ item }">
        <div class="mealClass">{{ item.mealName }}</div>
      </template>
      <template #cell(orderType)="data">
        <div>{{ selectDictLabel(mealTypeOPtions, data.item.orderType) }}</div>
      </template>
      <template #cell(payType)="data">
        <div v-if="data.item.payStatus != 1">
          {{ selectDictLabel(payTypeOption, data.item.payType) }}
        </div>
        <div v-else>----</div>
      </template>
      <template #cell(actions)="{ item }">
        <div class="ws-noWrp">
          <!-- 详情 -->
          <b-button
            variant="flat-primary"
            class="p-0 mr-1"
            @click="detailBtn(item)"
            >{{ $t("details") }}</b-button
          >
          <!-- 更多 -->
          <b-dropdown
            variant="flat-primary"
            id="dropdown-1"
            :text="$t('more')"
            v-if="
              item.orderStatus === 1 ||
              item.payStatus === 2 ||
              item.payStatus === 3 ||
              item.payStatus === 4 ||
              item.refundStatus === 3
            "
          >
            <!-- 接单 -->
            <b-dropdown-item
              v-if="item.orderStatus === 1"
              @click="receiveOrderBtn(item.orderId)"
            >
              {{ $t("received") }}
            </b-dropdown-item>
            <!-- 取消接单 -->
            <b-dropdown-item
              v-if="item.orderStatus === 1"
              @click="cancelOrderBtn(item.orderId)"
            >
              {{ $t("cancelReceive") }}
            </b-dropdown-item>
            <!-- 退款 -->
            <b-dropdown-item
              v-if="
                (item.payStatus === 2 ||
                  item.payStatus === 4 ||
                  item.payStatus === 3) &&
                item.orderStatus !== 1
              "
              @click="refundBtn(item)"
            >
              {{ $t("refunded") }}
            </b-dropdown-item>
            <!-- 退款重试 -> 退款失败才会显示 -->
            <b-dropdown-item
              v-if="item.refundStatus == 3"
              @click="refundRetry(item)"
            >
              {{ $t("refundRetry") }}
            </b-dropdown-item>
          </b-dropdown>
        </div>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination="paginationFun"
    />

    <!-- 详情弹层 -->
    <DetailModal ref="detailModal" :formData="list"></DetailModal>
    <!-- 退款 和 详情 -->
    <RefundModal
      ref="refundModal"
      :formData="list"
      :refundtype.sync="refundtype"
      :orderId.sync="orderId"
    ></RefundModal>

    <!-- 退款提示语 -->
    <showTipCallBack></showTipCallBack>
  </div>
</template>

<script>
import {
  order_status_update,
  order_list_detail,
  order_retry_batch,
} from "@/api/modules/order";
import DetailModal from "./DetailModal.vue";
import RefundModal from "../../refundList/components/RefundAndDetailModal.vue";
import showTipCallBack from "../../refundList/components/RefundToolTip.vue";
import { mapState } from "vuex";
import { tableCheck } from "@/mixins/tableCheck";
import { formatAMPM, dateFormate } from "@/utils/time";
import { orderAllStatus } from "@/mixins/orderStatus";
export default {
  components: {
    DetailModal,
    RefundModal,
    showTipCallBack,
  },
  props: {
    tableColumns: {
      type: Array,
      dafault: () => [],
    },
    tableData: {
      type: Array,
      default: () => [],
    },
    totalRows: {
      type: [Number, String],
      default: 0,
    },
  },
  mixins: [orderAllStatus, tableCheck],
  data() {
    return {
      tableColumns: [
        { key: 'check', label: '', i18Label: '' },
        { key: 'createTime', label: this.$t('timeofOrder'), i18Label: 'timeofOrder', sortable: true, active: true },
        { key: 'orderSort', label: this.$t('number'), i18Label: 'number', sortable: true, active: true },
        { key: 'orderSn', label: this.$t('orderNumber'), i18Label: 'orderNumber', active: false },
        { key: 'userInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
        { key: 'mealName', label: this.$t('mealName'), i18Label: 'mealName', active: false },
        { key: 'totalAmount', label: this.$t('total'), i18Label: 'total', sortable: true, active: true },
        { key: 'orderType', label: this.$t('eatWay'), i18Label: 'eatWay', active: true },
        { key: 'orderWay', label: this.$t('orderWay'), i18Label: 'orderWay', active: true },
        { key: 'orderStatus', label: this.$t('orderStatus'), i18Label: 'orderStatus', active: true },
        { key: 'payType', label: this.$t('paymentMethods'), i18Label: 'paymentMethods', active: true },
        { key: 'note', label: this.$t('remark'), i18Label: 'remark', active: false },
        { key: 'actions', label: this.$t('actions'), i18Label: 'actions' },
      ],
      defaultColumns: [],
      isShowDialog: false,
      tableChecked: [],
      pagination: {
        pageSize: 10,
        pageNum: 1,
      },
      list: {},
      refundtype: null,
      orderId: "",
      refundCallBackInfo: {},
      orderID: "",
      //排序类型
      sortBy: "createTime",
      //默认降序
      sortDesc: true,
    };
  },
  computed: {
    ...mapState("user", ["userInfo"]),
  },
  watch: {
    sortDesc(newVal) {
      let orderby = newVal ? `${this.sortBy} desc` : `${this.sortBy} asc`;
      this.$bus.$emit("updateOrderList", undefined, orderby);
    },
  },
  mounted() {
    this.$store.commit("order/SET_infoData_POPUP", { visible: false });
  },
  methods: {
    setCreatTime(item) {
      return {
        hhss: formatAMPM(new Date(item.createTime), "hh:mm:ss am/pm"),
        year: dateFormate(new Date(item.createTime), "yyyy-MM-dd"),
      };
    },
    // 详情
    detailBtn(item) {
      this.$refs.detailModal.getForm(item);
      setTimeout(() => {
        this.$refs.detailModal.visible = true;
      }, 1000);
    },

    //接单
    receiveOrderBtn(val) {
      if (this.$permissionIntercept(this.$route.name)) return;
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val,
        status: 2,
      };
      this.$bus.$emit("confirmModal", {
        visible: true,
        // 是否确认接单
        content: this.$t("template.confirmReceive"),
        confirmCallback: ({ hideModal, showSubmitLoading }) => {
          showSubmitLoading(true);
          order_status_update(data).then((res) => {
            showSubmitLoading(false);
            this.$message.success();
            this.$parent.getOrderList();
            hideModal();
          });
        },
      });
    },
    //取消订单
    cancelOrderBtn(val) {
      if (this.$permissionIntercept(this.$route.name)) return;
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val,
        status: 9,
      };
      this.$bus.$emit("confirmModal", {
        visible: true,
        // 是否取消订单
        content: this.$t("template.confirmCancelOrder"),
        confirmCallback: ({ hideModal, showSubmitLoading }) => {
          showSubmitLoading(true);
          order_status_update(data).then((res) => {
            showSubmitLoading(false);
            this.$message.success();
            this.$parent.getOrderList();
            hideModal();
          });
        },
      });
    },
    //退款
    refundBtn(item) {
      if (this.$permissionIntercept(this.$route.name)) return;
      this.$refs.refundModal.getRefundInfo({ orderId: item.orderId });
      this.$refs.refundModal.getForm(item);
      setTimeout(() => {
        this.$refs.refundModal.visible = true;
      }, 1000);
    },
    refundRetry(val) {
      if (this.$permissionIntercept(this.$route.name)) return;
      let data = {
        merchantId: this.userInfo.merchantId,
        orderId: val.orderId,
      };
      order_retry_batch(data)
        .then((res) => {
          console.log(res, "退款重试");
          this.$store.commit("order/SET_infoData_POPUP", {
            visible: true,
            info: res[0],
          });
        })
        .catch((err) => {
          this.$store.commit("order/SET_infoData_POPUP", {
            visible: false,
            info: {},
          });
        });
    },
    paginationFun(val) {
      this.pagination = val;
      this.$bus.$emit("updateOrderList", val);
    },
  },
};
</script>

<style lang="scss" scoped>
.mealClass {
  width: 6rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
