<template>
    <Modal v-model="visible" :title="$t('notification')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template #content>
            <div class="text">
                {{ $t(invalidTimeText) }}
            </div>
        </template>
    </Modal>
</template>

<script>
import { useMainStore } from '@/store';
import Modal from '@/components/Modal/Modal.vue';

export default {
    name: 'CartModal',
    components: {
        Modal
    },
    props: {
        //是否是支付页面
        isPayPage: {
            type: Boolean,
            default: false
        },
        payOrderMode: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        orderMode() { return useMainStore().orderMode; },
        invalidTimeText() {
            let mode = this.isPayPage ? this.payOrderMode : this.orderMode;
            return mode === 2 ? 'invalidEstimatedDeliveryTime' : 'invalidEstimatedPickupTime';
        },
        cancelBtn() {
            return {
                text: this.$t('gotIt'),
                callback: () => {
                    this.cancelBtnFun();
                    this.$emit('cancel');
                }
            };
        },
        confirmBtn() {
            return {
                text: this.$t('modifyTime'),
                callback: () => {
                    this.cancelBtnFun();
                    this.$emit('confirm');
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
    min-height: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
}
</style>
