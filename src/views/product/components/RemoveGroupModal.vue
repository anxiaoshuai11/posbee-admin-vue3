<template>
    <Modal v-model="visible" :title="$t('remove')" :cancel-text="$t('cancel')" :confirm-text="$t('confirmBtn')" size="md" @confirm="$emit('confirm', { name, description })" @cancel="visible = false">
        <span>{{ langReplace($t('sureRemoveGroup'), menuName) }}</span>
    </Modal>
</template>

<script>
export default {
    props: {
        menuName: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false
        };
    }
};
</script>
