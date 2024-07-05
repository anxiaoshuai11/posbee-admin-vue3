<template>
    <div>
        测试接口
        <br />
        <button @click="SendEmail">发送邮箱</button>
        <br />
        <button @click="bindeEmail">绑定邮箱</button>
        <br />
        <button @click="oldEmail">验证旧邮箱</button>
        <br />
        <button @click="resetEmail">更新邮箱</button>
    </div>
</template>

<script>
import { bind_email, send_email, old_email, reset_email } from '@/api/modules/account.js';

export default {
    data() {
        return {
            email: '3505108226@qq.com',
            verificationCode: '251430', // 邮箱验证码
            Newemail: 'zeng_fuping@163.com',
            NverificationCode: '720377'
        };
    },
    computed: {},
    created() {},
    /*
        oldEmail: this.email,
        oldverificationCode: this.verificationCode,
*/
    methods: {
        // 绑定邮箱
        async bindeEmail() {
            const res = await bind_email({
                newEmail: this.Newemail,
                newverificationCode: this.NverificationCode
            }).catch(() => {});

            console.log(res);
        },
        // 发送邮箱验证码
        async SendEmail() {
            // const res = await send_email(this.email).catch(() => {})
            const res = await send_email(this.Newemail).catch(() => {});
            console.log(res);
        },
        // 旧邮箱
        async oldEmail() {
            const res = await old_email({
                email: this.email,
                verificationCode: this.verificationCode
            }).catch(() => {});
            console.log(res);
        },
        // reset_email
        // 旧邮箱
        async resetEmail() {
            const res = await reset_email({
                newEmail: this.Newemail,
                newverificationCode: this.NverificationCode,
                oldEmail: this.email,
                oldverificationCode: this.verificationCode
            }).catch(() => {});
            console.log(res);
        }
    }
};
</script>

<style></style>
