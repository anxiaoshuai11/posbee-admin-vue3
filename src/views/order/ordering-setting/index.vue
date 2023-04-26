<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40">
            <SubTitle title="点餐设置"></SubTitle>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>
        
        <BaseSetting v-show="activeIndex === 0"></BaseSetting>
    </div>
</template>
<script>
import BaseSetting from "./components/baseSetting.vue";
export default{
    components:{
        BaseSetting
    },
    data() {
        return {
            tabArr: [
                { text: '基础设置'},
                { text: '线上点餐设置'},
                { text: '自营外卖设置'},
            ],
            activeIndex: 0
        };
    },
}


</script>