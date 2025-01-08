<template>
    <!--预约详情页-->
    <Modal v-model="visible" modalType="detail" :title="$t('bookingDetails')" @confirm="" @cancel="visible = false">
        <div class="detail--header">
            <div class="detail--header--item">
                <!--预约人-->
                <div class="attribute">
                    <span>{{ $t('reservationMan') }}：</span>
                    <span class="fontBold">{{ curItem.customerName }}</span>
                    <!-- <div>{{merchantName}}</div> -->
                </div>
                <!--预约桌台-->
                <div class="attribute">
                    <span>{{ $t('preTable') }}：</span>
                    <span class="fontBold">{{ setPreTable(curItem.tableName) }}</span>
                </div>
                <!--预约电话-->
                <div class="attribute">
                    <span>{{ $t('prePhone') }}：</span>
                    <span class="fontBold">{{ curItem.mobile }}</span>
                </div>
                <!--预约人数-->
                <div class="attribute">
                    <span>{{ $t('numberOfGuests') }}：</span>
                    <span class="fontBold">{{ curItem.customerNum }}</span>
                </div>
                <!--用餐时间-->
                <div class="attribute">
                    <span>{{ $t('mealStart') }}：</span>
                    <span class="fontBold" style="margin-right: 10px">{{ setTime(curItem.reservationTime).hhss }}</span>
                    <span class="fontBold">{{ setTime(curItem.reservationTime).year }}</span>
                </div>
            </div>
        </div>
        <!--备注-->
        <div class="attribute">
            <span>{{ $t('remark') }}：</span>
            <span class="fontBold">{{ curItem.remark }}</span>
        </div>
        <div class="detail--contentWrp mb-40">
            <div class="detail--contentWrp--content">
                <div class="itemWrp">
                    <!--订单状态-->
                    <div class="itemWrp-title">{{ $t('orderStatus') }}</div>
                    <div class="itemWrp-text">{{ orderStatus }}</div>
                </div>
                <!--订单单号-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('orderNumber')}}</div>
                    <div class="itemWrp-text">{{curItem.rid}}</div>
                </div> -->
                <div class="itemWrp" v-if="curItem.status === 2 || curItem.status === 3">
                    <!--到店时间-->
                    <div class="itemWrp-title">{{ $t('cancellationTime') }}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{ setTime(curItem.cancelTime).hhss }}</div>
                        <div class="color999">{{ setTime(curItem.cancelTime).year }}</div>
                    </div>
                    <div class="itemWrp-text" v-if="!curItem.cancelTime">—</div>
                </div>
                <div class="itemWrp" v-if="curItem.status === 6">
                    <!--到店时间-->
                    <div class="itemWrp-title">{{ $t('seatingTime') }}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{ setTime(curItem.seatTime).hhss }}</div>
                        <div class="color999">{{ setTime(curItem.seatTime).year }}</div>
                    </div>
                    <div class="itemWrp-text" v-if="!curItem.seatTime">—</div>
                </div>
                <div class="itemWrp">
                    <!--提交时间-->
                    <div class="itemWrp-title">{{ $t('creatTime') }}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{ setTime(curItem.createTime).hhss }}</div>
                        <div class="color999">{{ setTime(curItem.createTime).year }}</div>
                    </div>
                </div>
                <div class="itemWrp">
                    <!--来源渠道-->
                    <div class="itemWrp-title">{{ $t('source') }}</div>
                    <div class="itemWrp-text">{{ source }}</div>
                </div>
                <!--到店方式-->
                <!-- <div class="itemWrp">
                  <div class="itemWrp-title">{{$t('inStoreMode')}}</div>
                  <div class="itemWrp-text">{{$t('independentArrival')}}</div>
                </div> -->
                <!--到达状态-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('arrivalState')}}</div>
                    <div class="itemWrp-text">{{arrivalState}}</div>
                </div> -->
                <div class="itemWrp">
                    <!--订单类型-->
                    <div class="itemWrp-title">{{ $t('orderType') }}</div>
                    <!--预约订单-->
                    <div class="itemWrp-text">{{ $t('reservationOrder') }}</div>
                </div>
                <!--签到时间-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('signInTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(curItem.preSeatTime).hhss}}</div>
                        <div class="color999">{{setTime(curItem.preSeatTime).year}}</div>
                    </div>
                </div> -->
                <!--过号时间-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('signOverTime')}}</div>
                    <div class="itemWrp-text flex-column" v-if="curItem.cancelTime">
                        <div class="color333">{{setTime(curItem.cancelTime).hhss}}</div>
                        <div class="color999">{{setTime(curItem.cancelTime).year}}</div>
                    </div>
                    <div class="itemWrp-text" v-if="!curItem.cancelTime">—</div>
                </div> -->
                <!--恢复预约时间-->
                <!-- <div class="itemWrp">
                    <div class="itemWrp-title">{{$t('restoreReservationTime')}}</div>
                    <div class="itemWrp-text flex-column">
                        <div class="color333">{{setTime(curItem.reJoinTime).hhss}}</div>
                        <div class="color999">{{setTime(curItem.reJoinTime).year}}</div>
                    </div>
                </div> -->

                <!--标签-->
                <!-- <div class="itemWrp w-100">
                    <div class="itemWrp-title" style="width: 20%;">{{$t('tag')}}</div>
                    <div class="itemWrp-text">
                        <div class="itemWrp-text-tag" v-for="(item, index) in curItem.userTagDTOList" :key="index">{{item.tagName}}</div>
                    </div>
                </div> -->
            </div>
        </div>
    </Modal>
</template>

<script>
import { get_reservation_detail } from '@/api/modules/pre';
import { mapState, mapGetters } from 'vuex';
import { dateFormate, formatSeconds } from '@/utils/time';
export default {
    props: {
        rid: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        this.arrivalStateOption = [
            //未到达
            { label: this.$t('notArrived'), value: 1 },
            //部分到达
            { label: this.$t('partArrive'), value: 4 },
            //全部到达
            { label: this.$t('allArrive'), value: 5 }
        ];
        return {
            visible: false,
            curItem: {},
            //订单状态
            orderStatusOption: [
                { label: this.$t('allStates'), value: '' },
                { label: this.$t('hasReserved'), value: '1' },
                { label: this.$t('seated'), value: '6' },
                { label: this.$t('missd'), value: '9' },
                { label: this.$t('merchantCanceled'), value: '2' },
                { label: this.$t('custormerCanceled'), value: '3' }
            ]
        };
    },
    computed: {
        ...mapGetters('user', ['merchantName']),
        ...mapState('pre', ['sourceOption']),
        orderStatus() {
            const { curItem, orderStatusOption } = this;
            // let obj = orderStatusOption.find(item => item.value == curItem.status)
            // return obj ? obj.label : ''
            let obj;
            this.orderStatusOption?.map((i) => {
                i.value.split(',').find((val) => {
                    if (curItem.status == val) {
                        obj = i;
                    }
                });
            });
            return obj ? obj.label : '-';
        },
        source() {
            const { curItem, sourceOption } = this;
            let obj = sourceOption.find((item) => item.value == curItem.joinType);
            return obj ? obj.label : '';
        },
        arrivalState() {
            const { curItem, arrivalStateOption } = this;
            let obj = arrivalStateOption.find((item) => item.value == curItem.status);
            return obj ? obj.label : '—';
        }
    },
    watch: {
        visible(newVal) {
            if (newVal && this.rid) {
                get_reservation_detail({ rId: this.rid }).then((res) => {
                    this.curItem = res;
                });
            }
        }
    },
    methods: {
        setTime(time) {
            if (!time) {
                return '—';
            }
            return {
                hhss: Date.intlDateTimeFormat({ timestamp: new Date(time).getTime(), format: 'hh:mm:ss a' }),
                year: Date.intlDateTimeFormat({ timestamp: new Date(time).getTime(), format: 'yyyy-MM-dd' })
            };
        },
        setPreTable(tables) {
            try {
                // 尝试将字符串转换为数组
                const parsedTables = JSON.parse(tables);

                if (Array.isArray(parsedTables) && parsedTables.length > 0) {
                    // 如果转换后的结果是数组且不为空，则将数组转化为逗号间隔的字符串
                    return parsedTables.join(', ');
                } else if (typeof parsedTables === 'string' && parsedTables.trim() !== '') {
                    // 如果转换后的结果是非空字符串，则原样返回
                    return parsedTables;
                } else {
                    // 对于空数组或空字符串，返回 "--"
                    return '--';
                }
            } catch (error) {
                // 如果解析失败，说明 tables 本身就是普通字符串，直接返回
                if (typeof tables === 'string' && tables.trim() !== '') {
                    return tables;
                } else {
                    // 对于空字符串，返回 "--"
                    return '--';
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.detail {
    &--header {
        width: 100%;
        margin-top: 2.85rem;
        display: flex;
        &--item {
            width: 100%;
            display: flex;
            flex-wrap: wrap;
            // flex-direction: column;
            // justify-content: center;
            // align-items: center;
            .fontBold {
                color: #333333;
            }
            .remark {
                font-weight: 400;
                color: #999999;
            }
            .attribute {
                margin-bottom: 20px;
                width: 50%;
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
                border-top: 1px solid #e6e6e6;
                &-title {
                    width: 40%;
                    background-color: #f5f5fa;
                    text-align: right;
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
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
                    }
                }
                .flex-column {
                    flex-direction: column;
                    align-items: flex-start;
                }
                &:nth-child(1) {
                    border-top: none;
                }
                &:nth-child(2) {
                    border-top: none;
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
