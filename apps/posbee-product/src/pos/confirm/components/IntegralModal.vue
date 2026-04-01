<template>
    <Modal v-model="visible" :title="$t('redeemPoints_2')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn" :showBtn="showBtn">
        <template #content>
            <div class="textWrap">
                <div class="text">
                    {{ $t('pointsToCash_2') }}&nbsp;
                    <span style="font-weight: 700">{{ userInfo.totalPoints }}</span>
                </div>
                <div>
                    <span class="text">
                        <slot>100积分抵现可以抵$1，您目前可以抵</slot>
                    </span>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>import { useMainStore } from '@/store'

export default {
    props: {
        minPoints: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            visible: false,
            cancelBtn: {
                text: this.$t('noRedemption_2'),
                callback: this.cancelBtnFun
            },
            confirmBtn: {
                text: this.$t('confirmRedemption_2'),
                callback: this.confirmBtnFun
            }
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        // 是否显示底部按钮
        showBtn() {
            return this.minPoints ? false : true;
        }
    },
    methods: {
        cancelBtnFun() {
            this.$emit('confirm', false);
            this.visible = false;
        },
        confirmBtnFun() {
            this.$emit('confirm', true);
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.textWrap {
    width: 100%;
    height: inherit;
    // padding-left: 39px;
    // padding-top: 30px;
    padding: 25px;
    box-sizing: border-box;

    .text {
        color: #333333;
        font-size: 16px;
        font-weight: 400;
        line-height: 20px;
    }

    & > .text {
        margin-bottom: 20px;
    }

    .danger {
        color: #ff3a3a;
    }
}
</style>
