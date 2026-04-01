<template>
    <Modal v-model="visible" :title="$t('notification')">
        <template #content>
            <div class="container">
                <div class="title">{{ $t('menuItem.unavailableDuringTimePeriod') }}</div>
                <div class="scroll-container">
                    <div v-for="(item, index) in list" :key="index">
                        {{ item.name }}
                    </div>
                </div>
            </div>
        </template>
        <template #footer>
            <button class="base cancelBtn" @click="close">{{ $t('gotIt') }}</button>
        </template>
    </Modal>
</template>
<script>
export default {
    name: 'NonSaleTimeModal',
    props: {
        list: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false
        };
    },
    methods: {
        open() {
            this.visible = true;
        },
        close() {
            this.visible = false;
            this.$emit('confirm');
        }
    }
};
</script>
<style scoped lang="scss">
.container {
    height: inherit;
    line-height: 35px;
    padding: 20px;
}
.title {
    font-size: 14px;
}
.base {
    min-width: 100px;
    width: fit-content;
    padding: 0 20px;
    height: 41px;
    display: flex;
    align-items: center;
    justify-content: center;
    font: var(--normal-font);
    font-size: 15px;
    line-height: 21px;
    border-radius: 19px;
    white-space: nowrap;
}
.cancelBtn {
    color: #333333;
    border: 1px solid #cccccc;
    margin: 0;
    font-weight: bold;
}
.scroll-container {
    max-height: 200px;
    overflow-y: auto;
    font-weight: 600;
}
</style>
