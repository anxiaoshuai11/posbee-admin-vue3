<template>
  <b-card>
    <b-tabs pills>
      <b-tab active @click="customerVisible = true">
        <template #title>
          <feather-icon icon="UserIcon" size="16" class="mr-0 mr-sm-50" />
          <span class="d-none d-sm-inline">Customer</span>
        </template>
      </b-tab>
      <el-tag
        class="mr-1 mb-1"
        size="small"
        v-for="(tag, index) in showCustomer"
        :key="tag.userId"
        closable
        @close="deleteTagFun(index)"
        type="info">
        {{tag.username}}
      </el-tag>
    </b-tabs>
    <b-form class="mt-1">
      <validation-provider
        #default="{ errors }"
        name="Content"
        vid="content"
        rules="required"
      >
        <b-form-group>
          <b-form-textarea
            v-model="form.content"
            :class="errors.length > 0 ? 'is-invalid' : null"
            placeholder="Please enter the content"
            rows="5"
          />
          <small class="text-danger">{{ errors[0] }}</small>
        </b-form-group>
      </validation-provider>
    </b-form>
    <b-button
      type="submit"
      variant="primary"
      :disabled="sendBtnDisable"
      class="mb-1 mb-sm-0 mr-0 mr-sm-1"
      :block="$store.getters['app/currentBreakPoint'] === 'xs'"
      @click="sendBtn"
    >
      Send
    </b-button>
    <CustomerModel
      v-model="customerVisible"
      :newCheckArr="newCheckArr"
      @ok="customerChange"
    />
  </b-card>
</template>

<script>
  import {
    BTab,
    BTabs,
    BCard,
    BAlert,
    BLink,
    BFormTextarea,
    BFormGroup,
    BFormInput,
    BForm,
    BButton,
  } from 'bootstrap-vue'
  import { ValidationProvider, ValidationObserver } from 'vee-validate'
  import CustomerModel from './components/CustomerModel'
  import {mapState, mapActions} from 'vuex'

  export default {
    components: {
      BTab,
      BTabs,
      BCard,
      BAlert,
      BLink,
      BFormTextarea,
      BFormGroup,
      BFormInput,
      BForm,
      ValidationProvider,
      BButton,
      CustomerModel,
    },
    data() {
      return{
        form: {
          content: ''
        },
        //选择顾客的弹窗
        customerVisible: false,
        //显示选中的顾客
        showCustomer: []
      }
    },
    computed: {
      ...mapState('user', ['userInfo', 'allCustomerObj']),
      allCustomer() {
        return this.allCustomerObj.records || []
      },
      newCheckArr() {
        return this.showCustomer.map(item => {
          return item.userId
        })
      },
      sendBtnDisable() {
        const {form, showCustomer} = this
        return !(form.content && showCustomer.length)
      }
    },
    methods: {
      ...mapActions('user', ['batchSend']),
      //选择的顾客发生了改变
      customerChange(val) {
        this.showCustomer = []
        //根据userId获取完全的用户信息
        val.map(item => {
          let obj = this.allCustomer.find(user => item === user.userId)
          if (obj?.userId) {
            this.showCustomer.push(obj)
          }
        })
      },
      //删除客户
      deleteTagFun(index) {
        this.showCustomer.splice(index, 1)
      },
      sendBtn(){
        let params = {
          content: this.form.content,
          merchantId: this.userInfo.merchantId,
          userIdList: this.newCheckArr
        }
        this.batchSend(params).then(() => {
          this.$router.go(-1)
          this.$message.success()
        })
      }
    }
  }

</script>

<style>

</style>
