<template>
    <div class="groups">
        <div :class="{ active: active === null }" class="groups-menu w-100 cursor-pointer d-flex align-items-center" @click="onClick(null)">
            <span class="mr-8" style="font-weight: bold">{{ $t('allCategories') }}</span>
            <div v-html="selectNum(selectedMealTotal, total)"></div>
        </div>
        <vue-perfect-scrollbar id="group-body">
            <div v-for="item in menuList" :key="item.id">
                <div class="w-100 cursor-pointer groups-menu d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                        <el-tooltip class="item" effect="light" :content="item.name" placement="top">
                            <span class="mr-8 text-omit">{{ item.name }}</span>
                        </el-tooltip>
                        <span v-html="selectNum(item.count, item[type == 'specification' ? 'mealSpecificationNum' : 'mealNum'])"></span>
                    </div>
                    <i class="el-icon-caret-top icon" :class="{ rotate180: item.show }" @click="toggleShow(item)"></i>
                </div>
                <div v-show="item.show">
                    <div v-for="group in item.childMenuList" :key="group.menuId">
                        <div class="w-100 cursor-pointer groups-item d-flex justify-content-between" :class="{ active: active === group.menuId }" @click.stop="levelOneClick(group)">
                            <div class="d-flex align-items-center">
                                <el-tooltip class="item" effect="light" :content="group.name" placement="top">
                                    <span class="mr-8 text-omit">{{ group.name }}</span>
                                </el-tooltip>
                                <span v-html="selectNum(group.count, group[type == 'specification' ? 'mealSpecificationNum' : 'mealNum'])"></span>
                            </div>
                            <i v-if="hasChildren(group)" class="el-icon-caret-top icon" :class="{ rotate180: group.show }" @click.stop="toggleShow(group)"></i>
                        </div>
                        <div v-show="group.show">
                            <div
                                v-for="child in group.childMenuList"
                                :key="child.menuId"
                                class="w-100 cursor-pointer groups-child-item d-flex align-items-center"
                                :class="{ active: active === child.menuId }"
                                @click.stop="onClick(child.menuId)"
                            >
                                <el-tooltip class="item" effect="light" :content="child.name" placement="top">
                                    <span class="mr-8 text-omit">{{ child.name }}</span>
                                </el-tooltip>
                                <span v-html="selectNum(child.count, child[type == 'specification' ? 'mealSpecificationNum' : 'mealNum'])"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
export default {
    name: 'MenuGroup',
    props: {
        list: {
            type: Array,
            default: () => []
        },
        selectedList: {
            type: Array,
            default: () => []
        },
        type: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            active: null,
            menuList: this.list
        };
    },
    computed: {
        total() {
            return this.list.reduce((acc, current) => {
                return acc + current[this.type == 'specification' ? 'mealSpecificationNum' : 'mealNum'];
            }, 0);
        },
        selectedMealTotal() {
            return this.selectedList.length;
        }
    },
    watch: {
        selectedList: {
            handler(newVal) {
                this.menuList = this.countList(this.list);
            },
            immediate: true
        }
    },
    methods: {
        onClick(id) {
            this.active = id;
            this.$emit('click', id);
        },
        // 重置active选中
        resetActive() {
            this.active = null;
        },
        levelOneClick(group) {
            if (group.childMenuList.length > 0) return;
            this.onClick(group.menuId);
        },
        toggleShow(item) {
            item.show = !item.show;
        },
        selectNum(selectedCount, total) {
            if (selectedCount === 0) {
                return `<span>(${total})</span>`;
            }
            return `<span>(<span style="color: #8157e9;">${selectedCount}</span>/${total})</span>`;
        },
        countSelectedItems(countItem) {
            return this.selectedList.filter((item) => item.menuId === countItem.menuId).length;
        },
        countList(list) {
            if (list == null) {
                return []; // 或者根据实际情况返回适当的默认值
            }
            return list.map((item) => {
                if (item.childMenuList?.length === 0) {
                    // 如果子菜单列表为空，则计算当前菜单项的数量并返回
                    item.count = this.countNum(item.menuId);
                } else {
                    // 如果子菜单列表不为空，则递归计算子菜单列表的数量，并计算当前菜单项的总数量
                    item.childMenuList = this.countList(item.childMenuList);
                    item.count = this.countTotal(item.childMenuList);
                }
                return item;
            });
        },
        // 计算列表中所有菜单项的总数量
        countTotal(list) {
            return list.reduce((acc, current) => {
                return acc + current.count;
            }, 0);
        },

        // 计算特定菜单ID在选中列表中的数量
        countNum(menuId) {
            return this.selectedList.filter((item) => item.menuId === menuId).length;
        },
        // 判断是否有子级
        hasChildren(value) {
            return value?.childMenuList && value.childMenuList.length > 0;
        }
    }
};
</script>

<style scoped lang="scss">
.color {
    color: #8157e9;
}
.groups {
    width: 200px;
    display: flex;
    max-height: 400px;
    flex-flow: column;
    border-right: 1px solid #e6e6e6;

    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
    .active {
        background-color: #6a59fc2f;
    }

    // &-item {
    //     width: calc(100% - 12px);
    //     height: 48px;
    //     padding: 16px 12px;
    //     border-bottom: 1px solid #e6e6e6;
    // }
}
.groups-menu {
    height: 48px;
    padding: 16px 1em;
    border-bottom: 1px solid #e6e6e6;
}
.groups-item,
.groups-child-item {
    display: flex;
    align-items: center;
    height: 48px;
    padding-left: 2em;
    padding-right: 1em;
    border-bottom: 1px solid #e6e6e6;
    background: #fafafa;
}
.groups-child-item {
    padding-left: 3em;
}
.icon {
    transition: transform 0.5s ease;
}
.rotate180 {
    transform: rotate(-180deg);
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
