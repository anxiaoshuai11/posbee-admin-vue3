<template>
    <div class="msgDetail">
        <div class="msg">
            <div class="header">{{ $t('SMSContent') }}</div>
            <div class="body" v-html="msgDetail.contentHtml"></div>
        </div>
        <div class="msgItem">
            <el-descriptions class="margin-top" :column="2" size="medium" border>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('fontNum') }}
                    </template>
                    <span v-if="msgDetail.content">{{ msgDetail.content.length }} / {{ Math.floor(msgDetail.content.length / 160) + 1 + (msgDetail.images ? 1 : 0) }}</span>
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('sumbitPeople') }}
                    </template>
                    {{ msgDetail.accountName }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('creatTime') }}
                    </template>
                    {{ Date.intlDateTimeFormat({ timestamp: msgDetail.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('sendState') }}
                    </template>
                    <div :class="{ faild: msgDetail.status == 3 }">{{ msgDetail.status == 1 ? $t('notSend') : msgDetail.status == 2 ? $t('sendSuccess') : $t('sendFail') }}</div>
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('sendTime') }}
                    </template>
                    <span>{{ Date.intlDateTimeFormat({ timestamp: msgDetail.sendTime, format: 'MM/DD/YYYY hh:mm a' }) }}</span>
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('quantitySent') }}
                    </template>
                    <span>{{ msgDetail.successNum }}</span>
                </el-descriptions-item>
                <el-descriptions-item :span="2">
                    <template slot="label">
                        {{ $t('membershipScope') }}
                    </template>
                    <span>{{ getMsgType() }}</span>
                </el-descriptions-item>
                <el-descriptions-item :span="2">
                    <template slot="label">
                        {{ $t('newCustomerTags') }}
                    </template>
                    <span>{{ getMsgTag() }}</span>
                </el-descriptions-item>
                <!-- <el-descriptions-item>
                    <template slot="label">
                        {{ $t('failNum') }}
                    </template>
                    <div class="failItem">
                        <span>ces1</span>
                        <el-popconfirm :title="$t('是否进行失败补发')">
                            <el-button type="text"  slot="reference">{{$t('failedPart')}}</el-button>
                        </el-popconfirm>

                    </div>
                </el-descriptions-item> -->
            </el-descriptions>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
import { vipRangeFun } from '@/dictionary/sms';
export default {
    computed: {
        ...mapState('message', ['msgDetail']),
        ...mapState('user', ['userInfo'])
    },
    data() {
        return {
            total: 0
        };
    },
    methods: {
        getMsgType() {
            const obj = vipRangeFun().find((item) => item.value === this.msgDetail.sendType);
            return obj ? `${obj.label}(${this.msgDetail.sendNum}${this.$t('peopleunit')})` : '';
        },
        getMsgTag() {
            try {
                if (!this.msgDetail.tag) {
                    return '';
                }
                let tag = this.msgDetail.tag;
                // 如果 tag 是字符串，尝试解析
                if (typeof tag === 'string') {
                    tag = JSON.parse(tag);
                }
                // 确保 tag 是数组
                if (!Array.isArray(tag)) {
                    return '';
                }
                // 处理数组中的项，可能是对象 {tag: 'xxx'} 或直接是字符串
                let str = '';
                tag.forEach((item, index) => {
                    const tagValue = typeof item === 'object' ? item.tag : item;
                    str += `[${tagValue}]${index == tag.length - 1 ? '' : ','}`;
                });
                return str;
            } catch (error) {
                console.error('解析 tag 数据失败:', error);
                return '';
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.msgDetail {
    .msg {
        line-height: 30px;

        .header {
            color: #6c6c6c;
        }

        .body {
            color: #000000;
        }
    }

    .msgItem {
        .failItem {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
    }
    .faild {
        color: red;
    }
}
</style>
