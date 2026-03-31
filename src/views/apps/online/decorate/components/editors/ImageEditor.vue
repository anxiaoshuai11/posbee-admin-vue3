<template>
    <div>
        <div class="setting-item">
            <label>模块标题</label>
            <b-form-input v-model="componentItem.contentConfig.title" />
        </div>
    </div>
</template>

<script>
export default {
    name: 'ImageEditor',
    props: {
        // 当前选中的图片组件（编辑 contentConfig）
        componentItem: {
            type: Object,
            required: true
        }
    }
};
</script>
