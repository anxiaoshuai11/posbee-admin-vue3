<template>
    <div class="notice-container" @click="onClick">
        <span class="notice-text">{{ saleableText }}</span>
        <img class="image" src="@/assets/images/common/icon_right_yellow.png" alt="icon right" />
    </div>
</template>
<script>
import { getCurrentWeekBusinessTime, intlDateTimeFormat } from '@/utils/time';
export default {
    name: 'Notifier',
    props: {
        menuSetting: {
            type: Object,
            default: () => ({})
        }
    },
    computed: {
        // LH菜单营业时间
        businessTime() {
            if (Object.values(this.menuSetting).length === 0) return '';
            const businessTime = getCurrentWeekBusinessTime(this.menuSetting.businessTimeSettingVO);

            if (businessTime.length === 0) return '';

            // 处理开始售卖时间和结束售卖时间
            const [business] = businessTime;
            const format = 'HH:mm A';
            const startTime = intlDateTimeFormat({ timestamp: business.startTime, format });
            const endTime = intlDateTimeFormat({ timestamp: business.endTime, format });

            return `${startTime}-${endTime}`;
        },
        // 可售时间文本
        saleableText() {
            return this.$t('menuItem.unavailableDuringTimePeriod');
        }
    },
    methods: {
        onClick() {
            this.$emit('click');
        }
    }
};
</script>
<style scoped lang="scss">
$color: #fb7f13;
$background: #fff2df;
.notice-container {
    height: 40px;
    padding: 4px 14px;
    @include flex-start;
    justify-content: space-between;
    color: $color;
    background: $background;
    font-size: 12px;
    font-weight: 400;
    box-sizing: border-box;
    .notice-text {
    }

    .image {
        width: 18px;
        height: 18px;
    }

    .notice-btn {
        padding: 4px 12px 4px 12px;
        color: $color;
        background: $background;
        border: 0.5px solid $color;
        border-radius: 28px;
    }
}
</style>
