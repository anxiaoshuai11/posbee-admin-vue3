<template>
  <b-modal ref="customerModal" id="customer-modal" title="BootstrapVue">
    <p class="my-4">Hello from modal!</p>
  </b-modal>
</template>

<script>
  import {
    BModal
  } from 'bootstrap-vue'
  export default {
    components: {
      BModal
    },
    props: {
      value: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {

      }
    },
    watch: {
      value(newVal) {
        if (newVal) {
          this.$refs['customerModal'].show()
        }else {
          this.$emit('input', newVal)
          this.$refs['customerModal'].hide()
        }
      }
    },
    methods: {

    }
  }

</script>

<style>

</style>
