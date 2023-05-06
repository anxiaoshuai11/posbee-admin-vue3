<template>
  <b-button
    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
    :variant="variant"
    @click="handleClick"
    :disabled="loading"
  >
    <b-spinner v-show="loading" class="mr-12" small/>
    <span v-if="!$slots.default">{{btnText}}</span>
    <slot></slot>
  </b-button>
</template>

<script>

  export default {
    props: {
      variant: {
        type: String,
        default: 'primary'
      },
      text: {
        type: String,
        default: '保存'
      },
      loading: {
        type: Boolean,
        default: false
      }
    },
    computed: {
      btnText() {
        if(this.loading){
          return '提交中...'
        }
        return this.text
      }
    },
    methods: {
      handleClick() {
        if(this.loading) {
          return
        }
        this.$emit('click')
      }
    }
  }

</script>

<style>

</style>
