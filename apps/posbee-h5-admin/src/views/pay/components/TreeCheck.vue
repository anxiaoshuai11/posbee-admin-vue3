<template>
    <div>
        <div class="meal-box d-flex align-items-center">
            <i class="el-icon-caret-right icon mr-12" :class="{ rotate90: copyTreeData.show }" @click="copyTreeData.show = !copyTreeData.show"></i>
            <b-form-checkbox v-model="copyTreeData.check" class="mr-12" @change="nodeChange($event, copyTreeData.level, copyTreeData)" />
            <el-tooltip class="item" effect="light" :content="copyTreeData.name" :open-delay="450" placement="top" :manual="true" :value="copyTreeData.showTooltip">
                <div class="text-omit" @mouseenter="showTooltip(copyTreeData, 1, 'showTooltip')" @mouseleave="hideTooltip(copyTreeData, 1, 'showTooltip')">{{ copyTreeData.name }}</div>
            </el-tooltip>
        </div>
        <div v-show="copyTreeData.show">
            <div v-for="(child, index) in copyTreeData.childMenuList" :key="child.id">
                <div class="first-box d-flex align-items-center">
                    <i v-if="hasChildren(child)" class="el-icon-caret-right icon mr-12" :class="{ rotate90: child.show }" @click="child.show = !child.show"></i>
                    <b-form-checkbox v-model="child.check" class="mr-12" @change="nodeChange($event, child.level, child)" />
                    <el-tooltip class="item" effect="light" :content="child.name" transition="" :open-delay="450" placement="top" :manual="true" :value="child.showNametip">
                        <div class="text-omit" @mouseenter="showTooltip(child, index, 'showNametip')" @mouseleave="hideTooltip(child, index, 'showNametip')">{{ child.name }}</div>
                    </el-tooltip>
                </div>
                <div v-show="child.show">
                    <div class="second-box d-flex align-items-center" v-for="(subChild, subIndex) in child.childMenuList" :key="subChild.id">
                        <b-form-checkbox v-model="subChild.check" class="mr-12" @change="nodeChange($event, subChild.level, child)" />
                        <el-tooltip class="item" effect="light" :content="subChild.name" transition="" :open-delay="450" placement="top" :manual="true" :value="subChild.showSubNametip">
                            <div class="text-omit" @mouseenter="showTooltip(subChild, subIndex, 'showSubNametip')" @mouseleave="hideTooltip(subChild, subIndex, 'showSubNametip')">
                                {{ subChild.name }}
                            </div>
                        </el-tooltip>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'TreeCheck',
    props: {
        treeData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            copyTreeData: {},
            tooltipTimeouts: {} // 用来存储 setTimeout 引用
        };
    },
    watch: {
        treeData: {
            handler(newVal) {
                this.copyTreeData = { ...newVal };
            },
            immediate: true
        }
    },
    methods: {
        // 节点改变
        nodeChange(check, level, value) {
            // 根据不同的级别调用对应的处理函数
            const obj = {
                0: this.handleLevl0,
                1: this.handleLevl1,
                2: this.handleLevl2
            };
            obj[level](check, value);
            this.$emit('change', this.copyTreeData);
        },
        // 判断是否有子级
        hasChildren(value) {
            return value?.childMenuList && value.childMenuList.length > 0;
        },
        // 处理等级为0级别
        handleLevl0(check, value) {
            this.selectAllChildren(check, value);
        },
        // 处理等级为1级别
        handleLevl1(check, value) {
            this.selectAllChildren(check, value);
            this.copyTreeData.check = this.isAllChildCheck(this.copyTreeData);
        },
        // 处理等级为2级别
        handleLevl2(check, value) {
            // 分组是否已经全选
            const isCheck = this.isAllChildCheck(value);

            // 找到对应的子分组修改选中状态
            this.copyTreeData.childMenuList = this.copyTreeData.childMenuList.map((item) => {
                if (item.id === value.id) {
                    item.check = isCheck;
                }
                return item;
            });

            // 更新菜单选中状态
            this.copyTreeData.check = this.isAllChildCheck(this.copyTreeData);
        },
        // 将子级的选中状态同步
        selectAllChildren(check, value) {
            // 判断是否有子分组
            if (!this.hasChildren(value)) return value;

            value.childMenuList.map((item) => {
                item.check = check;
                if (this.hasChildren(item)) {
                    this.selectAllChildren(check, item);
                }
            });
        },
        // 是否全选子级
        isAllChildCheck(value) {
            // 选中的分组数量
            const checkNum = value.childMenuList.filter((item) => item.check).length;
            // 分组总数量
            const childNum = value.childMenuList.length;
            // 选中数量等于总数量代表分组已经全选
            return checkNum === childNum;
        },
        showTooltip(item, index, name) {
            const timeoutKey = `${index}-${name}`;
            this.tooltipTimeouts[timeoutKey] = setTimeout(() => {
                this.$set(item, name, true);
            }, 500);
        },
        hideTooltip(item, index, name) {
            const timeoutKey = `${index}-${name}`;
            clearTimeout(this.tooltipTimeouts[timeoutKey]);
            this.$set(item, name, false);
        }
    }
};
</script>

<style lang="scss" scoped>
.meal-box {
    padding: 12px 20px;
    background: #f3f2f7;
}
.first-box {
    padding: 12px 85px 12px 50px;
    border-bottom: 1px solid #f3f2f7;
}
.second-box {
    padding: 12px 90px;
}
.icon {
    transition: transform 0.3s ease;
}
.rotate90 {
    transform: rotate(90deg);
}
.text-omit {
    width: fit-content; /* 这里是关键获取具体宽度，避免弹性盒子无限延长 */
    word-break: break-all;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1; /* 这里是超出几行省略 */
    overflow: hidden;
}
</style>
