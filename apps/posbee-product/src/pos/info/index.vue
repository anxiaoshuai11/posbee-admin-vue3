<template>
    <div class="info">
        <NavBar :title="$t('additionalInformation')" :isBackIcon="false"></NavBar>
        <div class="content" role="form">
            <VeeForm ref="uForm" as="div" :validation-schema="schema">
                <VeeField name="username" v-model="from.username" v-slot="{}">
                    <MyInput class="mt-32" :label="$t('userNickname')" :placeholder="$t('enterUsername')" v-model="from.username"></MyInput>
                </VeeField>
                <VeeField name="password" v-model="from.password" v-slot="{}">
                    <MyInput class="mt-32" :label="$t('password')" mode="password" v-model="from.password"></MyInput>
                </VeeField>
            </VeeForm>
            <div class="content--remark">{{ $t('passwordRequirement') }}</div>
            <button type="button" class="content--saveBtn" @click="submit">{{ $t('save') }}</button>
        </div>
    </div>
</template>

<script>
import { update_user_info } from '@/api/modules/mine.js';
import md5 from 'js-md5';
import { yup, toTypedSchema, usernameField, passwordField } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            from: {
                // 用户名称
                username: '',
                // 密码
                password: ''
            },
            schema: toTypedSchema(
                yup.object({
                    username: usernameField(
                        this.$t('enterUsername'),
                        this.$t('invalidUsernameCharacters')
                    ).max(40, this.$t('usernameTooLong')),
                    password: passwordField(
                        this.$t('enterPassword'),
                        this.$t('passwordRuleViolation')
                    )
                })
            ),
            // 是否补全信息
            noReplenish: true
        };
    },
    computed: {
        mId() { return useMainStore().mId }
    },
    onBackPress(options) {
        if (this.noReplenish) {
            this.resetUser();
            this.$router.push('/pos/login/index');
        }
    },
    methods: {
        resetUser(...args) { return useMainStore().resetUser(...args) },
        async submit() {
            this.$gtagFun('type_InfoSupplySubmit');
            const { valid, errors } = await this.$refs.uForm.validate();
            if (valid) {
                const data = {
                    mid: this.mId,
                    username: this.from.username,
                    password: md5(this.from.password)
                };
                this.replenishUserInfo(data);
            } else {
                this.$toast(Object.values(errors)[0]);
            }
        },
        // 补全用户信息
        async replenishUserInfo(data) {
            try {
                const res = await update_user_info(data);
                // 补全信息
                this.noReplenish = false;
                this.$router.push('/pos/mine/mine');
            } catch (e) {
                //TODO handle the exception
                console.log('补全用户信息失败');
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.info {
    width: 100%;

    .content {
        width: inherit;
        padding: 0 16px 57.5px 16px;
        box-sizing: border-box;

        &--remark {
            font-size: 13px;
            font-weight: 400;
            color: #999999;
            margin-top: 8px;
        }

        &--saveBtn {
            width: 100%;
            height: 56px;
            border-radius: 28px;
            background-color: #7469f4;
            color: #ffffff;
            font-size: 18px;
            margin-top: 32px;
            font-weight: bold;
        }
    }
}

.mt-32 {
    margin-top: 16px;
}
</style>
