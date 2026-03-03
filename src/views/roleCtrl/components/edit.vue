<template>
    <div class="flex-column justify-content-between">
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ this.form.roleId ? $t('editRole') : $t('addRole') }}</h2>
            </div>
        </div>
        <div class="marketBody">
            <el-form ref="form" :model="form" label-width="160px" :rules="rules">
                <el-form-item :label="$t('roleName')" prop="name">
                    <el-input v-model="form.name" style="width: 30%" maxLength="50"></el-input>
                </el-form-item>
                <el-form-item :label="$t('describle')" prop="note">
                    <el-input v-model="form.note" style="width: 30%" maxLength="50"></el-input>
                </el-form-item>
                <el-form-item :label="$t('Permissions')">
                    <Role ref="roles1" title="FrontStation" :permissionList="permissionList" :roleList="frontStationSelectedList" :boxStyle="boxStyle" />
                    <Role ref="roles3" :title="$t('merchantPortal')" :permissionList="merchantManagePermissionList" :roleList="merchantManageSelectedList" :boxStyle="boxStyle" />
                    <Role ref="roles2" title="Front Manager APP" :permissionList="frontManagerPermissionList" :roleList="frontManagerAPPSelectedList" :boxStyle="boxStyle" />
                </el-form-item>

                <el-form-item v-if="form.status != 2">
                    <SubmitButton :loading.sync="submitLoading" :text="$t('saveChanges')" @click="onSubmit" />
                    <b-button class="cancel-btn ml-20" variant="outline-primary" @click="goBackFun">{{ $t('cancel') }}</b-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script>
import { check_role_name, add_role } from '@/api/modules/user';
import { mapState } from 'vuex';
import Role from './role.vue';
import { multiply100 } from '@/utils/calculate';
export default {
    components: {
        Role
    },
    data() {
        return {
            form: {
                name: '',
                note: ''
            },
            rules: {
                name: [
                    {
                        validator: (rule, value, callback) => {
                            if (value.length == 0) {
                                callback(new Error(this.$t('required')));
                            } else if (value == this.name) {
                                callback();
                            } else {
                                let param = {
                                    merchantId: this.userInfo.merchantId,
                                    name: value
                                };
                                check_role_name(param)
                                    .then((res) => {
                                        callback();
                                    })
                                    .catch((err) => {
                                        callback(new Error(err.msg));
                                    });
                            }
                        },
                        trigger: ['blur'],
                        required: true
                    }
                ]
            },
            boxStyle: {
                width: '800px'
            },
            target: null,
            name: '',
            frontStationSelectedList: [],
            frontManagerAPPSelectedList: [],
            merchantManageSelectedList: [],
            submitLoading: false
        };
    },

    computed: {
        ...mapState('user', ['userInfo', 'selectUser', 'roleList', 'permissionList', 'frontManagerPermissionList', 'merchantManagePermissionList'])
    },
    created() {},
    async mounted() {
        await this.$store.dispatch('user/getPermissionList', 'MERCHANT_POWER');
        await this.$store.dispatch('user/getPermissionList', 'MANAGE_APP_POWER');
        await this.$store.dispatch('user/getPermissionList', 'MERCHANT_MANAGE_POWER');
        let data = this.$route.query.target ? JSON.parse(this.$route.query.target) : null;
        if (data) {
            this.name = data.name;
            this.form = data;
            this.frontStationSelectedList = JSON.parse(data.rule).filter((ruleItem) => this.permissionList.some((item) => item.value == ruleItem.value));
            this.frontManagerAPPSelectedList = JSON.parse(data.rule).filter((ruleItem) => this.frontManagerPermissionList.some((item) => item.value == ruleItem.value));
            this.merchantManageSelectedList = JSON.parse(data.rule).filter((ruleItem) => this.merchantManagePermissionList.some((item) => item.value == ruleItem.value));
        }
    },
    methods: {
        goBackFun() {
            this.$router.go(-1);
        },
        onSubmit({ showSubmitLoading }) {
            this.$refs.form.validate((valid) => {
                if (valid) {
                    if (!this.$refs.roles1.checkValue()) {
                        return;
                    }
                    showSubmitLoading(true);
                    //保底策略，防止提交的时候discountCeiling字段为null
                    let rule1 = JSON.parse(JSON.stringify(this.$refs.roles1.permissArray)).map((item) => {
                        if (item.hasOwnProperty('discountCeiling')) {
                            if (item.discountCeiling === null) {
                                item.discountCeiling = '';
                            } else {
                                //兜底，提交的时候一定要为string
                                item.discountCeiling = String(item.discountCeiling);
                            }
                        }
                        if (item.value === 'ORDER_DISCOUNT_AMOUNT') {
                            item.inputValue = multiply100(Number(item.inputValue)).toString();
                        }
                        //要转成string
                        if (item.hasOwnProperty('inputValue')) {
                            item.inputValue = String(item.inputValue);
                        }
                        return item;
                    });
                    let rule2 = JSON.parse(JSON.stringify(this.$refs.roles2.permissArray));
                    let rule3 = JSON.parse(JSON.stringify(this.$refs.roles3.permissArray));
                    let param = {
                        note: this.form.note,
                        merchantId: this.userInfo.merchantId,
                        name: this.form.name,
                        rule: JSON.stringify(rule1.concat(rule2).concat(rule3)),
                        id: this.form.roleId ? this.form.roleId : null
                    };
                    add_role(param)
                        .then(async (res) => {
                            await this.$store.dispatch('menu/getMenuList', { merchantId: this.userInfo.merchantId });
                            this.goBackFun();
                        })
                        .finally((err) => {
                            showSubmitLoading(false);
                        });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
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
    margin-top: 20px;
    background: #fff;
    padding: 50px 0;
    .pinCode {
        display: flex;
        .iptList {
            display: flex;
            width: 30%;
            .el-input__inner {
                text-align: center;
            }
        }

        .btn {
            margin-left: 15px;
            color: #7367f0;
        }
    }
}
</style>
