<template>
    <!--您选择了“完全替换”-->
    <Modal v-model="visible" :title="$t('tips')" size="lg" :cancelText="$t('cancel')" :confirmText="$t('import')" @confirm="$emit('confirm')" @cancel="$emit('cancel')">
        <b-row class="d-flex justify-content-center py-40">
            <b-col lg="9" md="12" sm="12">
                <div class="font-weight-bolder font-medium-2">{{ $t('completeReplaceNameYouSelected') }}</div>
                <div class="mt-20 text-danger">{{ $t('selectedReplaceTips') }}</div>
            </b-col>
        </b-row>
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

<style lang="scss" scoped>
.prompt {
    border-radius: 4px;
    background-color: #fff3f3;
}
</style>
