<template>
    <div class="merchant">
        <NavBar :title="$t('storeInfo')"></NavBar>
        <div class="contentWrp">
            <div class="contentWrp--mercName">
                {{ merchantDetail.merchantName }}
            </div>
            <!-- <map class="contentWrp--mapWrp" id="map"></map> -->

            <img class="imgs" v-if="homeImage" :src="homeImage" />
            <div class="contentWrp--addressWrp">
                <div class="iconBase">
                    <img class="iconBase" src="../../assets/images/common/address_black.png" alt="address icon" />
                </div>
                <div class="textBase">
                    <div class="adsText">{{ merchantDetail.address }}</div>
                </div>
            </div>
            <Liner />
            <!-- 营业时间 -->
            <Business :merchantInfo="merchantDetail" :timeList="timeList" :status="getBusinessStatus"></Business>
            <Liner />
            <div class="contentWrp--mobileWrp">
                <img class="iconBase" src="../../assets/images/common/phone_black.png" alt="mobile icon" />
                <span class="mobile" @click="mobileCall">+1{{ phoneFormat(merchantDetail.concatMobile) }}</span>
            </div>
        </div>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import dayjs from 'dayjs';
import Business from './components/Business.vue';
import { weekdays } from '@/utils/enumeration.js';
import Liner from '@/components/Liner/Liner.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { initgoogle, geocodeAddress, addMarker } from '@/utils/googleMap.js';
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
export default {
    components: {
        Business,
        Liner,
        NavBar,
        LoginTimeoutModal
    },
    data() {
        return {
            timeList: [],
            center: {
                lat: 0,
                lng: 0
            }
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        merchantDetail() { return useMainStore().merchantDetail },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        homeImage() {
            // 服务端有可能会下发null
            // 这里进行判断为null，为null赋值为空字符串
            return this.merchantInfo.homePageImg ? this.merchantInfo.homePageImg : '';
        }
    },
    mounted() {
        // 1 为每天都为同一时间 2 为周时间
        if (this.merchantInfo.businessTimeSettingVO.availableType == 1) {
            this.timeList = this.getDayTime();
        } else {
            this.timeList = this.getWeekTime();
        }
    },
    methods: {
        concatMobileFun(mobile) {
            return mobile ? mobile.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3') : '';
        },
        // 获取每周时间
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
            const currentDay = dayjs().day();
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
                        value.weekday = value.weekday + `（${this.$t('today')}）`;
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
            const currentDay = dayjs().day();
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
                        item.weekday = item.weekday + `（${this.$t('today')}）`;
                        item.isToday = true;
                    }
                    return item;
                });
                newArr.push(dayArr);
            }
            return newArr;
        },

        /** H5：拨号（无 uni 环境） */
        mobileCall() {
            const n = this.merchantDetail?.concatMobile;
            if (!n) return;
            window.location.href = `tel:+1${String(n).replace(/\D/g, '')}`;
        },
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>
.merchant {
    width: 100%;
    // min-height: 100vh;
    color: #333333;

    .contentWrp {
        width: inherit;
        padding: 0 16px 46px 16px;
        box-sizing: border-box;

        &--mercName {
            font-size: 18px;
            font-weight: 600;
        }

        &--mapWrp {
            width: 100%;
            height: 140px;
            background-color: #999;
            border-radius: 8px;
            margin-top: 16px;
        }

        &--addressWrp {
            display: flex;
            margin-top: 16px;
            margin-bottom: 11px;
            align-items: center;
            .adsText {
                width: 100%;
                margin-left: 8px;
                font-size: 12px;
                line-height: 17px;
                font-weight: 400;
                color: #666666;
            }
        }

        &--mobileWrp {
            @include flex-start;
            margin-top: 16px;

            .mobile {
                font-size: 14px;
                font-weight: bold;
                line-height: 20px;
                color: #487bff;
                margin-left: 8px;
                // text-decoration-line: underline;
                border-bottom: 1px solid #487bff;
            }
        }
    }
}

.iconBase {
    width: 24px;
    height: 24px;
}

.imgs {
    border-radius: 15px;
    margin-top: 15px;
    width: 100%;
}
</style>
