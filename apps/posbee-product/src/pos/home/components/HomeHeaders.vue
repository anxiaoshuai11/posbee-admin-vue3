<template>
    <header class="header">
        <div class="contentWrp" :class="padding">
            <div class="contentWrp--message">
                <!-- 头像 -->
                <div class="contentWrp--message--info">
                    <div class="contentWrp--message--info--merchantWrp" role="button" @click="toDetailFun">
                        <a href="javascript:void(0);" class="logo-box" role="button">
                            <div class="logo-box">
                                <img class="logo" :src="merchantDetail.logo" alt="Logo" />
                            </div>
                        </a>
                        <div class="merchant">
                            <span>{{ merchantDetail && merchantDetail.merchantName }}</span>
                        </div>
                        <!-- <img class="iconRight" src="@/assets/images/common/icon_arrow_right.svg"> -->
                    </div>
                </div>

                <!-- 语言切换 -->
                <div class="contentWrp--message--info--rightWrp">
                    <img
                        v-if="!isLogin"
                        class="contentWrp--message--info--rightWrp--loginIcon"
                        src="@/assets/images/home/not_login_icon.svg"
                        alt="language"
                        @click="clickUserLogin"
                    />
                    <div v-else class="contentWrp--message--info--rightWrp--loginContainer" @click="clickUserLogin">
                        <div class="contentWrp--message--info--rightWrp--loginName" v-if="userName.length">{{ userName }}</div>
                        <img class="contentWrp--message--info--rightWrp--loginIcon" v-else src="@/assets/images/home/login_icon.svg" alt="language" />
                    </div>
                    <div class="contentWrp--message--info--rightWrp--langWrp" v-if="merchantInfo.langSwitchEnable" role="button" @click="clickLang">
                        <img class="lang-icon" src="@/assets/images/home/lang.svg" alt="language" />
                        <div class="text">{{ newActiveLang }}</div>
                        <span style="font-size: 7px; line-height: 1;">▼</span>
                    </div>
                </div>
            </div>

            <!-- 地址 -->
            <div class="contentWrp--body">
                <div>
                    <div class="contentWrp--body--address">
                        <div class="iconBase">
                            <img class="iconBase" src="@/assets/images/common/icon_address_light.png" alt="address" />
                        </div>

                        <div class="textBase">
                            <div class="adsText">{{ merchantDetail.address }}</div>
                        </div>
                    </div>
                    <!-- 电话 -->
                    <div class="contentWrp--body--mobile">
                        <img class="iconBase" src="@/assets/images/common/icon_mobile_light.png" alt="mobile" />
                        <span class="textBase mobile" @click="mobileCall" role="button">+1{{ phoneFormat(merchantDetail.concatMobile) }}</span>
                        <!-- <img class="iconRight" src="@/assets/images/common/icon_arrow_right.svg"> -->
                    </div>
                </div>
                <img class="img" @click="mobileCall" src="@/assets/images/common/phone.png" alt="address" />
            </div>

            <img class="imgs" v-if="url" :src="url" />
            <!-- 营业 -->
            <div class="contentWrp--business">
                <div class="status">
                    <div v-if="isOnlineOrderTimeEnable" class="statusName open">{{ $t('statusOpen') }}</div>
                    <div v-else class="statusName close">{{ $t('statusClose') }}</div>
                    <span class="textBase addressTest">{{ getBusinessStatus }}</span>
                </div>
                <div class="viewHour" @click="viewTime">
                    <span>{{ $t('viewHours') }}</span>
                </div>
            </div>
        </div>
        <Modal :value="visible" :title="$t('bussinessHour')" :showBtn="false" @close="visible = false">
            <template #content>
                <Business :merchantInfo="merchantDetail" :timeList="timeList" :status="getBusinessStatus"></Business>
            </template>
        </Modal>
        <ActionSheet ref="ActionSheet" :optionList="languageList" @clickItem="clickItem"></ActionSheet>
        <ActionSheet ref="UserActionSheet" :optionList="userLoginSelect" @clickItem="clickUserItem"></ActionSheet>
        <DialogDodal ref="DialogDodal" @confirm="logOut" :cancelBtnText="$t('cancel')" :confirmBtnText="$t('confirmLogout')">
            {{ $t('logoutConfirmation') }}
        </DialogDodal>
    </header>
</template>

<script>
import Business from './Business.vue';
import Modal from '@/components/Modal/Modal.vue';
import ActionSheet from '@/components/ActionSheet/ActionSheet.vue';
import DialogDodal from '@/components/DialogModal/DialogModal.vue';
import { weekdays } from '@/utils/enumeration.js';
import { zoneDate } from '@/utils/time.js';
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'

export default {
    components: {
        Business,
        Modal,
        ActionSheet,
        DialogDodal
    },
    props: {
        page: {
            type: String,
            default: 'home'
        },
        url: {
            type: String,
            default: ''
        },
        merchantDetail: {
            type: Object,
            default: () => {
                return {
                    logo: '',
                    merchantName: '',
                    concatMobile: '',
                    address: ''
                };
            }
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        isLogin() { return useMainStore().isLogin },
        userInfo() { return useMainStore().userInfo },
        activeLang() { return useLanguageStore().activeLang },
        languageList() { return useLanguageStore().languageList },
        lang() { return useLanguageStore().lang },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        businessHours() { return useMerchaStore().businessHours },
        resetWeekAvailableTimeVO() { return useMerchaStore().resetWeekAvailableTimeVO },
        previewUrlParams() { return useMerchaStore().previewUrlParams },
        functionSwitch() { return useSettingStore().functionSwitch },
        // 商家配置的
        homePageImg() {
            return {
                background: `url('${this.url}') center / cover no-repeat`,
                'padding-bottom': this.page === 'home' ? '50px' : ''
            };
        },
        margin() {
            return this.page === 'home' ? 'mag-32' : 'mag-20';
        },
        padding() {
            return this.page === 'home' ? 'pad-40' : 'pad-30';
        },
        isOnlineOrderTimeEnable() {
            return this.merchantInfo?.onlineOrderTimeEnable && !this.merchantInfo?.pauseBusinessType && this.functionSwitch?.merchantOnlineOrdering;
        },
        userLoginSelect() {
            return [
                { title: this.$t('profile'), value: '1' },
                { title: this.$t('newLogout'), value: '2' }
            ];
        },
        userName() {
            const name = this.userInfo?.firstName + ' ' + this.userInfo?.lastName;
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
    watch: {
        merchantDetail: {
            async handler(newVal) {
                if (this.previewUrlParams.menuPreview) {
                    try {
                        // 获取多语言列表
                        const res = await this.getMenuPreviewLanguageList(this.previewUrlParams.merchantId);
                        // 没有选中语言使用默认语言
                        if (!this.activeLang) {
                            let [def] = res;
                            this.setLuanguage(def);
                        }
                    } catch (e) {
                        //TODO handle the exception
                    }
                }
            }
        },
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.timeList = JSON.parse(JSON.stringify(this.resetWeekAvailableTimeVO));
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            timeList: []
        };
    },
    methods: {
        resetUser(...args) { return useMainStore().resetUser(...args) },
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args) },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args) },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args) },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args) },
        mobileCall() {
            window.location.href = `tel:+1${this.merchantDetail.concatMobile}`;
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
            this.$refs['DialogDodal'].visible = false;
            this.$toast(this.$t('logoutSuccess'));
        },
        toDetailFun() {
            if (this.$route.path.includes('order')) {
                //点餐页点击门店详情
                this.$gtagFun('type_OrderToStoreDetail');
            } else {
                //首页点击门店详情
                this.$gtagFun('type_HomeToStoreDetail');
            }
            if (this.previewUrlParams.menuPreview) return;
            this.$router.push('/pos/merchant/index');
        },
        viewTime() {
            this.visible = true;
        },
        getWeekTime() {
            let obj = this.merchantInfo.businessTimeSettingVO.weekAvailableTimeVO;

            const mergedArray = Array.from(
                {
                    length: 7
                },
                (_, i) => {
                    if (obj[i + 1]) {
                        return obj[i + 1];
                    } else {
                        return [
                            {
                                dayNum: i + 1
                            }
                        ];
                    }
                }
            );
            // 获取当前星期几（星期一为0，星期日为6）
            const currentDay = zoneDate().day();
            return mergedArray.map((item, index) => {
                let newArr = item.map((v) => {
                    let value = {
                        ...v
                    };
                    // 使用转为汉字的星期数
                    value.weekday = weekdays()[index + 1];
                    // 是否为今天
                    value.isToday = false;
                    // 判断是否为今天
                    if (value.dayNum === currentDay || (value.dayNum === 7 && currentDay === 0)) {
                        // value.weekday = value.weekday + `（${this.$t('today')}）`;
                        value.isToday = true;
                    }
                    return value;
                });
                return [...newArr];
            });
        },
        // 获取每天营业时间
        getDayTime() {
            const dayAvailableTimeVO = this.merchantInfo.businessTimeSettingVO.dayAvailableTimeVO;
            // 获取当前星期几（星期一为0，星期日为6）
            const currentDay = zoneDate().day();
            const newArr = [];
            const weeks = weekdays();
            for (let key in weeks) {
                let dayArr = dayAvailableTimeVO.map((v) => {
                    let item = {
                        ...v
                    };
                    item.dayNum = key;
                    item.weekday = weeks[key];
                    // 是否为今天
                    item.isToday = false;
                    // 判断是否为今天
                    if (item.dayNum == currentDay || (item.dayNum == 7 && currentDay === 0)) {
                        // item.weekday = item.weekday + `（${this.$t('today')}）`;
                        item.isToday = true;
                    }
                    return item;
                });
                newArr.push(dayArr);
            }
            return newArr;
        },
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>
.header {
    width: 100%;

    .contentWrp {
        width: 100%;
        height: 100%;

        // background-image: url('@/assets/images/common/home_bg.png');
        // background-size: 100% 100%;
        // background-repeat: no-repeat;
        box-sizing: border-box;
        position: relative;

        &--message {
            display: flex;
            justify-content: space-between;

            &--info {
                width: inherit;
                display: flex;
                justify-content: space-between;
                align-items: center;

                &--merchantWrp {
                    flex: 1;
                    @include flex;

                    .logo-box {
                        width: 40px;
                        height: 40px;
                        min-width: 40px;
                        box-sizing: border-box;
                        overflow: hidden;
                        margin-right: 7.5px;
                        border-radius: 5px;
                    }

                    .logo {
                        width: 40px;
                        height: 40px;
                        padding: 0;
                        margin: 0;
                    }

                    .merchant {
                        color: #000000;
                        font-weight: 500;
                        font-size: 18px;
                        line-height: 25px;
                    }
                }

                &--rightWrp {
                    display: flex;
                    align-items: center;

                    &--langWrp {
                        padding: 0;
                        @include flex;

                        gap: 4px;
                        background-color: #f3f3f4;
                        border-radius: 20px;
                        padding: 0 5px;
                        margin-left: 8px;
                        height: 26px;
                        align-items: center;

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

        &--business {
            width: inherit;
            display: flex;
            justify-content: space-between;
            margin-top: 15px;

            .status {
                display: flex;
                align-items: center;

                .statusName {
                    padding: 3px 5px;
                    border-radius: 10px;
                    font-size: 10px;
                }

                .open {
                    background-color: #d9f1c2;
                    color: #50910f;
                }

                .close {
                    background-color: #e1e1e1;
                    color: #666666;
                }
            }

            .addressTest {
                color: #666666;
            }

            .viewHour {
                color: #7469f4;
                border-bottom: 1px solid #7469f4;
            }
        }

        &--body {
            display: flex;
            justify-content: space-between;
            align-items: center;

            &--address {
                width: inherit;
                display: flex;
                min-height: 26px;

                margin-top: 10px;

                .adsText {
                    font-size: 12px;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-box-orient: vertical;
                    -webkit-line-clamp: 10;
                    overflow: hidden;
                    color: #666666;
                }
            }

            &--mobile {
                width: inherit;
                @include flex-start;
                height: 26px;
                align-items: center;

                .mobile {
                    // text-decoration: underline;
                    border-bottom: 1px solid #ffffff;
                    color: #666666;
                }
            }

            .img {
                height: 40px;
                width: 40px;
            }
        }

        .bg {
            background-image: url('@/assets/images/home/bg.png');
            background-size: 100% 100%;
            background-repeat: no-repeat;
            width: 100%;
            height: 150px;
            background-color: #424422;
            border-radius: 15px;
            margin-top: 20px;
        }

        .imgs {
            border-radius: 15px;
            margin-top: 20px;
            width: 100%;
        }
    }
}

.iconBase {
    width: 18px;
    height: 18px;
}

.iconRight {
    width: 16px;
    height: 16px;
    padding: 0;
    margin: 0;
}

.textBase {
    color: #ffffff;
    font-size: 13px;
    font-weight: 400;
    margin-left: 8px;
    line-height: 18px;
}

.mag-32 {
    margin-top: 16px;
}

.mag-20 {
    margin-top: 10px;
}

.pad-40 {
    padding: 20px;
}

.pad-30 {
    padding: 15px;
}
</style>
