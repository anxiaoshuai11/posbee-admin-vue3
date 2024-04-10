<template>
    <div class="meal">
        <RecommendTable v-show="showRecommend"></RecommendTable>
        <Table v-show="!showRecommend"></Table>
    </div>
</template>

<script>
import Table from "./components/Table.vue";
import RecommendTable from "./components/RecommendTable.vue";
import { mapState } from 'vuex'

export default {
    components: {
        Table,
        RecommendTable,
    },
    data() {
        return {};
    },
    computed: {
        ...mapState('mealList', ['mealList']),
        ...mapState('menuList', ['groupType']),
        showRecommend() {
            return this.groupType === 2
        }
    },
    created() {
        this.$store.commit('mealList/SET_DELETE_TYPE', 1)
        this.$store.dispatch('menuList/getMenuSetDetail')
    },

    methods: {}
};
</script>

<style scoped lang="scss">
.meal {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-group-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }
}
.custom-button:hover {
    svg {
        stroke: #6b5aff;
    }
}
</style>
