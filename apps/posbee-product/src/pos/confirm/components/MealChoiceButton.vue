<template>
    <div v-if="isOnlineOrderTimeEnable || orderAheadEnable" class="MealChoiceButton--container" @click="onclick">
        <div class="MealChoiceButton--mealicon">
            <img class="image" :src="buttonInfo.wayImgUrl" alt="button icon" />
            <div>
                <div class="MealChoiceButton--mealicon--name">{{ buttonInfo.name }}</div>
                <div class="text">{{ modeInfo }}</div>
            </div>
        </div>

        <div class="MealChoiceButton--righticon">
            <img class="image" src="@/assets/images/common/icon_right.png" alt="icon right" />
        </div>
        <!-- <Liner v-if="isLogin" class="liner" /> -->
    </div>
</template>

<script>
import { intlDateTimeFormat } from '@/utils/time.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
export default {
    name: 'MealChoiceButton',
    data() {
        return {};
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        orderMode() { return useMainStore().orderMode },
        deliveryAddress() { return useMainStore().deliveryAddress },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        appointmentTime() { return useMerchaStore().appointmentTime },
        buttonInfo() {
            const [info] = this.uselanguageDiningList.filter((item) => item.id === this.orderMode);
            // 当前没有选中的就餐方式使用默认
            if (info === undefined) {
                return this.uselanguageDiningList[0];
            }
            return info;
        },
        modeInfo() {
            let str = '';
            if (this.appointmentTime) {
                let format = this.isThisYear(this.appointmentTime) ? 'MM/DD hh:mm A' : 'YYYY/MM/DD hh:mm A';
                str = intlDateTimeFormat({ timestamp: this.appointmentTime, format });
            } else {
                str = this.$t('immediate');
            }
            return str;
        },
        isOnlineOrderTimeEnable() {
            return this.merchantInfo?.onlineOrderTimeEnable;
        },
        orderAheadEnable() {
            return this.merchantInfo?.orderAheadEnable;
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
    &--container {
        min-width: 96px;

        padding: 15px 10px;
        position: relative;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    &--mealicon {
        display: flex;

        & > .image {
            width: 34px;
            height: 34px;
            margin-right: 15px;
            margin-top: 8.5px;
        }
        &--name {
            font-size: 18px;
            font-weight: 500;
            line-height: 22.4px;
            color: #000000;
        }

        .text {
            color: #000000;
            font-size: 16px;
            font-weight: 500;
            line-height: 20px;
            overflow: hidden;
            flex: 1;
            text-overflow: ellipsis;
            word-break: break-all;
            white-space: nowrap;
            margin-top: 5px;
        }
    }

    &--righticon {
        display: flex;

        & > .image {
            width: 20px;
            height: 20px;
        }
    }
}

.liner {
    position: absolute;
    bottom: -10px;
    width: 98%;
}
</style>
