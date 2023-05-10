<template>
  <b-modal
    :id="id"
    v-model="visible"
    :no-close-on-backdrop="noCloseOnBackdrop"
    centered
    :size="size"
  >
    <template v-slot:modal-header>
      <div class="d-flex w-100 justify-content-between align-items-center">
        <div class="font-weight-bolder color333">
          {{ modalTitle }}
        </div>
        <img
          class="close-btn"
          src="../../assets/image/modal/icon-close.svg"
          alt=""
          @click="cancelBtn"
        >
      </div>
    </template>
    <div
      v-if="modalType === 'confirm'"
      class="mt-8 mb-28"
    >
      {{ content }}
    </div>
    <slot v-if="modalType !== 'confirm'" />
    <!--footer插槽-->
    <template v-slot:modal-footer>
      <slot name="footer"></slot>
      <div v-if="modalType === 'confirm' && !$slots.footer">
        <!--取消-->
        <b-button
          class="resetBtn ws-noWrp cancel-btn mr-20"
          variant="outline-primary"
          @click="cancelBtn"
        >{{ $t('cancel') }}
        </b-button>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="primary"
          class="ws-noWrp"
          @click="$emit('confirm', hideModal)"
        >{{ $t('confirmBtn') }}
        </b-button>
      </div>
      <div v-if="modalType === 'default' && !$slots.footer">
        <!--关闭-->
        <b-button
          v-if="showCancelBtn"
          class="resetBtn ws-noWrp cancel-btn mr-20"
          variant="outline-primary"
          @click="$emit('cancel')"
        >{{ cancelText ||  $t('closeBtn') }}
        </b-button>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="primary"
          class="ws-noWrp pl-32 pr-32"
          @click="$emit('confirm', hideModal)"
        >{{ confirmText || $t('save') }}
        </b-button>
      </div>
    </template>
  </b-modal>
</template>

<script>

export default {
  props: {
    title: {
      type: String,
      default: () => {},
    },
    id: {
      type: String,
      default: '',
    },
    // 是否是确认弹窗：confirm/detail
    modalType: {
      type: String,
      default: 'default',
    },
    content: {
      type: String,
      default: '',
    },
    // 通过单击背景禁用关闭模式的功能
    noCloseOnBackdrop: {
      type: Boolean,
      default: true,
    },
    // modal的尺寸
    size: {
      type: String,
      default: 'lg',
    },
    // 确认按钮的文案
    confirmText: {
      type: String,
      default: '',
    },
    cancelText: {
      type: String,
      default: '',
    },
    value: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      visible: false,
    }
  },
  computed: {
    modalTitle() {
      if (this.title) {
        return this.title
      }
      if (this.modalType === 'confirm') {
        // 确认提示
        return this.$t('confirmTitle')
      }
      return ''
    },
    showCancelBtn() {
      const { modalType } = this
      if (modalType === 'default' || modalType === 'detail') {
        return true
      }
      return false
    }
  },
  watch: {
    value: {
      handler(newVal) {
        this.visible = newVal
      },
      immediate: true,
    },
    visible(newVal) {
      this.$emit('visibleChange', newVal)
      this.$emit('input', newVal)
    },
  },
  mounted() {
    console.log("====sdfdsfsdf", this.$slots)
  },
  methods: {
    cancelBtn() {
      this.$emit('cancel')
      this.visible = false
    },
    hideModal() {
      this.visible = false
    }
  },
}

</script>

<style lang="scss">
  .close-btn{
    width: 2rem;
    height: 2rem;
    cursor: pointer;
  }
/*  @media (min-width: 992px) {
    .modal-dialog {
      max-width: 1000px;
    }
  }*/
</style>
