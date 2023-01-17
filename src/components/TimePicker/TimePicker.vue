<template>
  <div class="border-e6e6e6">
    <flat-picker
      v-model="timePicker"
      class="time-pickr"
      :config="pickerConfig"
    />
  </div>
</template>

<script>
  import flatPicker from 'vue-flatpickr-component'

  export default {
    components: {
      flatPicker
    },
    props: {
      value: {
        type: String,
        default: ''
      }
    },
    data() {
      this.pickerConfig = {
        enableTime: true,
        noCalendar: true,
        dateFormat: 'H:i',
        inline: true,
        static: true
      }
      return {
        timePicker: ''
      }
    },
    watch: {
      timePicker(newVal) {
        this.$emit('input', newVal)
      },
      value: {
        handler(newVal) {
          if (newVal) {
            this.timePicker = newVal
          }
        },
        immediate: true
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';

  .time-pickr {
    display: none;
  }

  ::v-deep {
    .flatpickr-input {
      display: none;
    }

    .flatpickr-calendar {
      box-shadow: none !important;
      -webkit-box-shadow: none !important;
      top: 0;
    }
    [dir] .flatpickr-calendar.hasTime .flatpickr-time {
      border-top: 1px solid #bfa !important;
    }
  }
</style>
