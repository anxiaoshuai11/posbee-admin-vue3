<template>
    <div>
        <div class="default-card pt-1 pl-2">
            <TabButton :tabData.sync="tabArr" :activeIndex.sync="tabIndex" class="mt-2 mx-2" @change="changeTab" />
        </div>
        <!-- 线上点餐 基础设置 -->
        <OnlineBaseSet @getFunSwitch="(data) => $emit('getFunSwitch', data)" v-show="tabIndex === 0"></OnlineBaseSet>
        <!-- 线上点餐 SMS设置 -->
        <SMSSetting v-show="tabIndex === 1"></SMSSetting>
    </div>
</template>
<script>
import OnlineBaseSet from './OnlineBaseSet.vue';
import TabButton from '@/components/TabButtonBorder/TabButtonBorder.vue';
import SMSSetting from './SMS.vue';
export default {
    components: {
        OnlineBaseSet,
        SMSSetting,
        TabButton
    },
    data() {
        return {
            tabArr: [{ title: this.$t('baseSetting') }, { title: this.$t('onlineSMSSetting') }],
            tabIndex: 0
        };
    },
    methods: {
        changeTab(val) {
            this.tabIndex = val;
        }
    }
};
</script>
