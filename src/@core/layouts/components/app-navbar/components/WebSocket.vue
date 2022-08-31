<template>
    <div/>
</template>

<script>
    import {getContactList, sendTestMsg, getUnreadCnt} from '@/api/modules/im'

    export default {
        data() {
            return {
                ws: null,
                timmer: null,
            }
        },
        mounted() {
            this.initWebSocket()
        },
        methods: {
            startHeartBeat() {
                if (this.timmer) {
                    clearInterval(this.timmer)
                }

                this.timmer = setInterval(() => {
                    console.log(`${new Date()}:::startHeartBeat`)
                    this.ws.send(
                        JSON.stringify({msg: `${new Date()}:::client send heart beat`})
                    )
                }, 3000)
            },
            initWebSocket() {
                if (!this.ws) {
                    console.log(this.$store.state.user.userInfo)
                    this.ws = new WebSocket(
                        // `wss://m.posbee.app:9000/ws?userId=${this.$store.state.user.userInfo.userId}`
                        `wss://m.posbee.app/wss/ws?merchantId=${this.$store.state.user.userInfo.merchantId}`
                    )

                    this.ws.onopen = () => {
                        console.log('websocket连接成功')
                        getContactList({
                            merchantId: this.$store.state.user.userInfo.merchantId,
                            pageNum: 1,
                            pageSize: 100,
                            search: '',
                        }).then((res) => {
                            const contacts = res.records || []
                            this.$store.commit('im/UPDATE_CONTACTS', contacts)
                        })

                        getUnreadCnt({
                            merchantId: this.$store.state.user.userInfo.merchantId,
                        }).then((res) => {
                            this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                        })

                        this.startHeartBeat()
                    }

                    this.ws.onclose = function () {
                        console.log('连接已关闭...')
                    }

                    this.ws.onmessage = (re) => {
                        console.log(re.data)
                        if (this.$route.name == 'apps-chat') {
                            this.$store.commit('im/SET_NEW_MESSAGE', JSON.parse(re.data))
                        } else {
                            getContactList({
                                merchantId: this.$store.state.user.userInfo.merchantId,
                                pageNum: 1,
                                pageSize: 100,
                                search: '',
                            }).then((res) => {
                                const contacts = res.records || []
                                this.$store.commit('im/UPDATE_CONTACTS', contacts)
                            })

                            getUnreadCnt({
                                merchantId: this.$store.state.user.userInfo.merchantId,
                            }).then((res) => {
                                this.$store.commit('menu/UPDATE_CHAT_TAG', `${res || ''}`)
                            })
                        }
                    }
                }
            },
        },
    }
</script>

<style></style>
