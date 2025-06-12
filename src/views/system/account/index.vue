<template>
    <div>
        <TabButton :tab-data.sync="tabsArr" :activeIndex.sync="tabIndex" @change="changeTab" />
        <div v-show="tabIndex == 0"><Personal /></div>
        <MealAndBill v-show="tabIndex === 1" />
        <MessageInfo v-if="tabIndex === 2" />
    </div>
</template>

<script>
import TabButton from '@/components/TabButton/TabButton.vue';
import Personal from './personal/Personal.vue';
import MealAndBill from './meal-and-bill/MealAndBill.vue';
import MessageInfo from './message-info/MessageInfo.vue';

export default {
    components: {
        TabButton,
        Personal,
        MealAndBill,
        MessageInfo
    },
    data() {
        return {
            tabIndex: 0,
            tabsArr: [
                // 个人资料
                { title: this.$t('personalData') },
                // 套餐&账单
                { title: this.$t('packageAndBill') },
                // 消息通知
                { title: this.$t('messageNotice') }
            ]
        };
    },
    created() {
        this.tabIndex = this.$route.params?.tabIndex || 0;
    },
    methods: {
        changeTab(val) {
            this.tabIndex = val;
        }
    }
};
</script>

<style></style>
