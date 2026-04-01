<template>
    <div class="msgDetail">
        <div class="msg">
            <div class="header">{{ $t('MMSContent') }}</div>
            <div class="body" v-html="msgDetail.contentHtml"></div>
            <el-image style="width: 100px" fit="contain" :src="msgDetail.picStr" :preview-src-list="[msgDetail.picStr]"></el-image>
        </div>
        <div class="msgItem">
            <el-descriptions class="margin-top" :column="2" size="medium" border>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('fontNum') }}
                    </template>
                    <span v-if="msgDetail.content">{{ msgDetail.content.length }} / {{ Math.floor(msgDetail.content.length / 160) + 1 + (msgDetail.picStr ? 1 : 0) }}</span>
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
                    {{ Date.intlDateTimeFormat({ timestamp: msgDetail.sendTime, format: 'MM/DD/YYYY hh:mm a' }) }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('quantitySent') }}
                    </template>
                    {{ msgDetail.successNum }}
                </el-descriptions-item>
                <el-descriptions-item :span="2">
                    <template slot="label">
                        {{ $t('successSent') }}
                    </template>
                    <div class="failItem">{{ msgDetail.successList.join(', ') }}</div>
                </el-descriptions-item>
                <el-descriptions-item :span="2">
                    <template slot="label">
                        {{ $t('failSent') }}
                    </template>
                    <div class="failItem">{{ msgDetail.failList.join(', ') }}</div>
                </el-descriptions-item>
            </el-descriptions>
        </div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
import { get_member_ship_Scope } from '@/api/modules/message';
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
    created() {
        // this.getTotal()
    },
    methods: {
        getMsgType() {
            const sendTypeList = [
                {
                    id: 1,
                    name: this.$t('all')
                },
                {
                    id: 2,
                    name: this.$t('havePoint')
                },
                {
                    id: 3,
                    name: this.$t('noPoint')
                },
                {
                    id: 4,
                    name: `${this.$t('integral')} ≥ ${this.msgDetail.pointFilter}`
                }
            ];
            const name = sendTypeList.find((item) => item.id == this.msgDetail.sendType).name;
            return `${name}(${this.msgDetail.sendNum}${this.$t('peopleunit')})`;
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
