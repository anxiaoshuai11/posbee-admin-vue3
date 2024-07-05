<template>
    <div>
        <Merchant></Merchant>
        <Table></Table>
    </div>
</template>

<script>
import Merchant from './components/Merchant';
import Table from './components/Table';

export default {
    components: {
        Merchant,
        Table
    },
    mounted() {
        this.$bus.$on('underDevelopment', () => {
            this.$message.show({
                title: 'Info',
                //敬请期待
                text: this.$t('lookForward'),
                variant: 'info'
            });
        });
    },
    beforeDestroy() {
        this.$bus.$off('underDevelopment');
    }
};
</script>

<style lang="scss" scoped></style>
