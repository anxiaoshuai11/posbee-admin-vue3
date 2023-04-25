<template>
  <div class="default-card mt-12 p-40">
    <div class="color333 font-weight-bolder font-medium-4 mb-24">价格&税</div>
    <b-form-group>
      <b-form-radio-group
        v-model="radioValue"
        :options="options"
        class="demo-inline-spacing"
        name="radio-inline"
      />
    </b-form-group>
  </div>
</template>

<script>

  export default {
    data() {
      this.options = [
        { text: '单规格价格', value: 1 },
        { text: '多规格价格', value: 2 },
        { text: '指定时间价格', value: 3 },
      ]
      return {
        radioValue: 1
      }
    }
  }

</script>

<style>

</style>
