<template>
    <b-input-group size="lg" class="meal-search-input input-group-merge">
        <b-input-group-prepend is-text>
            <feather-icon icon="SearchIcon" size="20" style="color: #9a9a9a" />
        </b-input-group-prepend>
        <b-form-input
            :value="value"
            :placeholder="placeholder"
            @input="$emit('input', $event)"
            @keydown.enter="onEnterKeydown"
            class="custom-input"
        />
        <b-input-group-append v-if="showClearIcon && searchText" is-text>
            <feather-icon
                icon="XCircleIcon"
                size="20"
                class="cursor-pointer"
                @click="clearSearchText"
                style="color: #9a9a9a"
            />
        </b-input-group-append>
    </b-input-group>
</template>
<script>
export default {
    name: 'SelectSearchBox',
    props: {
        value: {
            type: String,
            required: true,
            default: '',
        },
        placeholder: { type: String, required: true },
        showClearIcon: { type: Boolean, default: true },
    },
    data() {
        return {
            internalSearchText: this.value,
        }
    },
    watch: {
        internalSearchText(newVal, oldVal) {
            this.$emit('input', newVal)
        },
    },
    methods: {
        onEnterKeydown() {
            this.$emit('keydownEnter')
        },
        clearSearchText() {
            this.$emit('clear')
            this.internalSearchText = ''
        },
    },
}
</script>
<style scoped lang="scss">
.meal-search-input {
    .custom-input {
        border: none; /* 去除边框 */
        outline: none; /* 去除点击时的边框高亮效果 */
        box-shadow: none; /* 去除输入框的阴影效果 */
    }

    .custom-input:focus {
        border: none; /* 去除边框 */
        outline: none; /* 去除点击时的边框高亮效果 */
        box-shadow: none; /* 去除输入框的阴影效果 */
    }

    .input-group-prepend > .input-group-text {
      border: none;
    }

    .input-group-append > .input-group-text {
      border: none;
    }
}
</style>
