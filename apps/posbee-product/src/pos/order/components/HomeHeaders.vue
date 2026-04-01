<template>
    <header class="header">
        <div class="contentWrp">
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
                    </div>
                </div>
            </div>
            <img class="imgs" v-if="merchantInfo.orderPageImg" :src="merchantInfo.orderPageImg" />
        </div>

        <ActionSheet ref="ActionSheet" :optionList="languageList" @clickItem="clickItem"></ActionSheet>
    </header>
</template>

<script>
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
export default {
    components: {},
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
                    address: '',
                    orderPageImg: ''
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

        isOnlineOrderTimeEnable() {
            return this.merchantInfo?.onlineOrderTimeEnable;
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
    data() {
        return {};
    },
    methods: {
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args) },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args) },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args) },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args) },
        phoneFormat,
        /** H5：拨号（对齐 pos/home/components/HomeHeaders.vue，无 uni 环境） */
        mobileCall() {
            const n = this.merchantDetail?.concatMobile;
            if (!n) return;
            window.location.href = `tel:+1${String(n).replace(/\D/g, '')}`;
        },
        clickItem(e) {
            this.setActiveLang(e.name);
            this.setLuanguage(e);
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
        padding: 0 20px 15px 20px;
        background-color: #ffffff;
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

                align-items: start;
                .adsText {
                    font-size: 12px;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-box-orient: vertical;
                    -webkit-line-clamp: 10;
                    overflow: hidden;
                    color: #666666 !important;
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

            background-color: #424422;
            border-radius: 15px;
            margin-top: 20px;
        }

        .imgs {
            width: 100%;
            border-radius: 15px;
            margin-top: 20px;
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
