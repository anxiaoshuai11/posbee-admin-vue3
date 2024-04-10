<template>
    <div class="lunch-hour">
        <Table></Table>
    </div>
</template>

<script>
import Table from "./components/Table.vue";
import Ripple from 'vue-ripple-directive'
import { VBToggle } from 'bootstrap-vue'
import { mapState } from 'vuex'

export default {
    components: {
        Table,
    },
    directives: {
        'b-toggle': VBToggle,
        Ripple,
    },
    props: {},
    data() {
        return {
        };
    },
    computed: {
        ...mapState('mealList', ['mealList']),
    },
    created() {
        this.$store.commit('mealList/SET_DELETE_TYPE', 1)
        this.$store.dispatch('menuList/getMenuSetDetail')
    },
};
</script>

<style scoped lang="scss">
.lunch-hour {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }

    &-empty-area {
        width: 220px;
        height: fit-content;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
    }
}
.custom-button:hover {
    svg {
        stroke: #6b5aff;
    }
}
</style>
