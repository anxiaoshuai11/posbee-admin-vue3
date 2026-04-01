<template>
    <div class="name">
        <NavBar :title="$t('modifyUsername')"></NavBar>
        <div class="content">
            <VeeForm ref="nameForm" as="div" :validation-schema="schema">
                <VeeField name="username" v-model="form.username" v-slot="{}">
                    <MyInput mode="username" :label="$t('userNickname')" v-model="form.username" :placeholder="$t('enterUsername')"></MyInput>
                </VeeField>
            </VeeForm>
            <LongButton style="margin-top: 32px" :text="$t('save')" @click="saveFun"></LongButton>
        </div>
    </div>
</template>

<script>
import { userUpdateDetail } from '@/api/modules/mine.js';
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            form: {
                username: ''
            },
            schema: toTypedSchema(
                yup.object({
                    username: usernameField(
                        this.$t('enterUsername'),
                        this.$t('invalidUsernameCharacters')
                    )
                })
            )
        };
    },
    computed: {
        mId() { return useMainStore().mId },
        userInfo() { return useMainStore().userInfo },
        merchantInfo() { return useMainStore().merchantInfo }
    },
    mounted() {
        this.form.username = this.userInfo.username;
    },
    methods: {
        setUserInfo(...args) { return useMainStore().setUserInfo(...args) },
        /** 点击保存触发 */
        async saveFun() {
            const { valid, errors } = await this.$refs.nameForm.validate();
            if (valid) {
                this.updateUserInfo();
            } else {
                this.$toast(Object.values(errors)[0]);
            }
        },
        /** 修改用户信息 */
        async updateUserInfo() {
            const res = await userUpdateDetail({
                userName: this.form.username.replace(/\s/g, ''),
                merchantId: this.merchantInfo.merchantId,
                userId: this.userInfo.id
            });
            if (res.code === '200') {
                this.userInfo.username = this.form.username.replace(/\s/g, '');
                this.setUserInfo(this.userInfo);
                this.$toast(this.$t('modificationSuccess'));
                // this.historyBack()
                this.$router.back();
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.name {
    width: 100%;

    .content {
        width: 100%;
        padding: 16px 16px 0 16px;
        box-sizing: border-box;
    }
}
</style>
