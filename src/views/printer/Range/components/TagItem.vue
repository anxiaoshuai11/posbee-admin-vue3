<template>
    <div class="label-tag">
        <div class="tag-item" v-for="(item, i) in getTags" :key="i">{{ item }}</div>
    </div>
</template>
<script>
import { mapState } from 'vuex';
export default {
    props: {
        tagsList: {
            type: Array,
            default: []
        }
    },
    computed: {
        ...mapState('app', ['systemLanguage']),
        getTags() {
            return this.systemLanguage.locale == 'en' ? this.tagsList?.map((item) => item.enName) : this.tagsList?.map((item) => item.name);
        }
    },
    data() {
        return {};
    }
};
</script>
<style lang="scss" scoped>
.label-tag {
    display: flex;
    .tag-item {
        padding: 2px 6px;
        border: 1px solid #7367f0;
        border-radius: 5px;
        font-weight: 400;
        font-size: 12px;
        color: #7367f0;
        margin-left: 5px;
    }
}
</style>
