<template>
    <p-select :class="['p-select', cls]" :value="value" :multiple="multiple" :collapse-tags="collapseTags" @change="onChange">
        <p-option v-for="(item, idx) in options" :key="item.value || idx" :label="item.label" :value="item.value"></p-option>
    </p-select>
</template>

<script>
export default {
    name: 'QFPSelect',
    props: {
        value: {
            required: false
        },
        options: {
            type: Array,
            default: () => []
        },
        multiple: {
            type: Boolean,
            default: false
        },
        collapseTags: {
            type: Boolean,
            default: false
        },
        cls: {
            type: String,
            default: ''
        }
    },
    methods: {
        onChange(val) {
            // emit Vue 2 v-model compatible event and change
            this.$emit('input', val);
            this.$emit('change', val);
        }
    }
};
</script>

<style scoped>
.p-select {
    display: block;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    align-items: stretch;
}
</style>
