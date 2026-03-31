<template>
    <div>
        <div class="setting-item">
            <label>导航标题</label>
            <b-form-input v-model="componentItem.contentConfig.title" />
        </div>
        <div class="setting-item">
            <label>是否显示LOGO</label>
            <b-form-checkbox v-model="componentItem.contentConfig.showLogo" switch />
        </div>
    </div>
</template>

<script>
export default {
    name: 'NavEditor',
    props: {
        // 当前选中的导航组件（编辑 contentConfig）
        componentItem: {
            type: Object,
            required: true
        }
    }
};
</script>
