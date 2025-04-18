<template>
    <div class="check-box" :style="boxStyle">
        <div class="manage-role">
            <b-form-checkbox v-if="!disabled" :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange"><h5>FrontStation</h5></b-form-checkbox>
            <h5 v-else>FrontStation</h5>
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
                        <div class="ipt" v-if="role.value === 'MAXIMUM_DISCOUNT' && checkedValues.includes('MAXIMUM_DISCOUNT')">
                            <span>{{ $t('inMax') }}:</span>

                            <b-input-group append="%" class="input-group-merge" :class="{ 'is-invalid': isError }">
                                <b-form-input
                                    @focus="isError = false"
                                    :disabled="disabled"
                                    :placeholder="$t('enterNumbers')"
                                    :class="{ bInput: isError }"
                                    v-model="discountCeiling"
                                    @change="setValue(role)"
                                />
                            </b-input-group>
                            <span class="off">off</span>
                        </div>
                    </div>
                </b-form-checkbox>
            </b-form-checkbox-group>
        </b-form-group>
    </div>
</template>
<script>
import { mapState } from 'vuex';
export default {
    props: {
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
    data() {
        return {
            checkedValues: [],
            roles: [],
            checkAll: false,
            isIndeterminate: false,
            discountCeiling: null,
            permissArray: [],
            isError: false,
            checkboxKey: 'checkboxKey'
        };
    },
    computed: {
        ...mapState('user', ['permissionList'])
    },
    mounted() {},
    watch: {
        permissionList() {
            if (!this.roleList?.length) {
                this.setPermission();
            }
        },
        roleList: {
            handler(newVal) {
                this.permissArray = [];
                if (newVal && newVal.length) {
                    this.setPermission(newVal);
                }
            },
            immediate: true
        },
        checkedValues: {
            handler(val) {
                //如果取消勾选折扣上限，对应的输入框的值要清空
                if (!val.includes('MAXIMUM_DISCOUNT')) {
                    this.discountCeiling = null;
                    this.permissArray?.map((item) => {
                        if (item.value === 'MAXIMUM_DISCOUNT') {
                            item.discountCeiling = null;
                        }
                    });
                }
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
        }
    },
    methods: {
        //显示权限
        setPermission(newVal) {
            newVal = newVal || this.roleList;
            const permissionList = this.deepClone(this.permissionList);
            newVal?.map((item) => {
                if (item.show) {
                    this.checkedValues.push(item.value);
                }

                if (item.discountCeiling) {
                    this.discountCeiling = item.discountCeiling;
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
                    this.$set(item, 'show', target[0].show);
                } else {
                    this.$set(item, 'show', false);
                }
            });
            this.permissArray = permissionList;
            // this.checkedValues = newVal;
            this.isIndeterminate = true;
        },
        handleCheckAllChange(val) {
            this.checkedValues = val ? this.permissArray.map((item) => item.value) : [];
            this.permissArray.map((item) => {
                this.$set(item, 'show', val);
            });
        },
        handleCheckedChange(array) {
            this.permissArray.map((item) => {
                let target = array.filter((tar) => tar == item.value);
                this.$set(item, 'show', target.length > 0);
            });
        },
        setValue(val) {
            if (!/^(100|([1-9]\d{0,1}))$/.test(this.discountCeiling)) {
                // 如果输入的值不是非负整数，清空输入框
                this.discountCeiling = null;
            } else {
                this.$set(val, 'discountCeiling', this.discountCeiling);
            }
        },
        checkValue() {
            this.isError = !/^(100|([1-9]\d{0,1}))$/.test(this.discountCeiling) || !this.discountCeiling;
            return this.isError;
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
