<template>
    <Modal v-model="visible" :title="$t('notification')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template slot="content">
            <div class="text">
                <slot>{{ $t('selectAddressBeforeCheckout') }}</slot>
            </div>
        </template>
    </Modal>
</template>

<script>
import Modal from '@/components/Modal/Modal.vue';

export default {
    components: {
        Modal
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        cancelBtn() {
            return {
                text: this.$t('cancel'),
                callback: this.cancelBtnFun
            };
        },
        confirmBtn() {
            return {
                text: this.$t('select'),
                callback: () => {
                    this.$emit('confirm');
                    this.cancelBtnFun();
                }
            };
        }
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
