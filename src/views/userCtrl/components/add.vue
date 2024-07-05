<template>
    <div class="flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('addUser') }}</h2>
            </div>
        </div>
        <div class="marketBody">
            <el-form ref="form" :model="form" label-width="160px" :rules="rules">
                <el-form-item :label="$t('employeeName')" prop="name">
                    <el-input v-model="form.name" style="width: 30%" maxLength="40"></el-input>
                </el-form-item>
                <el-form-item :label="$t('mobile')" prop="mobile">
                    <el-input v-model="form.mobile" style="width: 30%" maxLength="10"></el-input>
                </el-form-item>
                <el-form-item :label="$t('pinCode')" prop="pinCode">
                    <el-input v-model="form.pinCode" style="width: 30%"></el-input>
                </el-form-item>
                <el-form-item :label="$t('employeeRole')" prop="roleId">
                    <el-select v-model="form.roleId" style="width: 30%">
                        <el-option v-for="item in roleList" :label="item.name" :value="item.roleId"></el-option>
                    </el-select>
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" @click="onSubmit" :loading="loading">{{ $t('saveChanges') }}</el-button>
                    <el-button type="default" @click="goBackFun">{{ $t('cancel') }}</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script>
import { get_role_list, add_user } from '@/api/modules/employee';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            form: {
                name: '',
                roleId: '',
                pinCode: '',
                mobile: ''
            },
            rules: {
                name: [
                    {
                        required: true,
                        message: this.$t('enterUser'),
                        trigger: ['blur', 'change']
                    }
                ],
                mobile: [
                    {
                        required: true,
                        message: this.$t('enterMobile'),
                        trigger: ['blur', 'change']
                    },
                    {
                        len: 10,
                        message: this.$t('phoneIncorrect'),
                        trigger: ['blur', 'change']
                    }
                ],
                roleId: [
                    {
                        validator: (rule, value, callback) => {
                            if (typeof value == 'number') {
                                callback();
                            } else {
                                callback(new Error(this.$t('selectRole')));
                            }
                        },
                        trigger: ['blur', 'change']
                    }
                ],
                pinCode: [
                    {
                        validator: (rule, value, callback) => {
                            if (value.length == 0) {
                                callback(new Error(this.langReplace(this.$t('pinCodeWarn'), [this.pinValue])));
                            } else if (value.length == this.pinValue && this.isNumeric(value)) {
                                callback();
                            } else {
                                callback(new Error(this.langReplace(this.$t('pinCodeWarn'), [this.pinValue])));
                            }
                        },
                        trigger: ['change', 'blur'],
                        required: true
                    }
                ]
            },
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'pinValue', 'roleList'])
    },
    created() {},
    mounted() {},
    methods: {
        isNumeric(value) {
            return /^\d+$/.test(value);
        },
        goBackFun() {
            this.$router.go(-1);
        },
        onSubmit() {
            this.$refs.form.validate((valid) => {
                if (valid) {
                    let param = Vue.util.extend({}, this.form);
                    param.roleId = [param.roleId];
                    this.loading = true;
                    add_user({
                        merchantId: this.userInfo.merchantId,
                        ...param
                    })
                        .then((res) => {
                            this.$message.success(this.langReplace(this.$t('invitContent'), [this.form.name, this.userInfo.username]));
                            this.loading = false;
                            this.goBackFun();
                        })
                        .catch((err) => {
                            this.loading = false;
                        });
                } else {
                    console.log('error submit!!');
                    return false;
                }
            });
        }
    }
};
</script>
<style scoped lang="scss">
.cursor-pointer {
    display: flex;

    .title {
        font-weight: bold;
        margin-top: 5px;
        font-size: 24px;
    }
}

.icon-active {
    width: 32px;
    height: 24px;
    margin-left: 6px;
}

.marketBody {
    margin-top: 100px;
}
</style>
