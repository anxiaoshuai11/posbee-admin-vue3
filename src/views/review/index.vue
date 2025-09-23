<template>
    <div>
        <div class="d-flex justify-content-between align-items-center" style="min-height: 38px">
            <span class="title">{{ $t('review') }}</span>
            <div v-if="activeIndex === 1">
                <b-button class="resetBtn cancel-btn mr-20" variant="outline-primary" @click="cancelBtn">{{ $t('cancel') }}</b-button>
                <SubmitButton variant="primary" :disabled="!hasDataChanged" :loading="submitLoading" @click="$refs.reviewSetting.submitBtn()"></SubmitButton>
            </div>
        </div>
        <div class="default-card mt-8">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>
            <ReviewList v-show="activeIndex === 0"></ReviewList>
            <ReviewSetting v-show="activeIndex === 1" ref="reviewSetting" :submitLoading.sync="submitLoading"></ReviewSetting>
        </div>
    </div>
</template>
<script>
import ReviewList from './reviewList/index.vue';
import ReviewSetting from './reviewSetting/index.vue';
export default {
    components: {
        ReviewList,
        ReviewSetting
    },
    data() {
        return {
            tabArr: [{ text: this.$t('reviewList') }, { text: this.$t('reviewSetting') }],
            activeIndex: 0,
            submitLoading: false
        };
    },
    computed: {
        // 获取子组件的数据变化状态
        hasDataChanged() {
            return this.$refs.reviewSetting?.getHasDataChanged() || false;
        }
    },
    created() {
        this.activeIndex = Number(this.$route.query.tab || 0);
    },
    methods: {
        cancelBtn() {
            return this.$refs.reviewSetting?.merchantReviewConfigDetail();
        }
    }
};
</script>
<style scoped lang="scss">
.title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    color: #333333;
}
</style>
