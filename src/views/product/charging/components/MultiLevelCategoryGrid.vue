<template>
    <div class="group">
        <!-- 一级分类 -->
        <div :class="isActive && 'active-group-item'" class="w-100 cursor-pointer groups-item d-flex align-items-center justify-content-between" @click="firstClassClick(treeData)">
            <div class="d-flex align-items-center">
                <div @click.stop>
                    <b-form-checkbox v-model="treeData.check" :indeterminate="treeData.ind" @change="firstClassChange" />
                </div>
                <el-tooltip class="item" effect="light" :content="treeData.name" transition="" :open-delay="450" placement="top" :manual="true" :value="treeData.showTooltip">
                    <div class="groups-name" @mouseenter="showTooltip(treeData, treeData.id, 'showTooltip')" @mouseleave="hideTooltip(treeData, treeData.id, 'showTooltip')">
                        {{ treeData.name }}
                    </div>
                </el-tooltip>
                <span style="color: #695aff; margin-left: 4px">{{ mealNum }}</span>
            </div>

            <div class="triangle-box" v-if="isChild" @click.stop="expand = !expand">
                <div class="triangle" :class="expand && 'triangle-expand'" />
            </div>
        </div>
        <!-- 二级分类 -->
        <div v-show="expand">
            <div
                v-for="child in childData"
                :key="child.menuId"
                :class="menuId === child.menuId && 'active-group-item'"
                class="w-100 cursor-pointer groups-child-item d-flex"
                @click="secondaryClassClick(child)"
            >
                <div @click.stop>
                    <b-form-checkbox
                        v-model="child.check"
                        :indeterminate="child.ind"
                        @change="
                            (val) => {
                                secondaryClassChange(val, child);
                            }
                        "
                    />
                </div>
                <el-tooltip class="item" effect="light" :content="child.name" transition="" :open-delay="450" placement="top" :manual="true" :value="child.showNametip">
                    <div class="groups-name" @mouseenter="showTooltip(child, child.menuId, 'showNametip')" @mouseleave="hideTooltip(child, child.menuId, 'showNametip')">
                        {{ child.name }}
                    </div>
                </el-tooltip>
                <span style="color: #695aff; margin-left: 4px">({{ handleNum(child) }})</span>
            </div>
        </div>
    </div>
</template>
<script>
export default {
    name: 'MultiLevelCategoryGrid',
    props: {
        menuId: {
            type: [Number, String],
            default: ''
        },
        groupedItems: {
            type: Object,
            default: () => {}
        },
        isCount: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            expand: true,
            // 深拷贝后的树形数据
            treeData: {},
            // 子级列表
            childData: [],
            tooltipTimeouts: {} // 用来存储 setTimeout 引用
        };
    },
    computed: {
        // 一级分类是否被选中
        isActive() {
            // 当前分类下没有子菜单，并且选中
            return this.menuId === this.treeData.menuId && this.childData.length === 0;
        },
        // 是否有子级
        isChild() {
            return this.childData.length > 0;
        },
        mealNum() {
            if (this.treeData.hasOwnProperty('mealNum')) {
                return `(${this.handleNum(this.treeData)})`;
            }
            return '';
        }
    },
    watch: {
        groupedItems: {
            handler(newVal) {
                // 深拷贝数据
                this.treeData = this.deepCopy(newVal);
                // 获取子级数据列表 如果为null 默认值为空数组
                this.childData = this.treeData.childMenuList ?? [];
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        // 一级分类点击事件
        firstClassClick(first) {
            // 如果当前分组下有子分组，一级分组只做展开和收起操作，不做选中操作
            if (this.isChild) {
                this.expand = !this.expand;
                return;
            }
            this.$emit('update:menuId', first.menuId);
            this.$emit('click', first.menuId);
        },
        // 一级菜单选项框改变事件
        firstClassChange(val) {
            this.childData.forEach((item) => {
                item.check = val;
                item.ind = false;
            });
            this.treeData.childMenuList = this.childData;
            this.$emit('change', val, this.treeData);
        },
        //  二级分类点击事件
        secondaryClassClick(second) {
            this.$emit('update:menuId', second.menuId);
            this.$emit('click', second.menuId);
        },
        // 二级分类选项框改变事件
        secondaryClassChange(val, child) {
            this.treeData.check = this.childData.every((item) => item.check);
            this.treeData.ind = !this.treeData.check && this.childData.some((item) => item.check);
            this.$emit('change', val, this.treeData, [child]);
        },
        activeGroupFun(group) {
            this.$emit('update:menuId', group.menuId);
            this.$emit('click', group.menuId);
        },
        // 深拷贝
        deepCopy(obj) {
            // 如果传入的不是对象，则直接返回
            if (typeof obj !== 'object' || obj === null) {
                return obj;
            }

            // 如果是数组，则创建一个空数组
            if (Array.isArray(obj)) {
                const newArray = [];
                // 对数组中的每个元素进行递归深拷贝
                obj.forEach((item) => {
                    newArray.push(this.deepCopy(item));
                });
                return newArray;
            }

            // 如果是对象，则创建一个空对象
            const newObj = {};
            // 对对象中的每个属性进行递归深拷贝
            for (let key in obj) {
                if (Object.prototype.hasOwnProperty.call(obj, key)) {
                    newObj[key] = this.deepCopy(obj[key]);
                }
            }
            return newObj;
        },
        handleNum(meal) {
            return this.isCount ? `${meal.checkNum}/${meal.mealNum}` : meal.mealNum;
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
<style scoped lang="scss">
.group {
    width: inherit;
}

.groups-item {
    height: 48px;
    padding: 0 12px;
    border-bottom: 1px solid #e6e6e6;
}

.groups-name {
    width: fit-content;
    word-break: break-word;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1; /* 这里是超出几行省略 */
    overflow: hidden;
}

.groups-child-item {
    display: flex;
    align-items: center;
    height: 48px;
    padding: 0 24px;
    border-bottom: 1px solid #e6e6e6;
    background: #fafafa;
}

.triangle-box {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.triangle {
    width: 0;
    height: 0;
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
    border-right: 8px solid #9a9a9a; /* 根据需要设置高度和颜色 */
}

.triangle-expand {
    transform: rotate(-90deg);
}

.active-group-item {
    background-color: #6a59fc2f;
}
</style>
