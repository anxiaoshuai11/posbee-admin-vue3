<template>
    <Modal :value="visible" :title="titles" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn" @close="cancelBtnFun" :showCancel="showCancel">
        <template #content>
            <div class="text" :style="{ paddingTop: paddingTop }">
                <slot>这是一段提示文字</slot>
            </div>
        </template>
    </Modal>
</template>

<script>
import { i18n } from '@/locale/index.js'
import Modal from '@/components/Modal/Modal.vue'

export default {
    components: { Modal },
    name: 'DialogDodal',
    props: {
        cancelBtnText: {
            type: String,
            default: () => i18n.global.t('cancel')
        },
        confirmBtnText: {
            type: String,
            default: () => i18n.global.t('confirm')
        },
        titles: {
            type: String,
            default: () => i18n.global.t('notification')
        },
        paddingTop: {
            type: String,
            default: '40px'
        },
        showCancel: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        cancelBtn() {
            return {
                text: this.cancelBtnText,
                callback: this.cancelBtnFun
            };
        },
        confirmBtn() {
            return {
                text: this.confirmBtnText,
                callback: () => {
                    this.cancelBtnFun;
                    this.$emit('confirm');
                }
            };
        }
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
            this.$emit('close');
        }
    }
};
</script>

<style lang="scss" scoped>
.text {
    color: #333333;
    font-size: 16px;
    font-weight: 400;
    line-height: 20px;
    text-align: center;
}
</style>
