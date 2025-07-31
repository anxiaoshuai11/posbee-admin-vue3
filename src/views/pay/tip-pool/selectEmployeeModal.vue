<template>
    <Modal v-model="visible" :title="$t('selectEmployee')" :cancel-text="$t('cancel')" @confirm="submitFun" @cancel="close" body-class="custom-modal-body">
        <div>
            <div class="d-flex">
                <vue-perfect-scrollbar class="role-box">
                    <div class="role-item" :class="{ active: activeRole.roleId === item.roleId }" v-for="item in roleList" :key="item.roleId" @click="setEmployeeList(item)">
                        {{ item.name }}
                    </div>
                </vue-perfect-scrollbar>

                <vue-perfect-scrollbar class="employee-box">
                    <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">{{ activeRole.name }}</el-checkbox>

                    <div class="mt-30 pl-28">
                        <el-checkbox-group v-model="currentChecked" @change="handleCheckedChange">
                            <el-checkbox v-for="item in employeeList" :label="item.accountId" :key="item.accountId" @change="(val) => singleChange(val, item.accountId)">
                                {{ item.nickName }}
                            </el-checkbox>
                        </el-checkbox-group>
                    </div>
                </vue-perfect-scrollbar>
            </div>

            <div class="select-area">
                <div class="w-100 mb-16 d-flex justify-content-between align-items-center">
                    <span style="font-size: 16px; font-weight: bold">{{ $t('hasSelectedNum') }}({{ historyChecked.length }})</span>
                    <span class="cursor-pointer" style="color: #f96709" @click="clearChecked">{{ $t('clear') }}</span>
                </div>
                <vue-perfect-scrollbar class="scroll">
                    <el-tag class="mr-1 mb-1" style="color: #4f4f4f" v-for="item in selectedEmployeeList" :key="item.accountId" closable effect="plain" @close="closeTag(item)">
                        <span>{{ item.nickName }}</span>
                    </el-tag>
                </vue-perfect-scrollbar>
            </div>
        </div>
    </Modal>
</template>

<script>
import { get_role_list } from '@/api/modules/employee';
import { mapState } from 'vuex';

export default {
    props: {
        roleList: {
            type: Array,
            default: () => []
        },
        initData: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false, //弹窗显示
            activeRole: {}, //当前选中角色
            currentChecked: [], //当前显示选中id
            historyChecked: [], //历史选中员工id
            employeeList: [], //员工列表
            selectedEmployeeList: [], //已选择员工
            checkAll: false, //全选
            isIndeterminate: false //半选
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    const list = JSON.parse(JSON.stringify(this.initData));
                    this.historyChecked = list.map((item) => item.operatorId);
                    this.employeeList = this.roleList[0]?.roleUserDetailVOList;
                    this.activeRole = this.roleList[0];
                }
            },
            immediate: true,
            deep: true
        },
        // initData: {
        //     handler(newVal) {
        //         console.log('initData', newVal);

        //         const list = JSON.parse(JSON.stringify(newVal));
        //         this.historyChecked = list.map((item) => item.operatorId);
        //         console.log('this.historyChecked1', this.historyChecked);
        //         this.employeeList = this.roleList[0]?.roleUserDetailVOList;
        //         this.activeRole = this.roleList[0];
        //     },
        //     immediate: true,
        //     deep: true
        // },
        //监听当前所在员工列表
        employeeList: {
            handler(newVal) {
                this.currentChecked = this.historyChecked.filter((id) => newVal.map((item) => item.accountId).includes(id));
                this.handleCheckedChange();
            },
            immediate: true,
            deep: true
        },
        //历史勾选
        historyChecked: {
            handler(newVal) {
                this.$nextTick(() => {
                    if (this.roleList.length) {
                        const allEmployees = this.roleList.flatMap((role) => role?.roleUserDetailVOList || []);
                        this.selectedEmployeeList = newVal.map((id) => allEmployees.find((user) => user.accountId === id)).filter(Boolean); // 防止有 undefined
                    }
                });
            },
            immediate: true
        }
    },

    methods: {
        //获取角色列表
        async getRoleList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                showOwner: 1
            };
            const res = await get_role_list(params);
            this.roleList = res;
            this.employeeList = res[0]?.roleUserDetailVOList;
            this.activeRole = res[0];
        },
        //设置员工列表
        setEmployeeList(item) {
            this.activeRole = item;
            this.employeeList = item?.roleUserDetailVOList;
        },
        //保存选择
        submitFun() {
            const list = this.selectedEmployeeList.map((item) => {
                return {
                    operatorId: item.accountId,
                    operatorName: item.nickName,
                    ratio: 0
                };
            });
            this.$emit('submit', list);
            this.close();
        },
        //全选/非全选/全不选
        handleCheckAllChange(val) {
            const list = this.employeeList.map((e) => e.accountId);
            if (val) {
                this.currentChecked = list;
                this.historyChecked = Array.from(new Set([...this.historyChecked, ...list]));
            } else {
                this.currentChecked = [];
                this.historyChecked = this.historyChecked.filter((id) => !list.includes(id));
            }

            this.isIndeterminate = false;
        },

        handleCheckedChange() {
            let count = this.currentChecked.length;
            if (!count) {
                this.checkAll = false;
                this.isIndeterminate = false;
                return;
            }
            this.checkAll = count === this.employeeList.length;
            this.isIndeterminate = count > 0 && count < this.employeeList.length;
        },
        //勾选/取消单个
        singleChange(val, accountId) {
            if (val) {
                this.historyChecked.push(accountId);
            } else {
                this.historyChecked = this.historyChecked.filter((id) => id !== accountId);
            }
        },
        closeTag(item) {
            this.historyChecked = this.historyChecked.filter((id) => id !== item.accountId);
            //如果删除的员工在当前显示列表中
            if (this.currentChecked.includes(item.accountId)) {
                this.currentChecked = this.currentChecked.filter((id) => id !== item.accountId);
                this.checkAll = false;
                let count = this.currentChecked.length;
                this.isIndeterminate = count > 0 && count < this.employeeList.length;
            }
        },
        //清除选中
        clearChecked() {
            this.historyChecked = [];
            this.currentChecked = [];
            this.checkAll = false;
            this.isIndeterminate = false;
        },
        //关闭弹窗
        close() {
            this.employeeList = [];
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.role-box {
    width: 200px;
    height: 375px;
    border-right: 1px solid #e6e6e6;
    .role-item {
        padding: 0 20px 0 20px;
        height: 60px;
        display: flex;
        align-items: center;
        cursor: pointer;
        &.active {
            color: #695aff;
            background-color: #f3f2ff;
        }
    }
}
.employee-box {
    padding: 20px 0 0 20px;
    width: calc(100% - 200px);
    height: 375px;
}

.select-area {
    width: 100%;
    height: 160px;
    padding: 20px 18px;
    border-top: 1px solid #e6e6e6;
}
.scroll {
    height: 100px;
}
.el-checkbox {
    display: block;
    margin-bottom: 30px;
}
</style>
