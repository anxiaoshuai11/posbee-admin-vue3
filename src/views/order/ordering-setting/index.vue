<template>
    <div>
        <div class="default-card">
            <div class="w-100 px-40 pt-40">
                <SubTitle title="点餐设置"></SubTitle>
            </div>
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>
        </div>

        <BaseSetting v-show="activeIndex === 0"></BaseSetting>
        <OnlineOrderSetting v-show="activeIndex === 1"></OnlineOrderSetting>
        <SelfTakeaway v-show="activeIndex === 2"></SelfTakeaway>
    </div>
</template>
<script>
import BaseSetting from "./components/baseSetting.vue";
import OnlineOrderSetting from "./components/onlineOrderSetting.vue"
import SelfTakeaway from "./components/selfTakeaway.vue"
export default {
    components: {
        BaseSetting,
        OnlineOrderSetting,
        SelfTakeaway
    },
    data() {
        return {
            tabArr: [
                { text: '基础设置' },
                { text: '线上点餐设置' },
                { text: '自营外卖设置' },
            ],
            activeIndex: 0
        };
    },
}


</script>