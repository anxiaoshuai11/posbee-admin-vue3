<template>
    <header class="header" :style="homePageImg">
        <div class="contentWrp" :class="padding">
            <!-- 头像 -->

            <div class="contentWrp--info">
                <div class="contentWrp--info--merchantWrp" role="button" @click="toDetailFun">
                    <a href="javascript:void(0);" role="button">
                        <div class="logo-box">
                            <img class="logo" :src="merchantDetail.logo" alt="Logo" />
                        </div>
                    </a>
                    <div class="u-line-2 merchant">
                        <span>{{ merchantDetail && merchantDetail.merchantName }}</span>
                    </div>
                    <!-- <img class="iconRight" src="@/assets/images/common/icon_arrow_right.svg"> -->
                </div>
            </div>
            <!-- 语言切换 -->
            <div class="contentWrp--info--langWrp" v-if="merchantInfo.langSwitchEnable" role="button" @click="clickLang">
                <a href="javascript:void(0);" class="iconLang" role="button">
                    <img class="iconLang" src="@/assets/images/common/icon_lang.svg" alt="language" />
                </a>
                <!-- <span class="text">{{ activeLang }}</span> -->
            </div>
            <!-- 营业 -->
            <div class="contentWrp--business" :class="margin">
                <img class="iconBase" v-if="getBusinessStatus.includes([$t('open')])" src="@/assets/images/common/icon_business_ing.svg" alt="business" />
                <img class="iconBase" v-else src="@/assets/images/common/icon_business_light.svg" alt="business" />
                <span class="textBase">{{ getBusinessStatus }}</span>
            </div>
            <!-- 地址 -->
            <div class="contentWrp--address" :class="margin">
                <div class="iconBase">
                    <img class="iconBase" src="@/assets/images/common/icon_address_light.svg" alt="address" />
                </div>
                <div class="textBase adsText">{{ merchantDetail.address }}</div>
            </div>
            <!-- 电话 -->
            <div class="contentWrp--mobile" :class="margin">
                <img class="iconBase" src="@/assets/images/common/icon_mobile_light.svg" alt="mobile" />
                <span class="textBase mobile" @click="mobileCall" role="button">(+1) {{ concatMobileFun(merchantDetail.concatMobile) }}</span>
                <!-- <img class="iconRight" src="@/assets/images/common/icon_arrow_right.svg"> -->
            </div>
        </div>
        <ActionSheet ref="ActionSheet" :optionList="languageList" @clickItem="clickItem"></ActionSheet>
    </header>
</template>

<script>
import { useMainStore, useLanguageStore, useMearchaStore } from '@/store';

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
        merchantInfo() { return useMainStore().merchantInfo; },
        activeLang() { return useLanguageStore().activeLang; },
        languageList() { return useLanguageStore().languageList; },
        getBusinessStatus() { return useMainStore().getBusinessStatus; },
        previewUrlParams() { return useMearchaStore().previewUrlParams; },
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
        }
    },
    methods: {
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args); },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args); },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args); },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args); },
        mobileCall() {
            window.location.href = `tel:${this.merchantDetail.concatMobile}`;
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
        concatMobileFun(mobile) {
            return mobile ? mobile.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : '';
        }
    }
};
</script>

<style lang="scss" scoped>
.header {
    width: 100%;
    .contentWrp {
        width: 100%;
        height: 100%;
        min-height: inherit;
        background-color: rgba(0, 0, 0, 0.6);
        // background-image: url('@/assets/images/common/home_bg.png');
        background-size: 100% 100%;
        background-repeat: no-repeat;
        box-sizing: border-box;
        position: relative;
        &--info {
            width: inherit;
            display: flex;
            justify-content: space-between;
            align-items: center;

            &--merchantWrp {
                flex: 1;
                @include flex;
                flex-direction: column;
                .logo-box {
                    width: 61px;
                    min-width: 61px;
                    height: 61px;
                    border: 1px solid #ffffff;
                    border-radius: 50%;
                    box-sizing: border-box;
                    overflow: hidden;
                }
                .logo {
                    width: 60px;
                    min-width: 60px;
                    height: 60px;
                    padding: 0;
                    margin: 0;
                    border-radius: 50%;
                }
                .merchant {
                    width: fit-content;
                    color: #ffffff;
                    font-weight: 500;
                    font-size: 19px;
                    font-family: Inter;
                    margin-top: 10px;
                    word-break: break-word;
                }
            }

            &--langWrp {
                width: 30px;
                height: 30px;
                padding: 0;
                @include flex;
                border-radius: 10px;
                background: rgba($color: #000000, $alpha: 0.2);
                position: absolute;
                right: 10px;
                top: 10px;
                .iconLang {
                    width: 16px;
                    height: 16px;
                    padding: 0;
                    margin: 0;
                }

                .text {
                    color: #ffffff;
                    font-size: 12px;
                    font-weight: bold;
                    white-space: nowrap;
                    margin-left: 4px;
                }
            }
        }

        &--business {
            width: inherit;
            @include flex-start;
        }

        &--address {
            width: inherit;
            display: flex;

            .adsText {
                font-size: 12px;
                word-break: break-all;
                text-overflow: ellipsis;
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                overflow: hidden;
            }
        }

        &--mobile {
            width: inherit;
            @include flex-start;

            .mobile {
                // text-decoration: underline;
                border-bottom: 1px solid #ffffff;
            }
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
