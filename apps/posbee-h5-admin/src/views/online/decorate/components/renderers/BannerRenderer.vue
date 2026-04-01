<template>
    <pb-banner
        :title="bannerTitle"
        :radius="componentStyle.radius"
        :margin-top="componentStyle.marginTop"
        :margin-bottom="componentStyle.marginBottom"
        :margin-left="componentStyle.marginLeft"
        :margin-right="componentStyle.marginRight"
    />
</template>

<script>
import PbBanner from '@posbee/components/src/banner';

export default {
    name: 'BannerRenderer',
    components: {
        PbBanner
    },
    props: {
        // 画布中的轮播图组件数据
        componentItem: {
            type: Object,
            required: true
        }
    },
    computed: {
        bannerTitle() {
            const contentConfig = this.componentItem.contentConfig || {};
            return contentConfig.title || '轮播图';
        },
        componentStyle() {
            const style = this.componentItem.styleConfig || {};
            return {
                radius: style.radius || 0,
                marginTop: style.pt || 0,
                marginBottom: style.pb || 0,
                marginLeft: style.pl || 0,
                marginRight: style.pr || 0
            };
        }
    }
};
</script>
