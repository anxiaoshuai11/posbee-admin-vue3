<template>
    <div class="message">
        <div class="message-header">
            <el-image :src="require('@/assets/images/phone/phoneHeader.png')"></el-image>
        </div>
        <div class="message-content">
            <div class="time">
                <div>短信</div>
                
            </div>
            <div class="message-content-value" v-if="messageBody" v-html="messageBody">
               
            </div>
        </div>
        <div class="message-footer">
            <el-image :src="require('@/assets/images/phone/phoneFooter.png')"></el-image>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex'
export default {
    computed: {
        ...mapState('message', ['info']),
        messageBody() {
            return this.info.content && this.info.content.length ? this.remarkHtml(this.info.content + " Reply 'STOP' to opt-out.") : null
        }
    },
    data() {
        return {}
    },
    mounted() {

    },
    methods: {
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
.message {
    display: flex;
    flex-direction: column;
    height: 100%;

    &-header {}

    &-content {
        flex: 1;
        padding: 10px 20px;

        .time {
            text-align: center;
            font-size: 10px;
            color: #a8a8aa;
        }

        &-value {
            margin-top: 5px;
            background-color: #e9e9eb;
            max-height: 500px;
            overflow: auto;
            padding: 10px;
            border-radius: 10px;
            word-wrap: break-word;
        }
    }

    &-footer {
        padding: 10px 20px;
    }
}
</style>