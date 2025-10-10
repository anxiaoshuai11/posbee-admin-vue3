<template>
    <div class="message">
        <div class="message-header">
            <el-image :src="require('@/assets/images/phone/phoneHeader.png')"></el-image>
        </div>
        <div class="message-content">
            <div class="message-content-value" v-if="messageBody" v-html="messageBody"></div>
            <div v-show="pic" class="message-content-image">
                <el-image :src="pic"></el-image>
            </div>
        </div>
        <div class="message-footer">
            <el-image :src="require('@/assets/images/phone/phoneFooter.png')"></el-image>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
export default {
    computed: {
        ...mapState('message', ['info']),
        messageBody() {
            return this.info.content && this.info.content.length ? this.remarkHtml(this.info.content + " Reply 'STOP' to opt-out.") : null;
        },
        pic() {
            return this.info.images ? this.info.images : '';
        }
    },
    data() {
        return {};
    },
    mounted() {},
    methods: {
        remarkHtml(value) {
            if (value) {
                return value.replace(/\n|\r\n/g, '<br>').replace(/ /g, ' ');
            }
            return;
        }
    }
};
</script>
<style lang="scss" scoped>
.message {
    display: flex;
    flex-direction: column;
    height: 100%;

    &-header {
    }

    &-content {
        flex: 1;
        padding: 10px 20px;
        overflow: auto;
        .time {
            text-align: center;
            font-size: 10px;
            color: #a8a8aa;
        }

        &-value {
            margin-top: 5px;
            background-color: #e9e9eb;
            padding: 10px;
            border-radius: 10px;
            word-wrap: break-word;
        }
        &-image {
            margin-top: 10px;
            img {
                width: 100%;
            }
        }
    }

    &-footer {
        padding: 10px 20px;
    }
}

::v-deep .el-image {
    width: 100%;
}
</style>
