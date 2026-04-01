<template>
    <div class="mine">
        <div class="mine--header">
            <div class="mine--header--userWrp">
                <div class="mine--header--userWrp--headerImg">
                    <!-- <img class="image" :src="defaultUserLogo" alt="avatar" /> -->
                    <Header></Header>
                </div>
                <div class="mine--header--userWrp--nameWrp" v-if="!isLogin">
                    <div class="mine--header--userWrp--nameWrp-nickName">Hi, {{ $t('guest') }}</div>
                    <div class="mine--header--userWrp--nameWrp-login" role="button" @click="toLogin">
                        <a href="javascript:void(0);" aria-label="login" class="text">{{ $t('loginNow') }}</a>
                    </div>
                </div>
                <a href="javascript:void(0);" role="button" class="mine--header--userWrp--nameWrp" @click="toInfo" v-else>
                    <div class="mine--header--userWrp--nameWrp-nickName">
                        {{ userInfo.firstName }} {{ userInfo.lastName }}
                        <img class="editIcon" src="@/assets/images/mine/edit.svg" alt="right arrow icon" />
                    </div>
                    <div class="mine--header--userWrp--nameWrp-mobile">+1{{ phoneFormat(userInfo.mobile) }}</div>
                    <!-- <img class="mine--userWrp--nameWrp-icon" src="@/assets/images/common/icon_arrow_right_black.png" alt="right arrow icon" /> -->
                </a>
            </div>
            <!-- 积分 未登录不显示 未启用积分功能不显示-->
            <div class="mine--header--integralWrp" v-if="isLogin && integralSettings.pointsEnable">
                <div class="mine--header--integralWrp--title">{{ $t('pointBalance') }}</div>
                <div class="mine--header--integralWrp--body">
                    <div class="mine--header--integralWrp--body--numberWrp">
                        <img class="image" src="@/assets/images/common/icon_gift.png" alt="integral icon" />
                        <span class="text">
                            {{ userInfo.totalPoints ? userInfo.totalPoints : 0 }}
                        </span>
                    </div>
                    <a href="javascript:void(0);" class="mine--header--integralWrp--body--btnWrp" role="button" @click.stop="toIntegralPage">
                        <span class="text">{{ $t('records') }}</span>
                        <!-- <img class="icon" src="@/assets/images/common/icon_arrow_right.svg" alt="right arrow icon" /> -->
                    </a>
                </div>
                <!-- <img class="bgPic" src="@/assets/images/mine/Intersect.png" alt="integral icon" /> -->
            </div>
        </div>
        <div class="mine--ulWrp">
            <a href="javascript:void(0);" class="mine--ulWrp--liWrp" role="button" v-for="(item, index) in itemArr" :key="index" @click="toPageFun(item.path, item.eventType)">
                <div class="mine--ulWrp--liWrp--content">
                    <img class="image" :src="item.icon" alt="points icon" />
                    <span class="text">{{ item.text }}</span>
                </div>
                <div class="mine--ulWrp--liWrp--iconRight">
                    <div class="content" v-if="item.content && isLogin">
                        <span class="mobilePre" v-if="item.eventType == 'type_mobile'">+1</span>
                        {{ item.content }}
                    </div>
                    <img class="image" src="@/assets/images/common/icon_right.png" alt="right arrow icon" />
                </div>
            </a>
            <a href="javascript:void(0);" aria-label="language" class="mine--ulWrp--liWrp" v-if="merchantInfo.langSwitchEnable" role="button" @click="languageSelect">
                <div class="mine--ulWrp--liWrp--content">
                    <img class="image" src="@/assets/images/personal/icon_lang.png" alt="language icon" />
                    <span class="text">{{ $t('myLanguage') }}</span>
                </div>
                <div class="mine--ulWrp--liWrp--iconRight">
                    <div class="content">{{ activeLang }}</div>
                    <img class="image" src="@/assets/images/common/icon_right.png" alt="right arrow icon" />
                </div>
            </a>
        </div>
        <button type="button" v-if="isLogin" class="mine--logOut" @click="$refs.DialogDodal.visible = true">{{ $t('logout') }}</button>
        <div class="mine--copyright">{{ currentYear }} Front {{ $t('allRightsReserved') }}</div>
        <DialogDodal ref="DialogDodal" @confirm="toLogin" :cancelBtnText="$t('cancel')" :confirmBtnText="$t('confirmLogout')">
            {{ $t('logoutConfirmation') }}
        </DialogDodal>
        <ActionSheet ref="ActionSheet" :optionList="language" @clickItem="clickItem"></ActionSheet>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import Header from './components/Header.vue';
import DialogDodal from '@/components/DialogModal/DialogModal.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import dayjs from 'dayjs';
import iconPassword from '@/assets/images/personal/icon_password.png';
import iconOrder from '@/assets/images/mine/icon_order.png';
import iconReservationOrder from '@/assets/images/mine/reservationOrder.png';
import iconAddress from '@/assets/images/personal/icon_address.png';
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
import { useAddressStore } from '@/store/address'
export default {
    components: {
        Header,
        DialogDodal,
        LoginTimeoutModal
    },
    data() {
        return {
            username: '',
            mobile: ''
        };
    },
    activated() {
        // 未登录不调用获取用户详情接口
        if (this.isLogin) {
            this.initOrderMode();
            this.getintegralSettings(this.merchantInfo.merchantId);
        }
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        orderMode() { return useMerchaStore().orderMode },
        activeLang() { return useLanguageStore().activeLang },
        integralSettings() { return useSettingStore().integralSettings },
        mId() { return useMainStore().mId },
        merchantDetail() { return useMainStore().merchantDetail },
        language() { return useMainStore().language },
        currentLanguage() { return useLanguageStore().currentLanguage },
        currentYear() {
            return dayjs().year();
        },
        defaultUserLogo() {
            // 服务端有可能会下发null
            // 这里进行判断不为null赋值服务端图片地址，为null赋值为本地空状态
            let headImg = this.userInfo.headImg ? this.userInfo.headImg : '@/assets/images/mine/default_user_logo.png';
            return headImg;
        },
        itemArr() {
            return [
                {
                    icon: iconPassword,
                    text: this.$t('password'),
                    path: '/pos/psw/index',
                    eventType: 'type_password',
                    content: '******'
                },

                {
                    icon: iconOrder,
                    text: this.$t('myOrders'),
                    path: '/pos/myOrder/index',
                    eventType: 'type_MineToMyOrder'
                },

                {
                    icon: iconReservationOrder,
                    text: this.$t('waitOrderList'),
                    path: '/pos/waitReservation/index',
                    eventType: 'type_MineToReservation'
                },

                {
                    icon: iconAddress,
                    text: this.$t('shippingAddress'),
                    path: '/pos/address/index',
                    eventType: 'type_MineToAddress'
                }
            ];
        }
    },
    // 底部导航栏点击事件
    /* TODO: onTabItemTap not available in Vue 3 SPA */
    onTabItemTap(e) {
        this.$gtagFun('type_TabMine');
    },
    methods: {
        resetUser(...args) { return useMainStore().resetUser(...args) },
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args) },
        getintegralSettings(...args) { return useSettingStore().getintegralSettings(...args) },
        // 跳转积分详情
        toIntegralPage() {
            this.$gtagFun('type_MineToIntegral');
            this.$router.push('/pos/integral/index');
        },
        // 多语言选项
        languageSelect() {
            this.$gtagFun('type_MineToSelectLanguage');
            this.$refs['ActionSheet'].visible = true;
        },
        clickItem(e) {
            this.setActiveLang(e.name);
            this.setLuanguage(e);
        },
        toPageFun(path, eventType) {
            this.$gtagFun(eventType);
            if (path == '/pos/myOrder/index') {
                this.$router.push(path);
            }
            if (this.isLogin) {
                this.$router.push(path);
            }
            if (!this.isLogin && path) {
                this.$router.push('/pos/login/index');
            }
        },
        toLogin() {
            this.$refs.DialogDodal.visible = false;
            this.resetUser();
            this.$router.push('/pos/login/index');
        },
        toInfo() {
            this.$gtagFun('type_MineToInfo');
            this.$router.push('/pos/personal/index');
        },
        // 初始化就餐方式与获取用户信息
        async initOrderMode() {
            try {
                const res = await this.getUserDetail();
                // 更新就餐方式
                if (res.data.lastDingStyle) {
                    this.setOrderMode(res.data.lastDingStyle);
                }
            } catch (e) {
                //TODO handle the exception
            }
        },
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>

.mine {
    width: 100%;
    /* 减去底部固定 TabBar，避免整页高度与 tab 重叠或留白不对 */
    min-height: calc(100vh - #{$tab-bar-height});
    background-color: #fafafa;
    padding: 34px 16px 20px 16px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;

    &--header {
        width: 100%;
        padding: 20px 15px;
        background-color: #ffffff;
        &--userWrp {
            width: inherit;
            display: flex;
            &--headerImg {
                width: 50px;
                height: 50px;

                .image {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background-size: cover;
                    background-position: center;
                    background-repeat: no-repeat;
                    background-image: url('@/assets/images/mine/default_user.png');
                }
            }

            &--nameWrp {
                position: relative;
                width: 100%;
                margin-left: 16px;

                &-nickName {
                    width: calc(100% - 64px);
                    color: #333333;
                    font-size: 18px;
                    font-weight: bold;
                    @include text-ellipsis;
                    .editIcon {
                        width: 16px;
                        height: 16px;
                        margin-left: 6px;
                    }
                }

                &-login {
                    margin-top: 8px;
                    line-height: 18px;
                    .text {
                        font-size: 14px;
                        font-weight: 500;
                        color: #ff3a3a;
                    }
                }

                &-mobile {
                    margin-top: 7px;
                    font-size: 14px;
                    color: #666666;
                }

                &-icon {
                    position: absolute;
                    right: 4px;
                    top: 0;
                    bottom: 0;
                    margin: auto 0;
                    width: 30px;
                    height: 30px;
                }
            }
        }
        &--integralWrp {
            height: 86.5px;
            margin-top: 20px;
            background-color: #7469f4;
            border: 0.5px solid #7469f4;
            border-radius: 15px;
            padding: 15px 20px;
            color: #ffffff;
            box-sizing: border-box;
            position: relative;
            .bgPic {
                position: absolute;
                right: 15%;
                top: 0;
                width: 114px;
                height: 86.5px;
            }
            &--title {
                font-size: 14px;
                line-height: 19.5px;
                font-weight: 400;
                height: 19.5px;
            }

            &--body {
                display: flex;
                margin-top: 10px;
                height: 27px;
                &--numberWrp {
                    // width: 70%;
                    flex: 1;
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    .image {
                        width: 22px;
                        height: 22px;
                        margin: 0;
                    }

                    .text {
                        margin-left: 8px;
                        font-size: 18px;

                        line-height: 25px;
                    }
                }

                &--btnWrp {
                    // width: 30%;
                    display: flex;
                    align-items: center;
                    border: 1px solid #ffffff;
                    padding: 5px 15px;
                    border-radius: 25px;
                    color: #ffffff;
                }
            }
        }
    }

    &--ulWrp {
        width: 100%;
        margin-top: 16px;
        background-color: #ffffff;
        border-radius: 8px;

        &--liWrp {
            width: inherit;
            display: flex;
            justify-content: space-between;
            border-bottom: 0.5px solid #dfdfdf;
            padding: 16px 10.5px 16px 16px;
            box-sizing: border-box;

            &--content {
                display: flex;
                align-items: center;

                .image {
                    width: 24px;
                    height: 24px;
                }

                .text {
                    color: #333333;
                    font-size: 14px;
                    font-weight: 400;
                    line-height: 20px;
                    margin-left: 8px;
                }
            }

            &--iconRight {
                height: 24px;
                margin: 0;
                display: flex;
                align-items: center;
                .content {
                    line-height: 25px;
                    margin-right: 10px;
                    color: #666666;

                    .mobilePre {
                        margin-right: 2.5px;
                    }
                }
                .image {
                    width: 18px;
                    height: 18px;
                    margin: 0;
                }
            }
        }
    }

    /* 需覆盖 reset.css 中 `button { background: transparent }`，用元素+类提高优先级并写满 background 简写 */
    button.mine--logOut {
        width: 191.5px;
        height: 39.5px;
        margin-top: 41px;
        margin-left: auto;
        margin-right: auto;
        border-radius: 30px;
        color: #f55a56;
        font-size: 14px;
        font-weight: 500;
        background: #ffffff;
        border: 0;
        cursor: pointer;
        line-height: 39.5px;
        text-align: center;
        padding: 0;
        appearance: none;
        -webkit-appearance: none;
    }

    &--copyright {
        width: 100%;
        max-width: 800px;
        text-align: center;
        font-size: 11px;
        color: #d5d5d5;
        line-height: 15.5px;
        margin-top: 43px;
    }
}
</style>
