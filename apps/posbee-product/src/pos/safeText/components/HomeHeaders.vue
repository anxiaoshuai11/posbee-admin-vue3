<template>
    <header class="header">
        <div class="contentWrp">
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
            </div>

            <!-- 地址 -->
            <div class="contentWrp--body">
                <div>
                    <div class="contentWrp--body--address">
                        <div class="iconBase">
                            <img class="iconBase" src="@/assets/images/common/icon_address_light.png" alt="address" />
                        </div>
                        <div class="textBase adsText">{{ merchantDetail.address }}</div>
                    </div>
                    <!-- 电话 -->
                    <div class="contentWrp--body--mobile">
                        <img class="iconBase" src="@/assets/images/common/icon_mobile_light.png" alt="mobile" />
                        <span class="textBase mobile" @click="mobileCall" role="button">(+1) {{ phoneFormat(merchantDetail.concatMobile) }}</span>
                        <!-- <img class="iconRight" src="@/assets/images/common/icon_arrow_right.svg"> -->
                    </div>
                </div>
            </div>
        </div>
    </header>
</template>

<script>
import { weekdays } from '@/utils/enumeration.js';
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
export default {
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
        activeLang() { return useLanguageStore().activeLang },
        languageList() { return useLanguageStore().languageList },
        lang() { return useLanguageStore().lang },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        previewUrlParams() { return useMerchaStore().previewUrlParams },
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
            return this.merchantInfo?.onlineOrderTimeEnable && !this.merchantInfo?.pauseBusinessType;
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
                    if (this.merchantInfo.businessTimeSettingVO.availableType == 1) {
                        this.timeList = this.getDayTime();
                    } else {
                        this.timeList = this.getWeekTime();
                    }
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
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args) },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args) },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args) },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args) },
        /** H5：拨号（无 uni 环境） */
        mobileCall() {
            const n = this.merchantDetail?.concatMobile;
            if (!n) return;
            window.location.href = `tel:+1${String(n).replace(/\D/g, '')}`;
        },
        clickLang() {
            this.$refs['ActionSheet'].visible = true;
        },
        clickItem(e) {
            this.setActiveLang(e.name);
            this.setLuanguage(e);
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
            const currentDay = this.$dayjs().day();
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
            const currentDay = this.$dayjs().day();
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
    padding: 10px 20px;
    border-bottom: 1px solid #e6e6e6;
    border-top: 1px solid #e6e6e6;
    box-sizing: border-box;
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

                &--langWrp {
                    padding: 0;
                    @include flex;

                    .text {
                        color: #333333;
                        font-size: 14px;
                        font-weight: bold;
                        white-space: nowrap;
                        margin-right: 4px;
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
                    -webkit-line-clamp: 2;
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
