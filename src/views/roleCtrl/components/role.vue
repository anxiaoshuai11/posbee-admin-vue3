<template>
    <div class="check-box" :style="boxStyle">
        <div class="manage-role">
            <el-checkbox v-if="!disabled" :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange"><h5>FrontStation</h5></el-checkbox>
            <h5 v-else>FrontStation</h5>
        </div>
        <el-checkbox-group v-model="checkedValues" @change="handleCheckedChange" class="checkboxGroup">
            <el-checkbox class="checkboxItem" :disabled="disabled" v-for="role in permissionList" :label="role.label" v-model="role.value"></el-checkbox>
        </el-checkbox-group>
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
            roles: [
                {
                    label: '登录',
                    value: 1
                },
                {
                    label: '登录',
                    value: 2
                },
                {
                    label: '登录',
                    value: 3
                },
                {
                    label: '登录',
                    value: 4
                },
                {
                    label: '登录',
                    value: 5
                },
                {
                    label: '登录',
                    value: 6
                },
                {
                    label: '登录',
                    value: 7
                },
                {
                    label: '登录',
                    value: 8
                },
                {
                    label: '登录',
                    value: 9
                }
            ],
            checkAll: false,
            isIndeterminate: false
        };
    },
    computed: {
        ...mapState('user', ['permissionList'])
    },
    watch: {
        roleList: {
            handler(newVal) {
                if (newVal && newVal.length) {
                    this.isIndeterminate = true;
                    this.checkedValues = newVal;
                    this.handleCheckedChange(newVal);
                }
            },
            immediate: true
        }
    },
    methods: {
        handleCheckAllChange(val) {
            this.checkedValues = val ? this.permissionList.map((item) => item.label) : [];
            this.isIndeterminate = false;
        },
        handleCheckedChange(value) {
            let checkedCount = value.length;
            this.checkAll = checkedCount === this.permissionList.length;
            this.isIndeterminate = checkedCount > 0 && checkedCount < this.permissionList.length;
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
    }
}
</style>
