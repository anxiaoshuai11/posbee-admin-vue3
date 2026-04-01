<template>
    <header class="header">
        <div class="contentWrp">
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
                    <div class="contentWrp--body--mobile">
                        <img class="iconBase" src="@/assets/images/common/icon_mobile_light.png" alt="mobile" />
                        <span class="textBase mobile" @click="mobileCall" role="button">+1{{ phoneFormat(merchantDetail.concatMobile) }}</span>
                    </div>
                </div>
            </div>
            <img class="imgs" v-if="merchantInfo.orderPageImg" :src="merchantInfo.orderPageImg" />
        </div>
    </header>
</template>

<script>
import { useMainStore } from '@/store';
import { useLanguageStore } from '@/store/language';
import { phoneFormat } from '@/utils/index.js';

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
            default: () => ({
                logo: '',
                merchantName: '',
                concatMobile: '',
                address: '',
                orderPageImg: ''
            })
        }
    },
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        lang() {
            return useLanguageStore().lang;
        },
        isOnlineOrderTimeEnable() {
            return JSON.parse(localStorage.getItem('merchantInfo') || '{}')?.onlineOrderTimeEnable;
        }
    },
    data() {
        return {
            timeList: []
        };
    },
    methods: {
        mobileCall() {
            window.location.href = `tel:${this.merchantDetail.concatMobile}`;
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
        padding: 0 20px 15px 20px;
        background-color: #ffffff;
        box-sizing: border-box;
        position: relative;

        &--body {
            display: flex;
            justify-content: space-between;
            align-items: center;
            &--address {
                width: inherit;
                display: flex;
                align-items: center;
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
                display: flex;
                height: 26px;
                align-items: center;
                .mobile {
                    border-bottom: 1px solid #ffffff;
                    color: #666666;
                }
            }
            .img {
                height: 40px;
                width: 40px;
            }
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

.textBase {
    color: #ffffff;
    font-size: 13px;
    font-weight: 400;
    margin-left: 8px;
    line-height: 18px;
}
</style>
