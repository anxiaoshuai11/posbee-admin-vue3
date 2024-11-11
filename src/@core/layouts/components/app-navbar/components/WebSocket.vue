<template>
    <div />
</template>

<script>
import { getContactList, sendTestMsg, getUnreadCnt } from '@/api/modules/im';

export default {
    data() {
        return {
            ws: null,
            timmer: null
        };
    },
    mounted() {
        // this.initWebSocket();
    },
    beforeDestroy() {
        clearInterval(this.timmer);
    },
    methods: {
        startHeartBeat() {
            if (this.timmer) {
                clearInterval(this.timmer);
            }

            this.timmer = setInterval(() => {
                this.ws.send(JSON.stringify({ ImReceiveType: 1 }));
            }, 4000);
        },
        initWebSocket() {
            //wss地址
            if (!this.$store.state.user.userInfo.merchantId) {
                return;
            }
            let wssUrl = `${process.env.VUE_APP_WSS}/ws?merchantId=${this.$store.state.user.userInfo.merchantId}`;
            if (!this.ws) {
                this.ws = new WebSocket(wssUrl);
                this.ws.onopen = () => {
                    console.log('websocket连接成功');
                    // getContactList({
                    //     merchantId: this.$store.state.user.userInfo.merchantId,
                    //     pageNum: 1,
                    //     pageSize: 100,
                    //     search: '',
                    // }).then((res) => {
                    //     const contacts = res.records || []
                    //     this.$store.commit('im/UPDATE_CONTACTS', contacts)
                    // })

                    // getUnreadCnt({
                    //   merchantId: this.$store.state.user.userInfo.merchantId,
                    // }).then((res) => {
                    //   this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                    // })

                    this.startHeartBeat();
                };

                this.ws.onclose = function () {
                    console.log('连接已关闭...');
                };

                this.ws.onmessage = (res) => {
                    if (this.$route.name === 'apps-chat') {
                        this.$store.commit('im/SET_NEW_MESSAGE', JSON.parse(res.data));
                    } else {
                        // getContactList({
                        //     merchantId: this.$store.state.user.userInfo.merchantId,
                        //     pageNum: 1,
                        //     pageSize: 1000,
                        //     search: '',
                        // }).then((obj) => {
                        //     const contacts = obj.records || []
                        //     this.$store.commit('im/UPDATE_CONTACTS', contacts)
                        // })
                        // getUnreadCnt({
                        //   merchantId: this.$store.state.user.userInfo.merchantId,
                        // }).then((res) => {
                        //   this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                        // })
                    }
                    let obj = JSON.parse(res.data);
                    if (typeof obj === 'number') {
                        return;
                    }
                    if (obj.type === 15) {
                        // 退出登录
                        this.$store.commit('user/UPDATE_PREROUTE', '');
                        this.$resetStoreState().then(() => {
                            // 跳转到登录页面
                            // Redirect to login page
                            this.$router.push({ name: 'auth-login' });
                        });
                    }
                };
            }
        }
    }
};
</script>

<style></style>
