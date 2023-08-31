<template>
  <div class="ws-noWrp">
    <!--详情-->
    <b-button
      variant="flat-primary"
      class="p-0"
      v-if="!showSeatBtn"
      @click="handleClick({ type: 'detail', text: '详情' })"
      >{{ $t("details") }}</b-button
    >
    <!--入座-->
    <b-button
      variant="flat-primary"
      class="p-0"
      v-if="showSeatBtn"
      @click="handleClick({ type: 'seat', text: '入座' })"
      >{{ $t("seat") }}</b-button
    >
    <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL">
      <template #button-content>
        <!--更多-->
        <b-button variant="flat-primary" class="p-0">{{ $t("more") }}</b-button>
      </template>
      <b-dropdown-item
        @click="handleClick(btn)"
        v-for="(btn, index) in otherBtn"
        :key="index"
      >
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">{{ btn.text }}</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      allBtn: [
        //入座
        { type: "seat", text: this.$t("seat") },
        //查看详情
        { type: "detail", text: this.$t("viewDetails") },
        //编辑备注
        { type: "remark", text: this.$t("editRemark") },
        //调整到达状态
        { type: "arrivalState", text: this.$t("adjustArrivalState") },
        //预估等待时长
        { type: "waitTime", text: this.$t("estimatedWaitTime") },
        //签到
        { type: "signIn", text: this.$t("signIn") },
        //完成
        { type: "finish", text: this.$t("finish") },
        //恢复等位
        { type: "restore", text: this.$t("recoveryAllele") },
        //过号
        { type: "signOver", text: this.$t("signOver") },
        //删除
        { type: "delete", text: this.$t("delete") },
      ],
      statusBtn: {
        //申请中
        1: [
          "seat",
          "detail",
          "remark",
          "arrivalState",
          "waitTime",
          "signOver",
          "delete",
        ],
        //已取消
        2: ["detail", "remark", "arrivalState", "restore"],
        //手动过号
        3: ["detail", "remark", "arrivalState", "restore", "delete"],
        //自动过号
        10: ["detail", "remark", "arrivalState", "restore", "delete"],
        //已入座
        4: ["detail", "remark", "arrivalState", "finish", "restore", "delete"],
        //部分到达
        5: [
          "seat",
          "detail",
          "remark",
          "arrivalState",
          "waitTime",
          "signOver",
          "delete",
        ],
        //全部到达
        6: [
          "seat",
          "detail",
          "remark",
          "arrivalState",
          "waitTime",
          "signOver",
          "delete",
        ],
        //准备入座
        7: [
          "seat",
          "detail",
          "remark",
          "arrivalState",
          "waitTime",
          "signOver",
          "delete",
        ],
        //已结束
        8: ["detail", "remark", "arrivalState"],
        //已删除
        9: ["detail", "remark", "arrivalState", "restore"],
      },
    };
  },
  computed: {
    otherBtn() {
      const { statusBtn } = this;
      let curBtnArr = statusBtn[this.item.status];
      return this.allBtn.filter((btn) => {
        if (curBtnArr.some((type) => type === btn.type)) {
          //如果第一个按钮显示了入座，更多中就不显示
          if (this.showSeatBtn && btn.type === "seat") {
            return false;
          }
          //如果第一个按钮显示了详情，更多中就不显示
          if (!this.showSeatBtn && btn.type === "detail") {
            return false;
          }
          return true;
        }
        return false;
      });
    },
    showSeatBtn() {
      const { item } = this;
      let showSeat = [1, 5, 6, 7];
      return showSeat.some((status) => status === item.status);
    },
  },
  methods: {
    handleClick(btn) {
      if (btn.type !== "detail") {
        if (this.$permissionIntercept(this.$route.name)) return;
      }
      this.$emit("action", btn, { ...this.item });
    },
  },
};
</script>

<style lang="scss">
.seatBtn {
  color: #695aff;
  cursor: pointer;
  font-weight: 400;
}
</style>
