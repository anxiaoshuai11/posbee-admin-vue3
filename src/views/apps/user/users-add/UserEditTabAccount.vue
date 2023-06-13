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
      </b-form>
    </validation-observer>
  </div>
</template>

<script>
import { addCustomerBatch } from '@/api/modules/customer'
import flatPickr from 'vue-flatpickr-component'
import {mapState} from 'vuex'

export default {
  components: {
    flatPickr,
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
        birthday:'',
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
            this.$message.success()
            this.$emit('update:visible', false)
          })
        }
      })
    },
  }
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
