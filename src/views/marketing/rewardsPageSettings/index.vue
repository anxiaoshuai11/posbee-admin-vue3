<template>
    <div class="rewards-page-settings">
        <div class="w-100">
            <SubTitle :title="$t('rewardsPageSettings')"></SubTitle>
        </div>
        <div class="ml-20 default-card">
            <div class="left-content">
                <div class="reward-remark">{{ $t('rewardsPageSettingsRemark') }}</div>
                <div class="reward-switch">
                    <div class="reward-switch-text">{{ $t('rewardsPageSettingsDisplayInOnlineOrder') }}</div>
                    <b-form-checkbox v-model="rewardModulesEnable" class="reward-switch-checkbox" switch @change="saveOnlineSettingOrder"></b-form-checkbox>
                </div>
                <div v-if="memeberSetting.length > 0 && rewardModulesEnable">
                    <span v-html="noModules"></span>
                </div>
                <div class="reward-switch" v-show="rewardModulesEnable">
                    <div class="reward-switch-text">{{ $t('rewardsPageSettingsVisibleToGuests') }}</div>
                    <b-form-checkbox v-model="rewardPageEnable" class="reward-switch-checkbox" switch @change="saveOnlineSettingOrder"></b-form-checkbox>
                </div>

                <div class="reward-rules">
                    <div class="reward-rules-content">{{ $t('rewardsPageSettingsRulesTitle') }}</div>
                    <div class="reward-rules-content">
                        <span class="reward-rules-content-number">1.</span>
                        <span v-html="rewardsPageSettingsRulesPointsBalance" @click="handleRulesClick"></span>
                    </div>
                    <div class="reward-rules-content">
                        <span class="reward-rules-content-number">2.</span>
                        <span v-html="rewardsPageSettingsRulesPointsRedemption" @click="handlePointClick"></span>
                    </div>
                    <div class="reward-rules-content">
                        <span class="reward-rules-content-number">3.</span>
                        {{ $t('rewardsPageSettingsRulesCoupons') }}
                    </div>
                    <div class="reward-rules-content">
                        <span class="reward-rules-content-number">4.</span>
                        {{ $t('rewardsPageSettingsRulesCurrentPromotion') }}
                    </div>
                    <div class="reward-rules-content">
                        <span class="reward-rules-content-number">5.</span>
                        {{ $t('rewardsPageSettingsRulesModuleHidden') }}
                    </div>
                </div>
            </div>
            <div class="right-content">
                <div class="reward-right-content-user">
                    <div class="reward-right-content-user-text">{{ $t('memberView') }}</div>
                    <img src="@/assets/image/marketing/rewards-all.svg" alt="member" />
                </div>
                <div class="reward-right-content-user">
                    <div class="reward-right-content-user-text">{{ $t('guestView') }}</div>
                    <img src="@/assets/image/marketing/rewards-user.svg" alt="guest" />
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { online_setting_order_get, online_setting_order_enable } from '@/api/modules/order';
import { get_member_setting } from '@/api/modules/marketing';
import { mapState } from 'vuex';
export default {
    name: 'RewardsPageSettings',
    data() {
        return {
            rewardModulesEnable: false,
            rewardPageEnable: false,
            showModules: {
                visibile: false
            },
            noModules: '',
            memeberSetting: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        rewardsPageSettingsRulesPointsBalance() {
            return this.langReplace(
                this.$t('rewardsPageSettingsRulesPointsBalance'),
                `<a href="javascript:void(0);" class="points-rule-link" style="color:#1890ff;">${this.$t('pointsRuleSetting')}</a>`
            );
        },
        rewardsPageSettingsRulesPointsRedemption() {
            return this.langReplace(
                this.$t('rewardsPageSettingsRulesPointsRedemption'),
                `<a href="javascript:void(0);" class="points-rule-link" style="color:#1890ff;">${this.$t('pointsRedeem')}</a>`
            );
        }
    },
    created() {
        this.getOnlineSettingOrder();
        this.getMemberSetting();
    },
    methods: {
        getOnlineSettingOrder() {
            online_setting_order_get({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                this.rewardModulesEnable = res.rewardModulesEnable == 1;
                this.rewardPageEnable = res.rewardPageEnable == 1;
                console.log(res);
            });
        },
        saveOnlineSettingOrder() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                rewardModulesEnable: this.rewardModulesEnable ? 1 : 0,
                rewardPageEnable: this.rewardModulesEnable ? (this.rewardPageEnable ? 1 : 0) : 0
            };
            online_setting_order_enable(params).then((res) => {
                this.$message.success();
                this.getOnlineSettingOrder();
            });
        },
        handleRulesClick(e) {
            if (e.target.classList.contains('points-rule-link')) {
                e.preventDefault();
                this.$router.push({ name: 'integral-setting' });
            }
        },
        handlePointClick(e) {
            if (e.target.classList.contains('points-rule-link')) {
                e.preventDefault();
                this.$router.push({ name: 'integral-changeMeal' });
            }
        },
        getMemberSetting() {
            get_member_setting({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                const array = {
                    1: this.$t('pointsBalance'),
                    2: this.$t('pointsRedeem'),
                    3: this.$t('couponText'),
                    4: this.$t('nowActive')
                };
                const labelStringWithBraces = res.map((key) => `{${array[key]}}`).join(',');
                this.memeberSetting = res;
                this.noModules = this.langReplace(this.$t('noModules'), [{ moduleName: labelStringWithBraces, changeColor: true, color: 'red' }]);
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.rewards-page-settings {
    .default-card {
        padding: 20px;
        background-color: #fff;
        border-radius: 10px;
        display: flex;
    }

    .reward-switch {
        display: flex;
        align-items: center;

        margin-top: 50px;
        margin-bottom: 50px;
    }

    .reward-switch-text {
        color: #333;
        font-weight: 500;
        font-size: 18px;
    }

    .reward-remark {
        font-size: 16px;
        color: #666;
        margin-bottom: 20px;
    }

    .reward-switch-checkbox {
        margin-left: 20px;
    }

    .reward-rules {
        margin-top: 120px;
    }

    .reward-rules-content {
        font-size: 16px;
        color: #666;
        margin-top: 5px;
    }

    .reward-rules-content-number {
        color: #1456f0;
        margin-right: 10px;
    }

    .right-content {
        display: flex;
    }

    .reward-right-content-user {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    }

    .reward-right-content-user-text {
        color: #1456f0;
        margin-bottom: 10px;
    }
}
</style>
