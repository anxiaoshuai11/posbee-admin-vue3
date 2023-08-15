<template>
    <div>
        <div class="w-100">
                <SubTitle :title="$t('orderSet')"></SubTitle>
            </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" ></Tab>
        </div>

        <!-- 基础设置 -->
        <OrderBaseSet v-show="activeIndex === 0"></OrderBaseSet>
        <!-- 线上点餐设置 -->
        <OnlineSet v-show="activeIndex === 1"></OnlineSet>
        <!-- 外卖设置 -->
        <SelfTakeaway v-show="activeIndex === 2"></SelfTakeaway>
    </div>
</template>
<script>
import OrderBaseSet from "./components/OrderBaseSet.vue";
import OnlineSet from "./components/OnlineSet.vue"
import SelfTakeaway from "./components/SelfTakeaway"
export default {
    components: {
        OrderBaseSet,
        OnlineSet,
        SelfTakeaway
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('baseSetting') },
                { text: this.$t('onlineOrderSet') },
                { text: this.$t('takeWaySetting') },
            ],
            activeIndex: 0
        };
    },
    created(){
        this.activeIndex = this.$route.params?.tabIndex
    }
}


</script>
