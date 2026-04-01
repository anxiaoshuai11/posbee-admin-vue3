<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('orderSet')"></SubTitle>
        </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabsList" :activeIndex.sync="activeIndex"></Tab>
            <!-- 基础设置 -->
            <OrderBaseSet v-show="activeIndex === 0"></OrderBaseSet>
            <!-- pos订单设置 -->
            <PosOrderSetting v-show="activeIndex === 1"></PosOrderSetting>
            <!-- 线上点餐设置 -->
            <OnlineSet @getFunSwitch="saveFunSwitch" v-show="activeIndex === 2"></OnlineSet>
            <!-- 三方外卖平台设置 -->
            <ThirdTakeawy :funSwitch="funSwitch" v-if="activeIndex === 3"></ThirdTakeawy>
            <!-- 订单完成后短信设置 -->
            <OrderCompleteSmsSetWing v-show="activeIndex === 4"></OrderCompleteSmsSetWing>
        </div>
    </div>
</template>
<script>
import OrderBaseSet from './components/OrderBaseSet.vue';
import OnlineSet from './components/OnlineSet.vue';
import SelfTakeaway from './components/SelfTakeaway';
import ThirdTakeawy from './components/ThirdTakeawy';
import PosOrderSetting from './components/PosOrderSetting.vue';
import OrderCompleteSmsSetWing from './components/OrderCompleteSmsSetting.vue';
export default {
    components: {
        OrderBaseSet,
        OnlineSet,
        SelfTakeaway,
        ThirdTakeawy,
        PosOrderSetting,
        OrderCompleteSmsSetWing
    },
    data() {
        return {
            tabsList: [
                { text: this.$t('baseSetting') },
                { text: this.$t('posOrderSetting') },
                { text: this.$t('onlineOrderSet') },
                { text: this.$t('thirdTakeAwaySetting') },
                { text: this.$t('orderCompletionSmsSettings') }
            ],
            activeIndex: 0,
            funSwitch: {}
        };
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex;
    },
    methods: {
        saveFunSwitch(data) {
            this.funSwitch = JSON.parse(data);
        }
    }
};
</script>
