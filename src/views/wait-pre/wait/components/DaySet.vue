<template>
  <div>
    <div class="color333">每天</div>
    <el-time-picker
      v-model="value1"
      value-format="hh:mm AM/PM"
      :picker-options="{
        format: 'hh:mm A'
      }"
      placeholder="任意时间点">
    </el-time-picker>
  </div>
</template>

<script>

  export default {
    data() {
      return{
        value1: ''
      }
    }
  }

</script>

<style>

</style>
