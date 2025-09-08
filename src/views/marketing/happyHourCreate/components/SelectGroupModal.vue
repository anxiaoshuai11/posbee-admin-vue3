<template>
    <Modal v-model="visible" :title="$t('selectCategory')" :cancel-text="$t('cancel')" @confirm="submitFun" @cancel="close" body-class="custom-modal-body">
        <div>
            <div class="d-flex">
                <vue-perfect-scrollbar class="role-box">
                    <div class="role-item" :class="{ active: activeMenu.id === item.id }" v-for="item in menuList" :key="item.id" @click="setGroupList(item)">
                        {{ item.name }}
                    </div>
                </vue-perfect-scrollbar>

                <vue-perfect-scrollbar class="employee-box">
                    <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">{{ activeMenu.name }}</el-checkbox>

                    <div class="mt-30 pl-28">
                        <el-checkbox-group v-model="currentChecked" @change="handleCheckedChange">
                            <el-checkbox v-for="item in groupList" :label="item.menuId" :key="item.menuId" @change="(val) => singleChange(val, item.menuId)">
                                {{ item.name }}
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
                    <el-tag class="mr-1 mb-1" style="color: #4f4f4f" v-for="item in selectedGroupList" :key="item.menuId" closable effect="plain" @close="closeTag(item)">
                        <span>{{ item.name }}</span>
                    </el-tag>
                </vue-perfect-scrollbar>
            </div>
        </div>
    </Modal>
</template>

<script>
export default {
    props: {
        menuList: {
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
            activeMenu: {}, //当前选中角色
            currentChecked: [], //当前显示选中id
            historyChecked: [], //历史选中员工id
            groupList: [], //员工列表
            selectedGroupList: [], //已选择员工
            checkAll: false, //全选
            isIndeterminate: false //半选
        };
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    const list = JSON.parse(JSON.stringify(this.initData));
                    this.historyChecked = list.map((item) => item.menuId);
                    this.groupList = this.menuList[0]?.childMenuList;
                    this.activeMenu = this.menuList[0];
                }
            },
            immediate: true,
            deep: true
        },
        //监听当前所在员工列表
        groupList: {
            handler(newVal) {
                this.currentChecked = this.historyChecked.filter((id) => newVal.map((item) => item.menuId).includes(id));
                this.handleCheckedChange();
            },
            immediate: true,
            deep: true
        },
        //历史勾选
        historyChecked: {
            handler(newVal) {
                this.$nextTick(() => {
                    if (this.menuList.length) {
                        const allGroups = this.menuList.flatMap((item) => item?.childMenuList || []);
                        this.selectedGroupList = newVal.map((id) => allGroups.find((item) => item.menuId === id)).filter(Boolean); // 防止有 undefined
                    }
                });
            },
            immediate: true
        }
    },

    methods: {
        //设置员工列表
        setGroupList(item) {
            this.activeMenu = item;
            this.groupList = item?.childMenuList;
        },
        //保存选择
        submitFun() {
            this.$emit('confirm', this.selectedGroupList);
            this.close();
        },
        //全选/非全选/全不选
        handleCheckAllChange(val) {
            const list = this.groupList.map((e) => e.menuId);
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
            this.checkAll = count === this.groupList.length;
            this.isIndeterminate = count > 0 && count < this.groupList.length;
        },
        //勾选/取消单个
        singleChange(val, menuId) {
            if (val) {
                this.historyChecked.push(menuId);
            } else {
                this.historyChecked = this.historyChecked.filter((id) => id !== menuId);
            }
        },
        closeTag(item) {
            this.historyChecked = this.historyChecked.filter((id) => id !== item.menuId);
            //如果删除的员工在当前显示列表中
            if (this.currentChecked.includes(item.menuId)) {
                this.currentChecked = this.currentChecked.filter((id) => id !== item.menuId);
                this.checkAll = false;
                let count = this.currentChecked.length;
                this.isIndeterminate = count > 0 && count < this.groupList.length;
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
            this.groupList = [];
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
