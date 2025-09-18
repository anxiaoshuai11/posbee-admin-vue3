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
                    {{ msgDetail.content.length }} / {{ Math.floor((msgDetail.content.length + 24) / 160) + 1 }}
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
                <el-descriptions-item>
                    <template slot="label">
                        {{ $t('membershipScope') }}
                    </template>
                    {{ selectDictLabel(sendTypeList, msgDetail.sendType) }}
                    ({{ msgDetail.sendNum }}{{ $t('peopleunit') }})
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
import { get_member_ship_Scope } from '@/api/modules/message';
export default {
    computed: {
        ...mapState('message', ['msgDetail']),
        ...mapState('user', ['userInfo'])
    },
    data() {
        return {
            total: 0,
            sendTypeList: [
                { value: 1, label: this.$t('all') },
                { value: 2, label: this.$t('havePoint') },
                { value: 3, label: this.$t('noPoint') },
                { value: 4, label: this.$t('lessThan7') },
                { value: 5, label: this.$t('lessThan30') },
                { value: 6, label: this.$t('moreThan30') },
                { value: 7, label: this.$t('moreThan60') },
                { value: 8, label: this.$t('moreThan90') }
            ]
        };
    },
    created() {
        // this.getTotal()
    },
    methods: {
        // getTotal() {
        //     get_member_ship_Scope({
        //             merchantId: this.userInfo.merchantId,
        //             type: this.msgDetail.sendType
        //         }).then(res=>{
        //            this.total = res
        //         })
        // }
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
