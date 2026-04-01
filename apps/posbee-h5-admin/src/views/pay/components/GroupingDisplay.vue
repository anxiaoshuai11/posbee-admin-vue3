<template>
    <div class="GroupingDisplay">
        <div class="d-flex justify-content-between align-items-center my-12">
            <span class="color333 font-weight-bolder font-medium-1">{{ title }}</span>
            <b-button variant="flat-primary" class="p-0 mr-12" @click="addGroup">{{ buttonText }}</b-button>
        </div>
        <div v-loading="loading" class="grouping-container p-12">
            <div>
                <slot name="title"></slot>
            </div>
            <div v-if="groups.length > 0" class="grouping-box">
                <div
                    v-for="(item, index) in groups"
                    :key="item.id"
                    class="d-flex justify-content-between item p-12"
                    :class="{ active: active === index }"
                    @mouseenter="active = index"
                    @mouseleave="active = -1"
                >
                    <div>
                        <span class="text-truncate item-name">{{ getDisplayName(item) }}</span>
                        <div class="color999" v-show="type == 'specification' && (useCustomDisplay ? !item.isAllDishes : true)">{{ item.specification }}</div>
                    </div>
                    <b-img src="@assets/image/common/icon-close-violet.svg" v-show="active === index" style="width: 15px; cursor: pointer" @click.stop="removeGroup(item.id)"></b-img>
                </div>
            </div>
            <div v-else class="empty p-12">{{ emptyText }}</div>
        </div>
    </div>
</template>
<script>
export default {
    name: 'GroupingDisplay',
    props: {
        // 标题
        title: {
            type: String,
            default: ''
        },
        // 按钮文字
        buttonText: {
            type: String,
            default: ''
        },
        // 空状态文字
        emptyText: {
            type: String,
            default: ''
        },
        // 展示列表
        groups: {
            type: Array,
            default: () => []
        },
        // 是否显示加载状态
        loading: {
            type: Boolean,
            default: false
        },
        type: {
            type: String,
            default: ''
        },
        // 是否使用自定义显示逻辑（仅在 MealLimitStepModal 中使用）
        useCustomDisplay: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            active: -1
        };
    },
    methods: {
        addGroup() {
            this.$emit('addGroup');
        },
        removeGroup(id) {
            this.$emit('removeGroup', id);
        },
        // 获取显示名称，如果是"所有菜品"，显示完整路径
        getDisplayName(item) {
            // 只有在启用自定义显示逻辑时才使用新逻辑
            if (this.useCustomDisplay) {
                // 如果标记为"所有菜品"，显示完整路径：菜单名 > 分组名 > (所有菜品)
                if (item.isAllDishes) {
                    const parts = [];
                    if (item.menuName) parts.push(item.menuName);
                    if (item.groupName) parts.push(item.groupName);
                    parts.push(`(${this.$t('allDishes')})`);
                    return parts.join(' > ') || item.paths || item.name || '';
                }

                // 如果是按菜品限购（type === 'specification'），显示完整路径：菜单名/分组名/菜品名
                if (this.type === 'specification') {
                    const parts = [];
                    if (item.menuName) parts.push(item.menuName);
                    if (item.groupName) parts.push(item.groupName);
                    if (item.mealName || item.name) parts.push(item.mealName || item.name);

                    // 如果有完整的路径信息，使用斜杠分隔
                    if (parts.length > 0) {
                        return parts.join('/');
                    }

                    // 如果 paths 是字符串格式，尝试转换
                    if (item.paths && typeof item.paths === 'string') {
                        // 如果 paths 是用 " > " 分隔的，转换为斜杠分隔
                        if (item.paths.includes(' > ')) {
                            return item.paths.replace(/\s*>\s*/g, '/');
                        }
                        return item.paths;
                    }
                }

                // 如果有 paths 且不是"所有菜品"，优先使用 paths
                if (item.paths && typeof item.paths === 'string') {
                    return item.paths;
                }
            }

            // 默认逻辑：优先使用 paths，否则使用 name（保持向后兼容）
            if (item.paths && typeof item.paths === 'string') {
                return item.paths;
            }

            // 否则使用 name
            return item.name || '';
        }
    }
};
</script>
<style scoped lang="scss">
.grouping-container {
    background: #f4f3ff;
    border-radius: 8px;
}
.grouping-box {
    max-height: 250px;
    overflow-y: scroll;
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(auto-fill, minmax(calc(33.333% - 12px), 1fr));
    flex-wrap: wrap;

    .item {
        background: #ffffff;
        box-sizing: border-box;
        border-radius: 4px;
        border: #fff solid 1px;
        transition: border-color 0.3s, box-shadow 0.3s;

        &.active {
            border-color: #6b5aff;
            box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;
        }

        .item-name {
            width: 190px; /* 固定宽度 */
            overflow: hidden; /* 溢出隐藏 */
            text-overflow: ellipsis; /* 溢出显示省略号 */
            display: -webkit-box; /* 使用 flexbox 的弹性盒子模型 */
            -webkit-box-orient: vertical; /* 设置为垂直排列 */
            -webkit-line-clamp: 2; /* 最多显示两行 */
            white-space: normal; /* 正常换行 */
            word-break: normal; /* 强制断行 */
            overflow-wrap: break-word; /* 当行太长时进行断行 */
            line-height: 1.2em; /* 设置行高，保证两行后内容被隐藏 */
            max-height: 2.4em; /* 设置最大高度为两行的高度 */
        }
    }
}

.empty {
    display: flex;
    justify-content: center;
    background: #f4f3ff;
    border-radius: 8px;
}
</style>
