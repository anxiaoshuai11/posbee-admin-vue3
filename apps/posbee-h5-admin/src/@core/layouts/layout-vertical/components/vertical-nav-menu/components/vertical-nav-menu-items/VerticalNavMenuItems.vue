<template>
    <ul>
        <component
            :is="resolveNavItemComponent(menu)"
            v-for="menu in items"
            :key="menu.header || menu.title"
            :item="menu"
            :isMouseHovered="isMouseHovered"
            :isVerticalMenuCollapsed="isVerticalMenuCollapsed"
        />
    </ul>
</template>

<script>
import { resolveVerticalNavMenuItemComponent as resolveNavItemComponent } from '@core/layouts/utils';
import { provide, ref } from '@vue/composition-api';
import VerticalNavMenuHeader from '../vertical-nav-menu-header';
import VerticalNavMenuLink from '../vertical-nav-menu-link/VerticalNavMenuLink.vue';
import VerticalNavMenuGroup from '../vertical-nav-menu-group/VerticalNavMenuGroup.vue';

export default {
    components: {
        VerticalNavMenuHeader,
        VerticalNavMenuLink,
        VerticalNavMenuGroup
    },
    props: {
        items: {
            type: Array,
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
    setup() {
        provide('openGroups', ref([]));

        return {
            resolveNavItemComponent
        };
    },
    methods: {}
};
</script>
