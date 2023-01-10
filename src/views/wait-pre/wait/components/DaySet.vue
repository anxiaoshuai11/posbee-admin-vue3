<template>
  <div>
    <div class="color333">每天</div>
    <TimePicker v-model="time"></TimePicker>
  </div>
</template>

<script>
  import TimePicker from '@/components/TimePicker/TimePicker'
  export default {
    components: {
      TimePicker
    },
    data() {
      return{
        time: '',
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
