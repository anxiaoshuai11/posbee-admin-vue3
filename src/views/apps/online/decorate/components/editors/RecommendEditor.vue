<template>
    <div>
        <div class="setting-item">
            <label>模块标题</label>
            <b-form-input v-model="componentItem.contentConfig.title" />
        </div>
        <div class="setting-item">
            <label>按钮文案</label>
            <b-form-input v-model="componentItem.contentConfig.buttonText" />
        </div>
    </div>
</template>

<script>
export default {
    name: 'RecommendEditor',
    props: {
        // 当前选中的推荐菜组件（编辑 contentConfig）
        componentItem: {
            type: Object,
            required: true
        }
    }
};
</script>
