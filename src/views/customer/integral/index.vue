<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('pointsDetails')"></SubTitle>
        </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>
        </div>

        <PointDetail v-if="activeIndex === 0"></PointDetail>
        <PointAddAndReduce v-if="activeIndex === 1"></PointAddAndReduce>
    </div>
</template>
<script>
import PointDetail from './points-detail/index.vue';
import PointRuleSetting from './points-setting/index.vue';
import PointAddAndReduce from './increase-decrease/index.vue';
export default {
    components: {
        PointDetail,
        PointRuleSetting,
        PointAddAndReduce
    },
    data() {
        return {
            tabArr: [{ text: this.$t('integrateDetail') }, { text: this.$t('pointAddAndReduce') }],
            activeIndex: 0
        };
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex;
    }
};
</script>
