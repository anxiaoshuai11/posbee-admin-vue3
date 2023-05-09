<template>
  <div class="default-card p-40 mt-12">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">打印相关</div>
    <div class="mt-40">后厨打印机：选择选项后，该口味加料库将会在以下的打印机票据中打印出对应口味加料库</div>
    <b-form-checkbox
      class="mt-20"
      v-model="print"
      v-for="(item, index) in printOptions"
      :key="index"
      :value="item.value"
      @change="checkChangeFun"
    >
      {{item.text}}
    </b-form-checkbox>
  </div>
</template>

<script>
  export default {
    data() {
      this.printOptions = [
        {text: '选项1', value: 1},
        {text: '选项1', value: 2},
        {text: '选项1', value: 3},
        {text: '无需打印', value: 4},
      ]
      return {
        print: []
      }
    },
    methods: {
      resetData() {
        Object.assign(this.$data, this.$options.data())
      },
      checkChangeFun(val) {
        if(val[val.length - 1] === 4){
          this.print = [4]
        }else {
          this.print = val.filter(item => item !== 4)
        }
      }
    }
  }

</script>

<style>

</style>
