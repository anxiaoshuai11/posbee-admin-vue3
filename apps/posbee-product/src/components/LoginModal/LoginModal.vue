<template>
    <Modal v-model="visible" :title="$t('notification')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template #content>
            <div class="text">{{ $t('featureRequiresLogin') }}</div>
        </template>
    </Modal>
</template>

<script>
export default {
    data() {
        return {
            visible: false
        };
    },
    computed: {
        cancelBtn() {
            return {
                text: this.$t('skipLogin'),
                callback: this.cancelBtnFun
            };
        },
        confirmBtn() {
            return {
                text: this.$t('login'),
                callback: this.confirmBtnFun
            };
        }
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
        },
        confirmBtnFun() {
            this.$router.push('/pos/login/index').then(() => {
                    this.visible = false;
                });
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
