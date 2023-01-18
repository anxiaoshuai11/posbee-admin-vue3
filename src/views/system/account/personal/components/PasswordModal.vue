<template>
  <Modal
    v-model="visible"
    title="修改密码"
    noCloseOnBackdrop
    size="md"
    @confirm=""
    @cancel="visible = false"
  >
     <b-row class="mb-20">
       <b-col lg="12" md="12" sm="12">
          <b-form>
            <b-form-group label="旧密码">
              <b-input-group class="input-group-merge">
                <b-form-input
                  id="old-psw"
                  :type="oldType"
                  placeholder="Your Password"
                />
                <b-input-group-append is-text>
                  <feather-icon
                    :icon="oldPasswordIcon"
                    class="cursor-pointer"
                    @click="oldPasswordVisibility"
                  />
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
            <b-form-group label="新密码">
              <b-input-group class="input-group-merge">
                <b-form-input
                  id="new-psw"
                  :type="confirmType"
                  placeholder="Your Password"
                />
                <b-input-group-append is-text>
                  <feather-icon
                    :icon="newPasswordIcon"
                    class="cursor-pointer"
                    @click="newPasswordVisibility"
                  />
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
            <b-form-group label="新密码">
              <b-input-group class="input-group-merge">
                <b-form-input
                  id="confirm-psw"
                  :type="confirmType"
                  placeholder="Your Password"
                />
                <b-input-group-append is-text>
                  <feather-icon
                    :icon="newPasswordIcon"
                    class="cursor-pointer"
                    @click="confirmPasswordVisibility"
                  />
                </b-input-group-append>
              </b-input-group>
            </b-form-group>
          </b-form>
       </b-col>
     </b-row>
  </Modal>
</template>

<script>
  import Modal from '@/components/Modal/Modal'
  export default {
    components: {
      Modal
    },
    data() {
      return {
        visible: false,
        oldType: 'password',
        newType: 'password',
        confirmType: 'password',
        form: {

        }
      }
    },
    computed: {
      oldPasswordIcon() {
        return this.oldType === 'password' ? 'EyeIcon' : 'EyeOffIcon'
      },
      newPasswordIcon() {
        return this.newType === 'password' ? 'EyeIcon' : 'EyeOffIcon'
      }
    },
    methods: {
      oldPasswordVisibility() {
        this.oldType = this.oldType === 'password' ? 'text' : 'password'
      },
      newPasswordVisibility() {
        this.newType = this.newType === 'password' ? 'text' : 'password'
      },
      confirmPasswordVisibility() {
        this.confirmType = this.confirmType === 'password' ? 'text' : 'password'
      },
    }
  }

</script>

<style>

</style>
