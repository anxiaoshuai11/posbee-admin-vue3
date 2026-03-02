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
            <img :src="isActive ? item.activeIcon || item.icon : item.icon" alt="" @error="handleIconError" @load="resetIconFallbackState" />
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
    methods: {
        resetIconFallbackState(event) {
            if (event?.target?.dataset) {
                delete event.target.dataset.fallbackApplied;
            }
        },
        handleIconError(event) {
            const target = event?.target;
            if (!target) return;

            const remoteFallback = this.item?.icon;
            const localFallback = require('@/assets/image/menus/menu.svg');
            const state = target.dataset.fallbackApplied;

            // 首次失败：优先回退到未激活图标（接口返回 icon）
            if (state !== 'icon' && remoteFallback && target.src !== remoteFallback) {
                target.src = remoteFallback;
                target.dataset.fallbackApplied = 'icon';
                return;
            }

            // 二次失败：回退到本地默认图标，避免出现 broken image 白块
            if (target.src !== localFallback) {
                target.src = localFallback;
                target.dataset.fallbackApplied = 'local';
            }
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
