<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="title"></SubTitle>
            </div>
        </div>
        <div class="default-card" style="padding: 2vh 5vw">
            <div class="d-flex align-items-center mb-40">
                <div class="d-flex">
                    <div class="d-flex align-items-center">{{ $t('activateActivity') }}</div>
                    <b-form-checkbox v-model="activityEnable" class="ml-12" switch></b-form-checkbox>
                </div>
            </div>
            <div class="d-flex justify-content-between">
                <div class="left-part" style="width: 70%; padding-right: 30px">
                    <validation-observer ref="happyHourForm" tag="form">
                        <div class="fw-700">{{ $t('basicInfo') }}</div>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('enName') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('enName')" rules="required">
                                        <b-form-input v-trim v-model="form.enName" maxlength="100" :placeholder="$t('required')" :disabled="isDisabled" />
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2" :label="$t('zhName')">
                                    <b-form-input v-trim v-model="form.zhName" maxlength="50" :disabled="isDisabled" />
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2" :label="$t('promotionNameSpanish')">
                                    <b-form-input v-trim v-model="form.esName" maxlength="50" :disabled="isDisabled" />
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('activityChannels') }}</span>
                                        </div>
                                    </template>
                                    <validation-provider #default="{ errors }" :name="$t('activityChannels')" rules="required">
                                        <b-form-checkbox-group v-model="activityChannels">
                                            <b-form-checkbox v-for="(item, index) in channelArr" :disabled="isDisabled" :key="index" :value="item.id">
                                                {{ item.label }}
                                            </b-form-checkbox>
                                        </b-form-checkbox-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('eligibleCustomers') }}</span>
                                        </div>
                                    </template>
                                    <b-form-group>
                                        <b-form-radio-group v-model="form.activityCrowd" :disabled="isDisabled" :options="options" class="demo-inline-spacing" name="radio-inline" />
                                    </b-form-group>
                                </b-form-group>
                            </b-col>
                        </b-row>

                        <div class="line"></div>
                        <div class="mt-40 fw-700">{{ $t('freeItemRules') }}</div>
                        <SortTableList ref="sortList" :disabled="isDisabled" :sortList.sync="form.customizationUpSellDTOList" />
                        <div class="line"></div>
                        <div class="mt-40 fw-700">{{ $t('promotionPeriod') }}</div>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('weekdays') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex">
                                        <validation-provider #default="{ errors }" :name="$t('weekdays')" rules="required">
                                            <b-form-checkbox-group v-model="activityWeeks">
                                                <b-form-checkbox v-for="(item, index) in weekArr" :key="index" :value="item.id">{{ item.label }}</b-form-checkbox>
                                            </b-form-checkbox-group>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('startEndDate') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center flex-wrap" style="gap: 10px">
                                        <validation-provider #default="{ errors }" :name="$t('startDate')" rules="required">
                                            <div>
                                                <el-date-picker
                                                    v-model="startDay"
                                                    type="date"
                                                    format="MM/dd/yyyy"
                                                    :placeholder="$t('startDate')"
                                                    style="width: 160px"
                                                    :disabled="isDisabled"
                                                ></el-date-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                        <div class="mx-8">-</div>

                                        <validation-provider #default="{ errors }" :name="$t('endDate')" :rules="alwaysEnable ? '' : 'required'">
                                            <div class="mr-20">
                                                <el-date-picker
                                                    v-model="endDay"
                                                    :disabled="alwaysEnable"
                                                    type="date"
                                                    format="MM/dd/yyyy"
                                                    :placeholder="$t('endDate')"
                                                    style="width: 160px"
                                                ></el-date-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>

                                        <b-form-checkbox v-model="alwaysEnable">{{ $t('longTerm') }}</b-form-checkbox>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                        <b-row>
                            <b-col lg="12" md="12" sm="12">
                                <b-form-group label-cols="2">
                                    <template #label>
                                        <div class="label-required">
                                            <span>{{ $t('timePeriod') }}</span>
                                        </div>
                                    </template>
                                    <div class="d-flex align-items-center flex-wrap" style="gap: 10px">
                                        <validation-provider #default="{ errors }" :name="$t('startTime')" rules="required">
                                            <div>
                                                <el-time-picker v-model="startTime" format="hh:mm A" :placeholder="$t('startTime')" style="width: 160px"></el-time-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                        <div class="mx-8">-</div>
                                        <validation-provider #default="{ errors }" :name="$t('endTime')" rules="required">
                                            <div>
                                                <el-time-picker v-model="endTime" format="hh:mm A" :placeholder="$t('endTime')" style="width: 160px"></el-time-picker>
                                            </div>
                                            <small class="text-danger">{{ errors[0] }}</small>
                                        </validation-provider>
                                    </div>
                                </b-form-group>
                            </b-col>
                        </b-row>
                    </validation-observer>
                </div>
                <div class="right-part">
                    <div class="mb-20 fw-700">{{ $t('enoughMoneyPreview') }}</div>
                    <div class="right-content">
                        <Tabs :tabs="channelArr" @switchTab="handleSwitchTab" />
                        <div class="mt-20">
                            <img class="picture" :src="previewImg" alt="" />
                        </div>
                    </div>
                    <div class="mt-40 w-100 d-flex justify-content-end">
                        <b-button class="mr-20" variant="outline-primary" @click="$router.go(-1)">{{ $t('cancel') }}</b-button>
                        <SubmitButton :loading="submitLoading" :text="$t('save')" @click="submit" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { enough_money_send, enough_money_send_page, enough_money_send_remove, enough_money_send_detail } from '@/api/modules/happyHour.js';
import Tabs from '@/views/marketing/happyHourCreate/components/Tabs.vue';
import { mapState } from 'vuex';
import SortTableList from './components/SortTableList.vue';
export default {
    components: { SortTableList, Tabs },
    data() {
        this.options = [
            { text: this.$t('allCustomers'), value: 1 },
            { text: this.$t('membersOnly'), value: 2 }
        ];

        return {
            submitLoading: false,
            form: {
                id: '',
                enName: '',
                zhName: '',
                esName: '',
                discountRate: '',
                activityCrowd: 1,
                customizationUpSellDTOList: []
            },
            initData: {},
            activityEnable: true,
            alwaysEnable: true,
            //活动渠道
            activityChannels: [6],
            //活动日（周几）
            activityWeeks: [],
            startDay: '',
            endDay: '',
            //活动时间
            startTime: '',
            endTime: '',

            //活动渠道
            channelArr: [
                { id: 6, label: 'Kiosk', preview: require('@/assets/image/marketing/enough-kiosk.png') },
                { id: 1, label: this.$t('onlineOrder'), preview: require('@/assets/image/marketing/enough-oo.png') }
            ],
            //推荐折扣率
            recommendArr: [20, 30, 50],
            weekArr: [
                { id: 1, label: this.$t('mon') },
                { id: 2, label: this.$t('tue') },
                { id: 3, label: this.$t('wed') },
                { id: 4, label: this.$t('thu') },
                { id: 5, label: this.$t('fri') },
                { id: 6, label: this.$t('sat') },
                { id: 7, label: this.$t('sun') }
            ],
            //选择的餐品
            mealList: [],
            //选择的分组
            groupList: [],
            menuList: [],
            previewTabIndex: 6
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        previewImg() {
            const preview = this.channelArr.find((item) => item.id == this.previewTabIndex).preview;
            return preview;
        },
        title() {
            if (this.$route.query.id && !this.$route.query.copy) {
                return this.$t('editEnoughMoneySend');
            } else {
                return this.$t('createEnoughMoneySend');
            }
        },
        isDisabled() {
            if (!this.$route.query.id || this.$route.query.copy || !this.initData.startDay) return false;
            const date = this.initData.startDay;
            const time = JSON.parse(this.initData.activityTimes)[0].startTime;
            const now = Date.zoneDate({ timestamp: Date.now() }).startOf().valueOf();
            const flag = now >= this.combineDateAndTime(date, time);
            return Boolean(flag);
        }
    },
    created() {
        this.startDay = Date.zoneDate().startOf('day').format('MM/DD/YYYY hh:mm:ss A');
    },
    mounted() {
        if (this.$route.query.id) {
            this.happyHourDetail(this.$route.query.id);
        } else {
            this.form.customizationUpSellDTOList = [
                {
                    minimumSpendAmount: '',
                    assIds: [],
                    assList: [],
                    id: Math.random()
                }
            ];
        }
    },
    methods: {
        //详情
        happyHourDetail(id) {
            enough_money_send_detail({ id }).then((res) => {
                this.initData = res;
                this.form.id = res.id;
                this.form.enName = res.enName;
                this.form.zhName = res.zhName;
                this.form.esName = res.esName;
                this.form.activityCrowd = res.activityCrowd;
                this.startDay = Date.intlDateTimeFormat({ timestamp: res.startDay, format: 'MM/DD/YYYY' });
                this.endDay = Date.intlDateTimeFormat({ timestamp: res.endDay, format: 'MM/DD/YYYY' });
                this.activityEnable = res.activityEnable ? true : false;
                this.alwaysEnable = res.alwaysEnable ? true : false;
                this.activityWeeks = JSON.parse(res.activityWeeks);
                this.activityChannels = JSON.parse(res.activityChannels);
                const startTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].startTime);
                const endTime = this.combineDateAndTime(Date.now(), JSON.parse(res.activityTimes)[0].endTime);
                this.startTime = Date.intlDateTimeFormat({ timestamp: startTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                this.endTime = Date.intlDateTimeFormat({ timestamp: endTime, format: 'MM/DD/YYYY hh:mm:ss A' });
                this.form.customizationUpSellDTOList =
                    res && res.merchantFreeItemRulesList
                        ? res.merchantFreeItemRulesList.map((item) => {
                              return {
                                  ...item,
                                  minimumSpendAmount: item.minimumSpendAmount / 100
                              };
                          })
                        : [];
            });
        },

        //保存
        submit() {
            this.$refs.happyHourForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                if (this.form.customizationUpSellDTOList.length === 0) {
                    this.$message.error(this.$t('leastOneEnoughRule'));
                    return;
                }
                let haveNoRule = this.form.customizationUpSellDTOList.some((item) => item.assList.length === 0);
                if (haveNoRule) {
                    this.$message.error(this.$t('enoughMoneyRuleToast'));
                    return;
                }

                if (haveDuplicate) {
                    this.$message.error(this.$t('amountsCannotDuplicate'));
                    return;
                }
                const startDay = Date.localTimestampToTimezone({ timestamp: this.startDay });
                const endDay = Date.localTimestampToTimezone({ timestamp: this.endDay }) + 24 * 60 * 60 * 1000 - 1000;
                if (!this.alwaysEnable && startDay > endDay) {
                    this.$message.error(this.$t('startsEndDayVerif'));
                    return;
                }
                this.startTime = this.setSeconds(this.startTime, 0);
                this.endTime = this.setSeconds(this.endTime, 59);
                const startTime = this.combineDateAndTime(Date.zoneDate().startOf('day').valueOf(), Date.localTimestampToTimezone({ timestamp: this.startTime }));
                const endTime = this.combineDateAndTime(Date.zoneDate().startOf('day').valueOf(), Date.localTimestampToTimezone({ timestamp: this.endTime }));
                if (this.setSeconds(startTime, 0) >= this.setSeconds(endTime, 0)) {
                    this.$message.error(this.$t('startsEndTimeVerif'));
                    return;
                }

                const customizationUpSellDTOList = this.form.customizationUpSellDTOList.map((item) => {
                    return {
                        ...item,
                        minimumSpendAmount: Number(item.minimumSpendAmount) * 100
                    };
                });
                // 检查minimumSpendAmount是否有重复
                let amounts = this.form.customizationUpSellDTOList.map((item) => Number(item.minimumSpendAmount));
                let haveDuplicate = amounts.some((v, i, arr) => arr.indexOf(v) !== i);
                if (haveDuplicate) {
                    this.$message.error(this.$t('amountsCannotDuplicate'));
                    return;
                }
                const params = {
                    id: !this.$route.query.copy && this.form.id ? this.form.id : null,
                    merchantId: this.merchantDetail.merchantId,
                    startDay: startDay,
                    endDay: endDay,
                    activityCrowd: this.form.activityCrowd,
                    activityEnable: this.activityEnable ? 1 : 0,
                    alwaysEnable: this.alwaysEnable ? 1 : 0,
                    activityChannels: JSON.stringify(this.activityChannels),
                    activityWeeks: JSON.stringify(this.activityWeeks),
                    activityTimes: JSON.stringify([{ startTime: startTime, endTime: endTime }]),
                    zhName: this.form.zhName,
                    enName: this.form.enName,
                    esName: this.form.esName,
                    merchantFreeItemRulesList: customizationUpSellDTOList
                };
                this.submitLoading = true;
                enough_money_send(params)
                    .then((res) => {
                        this.$message.success();
                        this.$router.go(-1);
                    })
                    .finally(() => {
                        this.submitLoading = false;
                    });
                // if (this.$route.query.id) {
                //     //复制
                //     if (this.$route.query.copy) {
                //         this.happyHourCreate(params);
                //     } else {
                //         //编辑
                //         params.id = this.$route.query.id;
                //         this.happyHourEdit(params);
                //     }
                // } else {
                //     //创建
                //     this.happyHourCreate(params);
                // }
            });
        },

        //拼接日期和时分秒
        combineDateAndTime(dateTs, timeTs) {
            // 拆分日期部分
            const datePart = Date.intlDateTimeFormat({ timestamp: dateTs, format: 'MM/DD/YYYY hh:mm:ss A' }).split(' ')[0]; // MM/DD/YYYY
            const time = Date.intlDateTimeFormat({ timestamp: timeTs, format: 'MM/DD/YYYY hh:mm:ss A' });
            // 拆分时分秒 + AM/PM
            const timePart = time.split(' ')[1] + ' ' + time.split(' ')[2]; // hh:mm:ss A

            const result = Date.convertToTimeStringInTimezone({ timeString: `${datePart} ${timePart}` });
            // 拼接
            return result;
        },
        setSeconds(timestamp, fixedSeconds = 0) {
            const date = new Date(timestamp);
            date.setSeconds(fixedSeconds, 0); // 设置秒数和毫秒数
            return date.getTime();
        },
        handleSwitchTab(item) {
            this.previewTabIndex = item.id;
        }
    }
};
</script>
<style lang="scss" scoped>
.week {
    padding: 6px 10px;
    color: #7367f0;
    background-color: #fff;
    border-radius: 4px;
    border: 1px solid #7367f0;
    cursor: pointer;
    &.active {
        color: #fff;
        background-color: #7367f0;
    }
}
.tag-box {
    padding: 5px;
    width: 100%;
    height: 100px;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
}
.right-part {
    padding: 3vw;
    border-left: 1px solid #e6e6e6;
    .right-content {
        display: flex;
        flex-direction: column;
        align-items: center;
    }
    .picture {
        width: 376px;
        height: 679px;
        border: 1px solid #e6e6e6;
        border-radius: 10px;
    }
}

::v-deep .form-row {
    align-items: center;
}
</style>
