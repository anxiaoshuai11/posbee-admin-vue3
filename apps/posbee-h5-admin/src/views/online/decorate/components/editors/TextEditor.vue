<template>
    <div>
        <div class="setting-item">
            <label>模块标题</label>
            <b-form-input v-model="componentItem.contentConfig.title" />
        </div>
        <div class="setting-item">
            <label>文本内容</label>
            <b-form-textarea v-model="componentItem.contentConfig.content" rows="3" />
        </div>
    </div>
</template>

<script>
export default {
    name: 'TextEditor',
    props: {
        // 当前选中的文本类组件（编辑 contentConfig）
        componentItem: {
            type: Object,
            required: true
        }
    }
};
</script>
