<template>
    <b-modal
        :id="id"
        v-model="visible"
        :no-close-on-backdrop="noCloseOnBackdrop"
        centered
        :size="size"
        :header-class="modalHeaderClass"
        :footer-class="modalFooterClass"
        :modal-class="modalClass"
        :body-class="modalBodyClass"
        :hide-footer="hideFooter"
        style="z-index: 9999"
    >
        <template v-slot:modal-header>
            <slot name="header"></slot>
            <div v-if="!$slots.header" class="d-flex w-100 justify-content-between align-items-center">
                <div class="font-weight-bolder color333">
                    {{ modalTitle }}
                </div>
                <img class="close-btn" src="../../assets/image/modal/icon-close.svg" alt="" @click="cancelBtn" />
            </div>
        </template>
        <div v-if="modalType === 'confirm'" class="mt-8 mb-28 text" v-html="content"></div>
        <slot v-if="modalType !== 'confirm'" />
        <!--footer插槽-->
        <template v-slot:modal-footer>
            <slot name="footer"></slot>
            <div v-if="modalType === 'confirm' && !$slots.footer" class="d-flex align-items-center">
                <!--取消-->
                <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="cancelBtn">{{ cancelText || $t('cancel') }}</b-button>
                <SubmitButton :loading="submitLoading" :text="confirmText || $t('confirmBtn')" @click="$emit('confirm', { hideModal, showSubmitLoading })" />
            </div>
            <div v-if="modalType === 'default' && !$slots.footer" class="d-flex align-items-center">
                <!--关闭-->
                <b-button v-if="showCancelBtn" class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="$emit('cancel')">{{ cancelText || $t('closeBtn') }}</b-button>
                <SubmitButton :loading="submitLoading" :text="confirmText || $t('save')" @click="$emit('confirm', { hideModal, showSubmitLoading })" />
            </div>
        </template>
    </b-modal>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: () => {}
        },
        id: {
            type: String,
            default: ''
        },
        // 是否是确认弹窗：confirm/detail
        modalType: {
            type: String,
            default: 'default'
        },
        content: {
            type: String,
            default: ''
        },
        // 通过单击背景禁用关闭模式的功能
        noCloseOnBackdrop: {
            type: Boolean,
            default: true
        },
        // modal的尺寸:sm\md\lg\xl
        size: {
            type: String,
            default: 'lg'
        },
        // 确认按钮的文案
        confirmText: {
            type: String,
            default: ''
        },
        cancelText: {
            type: String,
            default: ''
        },
        //modal对话框容器样式modal-class无实际意思,只是防止报错
        modalClass: {
            type: String,
            default: 'modal-class'
        },
        value: {
            type: Boolean,
            default: false
        },
        bodyClass: {
            type: String,
            default: ''
        },
        paddingZero: {
            type: Boolean,
            default: false
        },
        //隐藏弹窗底部的按钮,就是不现实footer
        hideFooter: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false,
            //提交时的loading
            submitLoading: false
        };
    },
    computed: {
        modalTitle() {
            if (this.title) {
                return this.title;
            }
            if (this.modalType === 'confirm') {
                // 确认提示
                return this.$t('confirmTitle');
            }
            return '';
        },
        showCancelBtn() {
            const { modalType } = this;
            if (modalType === 'default' || modalType === 'detail') {
                return true;
            }
            return false;
        },
        modalBodyClass() {
            return this.paddingZero ? 'p-0' : this.bodyClass;
        },
        modalHeaderClass() {
            return !this.modalType && this.$slots.header ? 'bg-fff' : '';
        },
        modalFooterClass() {
            return !this.modalType && this.$slots.footer ? 'border-none' : '';
        }
    },
    watch: {
        value: {
            handler(newVal) {
                this.visible = newVal;
            },
            immediate: true
        },
        visible(newVal) {
            this.submitLoading = false;
            this.$emit('visibleChange', newVal);
            this.$emit('input', newVal);
        }
    },
    methods: {
        cancelBtn() {
            this.$emit('cancel');
            this.visible = false;
        },
        hideModal() {
            this.visible = false;
        },
        showSubmitLoading(val) {
            this.submitLoading = val;
        }
    }
};
</script>

<style lang="scss">
.bg-fff {
    background-color: #ffffff !important;
}
.border-none {
    border: none !important;
}
.close-btn {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
}
/*  .modal-class{
        .modal-lg{
          max-width: 1200px !important;
        }
      }*/
/*.modal-class2 {
    .modal-lg {
        max-width: 1000px !important;
    }
}*/
.text {
    word-wrap: break-word;
    overflow-wrap: break-word;
}
</style>
