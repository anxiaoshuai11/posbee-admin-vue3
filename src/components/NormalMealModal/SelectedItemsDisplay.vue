<template>
    <div class="select-area">
        <div class="w-100 mb-16 d-flex justify-content-between align-items-center">
            <span style="font-size: 16px; font-weight: bold">{{ $t('hasSelected') }}({{ list.length }})</span>
            <span class="cursor-pointer" style="color: #f96709" @click="empty">{{ $t('empty') }}</span>
        </div>
        <vue-perfect-scrollbar id="group-body">
            <div class="tag-box">
                <el-tag
                    class="mr-1 mb-1"
                    style="color: #4f4f4f"
                    v-for="item in list"
                    :key="item.id"
                    :closable="defaultItemDisabled ? !isDefault.includes(item.id) : true"
                    effect="plain"
                    @close="removeItem(item)"
                >
                    {{ item.mealName }}
                    <span v-if="item.name">({{ item.name }})</span>
                </el-tag>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>
<script>
export default {
    name: 'SelectedItemsDisplay',
    props: {
        list: {
            type: Array,
            default: () => []
        },
        isDefault: {
            type: Array,
            default: () => []
        },
        defaultItemDisabled: {
            type: Boolean,
            default: () => false
        }
    },
    methods: {
        removeItem(del) {
            this.$emit('update:list', this.list.filter((item) => item.id == del.id)[0]);
            this.$emit('change', this.list.filter((item) => item.id == del.id)[0], del);
        },
        empty() {
            this.$emit('empty');
        }
    }
};
</script>
<style scoped lang="scss">
.select-area {
    width: 100%;
    height: 160px;
    padding: 20px 18px;
    border-top: 1px solid #e6e6e6;
}

.tag-box {
    width: 100%;
    height: 100px;
}
</style>
