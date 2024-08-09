<template>
    <b-dropdown variant="link" no-caret :right="right" toggle-class="p-0" :offset="offset">
        <template #button-content>
            <feather-icon icon="MoreVerticalIcon" size="20" style="color: #4f4f4f" />
        </template>
        <div style="position: relative; z-index: 999 !important">
            <b-dropdown-item v-if="showEditIcon" @click.stop="$emit('edit')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="Edit3Icon" size="16" />
                    <span class="icon-text">{{ $t('edit') }}</span>
                </div>
            </b-dropdown-item>
            <b-dropdown-item v-if="showCopyIcon" @click.stop="$emit('copy')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="CopyIcon" size="16" />
                    <span class="icon-text">{{ $t('copy') }}</span>
                </div>
            </b-dropdown-item>
            <b-dropdown-item v-if="showMoveIcon" @click.stop="$emit('move')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="MoveIcon" size="16" />
                    <span class="icon-text">{{ $t('move') }}</span>
                </div>
            </b-dropdown-item>
            <b-dropdown-item v-if="showAddIcon" @click.stop="$emit('add')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="FolderPlusIcon" size="16" />
                    <span class="icon-text">{{ $t('addChildGroup') }}</span>
                </div>
            </b-dropdown-item>
            <b-dropdown-item v-if="showDelIcon" @click.stop="$emit('delete')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="Trash2Icon" size="16" />
                    <span class="icon-text">{{ $t('remove') }}</span>
                </div>
            </b-dropdown-item>
            <b-dropdown-item v-if="showRenameIcon" @click.stop="$emit('rename')" style="line-height: 32px">
                <div class="d-flex align-items-center">
                    <feather-icon icon="Edit3Icon" size="16" />
                    <span class="icon-text">{{ $t('rename') }}</span>
                </div>
            </b-dropdown-item>
        </div>
    </b-dropdown>
</template>

<script>
export default {
    props: {
        //偏移量
        offset: {
            type: String,
            default: ''
        },
        //是否右对齐
        right: {
            type: Boolean,
            default: false
        },
        //是否显示编辑
        showEditIcon: {
            type: Boolean,
            default: true
        },
        //是否显示复制
        showCopyIcon: {
            type: Boolean,
            default: true
        },
        //是否显示移动
        showMoveIcon: {
            type: Boolean,
            default: true
        },
        //是否显示添加子分组
        showAddIcon: {
            type: Boolean,
            default: true
        },
        //是否显示移除
        showDelIcon: {
            type: Boolean,
            default: true
        },
        showRenameIcon: {
            type: Boolean,
            default: true
        }
    }
};
</script>

<style lang="scss">
.icon-text {
    margin-left: 12px;
}
</style>
