<template>
    <div>
        <div class="setting-item">
            <label>模块标题</label>
            <b-form-input v-model="componentItem.contentConfig.title" />
        </div>
        <div class="setting-item">
            <label>轮播时长（秒）</label>
            <b-form-input v-model.number="componentItem.contentConfig.interval" type="number" min="1" max="10" />
        </div>
    </div>
</template>

<script>
export default {
    name: 'BannerEditor',
    props: {
        // 当前选中的轮播图组件（编辑 contentConfig）
        componentItem: {
            type: Object,
            required: true
        }
    }
};
</script>
