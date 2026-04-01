<template>
    <Modal v-model="isLoginTimeout" :title="$t('notification')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template #content>
            <div class="text">
                {{ $t('loginTimeoutText') }}
            </div>
        </template>
    </Modal>
</template>

<script>
import { useMainStore } from '@/store';
import Modal from '@/components/Modal/Modal.vue';

export default {
    components: { Modal },
    data() {
        return {};
    },
    computed: {
        isLoginTimeout: {
            get() {
                return useMainStore().isLoginTimeout;
            },
            set(value) {
                this.setIsLoginTimeout(value);
            }
        },
        cancelBtn() {
            return {
                text: this.$t('cancel'),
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
        resetUser(...args) { return useMainStore().resetUser(...args); },
        setIsLoginTimeout(...args) { return useMainStore().setIsLoginTimeout(...args); },
        cancelBtnFun() {
            this.resetUser();
            this.setIsLoginTimeout(false);
        },
        confirmBtnFun() {
            this.resetUser();
            this.setIsLoginTimeout(false);
            this.$router.push('/pos/login/index');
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
    padding: 50px 25px;
    box-sizing: border-box;
}
</style>
