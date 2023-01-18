<template>
  <Modal
    v-model="visible"
    title="修改名称"
    noCloseOnBackdrop
    size="md"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer
      ref="nameRules"
      tag="form"
    >
      <b-form>
        <b-row class="mb-20">
          <b-col lg="12" md="12" sm="12">
            <b-form-group label="名称">
              <validation-provider
                #default="{ errors }"
                name="名称"
                rules="required"
              >
                <AppendInput type="text" rules="required|name" placeholder="名称" isForm v-model="name" :class="['w-100']" :appendVal="appendVal"></AppendInput>
              </validation-provider>
            </b-form-group>
          </b-col>
        </b-row>
      </b-form>
    </validation-observer>
  </Modal>
</template>

<script>
  import {required, email} from '@validations'

  export default {
    data() {
      return {
        visible: true,
        name: ''
      }
    },
    computed: {
      appendVal() {
        return `${this.name.length}/40`
      }
    },
    created() {
      this.$extend('name', {
          validate(value) {
            return value.length < 5
          },
          message: '最多40个字'
      })
    },
    methods: {
      submitFun() {
        this.$refs['nameRules'].validate().then(success => {
          console.log("==校验-===", success)
          if (success) {

          } else {

          }
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
