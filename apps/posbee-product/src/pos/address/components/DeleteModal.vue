<template>
    <Modal v-model="visible" :title="$t('notification')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template slot="content">
            <div class="text">{{ $t('confirmDeleteAddress') }}</div>
        </template>
    </Modal>
</template>

<script>
export default {
    data() {
        return {
            visible: false,
            cancelBtn: {
                text: this.$t('cancel'),
                callback: this.cancelBtnFun
            },
            confirmBtn: {
                text: this.$t('confirm'),
                callback: () => {
                    this.$emit('confirm');
                    this.visible = false;
                }
            }
        };
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.text {
    color: #333333;
    font-size: 14px;
    font-weight: 400;
    line-height: 20px;
    text-align: center;
    padding-top: 40px;
}
</style>
