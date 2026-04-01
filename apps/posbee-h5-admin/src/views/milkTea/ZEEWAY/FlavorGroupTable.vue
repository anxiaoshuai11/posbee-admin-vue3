<template>
    <div>
        <div class="table-header">
            <b-button variant="primary" @click="$emit('select')">{{ $t('normalSelect') }}</b-button>
            <span class="tip-text">{{ tipText }}</span>
        </div>
        <div>
            <div v-for="(group, gIdx) in groups" :key="group.groupId" class="group-row">
                <div class="group-table">
                    <table class="flavor-table" :class="{ dragging: isDragging }">
                        <colgroup>
                            <col style="width: 30%" />
                            <col style="width: 40%" />
                            <col style="width: 30%" />
                        </colgroup>
                        <thead v-if="gIdx === 0">
                            <tr>
                                <th>{{ $t('frontModifierGroup') }}</th>
                                <th>{{ $t('frontModifierOption') }}</th>
                                <th>{{ thirdHeaderText }}</th>
                            </tr>
                        </thead>
                        <draggable :list="group.items" :options="{ animation: 150, handle: '.drag-handle' }" @start="onDragStart" @end="onGroupDragEnd" tag="tbody">
                            <tr v-for="item in group.items" :key="item.id" class="draggable-row">
                                <td>{{ item.groupName }}</td>
                                <td>
                                    <span class="option-name">{{ item.optionName }}</span>
                                    <feather-icon class="sort-icon drag-handle" icon="ListIcon" size="32" />
                                </td>
                                <td>
                                    <b-form-input v-model="item.code" :class="{ 'is-invalid': item.codeError }" :placeholder="$t('milkTea.codeRequired')" maxlength="10" @blur="handleBlur(item)" />
                                    <div v-if="item.codeError" class="error-text">{{ item.codeErrorMsg || $t('milkTeaCodeRepeatWarning') }}</div>
                                </td>
                            </tr>
                        </draggable>
                    </table>
                </div>
                <div :class="`group-action ${gIdx == 0 ? 'group-action-first' : ''}`">
                    <div v-if="gIdx == 0" class="group-action-text">{{ $t('actions') }}</div>
                    <b-button variant="link" block @click="$emit('remove-group', group.groupId)">{{ $t('remove') }}</b-button>
                </div>
            </div>
            <!-- 新增：全空时的暂无数据提示 -->
            <table v-if="!groups.length || !list.length" class="flavor-table">
                <colgroup>
                    <col style="width: 30%" />
                    <col style="width: 40%" />
                    <col style="width: 30%" />
                </colgroup>
                <thead>
                    <tr>
                        <th>{{ $t('frontModifierGroup') }}</th>
                        <th>{{ $t('frontModifierOption') }}</th>
                        <th>{{ thirdHeaderText }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td colspan="3" class="empty-text">
                            <div class="empty-table">
                                <img src="@/assets/image/report/nodata.svg" alt="" />
                                {{ $t('milkTea.noMealPleaseAdd') }}
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script>
import draggable from 'vuedraggable';
export default {
    name: 'FlavorGroupTable',
    components: { draggable },
    props: {
        list: { type: Array, required: true },
        tipText: { type: String, default: '' },
        thirdHeaderText: { type: String, required: true }
    },
    data() {
        return {
            isDragging: false,
            groups: []
        };
    },
    watch: {
        list: {
            handler() {
                this.rebuildGroups();
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        rebuildGroups() {
            const result = [];
            const seen = new Set();
            this.list.forEach((item) => {
                const gid = item.groupId;
                if (!seen.has(gid)) {
                    seen.add(gid);
                    result.push({ groupId: gid, items: [] });
                }
                const group = result.find((g) => g.groupId === gid);
                if (group) group.items.push(item);
            });
            this.groups = result;
        },
        onDragStart() {
            this.isDragging = true;
        },
        onGroupDragEnd() {
            this.isDragging = false;
            // 将各组拼接回原数组，维持组顺序
            const flattened = this.groups.reduce((acc, g) => acc.concat(g.items), []);
            // 原地替换 prop 数组内容（与原先 draggable 行为一致）
            this.list.splice(0, this.list.length, ...flattened);
        },
        handleBlur(item) {
            if (!item.code) {
                this.$set(item, 'codeError', true);
                this.$set(item, 'codeErrorMsg', this.$t('milkTea.codeRequired'));
                return;
            }
            // 移除非字母数字字符（只保留 a-z, A-Z, 0-9）
            let value = item.code.replace(/[^a-zA-Z0-9]/g, '');
            // 限制长度
            if (value.length > 10) {
                value = value.substring(0, 10);
            }

            // 更新值
            item.code = value;
            this.$set(item, 'codeError', false);
            this.$set(item, 'codeErrorMsg', '');
        }
    }
};
</script>

<style scoped lang="scss">
.table-header {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    .tip-text {
        margin-left: 12px;
        color: #666;
        font-size: 14px;
    }
}
.flavor-table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #e5e5e5;
    text-align: center;
    table-layout: fixed;
    th,
    td {
        padding: 12px;
        text-align: center;
        border-bottom: 1px solid #e5e5e5;
    }
    th {
        background-color: #f5f5f5;
        font-weight: 600;
        color: #333;
    }
    .draggable-row {
        cursor: default;
    }
    .draggable-row:hover {
        background-color: #f9f9f9;
    }
    .option-name {
        margin-right: 8px;
    }
    .drag-handle {
        cursor: grab;
        user-select: none;
        padding: 0 6px;
    }
    .empty-text {
        text-align: center;
        color: #999;
        font-style: italic;
    }
}
.error-text {
    color: #f56c6c;
    font-size: 12px;
    margin-top: 4px;
    text-align: left;
}
.is-invalid {
    border-color: #f56c6c !important;
}
.group-row {
    display: flex;
    width: 100%;
}
.group-table {
    flex: 1;
}
.group-row + .group-row .flavor-table {
    border-top: none;
}
.group-action {
    width: 110px;
    border: 1px solid #e5e5e5;
    border-top: none;
    border-left: none;
    display: flex;
    align-items: stretch;
    justify-content: center;
}
.group-action-first {
    flex-direction: column;
    text-align: center;
}
.group-action-text {
    background: #f5f5f5;
    border-bottom: 1px solid #e5e5e5;
    border-top: 1px solid #e5e5e5;
    font-weight: 600;
    padding: 12px;
    font-size: 14px;
    color: #333;
}
.group-action .btn {
    flex: 1;
    border-radius: 0;
}
</style>
