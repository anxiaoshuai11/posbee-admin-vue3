<template>
    <div class="d-flex flex-column default-card p-32 p-xs-12 pt-xs-32" style="min-height: 46.42rem">
        <b-row class="m-0 w-100">
            <b-col lg="12" md="12" sm="12" class="">
                <div class="border-e6e6e6 w-100 mb-16 pt-28 pl-40 pr-40 pb-28 p-xs-24 d-sm-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <b-avatar size="5.71rem" :src="userInfo.headImg" variant="light-primary" class="badge-minimal" style="border: 1px solid #e6e6e6">
                            <feather-icon v-if="!userInfo.headImg" icon="UserIcon" size="40" />
                        </b-avatar>
                        <div class="ml-28 ml-xs-12">
                            <div>Hello</div>
                            <div class="color333 font-weight-bolder" style="font-size: 1.42rem">
                                {{ displayName }}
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
                </div>
            </b-col>
        </b-row>
        <b-row class="m-0 w-100">
            <b-col lg="4" md="6" sm="12" class="">
                <div class="border-e6e6e6 w-100 pt-16 pb-32 pl-28">
                    <div>
                        <img src="../../../../assets/image/account/account-email.svg" alt="" />
                    </div>
                    <div class="mt-16 mb-28">{{ userInfo.email || $t('emailNotBound') }}</div>
                    <b-button v-ripple.400="'rgba(113, 102, 240, 0.15)'" variant="primary" class="w-lg-112 d-flex align-items-center justify-content-center" style="height: 30px" @click="editEmailFun">
                        {{ userInfo.email ? $t('goToEdit') : $t('bindEmail') }}
                    </b-button>
                </div>
            </b-col>
            <b-col lg="4" md="6" sm="12" class="mt-xs-16">
                <!-- 添加电话 -->
                <div class="border-e6e6e6 w-100 pt-16 pb-32 pl-28">
                    <div>
                        <img src="../../../../assets/image/account/account-mobile.svg" alt="" />
                    </div>
                    <div class="mt-16 mb-28">+1 {{ userInfo.mobile }}</div>
                    <b-button v-ripple.400="'rgba(113, 102, 240, 0.15)'" variant="primary" class="w-lg-112 d-flex align-items-center justify-content-center" style="height: 30px" @click="editPhoneFun">
                        {{ $t('goToEdit') }}
                    </b-button>
                </div>
            </b-col>
            <b-col lg="4" md="6" sm="12" class="mt-md-16 mt-xs-16 mt-xs-16">
                <!-- 添加锁 -->
                <div class="border-e6e6e6 w-100 pt-16 pb-32 pl-28 pr-28">
                    <div>
                        <img src="../../../../assets/image/account/account-psw.svg" alt="" />
                    </div>
                    <div class="mt-16 mb-28">* * * * * * * *</div>
                    <b-button
                        v-ripple.400="'rgba(113, 102, 240, 0.15)'"
                        variant="primary"
                        class="w-lg-112 d-flex align-items-center justify-content-center"
                        style="height: 30px"
                        @click="editPasswordFun"
                    >
                        {{ $t('goToEdit') }}
                    </b-button>
                </div>
            </b-col>
        </b-row>

        <PasswordModal ref="PasswordModal" />
        <NameModal ref="NameModal" />
        <PhoneModal ref="PhoneModal" />
        <EmailModal ref="EmailModal" />
    </div>
</template>

<script>
import { mapState } from 'vuex';
import PasswordModal from './components/PasswordModal.vue';
import NameModal from './components/NameModal.vue';
import PhoneModal from './components/PhoneModal.vue';
import EmailModal from './components/EmailModal.vue';

export default {
    components: {
        PasswordModal,
        NameModal,
        PhoneModal,
        EmailModal
    },
    data() {
        return {};
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        displayName() {
            const username = (this.userInfo && this.userInfo.username ? String(this.userInfo.username) : '').trim();
            if (username) return username;
            return this.userInfo && this.userInfo.mobile ? this.userInfo.mobile : '';
        }
    },
    methods: {
        editPasswordFun() {
            this.$refs.PasswordModal.visible = true;
        },
        editNameFun() {
            this.$refs.NameModal.visible = true;
        },
        editPhoneFun() {
            this.$refs.PhoneModal.visible = true;
        },
        editEmailFun() {
            this.$refs.EmailModal.visible = true;
        }
    }
};
</script>

<style lang="scss" scoped></style>
