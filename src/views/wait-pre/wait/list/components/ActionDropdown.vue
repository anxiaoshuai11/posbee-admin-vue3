<template>
    <div class="ws-noWrp">
        <!--详情-->
        <b-button variant="flat-primary" v-for="(btn, index) in otherBtn" :key="index" v-show="!showMoreBtn" @click="handleClick(btn)">{{ $t(btn.text) }}</b-button>
        <!--入座-->
        <b-button variant="flat-primary" v-if="showMoreBtn" @click="handleClick({ type: 'seat', text: '入座' })">{{ $t("seat") }}</b-button>
        <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL" v-if="showMoreBtn">
            <template #button-content>
                <!--更多-->
                <b-button variant="flat-primary" class="p-0">{{ $t("more") }}</b-button>
            </template>
            <b-dropdown-item @click="handleClick(btn)" v-for="(btn, index) in otherBtn" :key="index">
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
            default: () => { },
        },
    },
    data() {
        return {
            allBtn: [
                //入座
                { type: "seat", text: this.$t("seat") },
                //查看详情
                { type: "detail", text: this.$t("details") },
                //编辑备注
                { type: "remark", text: this.$t("editRemark") },
                //调整到达状态
                // { type: "arrivalState", text: this.$t("adjustArrivalState") },
                //预估等待时长
                // { type: "waitTime", text: this.$t("estimatedWaitTime") },
                //签到
                { type: "signIn", text: this.$t("signIn") },
                //完成
                { type: "finish", text: this.$t("finish") },
                //恢复等位
                { type: "restore", text: this.$t("recoveryAllele") },
                //过号
                { type: "signOver", text: this.$t("signOver") },
                //删除
                // { type: "delete", text: this.$t("delete") },
            ],
            statusBtn: {
                //申请中
                1: [
                    "detail",
                    "remark",
                    "signOver"
                ],
                //已取消
                2: ["detail", "restore"],
                //手动过号
                3: ["detail", "restore"],
                //自动过号
                10: ["detail", "restore"],
                //已入座
                4: ["detail"],
                //部分到达
                // 5: [
                //     "seat",
                //     "detail",
                //     "remark",
                //     "signOver"
                // ],
                //全部到达
                // 6: [
                //     "seat",
                //     "detail",
                //     "remark",
                //     "signOver"
                // ],
                //准备入座
                // 7: [
                //     "seat",
                //     "detail",
                //     "remark",
                //     "signOver"
                // ],
                //已结束
                // 8: ["detail", "remark"],
                //已删除
                // 9: ["detail", "remark", "restore"],
            },
        };
    },
    computed: {
        otherBtn() {
            const { statusBtn } = this;
            let curBtnArr = statusBtn[this.item.status];
            return this.allBtn.filter((btn) => {
                if (curBtnArr.some((type) => type === btn.type)) {
                    return true;
                }
                return false;
            });
        },
        showMoreBtn() {
            const { item } = this;
            let showMore = [1];
            return showMore.some((status) => status === item.status);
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

<style lang="scss" scoped>
::v-deep .btn-text {
    padding: 0 !important;
    margin-right: 10px;
}
</style>
