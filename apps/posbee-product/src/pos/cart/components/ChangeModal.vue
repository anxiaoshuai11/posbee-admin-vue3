<template>
    <Modal v-model="visible" :title="$t('notification')" :cancelBtn="cancelBtn">
        <template #content>
            <div class="text">{{ $t('itemsChangedConfirmation') }}</div>
        </template>
    </Modal>
</template>

<script>
export default {
    name: 'CartModal',
    data() {
        return {
            visible: false
        };
    },
    computed: {
        cancelBtn() {
            return {
                text: this.$t('view'),
                callback: this.cancelBtnFun
            };
        }
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
            this.$emit('confirm');
        }
    }
};
</script>

<style lang="scss" scoped>
.text {
    min-height: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 10px;
}

:deep(.u-button:last-child) {
    display: none;
}
</style>
