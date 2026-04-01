<template>
    <div>
        <div class="integral">
            <div class="title">{{ $t('redeemPoints') }}</div>
            <div>
                <div v-if="!isLogin" class="loginBtn" @click="openLogin">{{ $t('loginToUse') }}</div>
                <div v-else @click="integralFun" class="integral--rightWrp">
                    <span class="title" v-if="pointRedeem">- ${{ numberFilter(deductibleAmount, "00") }}&nbsp;({{ numberFilter(useablePoints) }}&nbsp;{{ $t('canUsePointsName') }})</span>
                    <span class="sub-title" :class="{ avaiable: !(this.userInfo.totalPoints && this.deductibleAmount !== 0) }" v-else>{{ integral }}</span>
                    <img class="icon" src="@/assets/images/common/icon_right.png" alt="next icon" />
                </div>
            </div>
        </div>
        <LoginModal ref="LoginModal"></LoginModal>
        <IntegralModal ref="IntegralModal" :minPoints="minPoints" @confirm="confirmBtnFun">
            <div v-if="minPoints" style="font-weight: 700">
                {{ $t('redeemAvailableAt', { num: minPoints, point: getPointsText(minPoints) }) }}
            </div>
            <div v-else>
                {{ $t('available') }}
                <span style="font-weight: 700">&nbsp;{{ useablePoints }}&nbsp;{{ getPointsText(minPoints) }}{{ lang === 'en' ? ',' : '，' }}{{ $t('apliedFor') + ' ' }}</span>
                <span style="color: #ff3a3a">
                    ${{ numberFilter(deductibleAmount, "00") }}
                    <!-- <span v-if="lang === 'en'">{{ ' Off' }}</span> -->
                </span>
            </div>
        </IntegralModal>
    </div>
</template>
<script>
import IntegralModal from './IntegralModal.vue';
import LoginModal from '@/components/LoginModal/LoginModal.vue';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
export default {
    components: {
        IntegralModal,
        LoginModal
    },
    props: {
        // 是否使用积分抵扣
        pointRedeem: {
            type: Boolean,
            default: false
        },
        // 积分配置
        IntegralSP: {
            type: Object,
            default: () => {
                return {};
            }
        },
        deductibleAmount: {
            type: Number,
            default: 0
        },
        useablePoints: {
            type: Number,
            default: 0
        },
        minPoints: {
            type: Number,
            default: 0
        }
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        lang() { return useLanguageStore().lang },
        // 积分提示文字
        integral() {
            if (this.userInfo.totalPoints && this.deductibleAmount !== 0) {
                return this.$t('availablePoints', { xxx: this.userInfo.totalPoints });
            }
            return this.$t('notAvailable');
        }
    },
    methods: {
        openLogin() {
            this.$gtagFun('type_ConfirmIntegral');
            this.$refs['LoginModal'].visible = true;
        },
        // 点击积分抵现触发函数
        integralFun() {
            this.$emit('onIntegralClick');
            this.$gtagFun('type_ConfirmIntegral');
            this.$refs['IntegralModal'].visible = true;
        },
        // 抵现弹框点击触发
        confirmBtnFun(is) {
            this.$emit('confirmIntegral', is);
        },
        // 根据积分数量返回单数或复数
        getPointsText(points) {
            return points === 0 || points === 1 ? this.$t('pt') : this.$t('pts2');
        }
    }
};
</script>
<style lang="scss" scoped>
.integral {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
        font-size: 18px;
        font-weight: 500;
        line-height: 22.4px;
        color: #333333;
    }
    .loginBtn {
        padding: 6.5px 15px;
        color: #7469f4;
        border: 1px solid #7469f4;
        box-sizing: border-box;
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        line-height: 19.6px;
        font-weight: 500;
    }
    &--rightWrp {
        display: flex;
        align-items: center;
        color: #7469f4;
        font-size: 16px;
        font-weight: 500;
        line-height: 22px;

        .title {
            color: #7469f4;
        }
        .icon {
            width: 18px;
            height: 18px;
            margin-left: 10px;
        }
        .avaiable {
            color: #666666;
        }
    }
}
</style>
