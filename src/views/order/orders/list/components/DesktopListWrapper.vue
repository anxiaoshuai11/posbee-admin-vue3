<template>
    <div>
        <ListTableDesktop v-bind="$attrs" v-on="$listeners" :key="tableKey" />
    </div>
</template>

<script>
import ListTableDesktop from './ListTableDesktop.vue';
export default {
    name: 'DesktopListWrapper',
    components: { ListTableDesktop },
    data() {
        return {
            tableKey: 0
        };
    },
    created() {
        this.$bus.$on('refreshTable', this.handleRefresh);
    },
    beforeDestroy() {
        this.$bus.$off('refreshTable', this.handleRefresh);
    },
    methods: {
        handleRefresh() {
            this.tableKey += 1;
        }
    }
};
</script>
