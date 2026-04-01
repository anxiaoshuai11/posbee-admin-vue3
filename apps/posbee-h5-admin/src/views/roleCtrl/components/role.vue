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
                                <template v-if="role.value === 'MAXIMUM_DISCOUNT' && !disabled">
                                    <div id="discount-popover-tip" class="popover-icon ml-8"></div>
                                    <b-popover target="discount-popover-tip" triggers="hover" placement="top">
                                        <span>{{ $t('maximumTip') }}</span>
                                    </b-popover>
                                </template>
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
            checkboxKey: 'checkboxKey'
        };
    },
    watch: {
        permissionList() {
            if (!this.roleList?.length) {
                this.setPermission();
            }
        },
        roleList: {
            handler(newVal) {
                if (newVal && newVal.length) {
                    this.setPermission(newVal);
                }
            },
            immediate: true
        },
        checkedValues: {
            handler(val) {
                //如果取消勾选折扣上限，对应的输入框的值要清空
                this.permissArray?.map((item) => {
                    if (item.value === 'MAXIMUM_DISCOUNT' && !val.includes('MAXIMUM_DISCOUNT')) {
                        this.discountCeiling = '';
                        item.discountCeiling = '';
                    }
                    if (item.value === 'ORDER_DISCOUNT' && !val.includes('ORDER_DISCOUNT')) {
                        this.orderDiscountPercentage = '';
                        item.inputValue = '';
                    }
                    if (item.value === 'ORDER_DISCOUNT_AMOUNT' && !val.includes('ORDER_DISCOUNT_AMOUNT')) {
                        this.orderDiscountAmount = '';
                        item.inputValue = '';
                    }
                    if (item.value === 'ITEM_DISCOUNT' && !val.includes('ITEM_DISCOUNT')) {
                        this.itemDiscount = '';
                        item.inputValue = '';
                    }
                });

                // 确保 permissArray 已经设置好，且长度大于0
                if (this.permissArray && this.permissArray.length > 0) {
                    if (val.length === this.permissArray.length) {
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
            },
            immediate: false
        }
    },
    methods: {
        //显示权限
        setPermission(newVal) {
            newVal = newVal || this.roleList;
            const permissionList = this.deepClone(this.permissionList);
            const permissionValueSet = new Set(permissionList.map((item) => item.value)); // 当前权限列表的所有 value
            const checkedValues = [];
            const checkedValuesSet = new Set(); // 用于去重

            newVal?.map((item) => {
                // 只添加属于当前 permissionList 的权限，并且去重
                if (item.show && permissionValueSet.has(item.value) && !checkedValuesSet.has(item.value)) {
                    checkedValues.push(item.value);
                    checkedValuesSet.add(item.value);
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
                const name = permissionList.filter((tar) => tar.value == item.value);
                if (name.length) {
                    this.$set(item, 'label', name[0].label);
                }
            });
            permissionList?.map((item) => {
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

            // 先设置 permissArray
            this.permissArray = permissionList;

            // 先设置 checkedValues（使用 Vue.set 确保响应式）
            this.$set(this, 'checkedValues', checkedValues);

            // 同步设置父 checkbox 的状态（不依赖 watch，直接设置）
            if (checkedValues.length === permissionList.length && permissionList.length > 0) {
                this.isIndeterminate = false;
                this.checkAll = true;
            } else if (checkedValues.length > 0) {
                this.isIndeterminate = true;
                this.checkAll = false;
            } else {
                this.isIndeterminate = false;
                this.checkAll = false;
            }
        },
        handleCheckAllChange(val) {
            this.checkedValues = val ? this.permissArray.map((item) => item.value) : [];
            this.permissArray.map((item) => {
                this.$set(item, 'show', val);
            });
        },
        handleCheckedChange(array) {
            this.permissArray.forEach((item) => {
                this.$set(item, 'show', array.includes(item.value));
            });
        },
        checkValue() {
            //对输入框进行校验
            const inputRefs = ['ITEM_DISCOUNT', 'MAXIMUM_DISCOUNT', 'ORDER_DISCOUNT', 'ORDER_DISCOUNT_AMOUNT'];
            let errorList = inputRefs.map((ref) => {
                return this.$refs[`input_${ref}`]?.[0]?.checkInputValueError();
            });
            //如果有一个输入框校验不通过，返回false
            return !errorList.includes(true);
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
            }
        }
    }
}
</style>
