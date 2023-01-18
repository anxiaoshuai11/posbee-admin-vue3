<template>
  <div>
    <div :class="" class="position-relative" v-if="isForm">
      <validation-provider
        #default="{ errors }"
        name="名称"
        :rules="rules"
      >
        <b-form-input
          style="padding-right: 4.2rem"
          :type="type"
          v-model="inputVal"
          :state="errors.length > 0 ? false:null"
          :placeholder="placeholder"/>
        <small class="text-danger">{{ errors[0] }}</small>
        <div class="append d-flex justify-content-center align-items-center" v-if="!errors[0]">{{appendVal}}</div>
      </validation-provider>
    </div>
    <b-input-group
      v-if="!isForm"
      :append="appendVal"
      :class="classStr"
    >
      <b-form-input :type="type" v-model="inputVal" :placeholder="placeholder"/>
    </b-input-group>
  </div>
</template>

<script>
  import {required, email} from '@validations'
  export default {
    props: {
      value: {
        type: String,
        default: ''
      },
      type: {
        type: String,
        default: 'number'
      },
      appendVal: {
        type: String,
        default: '分钟'
      },
      classArr: {
        type: Array,
        default: () => {
        }
      },
      placeholder: {
        type: String,
        default: '时长'
      },
      //是否是表单校验
      isForm: {
        type: Boolean,
        default: false
      },
      //输入框的规则
      rules: {
        type: String,
        default: 'required'
      }
    },
    data() {
      return {
        inputVal: ''
      }
    },
    computed: {
      classStr() {
        if (this.classArr?.length) {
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
  .append {
    width: 4.2rem;
    /*height: 100%;*/
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
  }

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
