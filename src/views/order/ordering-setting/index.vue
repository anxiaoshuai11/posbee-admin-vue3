<template>
    <div>
        <div class="default-card">
            <div class="w-100 px-40 pt-40">
                <SubTitle title="点餐设置"></SubTitle>
            </div>
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>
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
                { text: '基础设置' },
                { text: '线上点餐设置' },
                { text: '自营外卖设置' },
            ],
            activeIndex: 0
        };
    },
    created(){
        this.activeIndex = this.$route.params?.tabIndex
    }
}


</script>
