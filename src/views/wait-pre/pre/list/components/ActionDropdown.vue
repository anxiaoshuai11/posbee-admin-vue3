<template>
    <div class="ws-noWrp">
        <!--详情-->
        <b-button variant="flat-primary" class="p-0" v-if="!showMoreBtn" @click="handleClick({ type: 'detail', text: '详情' })">{{ $t('details') }}</b-button>
        <!--入座-->
        <b-button variant="flat-primary" class="p-0" v-if="showMoreBtn" @click="handleClick({ type: 'seat', text: '入座' })">{{ $t('seat') }}</b-button>
        <b-dropdown variant="link" no-caret :right="$store.state.appConfig.isRTL" v-if="showMoreBtn">
            <template #button-content>
                <!--更多-->
                <b-button variant="flat-primary" class="p-0">{{ $t('more') }}</b-button>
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
            default: () => {}
        }
    },
    data() {
        return {
            allBtn: [
                //入座
                { type: 'seat', text: this.$t('seat') },
                //查看详情
                { type: 'detail', text: this.$t('details') },
                //新建预约
                { type: 'addPre', text: this.$t('newReservation') },
                //编辑预约
                { type: 'editPre', text: this.$t('editReservation') },
                //编辑备注
                { type: 'remark', text: this.$t('editRemark') },
                //签到
                { type: 'signIn', text: this.$t('signIn') },
                //到达状态
                { type: 'arrivalState', text: this.$t('arrivalState') },
                //就餐到时提醒
                { type: 'remindTime', text: this.$t('remindMealArrives') },
                //取消
                { type: 'cancel', text: this.$t('cancel') },
                //完成
                { type: 'finish', text: this.$t('finish') },
                //恢复预约
                { type: 'restore', text: this.$t('restoreTime') },
                //删除
                { type: 'delete', text: this.$t('delete') },
                //已逾期
                { type: 'missd', text: this.$t('missd') }
            ],
            statusBtn: {
                //已预约
                1: ['detail', 'editPre', 'remark', 'cancel'],
                //商家取消
                2: ['detail'],
                //客户取消
                3: ['detail'],
                //部分到达
                // 4: ['seat', 'detail', 'editPre', 'remark', 'remindTime', 'cancel', 'signIn', 'delete'],
                //全部到达
                // 5: ['seat', 'detail', 'editPre', 'remark', 'remindTime', 'cancel', 'signIn', 'delete'],
                //已入座
                6: ['detail'],
                //已删除
                // 7: ['detail', 'editPre', 'remark', 'restore'],
                //准备入座
                // 8: ['detail', 'editPre', 'remark'],
                //已逾期
                9: ['detail', 'editPre', 'remark', 'cancel']
            }
        };
    },
    computed: {
        otherBtn() {
            const { statusBtn } = this;
            let curBtnArr = statusBtn[this.item.status];
            return this.allBtn.filter((btn) => {
                if (curBtnArr.some((type) => type === btn.type)) {
                    //如果第一个按钮显示了入座，更多中就不显示
                    // if (this.showMoreBtn && btn.type === 'seat') {
                    //     return false
                    // }
                    // if (!this.showMoreBtn && btn.type === 'detail') {
                    //     return false
                    // }
                    return true;
                }
                return false;
            });
        },
        showMoreBtn() {
            const { item } = this;
            let showMore = [1, 9];
            return showMore.some((status) => item.status == status);
        }
    },
    methods: {
        handleClick(btn) {
            if (btn.type !== 'detail') {
                if (this.$permissionIntercept(this.$route.name)) return;
            }
            this.$emit('action', btn, { ...this.item });
        }
    }
};
</script>

<style lang="scss">
.seatBtn {
    color: #695aff;
    cursor: pointer;
    font-weight: 400;
}
</style>
