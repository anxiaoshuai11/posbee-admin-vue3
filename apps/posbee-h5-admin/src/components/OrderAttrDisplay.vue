<template>
    <div>
        <div v-for="(item, index) in attrItems" :key="index" class="mb-0 color999 attr-line">
            <div class="attr-main-line">{{ formatMainAttrItem(item) }}</div>
            <div v-if="item && item.attrItems && item.attrItems.length" class="attr-sub-line">{{ formatSubAttrItems(item.attrItems) }}</div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'OrderAttrDisplay',
    props: {
        attrItems: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        formatMainAttrItem(item) {
            if (!item) return '';
            return `+${item.num ?? ''}*${item.name || ''}`;
        },
        formatSubAttrItems(items = []) {
            if (!Array.isArray(items) || !items.length) return '';
            return items.map((item) => `+${item?.num ?? ''}*${item?.name || ''}`).join(' ');
        }
    }
};
</script>

<style lang="scss" scoped>
.attr-line {
    line-height: 22px;
    width: 100%;
    max-width: 100%;
    overflow: hidden;
}
.attr-main-line {
    text-indent: 16px;
    display: block;
    max-width: 100%;
    color: #666666;
    font-size: 14px;
    font-weight: 400;
    white-space: normal;
    word-break: break-word;
    overflow-wrap: anywhere;
}
.attr-sub-line {
    padding-left: 32px;
    text-indent: 0;
    display: block;
    max-width: 100%;
    color: #999999;
    font-size: 14px;
    font-weight: 400;
    white-space: normal;
    word-break: break-word;
    overflow-wrap: anywhere;
}
</style>
