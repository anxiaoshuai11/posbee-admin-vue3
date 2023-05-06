<template>
  <b-modal :id="id" v-model="visible" :no-close-on-backdrop="noCloseOnBackdrop" centered :size="size">
    <template v-slot:modal-header>
      <div class="d-flex w-100 justify-content-between align-items-center">
        <div class="font-weight-bolder color333">
          {{ modalTitle }}
        </div>
        <img class="close-btn" src="../../assets/image/modal/icon-close.svg" alt="" @click="cancelBtn">
      </div>
    </template>
    <div v-if="modalType === 'confirm'" class="mt-28 mb-28" :class="{ colorFF3A3A: colorFF3A3A }">
      {{ content }}
    </div>
    <slot v-if="modalType !== 'confirm'" />
    <template v-slot:modal-footer>
      <div v-if="modalType === 'confirm'">
        <!--取消-->
        <b-button class="resetBtn w-94 cancel-btn mr-20" variant="outline-primary" @click="cancelBtn">{{ $t('cancel') }}
        </b-button>
        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="$emit('confirm')">{{
          $t('confirmBtn') }}
        </b-button>
      </div>
      <div>
        <!--关闭-->
        <b-button v-if="showCancelBtn" class="resetBtn w-94 cancel-btn mr-20" variant="outline-primary"
          @click="$emit('cancel')">{{ $t('closeBtn') }}
        </b-button>
        <b-button v-if="modalType === 'default'" v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary"
          class="ws-noWrp pl-32 pr-32" @click="$emit('confirm')">{{ confirmText || $t('save') }}
        </b-button>
      </div>
      <!-- 只有确定按钮 -->
      <div v-if="modalType === 'onlyOK'">
        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="ws-noWrp pl-32 pr-32"
          @click="$emit('confirm')">{{ confirmText }}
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
      default: () => { },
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
      default: false,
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
    value: {
      type: Boolean,
      default: false,
    },
    // 红色字体
    colorFF3A3A: {
      type: Boolean,
      default: false,
    }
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
    },
  },
  watch: {
    value: {
      handler(newVal) {
        this.visible = newVal
      },
      immediate: true,
    },
    visible(newVal) {
      this.$emit('input', newVal)
    },
    colorFF3A3A: {
      handler(newVal) {
        this.colorFF3A3A = newVal
      },
      immediate: true,
    },
  },
  methods: {
    cancelBtn() {
      this.$emit('cancel')
      this.visible = false
    },
  },
}

</script>

<style lang="scss">
.close-btn {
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
