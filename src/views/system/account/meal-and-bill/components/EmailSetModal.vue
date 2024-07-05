<template>
    <Modal v-model="visible" :title="$t('billingEmailSetup')" size="md" @confirm="submitFun" @cancel="visible = false">
        <div class="color333 font-weight-bolder">{{ $t('email') }}</div>
        <div class="color999 mt-8 mb-20">{{ $t('accessEmail') }}</div>
        <b-row class="mb-20" v-for="(item, index) in emailArr" :key="index">
            <b-col lg="9" md="12" sm="12">
                <div class="itemWrp d-flex align-items-center pt-12 pb-12 pl-16 pr-16">
                    <b-form-input v-model="item.email" :placeholder="$t('placeholder.inputEmail')" />
                    <b-button variant="flat-danger" class="p-0 ws-noWrp ml-20" @click="deleteEmailFun(index)">{{ $t('delete') }}</b-button>
                </div>
            </b-col>
        </b-row>
        <b-button variant="flat-primary" class="p-0" @click="addNewEmail">+ {{ $t('addEmail') }}</b-button>
    </Modal>
</template>

<script>
import { required, email } from '@validations';

export default {
    data() {
        return {
            visible: false,
            emailArr: [{ email: '' }]
        };
    },
    methods: {
        submitFun() {},
        addNewEmail() {
            this.emailArr.push({ email: '' });
        },
        deleteEmailFun(index) {
            this.emailArr = this.emailArr.filter((item, i) => index !== i);
        }
    }
};
</script>

<style lang="scss" scoped>
.itemWrp {
    background-color: #fafbff;
}
</style>
