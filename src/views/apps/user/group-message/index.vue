<template>
  <b-card>
    <b-tabs pills>
      <b-tab active @click="selectCustomerBtn">
        <template #title>
          <feather-icon icon="UserIcon" size="16" class="mr-0 mr-sm-50" />
          <span class="d-none d-sm-inline">Customer</span>
        </template>
      </b-tab>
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
      :disabled="!form.content"
      class="mb-1 mb-sm-0 mr-0 mr-sm-1"
      :block="$store.getters['app/currentBreakPoint'] === 'xs'"
    >
      Send
    </b-button>
    <CustomerModel v-model="customerVisible" />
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
      CustomerModel
    },
    data() {
      return{
        form: {
          content: ''
        },
        //选择顾客的弹窗
        customerVisible: false
      }
    },
    methods: {
      selectCustomerBtn() {
        this.customerVisible = true
      }
    }
  }

</script>

<style>

</style>
