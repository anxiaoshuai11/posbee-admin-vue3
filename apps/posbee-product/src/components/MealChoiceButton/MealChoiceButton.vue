<template>
    <div v-if="showPicker" class="MealChoiceButton--container" @click="onclick">
        <div class="shadow">
            <div class="MealChoiceButton--mealicon">
                <img class="image" :src="buttonInfo.orderUrl" alt="button icon" />
                <a href="javascript:void(0);" aria-label="Dining Options" style="width: 100%">
                    <div class="MealChoiceButton--mealicon--name">
                        {{ buttonInfo.name }}
                    </div>
                    <div class="MealChoiceButton--mealicon--modeInfo">{{ modeInfo }}</div>
                </a>
            </div>

            <div class="MealChoiceButton--righticon">
                <img class="image" src="@/assets/images/common/icon_right_blue.png" alt="icon right" />
            </div>
        </div>
    </div>
    <div v-else class="MealChoiceButton--else" @click="onclick">
        <div class="MealChoiceButton--else--left">
            <img class="image" src="@/assets/images/order/notice.png" alt="icon right" />
            <div class="MealChoiceButton--else--left--name">
                <div class="top">{{ buttonInfo.name }} {{ $t('notAvailableNow') }}</div>
                <div class="bottom">
                    {{ getBusinessStatus }}
                </div>
            </div>
        </div>
        <img class="rightImage" src="@/assets/images/common/icon_right_yellow.png" alt="icon right" />
    </div>
</template>

<script>
import { intlDateTimeFormat } from '@/utils/time.js';
import { useMainStore, useLanguageStore, useMearchaStore, useSettingStore } from '@/store';
export default {
    name: 'MealChoiceButton',
    data() {
        return {};
    },
    computed: {
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList; },
        orderMode() { return useMainStore().orderMode; },
        deliveryAddress() { return useMainStore().deliveryAddress; },
        getBusinessStatus() { return useMainStore().getBusinessStatus; },
        appointmentTime() { return useMearchaStore().appointmentTime; },
        merchantInfo() { return useMainStore().merchantInfo; },
        orderBasicSettings() { return useSettingStore().orderBasicSettings; },
        functionSwitch() { return useSettingStore().functionSwitch; },
        buttonInfo() {
            const [info] = this.uselanguageDiningList.filter((item) => item.id === this.orderMode);
            // 当前没有选中的就餐方式使用默认
            if (info === undefined) {
                return this.uselanguageDiningList[0] || {};
            }
            return info;
        },
        modeInfo() {
            let str = '';
            if (this.orderMode == 2) {
                str = this.deliveryAddress.mapDetail;
            } else {
                if (this.appointmentTime) {
                    let format = this.isThisYear(this.appointmentTime) ? 'MM/DD hh:mm A' : 'YYYY/MM/DD hh:mm A';
                    str = intlDateTimeFormat({ timestamp: this.appointmentTime, format });
                } else {
                    str = this.$t('orderNow', { min: this.orderBasicSettings?.estimatesTime || 0 });
                }
            }
            return str;
        },
        isOnlineOrderTimeEnable() {
            return this.merchantInfo?.onlineOrderTimeEnable && !this.merchantInfo?.pauseBusinessType;
        },
        orderAheadEnable() {
            return this.merchantInfo?.orderAheadEnable;
        },
        showPicker() {
            let action = true;
            const { onlineOrdering, merchantOnlineOrdering } = this.functionSwitch;
            switch (this.merchantInfo?.pauseBusinessType) {
                case 1:
                    action = false;
                    break;
                case 2:
                    action = this.merchantInfo?.orderAheadEnable == 1 && merchantOnlineOrdering;
                    break;
                case 3:
                    action = this.merchantInfo?.orderAheadEnable == 1 && merchantOnlineOrdering;
                    break;
                default:
                    action = (this.merchantInfo?.orderAheadEnable || this.merchantInfo?.onlineOrderTimeEnable) && merchantOnlineOrdering;
                    break;
            }
            return action;
        }
    },
    methods: {
        onclick() {
            this.$emit('click');
        },
        isThisYear(timestamp) {
            const now = new Date();
            const currentYear = now.getFullYear(); // 当前年份

            const date = new Date(timestamp);
            const yearOfTimestamp = date.getFullYear(); // 时间戳对应的年份

            return currentYear === yearOfTimestamp; // 判断是否是今年
        }
    }
};
</script>

<style lang="scss" scoped>
.MealChoiceButton {
    &--else {
        min-width: 96px;
        padding: 9px 10px;
        border-radius: 10px;
        box-sizing: border-box;
        border: 1px solid #ffccaf;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background-color: #ffefe6;
        margin: 0 !important ;
        color: #ff7b2f;
        &--left {
            & > .image {
                width: 18px;
                height: 18px;
                margin-right: 5px;
                margin-top: 3px;
            }
            display: flex;
            align-items: center;
            &--name {
                .top {
                    font-size: 16px;
                    font-weight: 500;
                    line-height: 22px;
                }
                .bottom {
                    font-size: 12px;
                    font-weight: 400;
                    line-height: 18px;
                }
            }
        }
        & > .rightImage {
            width: 18px;
            height: 18px;
        }
    }
    &--container {
        min-width: 96px;
        height: 53px;
        background-color: #f6f2ff;
        margin: 0 !important ;
        .shadow {
            width: 100%;
            height: 53px;
            border: 1px solid #d4d0ff;
            padding: 0 15px 0 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-sizing: border-box;
        }
    }

    &--mealicon {
        display: flex;
        width: 80%;
        align-items: center;
        & > .image {
            width: 25px;
            height: 25px;
            margin-right: 15px;
        }
        &--name {
            font-size: 14px;
            font-weight: 600;
            color: #333333;
        }
        &--modeInfo {
            font-size: 12px;
            font-weight: 400;
            color: #333333;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }

    &--righticon {
        display: flex;
        .text {
            color: #7469f4;
            font-size: 12px;
            font-weight: 400;
            line-height: 17px;
            overflow: hidden;
            flex: 1;
            text-overflow: ellipsis;
            word-break: break-all;
            white-space: nowrap;
            text-align: right;
            text-align: right;
        }
        & > .image {
            width: 18px;
            height: 18px;
            margin-left: 10px;
        }
    }
}
</style>
