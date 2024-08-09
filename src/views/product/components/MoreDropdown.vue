<template>
    <div class="page" v-show="visible" @click.prevent="visible = false">
        <div class="dropdown-box" :style="`left:${offsetX}px;`">
            <div class="item" @click.stop="$emit('edit')" v-if="menuType === 1">
                <feather-icon icon="Edit3Icon" size="16" />
                <span class="icon-text">{{ $t('edit') }}</span>
            </div>
            <div class="item" @click.stop="$emit('copy')" v-if="menuType === 1">
                <feather-icon icon="CopyIcon" size="16" />
                <span class="icon-text">{{ $t('copy') }}</span>
            </div>
            <div class="item" @click.stop="$emit('delete')">
                <feather-icon icon="Trash2Icon" size="16" />
                <span class="icon-text">{{ $t('delete') }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
    name: 'MoreDropdown',
    props: {
        //偏移量
        offsetX: {
            type: Number,
            default: 282 //x,y
        }
    },
    computed: {
        ...mapState('menuList', ['menuType'])
    },
    data() {
        return {
            visible: false
        };
    }
};
</script>

<style lang="scss" scoped>
.page {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 999;
    // background: black;
}
.dropdown-box {
    padding: 5px 0;
    position: absolute;
    top: 202px;
    background-color: #fff;
    border-radius: 5px;
    height: fit-content;
    box-shadow: 0 5px 25px rgba(34, 41, 47, 0.1);
    border: 1px solid rgba(34, 41, 47, 0.05);
    .item {
        width: 110px;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 40px;
        cursor: pointer;
        &:hover {
            color: #7367f0;
        }
    }
}
</style>
