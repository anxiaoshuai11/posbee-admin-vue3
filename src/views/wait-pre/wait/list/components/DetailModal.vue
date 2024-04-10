<template>
    <!--等位详情页-->
    <Modal v-model="visible" modalType="detail" :title="$t('waitDetail')" @confirm="" @cancel="visible = false">
        <div class="detail--header">
            <div class="detail--header--item fontBold">{{merchantName}}</div>
            <div class="detail--header--item">
                <div>
                    <div class="fontBold">{{detail.customerName}}</div>
                    <div>{{detail.mobile}}</div>
                </div>
            </div>
            <div class="detail--header--item">
                <div>
                    <div class="fontBold">{{detail.ticketNum}}({{detail.customerNum}})</div>
                    <!--<div>5号桌</div>-->
                </div>
            </div>
        </div>
        <div class="detail--contentWrp mb-40">
            <div class="detail--contentWrp--content">
                <div class="itemWrp">
                    <!--订单状态-->
                    <div class="itemWrp-title">{{$t('orderStatus')}}</div>
                    <div class="itemWrp-text">{{orderStatus}}</div>
                </div>
                <!--订单单号-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('orderNumber')}}</div>
                    <div class="itemWrp-text">{{detail.tid}}</div>
                </div> -->
                <div class="itemWrp">
                    <!--提交时间-->
                    <div class="itemWrp-title">{{$t('creatTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(detail.createTime).hhss}}</div>
                        <div class="color999">{{setTime(detail.createTime).year}}</div>
                    </div>
                </div>
                <!--等待/预估时长-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('waitEstimatedTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{startTimeReduceFun(detail).reduce}}</div>
                        <div style="color: #999999">{{startTimeReduceFun(detail).text}}</div>
                    </div>
                </div> -->
                <div class="itemWrp">
                    <!--来源渠道-->
                    <div class="itemWrp-title">{{$t('source')}}</div>
                    <div class="itemWrp-text">{{source}}</div>
                </div>
                <!--到达状态-->
                <!--全部到达-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('arrivalState')}}</div>
                    <div class="itemWrp-text">{{arrivalState}}</div>
                </div> -->
                <div class="itemWrp">
                    <!--订单类型-->
                    <div class="itemWrp-title">{{$t('orderType')}}</div>
                    <!--等位订单-->
                    <div class="itemWrp-text">{{$t('waitOrder')}}</div>
                </div>
                <div class="itemWrp">
                    <!--恢复等位时间-->
                    <div class="itemWrp-title">{{$t('recoveryEquivocationTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(detail.reJoinTime).hhss}}</div>
                        <div class="color999">{{setTime(detail.reJoinTime).year}}</div>
                    </div>
                </div>
                <!--签到时间-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('signInTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(detail.checkinTime).hhss}}</div>
                        <div class="color999">{{setTime(detail.checkinTime).year}}</div>
                    </div>
                </div> -->
                <div class="itemWrp">
                    <!--过号时间-->
                    <div class="itemWrp-title">{{$t('signOverTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(detail.noShowTime).hhss}}</div>
                        <div class="color999">{{setTime(detail.noShowTime).year}}</div>
                    </div>
                </div>
                <div class="itemWrp w-100">
                    <!--备注-->
                    <div class="itemWrp-title" style="width: 20%;">{{$t('remark')}}</div>
                    <div class="itemWrp-text">{{detail.remark}}</div>
                </div>
                <!--标签-->
                <!-- <div class="itemWrp w-100">
                    <div class="itemWrp-title" style="width: 20%;">{{$t('tag')}}</div>
                    <div class="itemWrp-text">
                        <div class="itemWrp-text-tag" :style="setTagStyle(item.tagColor)" v-for="(item, index) in detail.userTagDTOList" :key="index">{{item.tagName}}</div>
                    </div>
                </div> -->
            </div>
        </div>
        <div slot="footer">
            <!--关闭-->
            <b-button class="closeBtn w-94 cancel-btn" variant="outline-primary" @click="visible = false">{{$t('closeBtn')}}</b-button>
        </div>
    </Modal>
</template>

<script>
import { get_wait_detail } from '@/api/modules/wait'
import { formatAMPM, dateFormate, formatSeconds } from '@/utils/time'
import { mapState, mapGetters } from 'vuex'
export default {
    props: {
        waitId: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        this.arrivalStateOption = [
            //未到达
            { label: this.$t('notArrived'), value: 1 },
            //部分到达
            { label: this.$t('partArrive'), value: 5 },
            //全部到达
            { label: this.$t('allArrive'), value: 6 },
        ]
        return {
            visible: false,
            detail: {},
            //订单状态
            orderStatusOption: [
                { label: this.$t('allStates'), value: "" },
                { label: this.$t('havaApplied'), value: "1" },
                { label: this.$t('seated'), value: "6" },
                { label: this.$t('missd'), value: "9" },
                { label: this.$t('merchantCanceled'), value: "2" },
                { label: this.$t('custormerCanceled'), value: "3" },
            ],
        }
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantList']),
        ...mapState('wait', ['sourceOption']),
        ...mapGetters('user', ['merchantName']),
        orderStatus() {
            const { detail, orderStatusOption } = this
            let obj = orderStatusOption.find(item => item.value == detail.status)
            return obj ? obj.label : ''
        },
        source() {
            const { detail, sourceOption } = this
            let obj = sourceOption.find(item => item.value == detail.joinType)
            return obj ? obj.label : ''
        },
        arrivalState() {
            const { detail, arrivalStateOption } = this
            let obj = arrivalStateOption.find(item => item.value == detail.status)
            return obj ? obj.label : '—'
        }
    },
    watch: {
        waitId(newVal) {
            if (!this.visible) {
                return
            }
            get_wait_detail({
                merchantId: this.userInfo.merchantId,
                waitId: newVal
            }).then(res => {
                this.detail = res
            })
        }
    },
    methods: {
        setTagStyle(tagColor) {
            return `background-color: ${tagColor}`
        },
        setTime(time) {
            if (!time) {
                return '—'
            }
            return {
                hhss: formatAMPM(new Date(time).getTime(), 'hh:mm:ss am/pm'),
                year: dateFormate(new Date(time).getTime(), 'yyyy-MM-dd'),
            }
        },
        startTimeReduceFun(item) {
            let obj = {
                reduce: '',
                text: ''
            }
            if (item.timerStartTime) {
                let startObj = { ...JSON.parse(item.timerStartTime) }
                let mm = (Date.now() - startObj.startTime) / 1000
                obj.reduce = formatSeconds(mm)
                let option = { ...JSON.parse(item.timeStart) }
                obj.text = option.text
            }
            return obj
        },
    }
}

</script>

<style lang="scss" scoped>
.detail {
    &--header {
        width: 100%;
        padding: 0 10%;
        margin-top: 2.85rem;
        display: flex;
        &--item {
            width: 33%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            .fontBold {
                font-weight: 400;
                color: #333333;
            }
            .remark {
                font-weight: 400;
                color: #999999;
            }
        }
    }
    &--contentWrp {
        width: 100%;
        margin-top: 1.42rem;
        &--content {
            width: 100%;
            display: flex;
            flex-wrap: wrap;
            border: 1px solid #e6e6e6;
            .itemWrp {
                width: 50%;
                display: flex;
                justify-content: flex-start;
                &-title {
                    width: 40%;
                    background-color: #f5f5fa;
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
                    text-align: right;
                    border-right: 1px solid #e6e6e6;
                    padding: 0.85rem 1.14rem 0.85rem 0;
                    color: #999999;
                    font-size: 1rem;
                    line-height: 1.71rem;
                    font-weight: 400;
                }
                &-text {
                    display: flex;
                    justify-content: flex-start;
                    align-items: center;
                    padding: 0.85rem 0 0.85rem 1.42rem;
                    color: #333333;
                    line-height: 1.71rem;
                    font-weight: 400;
                    &-main {
                        color: #333333 !important;
                    }
                    &-remark {
                        color: #999999;
                    }
                    &-tag {
                        padding: 0.28rem 1rem;
                        border-radius: 1.42rem;
                        background-color: #695aff;
                        font-size: 0.85rem;
                        line-height: 1.21rem;
                        color: #ffffff;
                        &:nth-child(n + 2) {
                            margin-left: 1rem;
                        }
                    }
                }
                .flex-column {
                    flex-direction: column;
                    align-items: flex-start;
                }
                &:nth-child(n + 3) {
                    border-top: 1px solid #e6e6e6;
                }
                &:nth-child(2n) {
                    border-left: 1px solid #e6e6e6;
                }
            }
        }
    }
}

.closeBtn {
    font-size: 1rem;
    margin-bottom: 4.28rem;
}
</style>
