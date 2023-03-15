<template>
  <div>
    <div class="d-flex">
      <feather-icon icon="PhoneIcon" size="19" />
      <!--Customer Contacts-->
      <h4 class="mb-0 ml-50">{{$t('customerContacts')}}</h4>
    </div>

    <validation-observer ref="addForm" #default="{ invalid }">
      <b-form class="mt-1" @submit.prevent="addCustomerBatch">
        <b-row>
          <!-- Field: Mobile -->
          <b-col cols="12" md="12" lg="12">
            <validation-provider
              #default="{ errors }"
              :name="$t('customerContacts')"
              vid="customerContacts"
              rules="required"
            >
              <b-form-group>
                <b-form-textarea
                  v-model="form.mobiles"
                  :class="errors.length > 0 ? 'is-invalid' : null"
                  :placeholder="$t('customerEnterPlaceholder')"
                  rows="5"
                />
                <small class="text-danger">{{ errors[0] }}</small>
              </b-form-group>
            </validation-provider>
          </b-col>
        </b-row>

        <!-- Header: Personal Info -->
        <div class="d-flex mt-2">
          <feather-icon icon="TagIcon" size="19" />
          <!--Customer Tags-->
          <h4 class="mb-0 ml-50">{{$t('customerTags')}}</h4>
        </div>

        <b-row class="mt-1">
          <!-- Field: Mobile -->
          <b-col cols="12">
            <b-form-tags
              v-model="form.tags"
              input-id="tags-basic"
              class="mb-2"
              :placeholder="$t('addTag')"
            />
          </b-col>
        </b-row>
        <b-row class="mt-2">
          <b-col>
            <!--Save-->
            <b-button
              type="submit"
              variant="primary"
              :disabled="invalid"
              class="mb-1 mb-sm-0 mr-0 mr-sm-1"
              :block="$store.getters['app/currentBreakPoint'] === 'xs'"
            >
              {{$t('save')}}
            </b-button>
            <!--Reset-->
            <b-button
              variant="outline-secondary"
              :block="$store.getters['app/currentBreakPoint'] === 'xs'"
              @click="resetForm"
            >
              {{$t('reset')}}
            </b-button>
          </b-col>
        </b-row>
      </b-form>
    </validation-observer>
  </div>
</template>

<script>
import { addCustomerBatch } from '@/api/modules/customer'
import {
  BRow,
  BCol,
  BForm,
  BFormTextarea,
  BFormGroup,
  BFormInput,
  BFormTags,
  BFormRadio,
  BFormRadioGroup,
  BFormCheckboxGroup,
  BButton,
} from 'bootstrap-vue'
import { ValidationProvider, ValidationObserver } from 'vee-validate'
import { required, email } from '@validations'

import flatPickr from 'vue-flatpickr-component'
import { ref } from '@vue/composition-api'
import vSelect from 'vue-select'
import {mapState} from 'vuex'

export default {
  components: {
    BRow,
    BCol,
    BForm,
    BFormTags,
    BFormGroup,
    BFormTextarea,
    flatPickr,
    BFormRadio,
    BFormInput,
    vSelect,
    BFormRadioGroup,
    BFormCheckboxGroup,
    ValidationProvider,
    ValidationObserver,
    BButton,
  },
  data() {
    return {
      form: {
        mobiles: '',
        merchantId: this.$store.state.user.userInfo.merchantId,
        tags: [],
      },
    }
  },
  computed: {
    ...mapState('user',['userInfo'])
  },
  methods: {
    resetForm() {
      this.form = {
        mobiles: '',
        merchantId: this.$store.state.user.userInfo.merchantId,
        tags: [],
      }
    },
    addCustomerBatch() {
      this.$refs.addForm.validate().then((success) => {
        if (success) {
          const form = JSON.parse(JSON.stringify(this.form))
          form.mobiles = form.mobiles.split(',')
          addCustomerBatch({
            mobileList: form.mobiles,
            tagList: form.tags,
            //v1.0.1新增
            merchantId: this.userInfo.merchantId,
          }).then((res) => {
            this.$router.replace({ name: 'apps-users-list' })
          })
        }
      })
    },
  },
  // setup() {
  //   const userDataInfo = ref({
  //     dob: null,
  //     mobile: '+6595895857',
  //     website: 'https://rowboat.com/insititious/Angelo',
  //     language: 'French',
  //     gender: 'female',
  //     contactOptions: ['Email', 'Message'],
  //     addressLine1: 'A-65, Belvedere Streets',
  //     addressLine2: '',
  //     postcode: '',
  //     city: 'New York',
  //     state: '',
  //     country: '',
  //   })

  //   const languageOptions = [
  //     'English',
  //     'Spanish',
  //     'French',
  //     'Russian',
  //     'German',
  //     'Arabic',
  //     'Sanskrit',
  //   ]

  //   const genderOptions = [
  //     { text: 'Male', value: 'male' },
  //     { text: 'Female', value: 'female' },
  //   ]

  //   const contactOptionsOptions = ['Email', 'Message', 'Phone']

  //   return {
  //     userDataInfo,
  //     languageOptions,
  //     genderOptions,
  //     contactOptionsOptions,
  //   }
  // },
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
