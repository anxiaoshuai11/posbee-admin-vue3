<template>
    <div>
        <div class="default-card pt-1"><Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab></div>
        <OnlineOrderBaseSet v-show="activeIndex === 0"></OnlineOrderBaseSet>
        <SMSSetting v-show="activeIndex === 1"></SMSSetting>
    </div>
</template>
<script>
import OnlineOrderBaseSet from "./onlineOrderBaseSet.vue"
import SMSSetting from "./smsSet.vue"
export default{
    components:{
        OnlineOrderBaseSet,
        SMSSetting
    },
    data() {
        return {
            tabArr: [
                { text: '基础设置'},
                { text: '点餐SMS设置'},
            ],
            activeIndex: 0
        };
    },
}
</script>