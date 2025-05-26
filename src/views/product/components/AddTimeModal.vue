<template>
    <Modal v-model="visible" :title="modalTitle" size="lg" @confirm="saveFun" @cancel="cancelBtnFun">
        <b-row>
            <b-col lg="11" md="12" sm="12" class="mx-auto">
                <b-row class="mt-40">
                    <b-col cols="12" lg="4" md="4">
                        <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="limitTimeTypeOption" :clearable="false" />
                    </b-col>
                </b-row>
                <b-row v-show="limitTmeType.type === 'day'" class="mb-40">
                    <b-col sm="12" md="12" lg="12">
                        <DaySet
                            ref="DaySet"
                            v-model="daySetTimeArr"
                            :options="{
                                titleWrp: true,
                                timePickerClass: showPrice ? 'w-lg-160 w-md-160 w-sm-200' : ''
                            }"
                        >
                            <template v-slot:endAfter="{ data }" v-if="showPrice">
                                <b-input-group prepend="$" append="" class="input-group-merge w-120 ml-20">
                                    <b-form-input type="number" class="h-40" v-model="data.price" :placeholder="$t('cost')" />
                                </b-input-group>
                            </template>
                        </DaySet>
                    </b-col>
                </b-row>
                <b-row v-show="limitTmeType.type === 'week'" class="mb-40">
                    <b-col sm="12" md="12" lg="12">
                        <WeekSet
                            ref="WeekSet"
                            v-model="weekSetTimeArr"
                            :options="{
                                timePickerClass: showPrice ? 'w-lg-160 w-md-160 w-sm-200' : ''
                            }"
                        >
                            <template v-slot:endAfter="{ data }" v-if="showPrice">
                                <b-input-group prepend="$" append="" class="input-group-merge w-120 ml-20">
                                    <b-form-input class="h-40" v-model="data.price" @keydown="(event) => priceKeyDownFun(event, data.price)" :placeholder="$t('cost')" />
                                </b-input-group>
                            </template>
                        </WeekSet>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import DaySet from '@/components/NewBusinessHours/DaySet';
import WeekSet from '@/components/NewBusinessHours/WeekSet';
import { businessHours } from '@/mixins/businessHours';
import { positiveIntegerFractionalPart } from '@/utils/validators';

export default {
    components: {
        DaySet,
        WeekSet
    },
    props: {
        timeTable: {
            type: Array,
            default: () => []
        },
        //按周还是按天
        availableType: {
            type: Number,
            default: 1
        },
        modalTitle: {
            type: String,
            default: ''
        },
        showPrice: {
            type: Boolean,
            default: true
        }
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //按天设置
            { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //按周设置
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false }
        ];
        return {
            visible: false,
            limitTmeType: this.limitTimeTypeOption[0]
        };
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
            if (!this.timeTable.length) {
                this.initTimeFun();
                return;
            }
            //按天
            if (this.availableType === 1) {
                this.setDayAvailableTimeVO(this.timeTable);
            }
            //按周
            if (this.availableType === 2) {
                let weekAvailableTimeVO = {};
                //将数组转为指定的二维数组
                for (let i = 1; i <= 7; i++) {
                    weekAvailableTimeVO[i] = this.timeTable.filter((item) => i === item.dayNum);
                }
                this.setWeekAvailableTimeVO(weekAvailableTimeVO);
            }
            this.limitTmeType = this.limitTimeTypeOption.find((item) => item.availableType == this.availableType);
        }
    },
    methods: {
        saveFun() {
            if (this.limitTmeType.type === 'day') {
                this.$refs['DaySet'].checkFrom().then((res) => {
                    this.checkPrice(this.getDayBusiness()).then((success) => {
                        if (!success) {
                            return;
                        }
                        this.visible = false;
                        this.$emit('update:timeTable', this.getDayBusiness());
                    });
                });
            } else if (this.limitTmeType.type === 'week') {
                this.$refs['WeekSet'].checkFrom().then((res) => {
                    this.checkPrice(this.getWeekBusiness()).then((success) => {
                        if (!success) {
                            return;
                        }
                        this.visible = false;
                        this.$emit('update:timeTable', this.getWeekBusiness());
                    });
                });
            }
            this.$emit('update:availableType', this.limitTmeType.availableType);
        },
        checkPrice(value) {
            return new Promise((resolve, reject) => {
                let error = {
                    check: true,
                    msg: ''
                };
                if (this.showPrice) {
                    error.check = value.every((item) => {
                        if (!item.price) {
                            error.msg = this.$t('checkPriceTips');
                            return false;
                        }
                        return true;
                    });
                }

                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        cancelBtnFun() {
            this.$emit('cancel');
            this.visible = false;
        },
        priceKeyDownFun(event, val) {
            positiveIntegerFractionalPart(event, val);
        }
    }
};
</script>

<style lang="scss" scoped>
.h-40 {
    height: 40px;
}
</style>
