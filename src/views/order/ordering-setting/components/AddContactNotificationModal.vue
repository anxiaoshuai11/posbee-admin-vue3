<template>
    <Modal v-model="visible" :title="title" :confirmText="$t('add')" @confirm="confirm" @cancel="close">
        <div class="p-lg-20 p-md-20">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <!--  语音电话  -->
                    <div v-if="type === 0">
                        {{ $t('voicePhone') }}
                        <validation-provider
                            #default="{ errors }"
                            vid="voice"
                            :name="$t('voicePhone')"
                            rules="required|length:10"
                        >
                            <b-form-input
                                id="mobile"
                                type="number"
                                v-model="mobile"
                                :placeholder="$t('input.voicePhoneNumber')"
                                onkeyup="value = value.replace(/[^\d]/g, '')"
                            />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                    <!--    SMS   -->
                    <div v-if="type === 1">
                        {{ $t('phoneNumber') }}
                        <validation-provider
                            #default="{ errors }"
                            vid="mobile"
                            :name="$t('mobile')"
                            rules="required|length:10"
                        >
                            <b-form-input
                                id="mobile"
                                type="number"
                                v-model="mobile"
                                :placeholder="$t('input.phoneNumber')"
                                onkeyup="value = value.replace(/[^\d]/g, '')"
                            />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                    <!--  邮箱  -->
                    <div v-if="type === 2">
                        {{ $t('email') }}
                        <validation-provider
                            #default="{ errors }"
                            vid="email"
                            :name="$t('email')"
                            rules="required|email"
                        >
                            <b-form-input id="email" v-model="email" :placeholder="$t('placeholder.inputEmail')" />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                </b-col>
            </b-row>
        </div>
    </Modal>
</template>
<script>
export default {
    name: 'AddContactNotificationModal',
    data() {
        return {
            visible: false,
            type: 0,
            mobile: '',
            email: '',
        }
    },
    computed: {
        title() {
            let title
            switch (this.type) {
                case 0:
                    title = this.$t('addVoicePhone')
                    break
                case 1:
                    title = this.$t('addMobile')
                    break
                case 2:
                    title = this.$t('addEmail')
                    break
            }
            return title
        },
    },
    methods: {
        open(type) {
            this.init()
            this.type = type
            this.visible = true
        },
        confirm({ hideModal, showSubmitLoading }) {
            let data
            switch (this.type) {
                case 0:
                case 1:
                    data = { mobile: this.mobile }
                    break
                case 2:
                    data = { email: this.email }
                    break
            }
            this.$emit('confirm', { type: this.type, data })
            this.close()
        },
        close() {
            this.init()
            this.visible = false
        },
        init() {
            this.email = ''
            this.mobile = ''
        },
    },
}
</script>
<style scoped lang="scss"></style>
