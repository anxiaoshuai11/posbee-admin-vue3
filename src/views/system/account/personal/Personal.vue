<template>
  <div>
    <div class="default-card p-40">
      <div class="d-flex">
        <img class="edit-img" src="../../../../assets/image/account/edit.png" alt="">
        <div class="pt-8 ml-28">
          <div>
            <!--你好-->
            <span class="color333">{{$t('hello')}}，</span>
            <span class="color333 font-weight-bolder font-medium-4">{{userInfo.username}}</span>
          </div>
          <!--修改-->
          <b-button variant="flat-primary" class="p-0 mt-8" @click="editNameFun">{{$t('modify')}}</b-button>
        </div>
      </div>
      <!--<div class="d-flex align-items-center mt-40">
        <span class="color999">邮箱</span>
        <span class="ml-20 color333"></span>
        <b-button variant="flat-primary" class="p-0 ml-40" @click="editEmailFun">{{$t('modify')}}</b-button>
      </div>-->
      <!--手机-->
      <div class="d-flex align-items-center mt-40">
        <span class="color999">{{$t('phone')}}</span>
        <span class="ml-20 color333">+1 {{userInfo.mobile}}</span>
        <b-button variant="flat-primary" class="p-0 ml-40" @click="editPhoneFun">{{$t('modify')}}</b-button>
      </div>
      <div class="d-flex align-items-center mt-40">
        <!--密码-->
        <span class="color999">{{$t('password')}}</span>
        <span class="ml-20 color333" style="position: relative; top: 0.2rem;">* * * * * * * *</span>
        <b-button variant="flat-primary" class="p-0 ml-40" @click="editPasswordFun">{{$t('modify')}}</b-button>
      </div>
    </div>
    <PasswordModal ref="PasswordModal"></PasswordModal>
    <NameModal ref="NameModal"></NameModal>
    <PhoneModal ref="PhoneModal"></PhoneModal>
    <EmailModal ref="EmailModal"></EmailModal>
  </div>
</template>

<script>
  import PasswordModal from './components/PasswordModal'
  import NameModal from './components/NameModal'
  import PhoneModal from './components/PhoneModal'
  import EmailModal from './components/EmailModal'
  import {mapState} from 'vuex'

  export default {
    components: {
      PasswordModal,
      NameModal,
      PhoneModal,
      EmailModal
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    methods: {
      editPasswordFun() {

        this.$refs['PasswordModal'].visible = true
      },
      editNameFun() {

        this.$refs['NameModal'].visible = true
      },
      editPhoneFun() {
        this.$refs['PhoneModal'].visible = true
      },
      editEmailFun() {
        this.$refs['EmailModal'].visible = true
      }
    }
  }

</script>

<style lang="scss" scoped>
  .edit-img{
    width: 5.71rem;
    height: 5.71rem;
  }
</style>
