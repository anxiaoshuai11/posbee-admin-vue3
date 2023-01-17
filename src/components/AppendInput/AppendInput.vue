<template>
  <b-input-group
    :append="appendVal"
    :class="classStr"
  >
    <b-form-input type="number" v-model="inputVal" :placeholder="placeholder"/>
  </b-input-group>
</template>

<script>

  export default {
    props: {
      value: {
        type: String,
        default: ''
      },
      appendVal: {
        type: String,
        default: '分钟'
      },
      classArr: {
        type: Array,
        default: () => {}
      },
      placeholder: {
        type: String,
        default: '时长'
      }
    },
    data() {
      return {
        inputVal: ''
      }
    },
    computed: {
      classStr() {
        if(this.classArr?.length) {
          let str = ''
          this.classArr.map(item => {
            str = str + item
          })
          return str
        }
        return 'input-group-merge w-112'
      }
    },
    watch: {
      inputVal(newVal) {
        this.$emit('input', newVal)
      },
      value: {
        handler(newVal) {
          this.inputVal = newVal
        },
        immediate: true
      }
    }
  }

</script>

<style lang="scss" scoped>
  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
