<template>
  <Modal
    v-model="visible"
    title="账单邮箱设置"
    noCloseOnBackdrop
    size="md"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <div class="color333 font-weight-bolder">邮箱</div>
    <div class="color999 mt-8 mb-20">*该邮箱将接收到账单</div>
    <b-row class="mb-20" v-for="(item, index) in emailArr" :key="index">
      <b-col lg="9" md="12" sm="12">
        <div class="itemWrp d-flex align-items-center pt-12 pb-12 pl-16 pr-16">
          <b-form-input v-model="item.email" placeholder="请输入邮箱" />
          <b-button variant="flat-danger" class="p-0 ws-noWrp ml-20" @click="deleteEmailFun(index)">删 除</b-button>
        </div>
      </b-col>
    </b-row>
    <b-button variant="flat-primary" class="p-0" @click="addNewEmail">+ 添加邮箱</b-button>
  </Modal>
</template>

<script>
  import {required, email} from '@validations'

  export default {
    data() {
      return {
        visible: true,
        emailArr: [
          {email: ''}
        ]
      }
    },
    created() {

    },
    methods: {
      submitFun() {

      },
      addNewEmail() {
        this.emailArr.push({email: ''})
      },
      deleteEmailFun(index) {
        this.emailArr = this.emailArr.filter((item, i) => index !== i)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .itemWrp{
    background-color: #fafbff;
  }
</style>
