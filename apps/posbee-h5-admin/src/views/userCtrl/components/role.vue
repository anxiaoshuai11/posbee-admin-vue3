<template>
    <div>
        <div class="check-box" :style="boxStyle">
            <div class="manage-role">
                <b-form-checkbox v-if="!disabled" :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">
                    <h5 class="fw-700">{{ title }}</h5>
                </b-form-checkbox>
                <h5 class="fw-700" v-else>{{ title }}</h5>
            </div>
            <!-- <el-checkbox-group v-model="checkedValues" @change="handleCheckedChange">
            <el-checkbox :disabled="disabled" v-for="role in permissionList" :label="role.label" v-model="role.value"></el-checkbox>
        </el-checkbox-group> -->
            <b-form-group>
                <b-form-checkbox-group v-model="checkedValues" name="event-filter" @change="handleCheckedChange" class="checkboxGroup" stacked>
                    <b-form-checkbox class="checkboxItem" v-for="role in permissArray" :disabled="disabled" :key="role.label" name="event-filter" :value="role.value">
                        <div class="checkboxContent">
                            <div class="d-flex">
                                <div class="labels">{{ role.label }}</div>
                                <div v-if="role.value == 'MAXIMUM_DISCOUNT' && !disabled" id="displayName-popover" class="popover-icon ml-8"></div>
                            </div>
                            <!-- 折扣上限-->
                            <PercentageInput
                                :ref="'input_' + role.value"
                                v-if="role.value === 'MAXIMUM_DISCOUNT' && checkedValues.includes('MAXIMUM_DISCOUNT')"
                                :inputVal.sync="discountCeiling"
                                :disabled="disabled"
                                @change="(val) => setValue(role, val)"
                            ></PercentageInput>
                            <!-- 整单折扣按百分比-->
                            <PercentageInput
                                :ref="'input_' + role.value"
                                v-if="role.value === 'ORDER_DISCOUNT' && checkedValues.includes('ORDER_DISCOUNT')"
                                :inputVal.sync="orderDiscountPercentage"
                                :disabled="disabled"
                                @change="(val) => setValue(role, val)"
                            ></PercentageInput>
                            <!-- 整单折扣按金额-->
                            <PriceInput
                                :ref="'input_' + role.value"
                                v-if="role.value === 'ORDER_DISCOUNT_AMOUNT' && checkedValues.includes('ORDER_DISCOUNT_AMOUNT')"
                                :inputVal.sync="orderDiscountAmount"
                                :disabled="disabled"
                                @change="(val) => setValue(role, val)"
                            ></PriceInput>
                            <!-- 单品折扣-->
                            <PercentageInput
                                :ref="'input_' + role.value"
                                v-if="role.value === 'ITEM_DISCOUNT' && checkedValues.includes('ITEM_DISCOUNT')"
                                :inputVal.sync="itemDiscount"
                                :disabled="disabled"
                                @change="(val) => setValue(role, val)"
                            ></PercentageInput>
                        </div>
                    </b-form-checkbox>
                </b-form-checkbox-group>
            </b-form-group>
            <b-popover target="displayName-popover" triggers="hover" placement="top">
                <!--信用卡手续费-->
                <span>{{ $t('maximumTip') }}</span>
            </b-popover>
        </div>
    </div>
</template>
<script>
import PercentageInput from './PercentageInput.vue';
import PriceInput from './PriceInput.vue';
import { divide100 } from '@/utils/calculate';
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        permissionList: {
            type: Array,
            default: []
        },
        disabled: {
            type: Boolean,
            default: false
        },
        roleList: {
            type: Array,
            default: []
        },
        boxStyle: {
            type: Object,
            default: {}
        }
    },
    components: {
        PercentageInput,
        PriceInput
    },
    data() {
        return {
            checkedValues: [],
            roles: [],
            checkAll: false,
            isIndeterminate: false,
            //折扣上限
            discountCeiling: '',
            //单品折扣
            itemDiscount: '',
            //整单折扣按百分比
            orderDiscountPercentage: '',
            //整单折扣按金额
            orderDiscountAmount: '',
            permissArray: [],
            isError: false
        };
    },
    mounted() {},
    watch: {
        roleList: {
            handler(newVal) {
                if (newVal && newVal.length) {
                    this.checkedValues = [];
                    newVal.map((item) => {
                        if (item.show) {
                            this.checkedValues.push(item.value);
                        }

                        if (item.discountCeiling) {
                            this.discountCeiling = item.discountCeiling;
                        }
                        if (item.hasOwnProperty('inputValue')) {
                            if (item.value === 'ITEM_DISCOUNT') {
                                this.itemDiscount = item.inputValue || '';
                            }
                            if (item.value === 'ORDER_DISCOUNT') {
                                this.orderDiscountPercentage = item.inputValue || '';
                            }
                            if (item.value === 'ORDER_DISCOUNT_AMOUNT') {
                                //金额显示要除以100
                                this.orderDiscountAmount = divide100(Number(item.inputValue)).toString();
                            }
                        }
                        const name = this.permissionList.filter((tar) => tar.value == item.value);
                        if (name.length) {
                            this.$set(item, 'label', name[0].label);
                        }
                    });
                    this.permissionList.map((item) => {
                        const target = newVal.filter((tar) => tar.value == item.value);
                        if (target.length) {
                            if (target[0].discountCeiling) {
                                this.$set(item, 'discountCeiling', target[0].discountCeiling);
                            }
                            //如果选中了折扣上限，对应的输入框的值要显示出来
                            if (['ITEM_DISCOUNT', 'ORDER_DISCOUNT'].includes(target[0].value)) {
                                this.$set(item, 'inputValue', target[0].inputValue || '');
                            } else if (target[0].value === 'ORDER_DISCOUNT_AMOUNT') {
                                //金额显示要除以100
                                this.$set(item, 'inputValue', divide100(Number(target[0].inputValue)).toString());
                            }
                            this.$set(item, 'show', target[0].show);
                        } else {
                            this.$set(item, 'show', false);
                        }
                    });
                    this.permissArray = this.permissionList;
                    // this.checkedValues = newVal;
                    this.isIndeterminate = true;
                } else {
                    this.permissArray = this.permissionList;
                }
            },
            immediate: true
        },
        checkedValues: {
            handler(val) {
                if (!val.includes('MAXIMUM_DISCOUNT')) {
                    this.discountCeiling = null;
                }
                if (val.length == this.permissArray.length) {
                    this.isIndeterminate = false;
                    this.checkAll = true;
                } else if (val.length > 0) {
                    this.isIndeterminate = true;
                    this.checkAll = false;
                } else {
                    this.isIndeterminate = false;
                    this.checkAll = false;
                }
            }
        }
    },
    methods: {
        handleCheckAllChange(val) {
            this.checkedValues = val ? this.permissArray.map((item) => item.value) : [];
            val &&
                this.permissArray.map((item) => {
                    this.$set(item, 'show', true);
                });
        },
        handleCheckedChange(array) {
            this.permissArray.map((item) => {
                let target = array.filter((tar) => tar == item.value);
                this.$set(item, 'show', target.length > 0);
            });
        },
        setValue(role, val) {
            if (role.value === 'MAXIMUM_DISCOUNT') {
                this.$set(role, 'discountCeiling', val);
            } else {
                this.$set(role, 'inputValue', val);
            }
        }
    }
};
</script>
<style scoped lang="scss">
.check-box {
    width: 400px;
    background: #f7f6f6;
    padding: 20px;
    margin: 20px 0;
    .manage-role {
        margin-bottom: 10px;
    }
}

.checkboxGroup {
    display: flex;
    flex-wrap: wrap;
    .checkboxItem {
        width: calc(33.33% - 30px);
        .checkboxContent {
            display: flex;
            flex-direction: column;
            .labels {
                line-height: 25px !important;
                color: #2b2727 !important;
            }
            .ipt {
                display: flex;
                margin: 5px 0 5px -26px;
                padding-right: 10px;
                span {
                    min-width: 40px;
                    line-height: 35px;
                }
                .off {
                    margin-left: 5px;
                    min-width: 30px;
                }
            }
        }
    }
}
.append {
    margin-left: 5px;
    line-height: 30px;
}

.bInput {
    border: 1px solid #ff6b6b;
}

.bInput::placeholder {
    color: #ff6b6b;
}
</style>
