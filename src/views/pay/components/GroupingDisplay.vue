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
                        <span class="text-truncate">{{ item.name }}</span>
                        <div class="color999" v-show="type == 'specification'">{{ item.specification }}</div>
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
    }
}

.empty {
    display: flex;
    justify-content: center;
    background: #f4f3ff;
    border-radius: 8px;
}
</style>
