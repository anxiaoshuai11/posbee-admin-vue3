<template>
    <div class="box" id="scrollableDiv">
        <div class="tabs">
            <div v-for="item in tabList" :key="item.id">
                <div :class="activeMenuId === item.id && 'active-font'" class="tab-item" @click="$emit('updateActiveTab', item)">
                    <span class="tab-name">{{ item.name }}</span>
                    <feather-icon icon="MoreVerticalIcon" size="20" style="color: #4f4f4f" @click.stop="(event) => showMore(event, item)" />
                    <!-- <MoreIconDropdown @edit="openRename(tab)" @delete="deleteMenu(tab)" :showRenameIcon="false" :showAddIcon="false" /> -->
                </div>
                <div :class="activeMenuId === item.id && 'active-show'"></div>
            </div>
        </div>
        <MoreDropdown ref="MoreDropdown" :offsetX="offsetX" @edit="openEdit" @delete="deleteMenu"></MoreDropdown>
        <AddMenu ref="addMenu" :title="$t('editMenu')"></AddMenu>
    </div>
</template>

<script>
import { menu_others_remove } from '@/api/modules/product.js';
import AddMenu from '@/views/product/components/AddMenu.vue';
import MoreDropdown from '@/views/product/components/MoreDropdown.vue';
import MoreIconDropdown from '@/views/product/components/MoreIconDropdown.vue';
import { mapState } from 'vuex';
export default {
    components: {
        AddMenu,
        MoreDropdown,
        MoreIconDropdown
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['tabList', 'menuType', 'editMenuId', 'activeMenuId'])
    },
    data() {
        return {
            offsetX: [] //位置偏移量
        };
    },
    mounted() {
        this.$nextTick(() => {
            const scrollableDiv = document.getElementById('scrollableDiv');
            scrollableDiv.addEventListener('wheel', this.handleScroll);
        });
    },
    beforeDestroy() {
        this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', null);
        this.$store.commit('menuList/SET_ACTIVE_MENU_ID', null);
        const scrollableDiv = document.getElementById('scrollableDiv');
        scrollableDiv.removeEventListener('wheel', this.handleScroll);
    },
    methods: {
        deleteMenu() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                modalType: 'default',
                title: this.$t('delConfirm'),
                content: this.$t('confirmDelMenu'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    const params = {
                        merchantId: this.merchantDetail.merchantId,
                        menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                        menuId: this.editMenuId
                    };
                    menu_others_remove(params)
                        .then((res) => {
                            if (this.activeMenuId === this.editMenuId) this.$store.commit('menuList/SET_ACTIVE_MENU_ID', null);
                            this.$store.dispatch('menuList/getMenuTabList');
                            this.$message.success();
                            this.$refs.MoreDropdown.visible = false;
                            showSubmitLoading(false);
                            hideModal();
                        })
                        .catch((error) => {
                            showSubmitLoading(false);
                            hideModal();
                            this.$refs.MoreDropdown.visible = false;
                        });
                }
            });
        },
        //打开重命名弹窗
        openEdit() {
            this.$refs.addMenu.visible = true;
            this.$refs.MoreDropdown.visible = false;
        },
        //响应滚轮横向滚动
        handleScroll(event) {
            const scrollableDiv = document.getElementById('scrollableDiv');
            event.preventDefault();
            if (scrollableDiv.contains(event.target)) {
                if (event.deltaY < 0) {
                    scrollableDiv.scrollLeft -= 50; // 向左滚动
                } else {
                    scrollableDiv.scrollLeft += 50; // 向右滚动
                }
            }
        },
        showMore(event, menu) {
            this.$store.commit('menuList/SET_EDIT_MENU_ID', menu.id);
            const mouseX = event.clientX - 100; // 获取鼠标水平位置
            this.offsetX = mouseX;
            this.$refs.MoreDropdown.visible = true;
        }
    }
};
</script>

<style lang="scss" scoped>
.box {
    flex: 1;
    width: 100%;
    height: 50px;
    overflow-x: scroll;
}

.tabs {
    width: 100%;
    padding: 0 20px;
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: center;
    .tab-item {
        display: flex;
        min-width: 100px;
        max-width: 318px;
        height: 40px;
        text-align: center;
        align-items: center;
        font-weight: bold;
        cursor: pointer;
        .tab-name {
            flex: 1;
            white-space: nowrap;
            text-overflow: ellipsis;
            overflow: hidden;
        }
    }
}

.active-font {
    color: #5706ea;
}
.active-show {
    height: 4px;
    background-color: #5706ea;
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
}

::-webkit-scrollbar {
    display: none;
}
</style>
