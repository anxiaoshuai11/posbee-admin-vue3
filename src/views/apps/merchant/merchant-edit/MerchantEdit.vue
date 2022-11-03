<template>
  <b-card>
    <validation-observer
      ref="addForm"
      #default="{ invalid }"
    >
      <b-media
        class="mb-2"
        style="align-items:center"
      >
        <template #aside>
          <b-avatar
            ref="previewEl"
            :src="form.logo"
            variant="light-primary"
            size="90px"
            rounded
          ><span
            v-if="!form.logo"
            style="font-size:24px"
          >logo</span>
          </b-avatar>
        </template>
        <div class="d-flex flex-wrap">
          <b-button
            variant="primary"
            @click="$refs.refInputEl.click()"
          >
            <input
              ref="refInputEl"
              type="file"
              class="d-none"
              @input="inputImageRenderer"
            >
            <span class="d-none d-sm-inline">Upload</span>
            <feather-icon
              icon="EditIcon"
              class="d-inline d-sm-none"
            />
          </b-button>
        </div>
      </b-media>

      <div class="d-flex">
        <feather-icon
          icon="UserIcon"
          size="19"
        />
        <h4 class="mb-0 ml-50">
          Merchant Information
        </h4>
      </div>
      <b-form
        class="mt-1"
        @submit.prevent="updateMerchant"
      >
        <b-row>
          <!-- Field: Mobile -->
          <b-col
            cols="12"
            md="6"
            lg="4"
          >
            <validation-provider
              #default="{ errors }"
              name="Merchant Name"
              vid="merchantName"
              rules="required"
            >
              <b-form-group
                label="MerchantName"
                label-for="merchantName"
              >
                <b-form-input
                  id="merchantName"
                  v-model="form.merchantName"
                  :class="errors.length > 0 ? 'is-invalid' : null"
                  placeholder="Merchant Name"
                />
                <small class="text-danger">{{ errors[0] }}</small>
              </b-form-group>
            </validation-provider>
          </b-col>

          <!-- Field: Mobile -->
          <b-col
            cols="12"
            md="6"
            lg="4"
          ><validation-provider
            #default="{ errors }"
            name="Contact Mobile"
            vid="contactMobile"
            rules="required"
          >
            <b-form-group
              label="ContactMobile"
              label-for="contactMobile"
            >
              <b-form-input
                id="contactMobile"
                v-model="form.contactMobile"
                :class="errors.length > 0 ? 'is-invalid' : null"
                placeholder="Contact Mobile"
              />
              <small class="text-danger">{{ errors[0] }}</small>
            </b-form-group></validation-provider>
          </b-col>

          <b-col
            cols="12"
            md="6"
            lg="4"
          ><validation-provider
            #default="{ errors }"
            name="Address"
            vid="address"
            rules="required"
          >
            <b-form-group
              label="Address"
              label-for="address"
            >
              <b-form-input
                id="address"
                v-model="form.address"
                :class="errors.length > 0 ? 'is-invalid' : null"
                placeholder="Address"
              />
              <small class="text-danger">{{ errors[0] }}</small>
            </b-form-group>
          </validation-provider>
          </b-col>

          <b-col
            cols="12"
            md="6"
            lg="4"
          >
            <b-form-group
              label="Timezone"
              label-for="timezone"
            >
              <b-form-select
                id="timezone"
                v-model="form.timeZone"
                :options="timezoneOptions"
              />
            </b-form-group>
          </b-col>

          <b-col
            cols="12"
            md="6"
            lg="4"
          >
            <b-form-group
              label="Tax"
              label-for="tax"
            >
              <b-input-group append="%">
                <b-form-input
                  id="tax"
                  v-model="form.tax"
                  placeholder="Tax"
                />
              </b-input-group>
            </b-form-group>
          </b-col>
          <b-col
            cols="12"
            md="6"
            lg="4"
          >
            <validation-provider
              #default="{ errors }"
              name="PlaceId"
              vid="placeId"
            >
              <b-form-group
                label="PlaceId"
                label-for="placeId"
              >
                <b-form-input
                  id="placeId"
                  v-model="form.placeId"
                  :class="errors.length > 0 ? 'is-invalid' : null"
                  placeholder="PlaceId"
                />
                <small class="text-danger">{{ errors[0] }}</small>
              </b-form-group>
            </validation-provider>
          </b-col>
        </b-row>

        <!-- Header: Personal Info -->
        <div class="d-flex mt-1">
          <feather-icon
            icon="ClockIcon"
            size="19"
          />
          <h4 class="mb-0 ml-50">
            Business Hours
          </h4>
        </div>
        <b-row>
          <b-col
            cols="12"
            lg="4"
            md="6"
            sm="12"
            class="mt-1"
          >
            <b-form-timepicker
              v-model="businessTimeItem.startTime"
              placeholder="Select a start time"
              locale="en"
            />
          </b-col>
          <b-col
            cols="12"
            lg="4"
            md="6"
            sm="12"
            class="mt-1"
          >
            <b-form-timepicker
              v-model="businessTimeItem.endTime"
              placeholder="Select a end time"
              locale="en"
            />
          </b-col>
          <b-col
            cols="12"
            lg="4"
            md="6"
            sm="12"
            class="mt-1"
          >
            <b-input-group>
              <b-form-select
                id="timezone"
                v-model="businessTimeItem.dayOfWeek"
                :options="weekDayOptions"
              />
              <b-input-group-append>
                <b-button
                  variant="primary"
                  :disabled="addFlag"
                  @click="addBusinessTime"
                >
                  Add
                </b-button>
              </b-input-group-append>
            </b-input-group>
          </b-col>
        </b-row>
        <!--高级设置-->
        <div class="d-flex align-items-center mt-2" @click="moreSettingsFun">
          <feather-icon class="more-settings" icon="SettingsIcon" size="19"/>
          <h4 class="mb-0 ml-50 more-settings">More Settings</h4>
          <feather-icon class="more-settings" :icon="settingsIconChange" size="19"/>
        </div>
        <b-row v-show="settingVisible">
          <b-col
            cols="12"
            lg="6"
            md="8"
            sm="14"
            class="mt-1"
          >
            <b-form-group
              label="Birthday Content"
              label-for="birthdayContent"
            >
              <b-input-group>
                <b-form-input
                  v-model="birContent"
                  placeholder="Content"
                />
                <b-input-group-append>
                  <b-button
                    variant="primary"
                    @click="saveBirContentBtn"
                    :disabled="!birContent"
                  >
                    Save
                  </b-button>
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
          </b-col>
        </b-row>
        <b-row v-show="settingVisible">
          <b-col
            cols="12"
            lg="6"
            md="8"
            sm="14"
          >
            <b-form-group
              label="Birthday Content Push"
              label-for="openPush"
            >
              <b-form-checkbox
                v-model="openPush"
                name="check-button"
                @change="openPushChangeFun"
                switch>
              </b-form-checkbox>
            </b-form-group>
          </b-col>
        </b-row>

        <b-row class="mt-1">
          <b-col
            cols="12"
            lg="8"
            md="12"
            sm="12"
          ><b-list-group>
            <b-list-group-item
              v-for="(item,index) in form.businessTime"
              :key="index"
              class="d-flex justify-content-between align-items-center"
            >
              <span>{{ item.dayOfWeek }} {{ item.startTime }} - {{ item.endTime }}</span>
              <span
                class=""
                style="cursor:pointer"
                @click="removeItem(index)"
              >
                <feather-icon
                  icon="DeleteIcon"
                  size="20"
                />
              </span>
            </b-list-group-item>
          </b-list-group></b-col>
        </b-row>

        <b-row class="mt-2">
          <b-col>
            <b-button
              type="submit"
              variant="primary"
              :disabled="invalid"
              class="mb-1 mb-sm-0 mr-0 mr-sm-1"
              :block="$store.getters['app/currentBreakPoint'] === 'xs'"
            >
              Save
            </b-button>
            <b-button
              variant="outline-secondary"
              :block="$store.getters['app/currentBreakPoint'] === 'xs'"
              @click="getMerchantDetail"
            >
              Reset
            </b-button>
          </b-col>
        </b-row>
      </b-form>
    </validation-observer>
  </b-card>
</template>

<script>
import AWS from 'aws-sdk'
import { getAwsSts, getDict } from '@/api/modules/common'
import { getMerchantDetail, updateMerchant, getMerchantList } from '@/api/modules/merchant'
import {
  BRow,
  BCol,
  BForm,
  BFormGroup,
  BFormTimepicker,
  BInputGroupAppend,
  BFormInput,
  BListGroup,
  BAvatar,
  BInputGroup,
  BFormTags,
  BFormRadio,
  BListGroupItem,
  BFormRadioGroup,
  BCard,
  BMedia,
  BFormCheckboxGroup, BFormSelect,
  BButton,
  BFormCheckbox
} from 'bootstrap-vue'
import { ValidationProvider, ValidationObserver } from 'vee-validate'
import { required, email } from '@validations'

import flatPickr from 'vue-flatpickr-component'
import { ref } from '@vue/composition-api'
import vSelect from 'vue-select'
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue'
import {mapState, mapActions} from 'vuex'

export default {
  components: {
    BRow,
    BInputGroupAppend,
    BAvatar,
    BInputGroup,
    BCard,
    BFormSelect,
    BListGroup,
    BListGroupItem,
    BCol,
    BForm,
    BFormTags,
    BFormGroup,
    BFormTimepicker,
    BMedia,
    flatPickr,
    BFormRadio,
    BFormInput,
    vSelect,
    BFormRadioGroup,
    BFormCheckboxGroup,
    ValidationProvider,
    ValidationObserver,
    BButton,
    BFormCheckbox
  },
  data() {
    return {
      form: {
        address: '',
        businessTime: [],
        contactMobile: '',
        logo: '',
        merchantId: '',
        merchantName: '',
        tax: '',
        timeZone: '',
        placeId: '',
      },
      //生日的短信文案
      birContent: '',
      //是否开启生日短信的推送
      openPush: 0,
      businessTimeItem: {
        dayOfWeek: '',
        startTime: '',
        endTime: '',
      },
      timezoneOptions: [],
      weekDayOptions: [],
      //是否跟多设置
      settingVisible: false,
    }
  },
  computed: {
    ...mapState('merchant', ['birthdayContent']),
    ...mapState('user', ['visitToken']),
    addFlag() {
      return !(this.businessTimeItem.dayOfWeek && this.businessTimeItem.startTime && this.businessTimeItem.endTime)
    },
    settingsIconChange() {
      return this.settingVisible ? 'ChevronDownIcon' : 'ChevronUpIcon'
    },
  },
  mounted() {
    this.getMerchantDetail()

    getDict({ code: 'TIME_ZONE' }).then(res => {
      this.timezoneOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
    })
    getDict({ code: 'BUSINESS_TIME' }).then(res => {
      this.weekDayOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
    })
  },
  methods: {
    ...mapActions('merchant', ['getBirthdayContent', 'updateBirthdayContent']),
    getMerchantDetail() {
      getMerchantDetail({ merchantId: this.$router.currentRoute.params.id }).then(res => {
        this.form = {
          address: res.address,
          businessTime: res.businessTime ? JSON.parse(res.businessTime) : [],
          contactMobile: res.concatMobile || '',
          logo: res.logo || '',
          merchantId: this.$router.currentRoute.params.id,
          merchantName: res.merchantName || '',
          tax: res.tax || '',
          timeZone: res.timeZone || '',
          placeId: res.placeId || ''
        }
      })
    },
    removeItem(idx) {
      this.form.businessTime.splice(idx, 1)
    },
    addBusinessTime() {
      this.form.businessTime.push(this.businessTimeItem)
      this.businessTimeItem = {
        dayOfWeek: '',
        startTime: '',
        endTime: '',
      }
    },
    inputImageRenderer() {
      const file = this.$refs.refInputEl.files[0]
      getAwsSts().then(res => {
        AWS.config.update({
          region: 'us-east-2',
          credentials: new AWS.Credentials(res.accessKeyId, res.secretAccessKey, res.sessionToken),
        })
        const s3 = new AWS.S3()

        const fileSuffix = file.name.substr(file.name.lastIndexOf('.') + 1)
        const key = `${new Date().getTime()}_${Math.random().toFixed(2)}.${fileSuffix}`
        const params = {
          Bucket: 'www.posbee.com/avatar', // 存储桶名称
          Key: key, // 文件名，重名会覆盖
          Body: file,
        }
        s3.upload(params, (err, data) => {
          if (err) {
            this.$message.error(err)
          } else {
            this.form.logo = data.Location
          }
        })
      })
    },
    updateMerchant() {
      this.$refs.addForm.validate().then(success => {
        if (success) {
          const form = JSON.parse(JSON.stringify(this.form))
          form.businessTime = JSON.stringify(form.businessTime)
          updateMerchant(form).then(res => {
            //静默登录不需要回到列表页面
            if (this.visitToken) {
                this.$router.go(-1)
            }else {
              //非静默登录
              getMerchantList().then(list => {
                this.$store.commit('user/UPDATE_MERCHANT_LIST', list)
                this.$router.replace({ name: 'apps-merchant-list' })
              })
            }
          })
        }
      })
    },
    //更多设置
    moreSettingsFun() {
      //如果是关闭，则不调用接口
      if (this.settingVisible) {
        this.settingVisible = false
        return
      }
      let merchantId = this.$router.currentRoute.params.id
      this.getBirthdayContent(merchantId).then((res) => {
        this.birContent = res.content
        //0->关闭 1->开启
        this.openPush = res.openPush === 1
        this.settingVisible = !this.settingVisible
      })
    },
    //保存生日短信的内容
    saveBirContentBtn(){
      let params = {
        content: this.birContent,
        merchantId: this.$router.currentRoute.params.id
      }
      this.updateBirthdayContent(params).then(() => {
        this.$message.success()
      })
    },
    //是否开启生日消息的推送
    openPushChangeFun() {
      let params = {
        merchantId: this.$router.currentRoute.params.id,
        //0->关闭 1->开启
        openPush: this.openPush ? 1 : 0
      }
      this.updateBirthdayContent(params).then(() => {
        this.$message.success()
      })
    }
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
.more-settings{
  cursor: pointer;
}
</style>
