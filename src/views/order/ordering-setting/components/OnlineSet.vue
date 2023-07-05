<template>
    <div>
        <div class="default-card pt-1"><Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab></div>
        <!-- 线上点餐 基础设置 -->
        <OnlineBaseSet v-show="activeIndex === 0"></OnlineBaseSet>
        <!-- 线上点餐 SMS设置 -->
        <SMSSetting v-show="activeIndex === 1"></SMSSetting>
    </div>
</template>
<script>
import OnlineBaseSet from "./OnlineBaseSet.vue"
import SMSSetting from "./SMS.vue"
export default{
    components:{
        OnlineBaseSet,
        SMSSetting
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('baseSetting')},
                { text: this.$t('onlineSMSSetting')},
            ],
            activeIndex: 0
        };
    },
}
</script>