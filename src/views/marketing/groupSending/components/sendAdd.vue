<template>
    <div class="sendAdd">
       <div class="sendAdd-header default-card">
            <h2>{{ $t('groupSending') }}</h2>
            <div>
                <el-button type="default" @click="closeDrawer">{{ $t('cancel') }}</el-button>
                <el-button type="primary" :loading="loading"   @click="submits">{{ $t('submit') }}</el-button> 
            </div>
       </div>
       <div class="sendAdd-body">
            <div class="sendAdd-body-content default-card">
                <Forms ref="forms"/>
            </div>
            <div class="sendAdd-body-message default-card">
                <Message/> 
            </div>
       </div>
    </div>
</template>
<script>
    import Message from './message'
    import Forms  from './form'
    import {mapState} from 'vuex'
    export default {
        components: {
            Message,
            Forms
        },
        props: {
            drawer: {
                type: Boolean,
                default: false
            }
        },
        computed: {
            ...mapState('message',['info']),
            ...mapState('user',['userInfo'])
        },
        data(){
            return{
                loading: false
            }
        },
   
        methods: {
            closeDrawer(){
                this.$emit('update:drawer',false)
            },
            async submits() {
                if(this.$refs.forms.createForm()) {
                    this.loading = true
                    const content = this.info.content + " Reply 'STOP' to opt-out."
                    const param = {
                        content: content,
                        contentHtml: this.remarkHtml(content),
                        merchantId: this.userInfo.merchantId,
                        sendTime: this.info.sendTime,
                        sendType: this.info.sendType
                    }
                    await this.$store.dispatch('message/addMsg',param)
                    this.loading = false
                    this.$message.success()
                    this.$emit('update:drawer',false)
                }
               
            },
            remarkHtml(value) {
            if (value) {
                return value.replace(/\n|\r\n/g, '<br>').replace(/ /g, ' ')
            }
            return
        }
        }
    }
</script>
<style lang="scss" scoped>
    .sendAdd {
        height: 100%;
        background-color: #e9e9eb;
        &-header {
           h2 {
             font-weight: bolder;
           }
           padding: 30px  10%;
           display: flex; 
           justify-content: space-between;
        }

        &-body {
            height: 80%;
            width: 100%;
            padding: 30px 10%;
            display: flex;
            &-content {
                flex:1;
                height: 100%;
                padding:30px 30px 0 0;
                border-radius: 10px;
            }

            &-message {
                width: 300px;
                min-width: 300px;
                height: 100%;
                margin-left: 20px;
                border-radius: 10px;
            }
        }
    }

  
</style>