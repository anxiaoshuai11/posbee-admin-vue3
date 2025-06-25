<template>
    <!-- v-if="canViewVerticalNavMenuLink(item)" -->
    <li
        class="nav-item"
        :class="{
            active: isActive,
            disabled: item.disabled
        }"
    >
        <b-link v-bind="linkProps" class="d-flex align-items-center" :style="!isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered) ? '' : 'justify-content: center;'">
            <!--<feather-icon :icon="item.icon || 'CircleIcon'" />-->
            <img :src="isActive ? item.activeIcon : item.icon" alt="" />
            <div class="menu-title text-truncate pl-1 nav-item-style" style="min-width: 170px" v-show="!isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered)">
                {{ t(item.title) }}
            </div>
            <b-badge v-if="item.tag" pill :variant="item.tagVariant || 'primary'" class="mr-1 ml-auto">
                {{ item.tag }}
            </b-badge>
        </b-link>
    </li>
</template>

<script>
import { useUtils as useAclUtils } from '@core/libs/acl';
import { BLink, BBadge } from 'bootstrap-vue';
import { useUtils as useI18nUtils } from '@core/libs/i18n';
import useVerticalNavMenuLink from './useVerticalNavMenuLink';
import mixinVerticalNavMenuLink from './mixinVerticalNavMenuLink';
export default {
    components: {
        BLink,
        BBadge
    },
    mixins: [mixinVerticalNavMenuLink],
    props: {
        item: {
            type: Object,
            required: true
        },
        isMouseHovered: {
            type: Boolean,
            default: false
        },
        isVerticalMenuCollapsed: {
            type: Boolean,
            default: false
        }
    },
    setup(props) {
        const { isActive, linkProps, updateIsActive } = useVerticalNavMenuLink(props.item);
        const { t } = useI18nUtils();
        const { canViewVerticalNavMenuLink } = useAclUtils();
        return {
            isActive,
            linkProps,
            updateIsActive,

            // ACL
            canViewVerticalNavMenuLink,

            // i18n
            t
        };
    }
};
</script>
<style lang="scss" scoped>
.nav-item-style {
    font-size: 14px;
    white-space: pre-wrap;
    word-wrap: break-word;
    overflow-wrap: break-word;
}
</style>
