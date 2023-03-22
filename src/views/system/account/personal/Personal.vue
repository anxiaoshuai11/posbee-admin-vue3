<template>
  <div
    class="default-card p-40 p-xs-28"
    style="min-height: 46.42rem"
  >
    <div class="mb-16">
      <b-row class="w-100 m-0">
        <b-col
          lg="6"
          md="12"
          sm="12"
          class="border-e6e6e6 pt-28 pl-40 pr-40 pb-28 p-xs-24 d-sm-flex justify-content-between align-items-center"
        >
          <div class="d-flex align-items-center">
            <b-avatar
              size="5.71rem"
              :src="userInfo.headImg"
              variant="light-primary"
              class="badge-minimal"
              style="border: 1px solid #E6E6E6;"
            >
              <feather-icon
                v-if="!merchantDetail.logo"
                icon="UserIcon"
                size="40"
              />
            </b-avatar>
            <div class="ml-28 ml-xs-12">
              <div>Hello</div>
              <div
                class="color333 font-weight-bolder"
                style="font-size: 1.42rem"
              >
                {{ userInfo.username }}
              </div>
            </div>
          </div>
          <b-button
            v-ripple.400="'rgba(113, 102, 240, 0.15)'"
            variant="primary"
            class="w-lg-112 d-flex align-items-center justify-content-center mt-xs-24"
            style="height: 30px"
            @click="editNameFun"
          >
            {{ $t('goToEdit') }}
          </b-button>
        </b-col>
      </b-row>
    </div>
    <b-row class="m-0">
      <b-col
        lg="2"
        class="border-e6e6e6 pt-16 pb-32 pl-28 pr-28"
      >
        <div>
          <img
            src="../../../../assets/image/account/account-email.svg"
            alt=""
          >
        </div>
        <div class="mt-16 mb-28">
          <!-- 没有邮箱显示默认邮箱 -->
          {{ email ? email : `zbsxxx@post.com` }}
        </div>
        <b-button
          v-ripple.400="'rgba(113, 102, 240, 0.15)'"
          variant="primary"
          class="w-lg-98 d-flex align-items-center justify-content-center"
          style="height: 30px"
          @click="editEmailFun"
        >
          {{ $t('goToEdit') }}
        </b-button>
      </b-col>
      <b-col
        lg="2"
        md="5"
        sm="12"
        class="border-e6e6e6 pt-16 pb-32 pl-28 pr-28"
      >
        <!-- 添加电话 -->
        <div>
          <img
            src="../../../../assets/image/account/account-mobile.svg"
            alt=""
          >
        </div>
        <div class="mt-16 mb-28">
          +1 {{ userInfo.mobile }}
        </div>
        <b-button
          v-ripple.400="'rgba(113, 102, 240, 0.15)'"
          variant="primary"
          class="w-lg-112 d-flex align-items-center justify-content-center"
          style="height: 30px"
          @click="editPhoneFun"
        >
          {{ $t('goToEdit') }}
        </b-button>
      </b-col>
      <b-col
        lg="2"
        md="5"
        sm="12"
        class="border-e6e6e6 pt-16 pb-32 pl-28 pr-28 ml-lg-20 ml-md-20 mt-xs-12"
      >
        <!-- 添加锁 -->
        <div>
          <img
            src="../../../../assets/image/account/account-psw.svg"
            alt=""
          >
        </div>
        <div class="mt-16 mb-28">
          * * * * * * * *
        </div>
        <b-button
          v-ripple.400="'rgba(113, 102, 240, 0.15)'"
          variant="primary"
          class="w-lg-112 d-flex align-items-center justify-content-center"
          style="height: 30px"
          @click="editPasswordFun"
        >
          {{ $t('goToEdit') }}
        </b-button>
      </b-col>
    </b-row>
    <PasswordModal ref="PasswordModal" />
    <NameModal ref="NameModal" />
    <PhoneModal
      ref="PhoneModal"
      @changePageStatus="getPageStatus"
    />
    <EmailModal ref="EmailModal" />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from '@/store'
import PasswordModal from './components/PasswordModal.vue'
import NameModal from './components/NameModal.vue'
import PhoneModal from './components/PhoneModal.vue'
import EmailModal from './components/EmailModal.vue'

export default {
  components: {
    PasswordModal,
    NameModal,
    PhoneModal,
    EmailModal,
  },
  data() {
    return {
      email: store.state.user.userInfo.email,
      pageStatus: 1,
    }
  },
  computed: {
    ...mapState('user', ['userInfo', 'merchantDetail']),
  },
  methods: {
    getPageStatus(data) {
      this.pageStatus = data
      this.editEmailFun()
    },
    editPasswordFun() {
      this.$refs.PasswordModal.visible = true
    },
    editNameFun() {
      this.$refs.NameModal.visible = true
    },
    editPhoneFun() {
      this.$refs.PhoneModal.visible = true
    },
    editEmailFun() {
      if (this.$refs.EmailModal.pageStatus === 2) {
        this.$refs.PhoneModal.visible = true
        if (this.pageStatus === 2 && this.$refs.EmailModal.pageStatus === 2) {
          console.log(123)
          this.$refs.EmailModal.visible = true
          this.pageStatus = 1
        }
      } else {
        this.$refs.EmailModal.visible = true
      }
      // this.$refs.EmailModal.visible = true
    },
  },

}

</script>

<style lang="scss" scoped>

</style>
