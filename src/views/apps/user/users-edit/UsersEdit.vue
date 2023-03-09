<template>
  <b-card>
    <div class="d-flex">
      <feather-icon icon="UserIcon" size="19" />
      <!--Customer Information-->
      <h4 class="mb-0 ml-50">{{$t('customerInformation')}}</h4>
    </div>

    <validation-observer ref="addForm" #default="{ invalid }">
      <b-form class="mt-1" @submit.prevent="updateCustomer">
        <b-row>
          <!-- Field: Mobile -->
          <b-col cols="12" md="6" lg="4">
            <validation-provider
              #default="{ errors }"
              :name="$t('userName')"
              vid="username"
              rules="required"
            >
              <!--Username-->
              <b-form-group :label="$t('userName')" label-for="username">
                <b-form-input
                  id="username"
                  v-model="form.username"
                  :class="errors.length > 0 ? 'is-invalid' : null"
                  :placeholder="$t('userName')"
                />
                <small class="text-danger">{{ errors[0] }}</small>
              </b-form-group>
            </validation-provider>
          </b-col>

          <!-- Field: Mobile -->
          <b-col cols="12" md="6" lg="4">
            <validation-provider
              #default="{ errors }"
              :name="$t('mobile')"
              vid="mobile"
              rules="required"
            >
              <b-form-group :label="$t('mobile')" label-for="mobile">
                <b-form-input
                  id="mobile"
                  v-model="form.mobile"
                  disabled
                  :class="errors.length > 0 ? 'is-invalid' : null"
                  :placeholder="$t('mobile')"
                />
                <small class="text-danger">{{ errors[0] }}</small>
              </b-form-group></validation-provider
            >
          </b-col>
          <!--Birth Date-->
          <b-col cols="12" md="6" lg="4">
            <b-form-group :label="$t('birthDate')" label-for="birth-date">
              <flat-pickr
                v-model="form.birthday"
                class="form-control"
                :config="{ dateFormat: 'Y-m-d' }"
                placeholder="YYYY-MM-DD"
              />
            </b-form-group>
          </b-col>

          <!-- Field: Contact Options -->
          <!--Gender-->
          <b-col cols="12" md="6" lg="4">
            <b-form-group
              :label="$t('gender')"
              label-for="gender-options"
              label-class="mb-1"
            >
              <div style="display: flex">
                <!--Male-->
                <b-form-radio
                  v-model="form.sex"
                  name="gender-radios"
                  :value="1"
                >
                  {{$t('male')}}
                </b-form-radio>
                <!--Female-->
                <b-form-radio
                  v-model="form.sex"
                  style="margin-left: 20px"
                  name="gender-radios"
                  :value="0"
                >
                  {{$t('female')}}
                </b-form-radio>
              </div>
            </b-form-group>
          </b-col>

          <b-col cols="12" md="6" lg="4">
            <b-form-group
              :label="$t('openSMS')"
              label-for="open-sms-options"
              label-class="mb-1"
            >
              <div style="display: flex">
                <b-form-radio
                  v-model="form.isOpenSms"
                  name="some-radios"
                  :value="1"
                >
                  {{$t('Yes')}}
                </b-form-radio>
                <b-form-radio
                  v-model="form.isOpenSms"
                  style="margin-left: 20px"
                  name="some-radios"
                  :value="0"
                >
                  {{$t('No')}}
                </b-form-radio>
              </div>
            </b-form-group>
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
              @click="getCustomerDetail"
            >
              {{$t('reset')}}
            </b-button>
          </b-col>
        </b-row>
      </b-form>
    </validation-observer>
  </b-card>
</template>

<script>
import { updateCustomer, getCustomerDetail } from '@/api/modules/customer'
import {
  BRow,
  BCol,
  BForm,
  BFormGroup,
  BCard,
  BFormInput,
  BFormTags,
  BFormRadio,
  BFormRadioGroup,
  BFormCheckboxGroup,
  BButton,
} from 'bootstrap-vue'
import { ValidationProvider, ValidationObserver } from 'vee-validate'
import { required, email } from '@validations'
import {mapState} from 'vuex'
import flatPickr from 'vue-flatpickr-component'
import { ref } from '@vue/composition-api'
import vSelect from 'vue-select'

export default {
  components: {
    BRow,
    BCol,
    BForm,
    BFormTags,
    BFormGroup,
    flatPickr,
    BFormRadio,
    BCard,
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
        username: '',
        isOpenSms: 1,
        merchantId: this.$store.state.user.userInfo.merchantId,
        mobile: '',
        birthday: '',
        sex: 1,
        tags: [],
      },
    }
  },
  computed: {
    ...mapState('user',['userInfo'])
  },
  mounted() {
    this.getCustomerDetail()
  },
  methods: {
    getCustomerDetail() {
      let params = {
        userId: this.$router.currentRoute.params.id,
        merchantId: this.userInfo.merchantId,
      }
      getCustomerDetail(params).then(
        (res) => {
          this.form.username = res.username
          this.form.mobile = res.mobile
          this.form.birthday = res.birthday
          this.form.sex = res.sex
          this.form.isOpenSms = res.smsOpen
          this.form.tags = res.posbeeUserTagList.map((x) => x.tag)
        }
      )
    },
    updateCustomer() {
      this.$refs.addForm.validate().then((success) => {
        if (success) {
          updateCustomer({
            birthday: this.form.birthday,
            isOpen: this.form.isOpenSms,
            userId: this.$router.currentRoute.params.id,
            userName: this.form.username,
            tags: this.form.tags.join(','),
            sex: this.form.sex,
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
