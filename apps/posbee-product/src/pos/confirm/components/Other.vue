<template>
    <div class="otherWrp">
        <div class="otherWrp-title title">
            {{ $t('remarks')}}
        </div>
        <div v-if="orderNoteEnable" class="otherWrp--remark"  @click="inputNote">
            <div class="sub-title u-line-2">
                {{ note ? note : $t('inputTasteRemarks') }}
            </div>
        </div>
        <!-- <a href="javascript:void(0);" class="otherWrp--item" role="button" v-if="showIntegral" @click="integralFun">
            <span class="title">{{ $t('redeemPoints') }}</span>
            <div class="otherWrp--item--rightWrp">
                <span class="title" v-if="pointRedeem">- ${{ deductibleAmount, "00") }}</span>
                <span class="sub-title" v-else>{{ numberFilter(integral) }}</span>
                <img class="icon" src="@/assets/images/common/icon_next_black.png" alt="next icon" />
            </div>
        </a> -->
        <!-- v1.0版本无此规划 -->
        <!-- <div class="otherWrp--item" @click="showLoginModal">
			<span class="title">优惠券</span>
			<div class="otherWrp--item--rightWrp">
				<span class="sub-title">暂无可用</span>
				<img class="icon" src="../../../assets/images/common/icon_right.png" />
			</div>
		</div> -->
        <LoginModal ref="LoginModal"></LoginModal>
        <IntegralModal ref="IntegralModal" @confirm="confirmBtnFun">
            <div>
                {{ $t('canUsePoints') }}
                <span style="font-weight: 700">&nbsp;{{ useablePoints }}&nbsp;{{ $t('canUsePointsValue') }}{{ $t('apliedFor') + ' ' }}</span>
                <span style="color: #ff3a3a">
                    ${{ numberFilter(deductibleAmount, "00") }}
                    <span v-if="lang === 'en'">{{ $t('off') }}</span>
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
        // 备注
        note: {
            type: String,
            default: ''
        },
        // 小计
        totaoPri: {
            type: Number,
            default: 0
        },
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
        //是否开启整单备注
        orderNoteEnable: {
            type: Number,
            default: 1
        }
    },
    data() {
        return {
            customize: {
                price: '',
                active: false
            }
        };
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
        },
        // 是否显示积分抵扣
        showIntegral() {
            // 启用积分抵扣，并且有抵扣金额 (前提条件积分功能开启)
            return this.IntegralSP.pointsEnable && this.IntegralSP.redeemEnable && this.IntegralSP.redeemNum;
        },
        // 抵扣金额
        deductionMoney() {
            return this.userInfo.totalPoints / this.IntegralSP.redeemNum;
        }
    },
    created() {},
    methods: {
        // 点击积分抵现触发函数
        integralFun() {
            this.$emit('onIntegralClick');
            this.$gtagFun('type_ConfirmIntegral');
            if (!this.isLogin) {
                this.$refs['LoginModal'].visible = true;
                return;
            }
            if (this.userInfo.totalPoints && this.deductibleAmount !== 0) {
                this.$refs['IntegralModal'].visible = true;
            }
        },
        // 抵现弹框点击触发
        confirmBtnFun(is) {
            this.$emit('confirmIntegral', is);
        },
        showLoginModal() {},
        // 备注被点击触发的函数
        inputNote() {
            // 通知父元素
            this.$emit('clickNote');
        }
    }
};
</script>

<style lang="scss" scoped>
.otherWrp {
    width: 100%;
    &-title {
        width: inherit;
        margin-bottom: 10px;
        @include flex-start;
        font-weight: bold;
        font-size: 18px;
        color: #333;
    }
    &--remark {
        margin-bottom: 10px;
        padding: 13.8px 15px;
        display: flex;
        border-radius: 10px;
        border: 0.5px solid #dcdcdf;

        .title {
            margin-right: 8px;
            font: 600 14px 'PingFang SC';
            color: #333;
        }

        .sub-title {
            font-size: 14px;
            text-align: left;
            color: #999;
        }
    }

    &--item {
        width: 100%;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &--rightWrp {
            display: flex;
            align-items: center;
        }

        .icon {
            width: 16px;
            height: 16px;
            margin-left: 4px;
        }
    }
}
.sub-title {
    flex: 1;
    font-size: 15px;
    color: #333;
    text-align: right;
}

.u-line-2 {
    overflow-wrap: break-word;
}
</style>
