<template>
    <div>
        <div class="navigation" role="tab" :style="navBarStyle">
            <div class="navigation--content" :style="contentStyle">
                <div class="navigation--content--titleWrp" v-if="showContent">
                    <div class="navigation--content--titleWrp--goBack" v-if="isBackIcon">
                        <span v-if="isDark" style="font-size: 24px; color: #ffffff; cursor: pointer;" @click="goBackFun">‹</span>
                        <img
                            v-else
                            class="closeImg"
                            :src="showCloseIcon ? iconModalClose2 : iconTurnLeft"
                            alt="address"
                            @click="goBackFun"
                        />
                    </div>
                    <img v-if="showStore" class="storeImage" :src="merchantDetail.logo" />
                    <div class="title" :style="titleStyle">{{ showStore ? merchantDetail && merchantDetail.merchantName : title }}</div>
                </div>
                <div class="navigation--content--rightWrp">
                    <slot name="right"></slot>
                    <img v-if="!isLogin" class="navigation--content--rightWrp--loginIcon" src="@/assets/images/home/not_login_icon.svg" alt="language" @click="clickUserLogin" />
                    <div v-else class="navigation--content--rightWrp--loginContainer" @click="clickUserLogin">
                        <div class="navigation--content--rightWrp--loginName" v-if="userName.length">{{ userName }}</div>
                        <img class="navigation--content--rightWrp--loginIcon" v-else src="@/assets/images/home/login_icon.svg" alt="language" />
                    </div>
                    <div v-if="showLang">
                        <div class="navigation--content--rightWrp--lang" v-if="merchantInfo.langSwitchEnable" role="button" @click="clickLang">
                            <img class="lang-icon" src="@/assets/images/home/lang.svg" alt="language" />
                            <div class="text">{{ newActiveLang }}</div>
                            <span style="font-size: 7px; line-height: 1;">▼</span>
                            <!-- <span class="text">{{ activeLang }}</span> -->
                        </div>
                    </div>
                </div>
                <slot name="content"></slot>
            </div>
        </div>
        <ActionSheet ref="ActionSheet" :optionList="languageList" @clickItem="clickItem"></ActionSheet>
        <ActionSheet ref="UserActionSheet" :optionList="userLoginSelect" @clickItem="clickUserItem"></ActionSheet>
        <DialogDodal ref="DialogDodal" @confirm="logOut" :cancelBtnText="$t('cancel')" :confirmBtnText="$t('confirmLogout')">
            {{ $t('logoutConfirmation') }}
        </DialogDodal>
    </div>
</template>

<script>
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
import ActionSheet from '@/components/ActionSheet/ActionSheet.vue';
import DialogDodal from '@/components/DialogModal/DialogModal.vue';
import iconModalClose2 from '@/assets/images/common/icon_modal_close2.png';
import iconTurnLeft from '@/assets/images/common/turn-left.png';
import iconBackBlack from '@/assets/images/common/icon_back_black.png';
import iconBackWhite from '@/assets/images/common/icon_back_white.png';

export default {
    components: {
        ActionSheet,
        DialogDodal
    },
    props: {
        title: {
            type: String,
            default: ''
        },
        //顶部padding
        safePaddingTop: {
            type: Boolean,
            default: true
        },
        showContent: {
            type: Boolean,
            default: true
        },
        height: {
            type: String,
            default: '56px'
        },
        isGoBack: {
            type: Boolean,
            default: true
        },
        //是否是黑色的
        isDark: {
            type: Boolean,
            default: false
        },
        isBackIcon: {
            type: Boolean,
            default: true
        },
        showLang: {
            type: Boolean,
            default: false
        },
        showStore: {
            type: Boolean,
            default: false
        },
        showCloseIcon: {
            type: Boolean,
            default: false
        }
    },
    data() {
        this.backIcon = {
            black: iconBackBlack,
            white: iconBackWhite
        };
        return {
            iconModalClose2,
            iconTurnLeft
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        activeLang() { return useLanguageStore().activeLang },
        languageList() { return useLanguageStore().languageList },
        lang() { return useLanguageStore().lang },
        merchantDetail() { return useMainStore().merchantDetail },
        navBarStyle() {
            return this.safePaddingTop ? `height: ${this.height};` : '';
        },
        contentStyle() {
            let text = '';
            if (this.height) {
                text = this.height ? `height: ${this.height};` : '';
            }
            if (this.isDark) {
                text = text + 'background-color: #333333;';
            }
            return text;
        },
        titleStyle() {
            if (this.isDark) {
                return 'color: #ffffff;';
            }
            return '';
        },
        iconImg() {
            return this.isDark ? this.backIcon.white : this.backIcon.black;
        },
        userLoginSelect() {
            return [
                { title: this.$t('profile'), value: '1' },
                { title: this.$t('newLogout'), value: '2' }
            ];
        },
        userName() {
            // const name = this.userInfo?.firstName + ' ' + this.userInfo?.lastName;
            // 处理展示首字母简称（均为大写，自动排除非字母首字符）
            if (!this.userInfo) return '';
            function getFirstLetter(str) {
                if (!str) return '';
                // 移除前缀的非字母字符
                const match = str.match(/[a-zA-Z]/);
                return match ? match[0].toUpperCase() : '';
            }
            let first = getFirstLetter(this.userInfo.firstName);
            let last = getFirstLetter(this.userInfo.lastName);
            // 判断都不存在或均为纯数字
            const onlyNumber = (s) => !!s && !/[a-zA-Z]/.test(s);

            if ((!first && !last) || (this.userInfo.firstName && onlyNumber(this.userInfo.firstName) && this.userInfo.lastName && onlyNumber(this.userInfo.lastName))) {
                // 约定返回空字符串用于前端判定显示默认小人
                return '';
            }
            if (first && last) {
                return first + last;
            }
            if (first) {
                return first;
            }
            if (last) {
                return last;
            }
            return '';
        },
        newActiveLang() {
            const target = {
                'zh-hans': '中文',
                en: 'EN',
                es: 'ES'
            };
            return target[this.lang] || this.lang;
        }
    },
    methods: {
        resetUser(...args) { return useMainStore().resetUser(...args) },
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args) },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args) },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args) },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args) },
        goBackFun() {
            if (this.isGoBack) {
                // this.historyBack()
                this.$router.back();
            } else {
                this.$emit('goBack');
            }
        },
        clickLang() {
            this.$refs['ActionSheet'].visible = true;
        },
        clickItem(e) {
            this.setActiveLang(e.name);
            this.setLuanguage(e);
        },
        clickUserLogin() {
            if (this.isLogin) {
                this.$refs['UserActionSheet'].visible = true;
            } else {
                this.$router.push('/pos/login/index');
            }
        },
        clickUserItem(e) {
            if (e.value === '1') {
                this.$router.push('/pos/mine/mine');
            } else if (e.value === '2') {
                this.$refs['DialogDodal'].visible = true;
            }
        },
        logOut() {
            this.resetUser();
            this.$emit('logout');
            this.$refs['DialogDodal'].visible = false;
            uni.showToast({
                title: this.$t('logoutSuccess')
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.navigation {
    max-width: 750px;
    position: fixed;
    top: 0;
    z-index: 990;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;

    &--content {
        width: 100%;
        height: 56px;
        background-color: #ffffff;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &--titleWrp {
            height: inherit;
            padding: 0 16px;
            display: flex;
            align-items: center;
            flex: 1;
            overflow: hidden;

            &--goBack {
                height: inherit;
                display: flex;
                align-items: center;
                justify-content: flex-end;

                .icon {
                    width: 22px;
                    height: 22px;
                }
            }

            .storeImage {
                margin: 0 5px 0 10px;
                width: 25px;
                height: 25px;
                border-radius: 5px;
            }

            .title {
                font-size: 18px;
                font-weight: bold;
                color: #333333;
                line-height: 55px;
                margin-left: 10px;
                height: 100%;
                flex: 1;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                word-break: break-all;
            }
        }

        &--rightWrp {
            display: flex;
            align-items: center;
            &--lang {
                padding: 0;
                @include flex;

                gap: 4px;
                background-color: #f3f3f4;
                border-radius: 20px;
                padding: 0 5px;
                margin-left: 8px;
                height: 26px;
                align-items: center;
                margin-right: 8px;
                .lang-icon {
                    width: 12px;
                    height: 12px;
                    display: block;
                }

                .text {
                    color: #333333;
                    font-size: 14px;
                    font-weight: bold;
                    white-space: nowrap;
                }
            }
            &--loginContainer {
                height: 26px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            &--loginIcon {
                height: 26px;
                width: 26px;
                display: block;
            }

            &--loginName {
                height: 26px;
                width: 26px;
                border-radius: 50%;
                background-color: #f3f3f4;
                display: flex;
                justify-content: center;
                align-items: center;
                font-size: 11px;
                font-weight: 600;
            }
        }
    }
}

.closeImg {
    width: 24px;
    height: 24px;
}
</style>
