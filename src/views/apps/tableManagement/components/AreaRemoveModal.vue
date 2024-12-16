<template>
    <Modal v-model="visible" :title="$t('delArea')" :cancel-text="$t('cancel')" :confirm-text="$t('confirmBtn')" size="md" @confirm="$emit('confirm', { name, description })" @cancel="visible = false">
        <span>{{ $t('confirmDelArea') }}</span>
    </Modal>
</template>

<script>
export default {
    data() {
        return {
            visible: false
        };
    }
};
</script>
