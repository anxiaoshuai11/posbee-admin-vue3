<template>
    <div class="group">
        <div style="height: calc(100% - 100px)">
            <transition name="group-fade" @after-leave="showSearch = true">
                <div class="w-100 group-title d-flex justify-content-between" v-if="showGroup">
                    {{ $t('group') }}({{ groups.length }})
                    <div class="group-icons d-flex align-items-center">
                        <feather-icon icon="SearchIcon" size="20" class="cursor-pointer" style="color: #4f4f4f" @click="showGroup = false" />
                        <feather-icon icon="ListIcon" class="cursor-pointer" size="20" @click="$refs.groupSortModal.visible = true" style="color: #4f4f4f" />
                    </div>
                </div>
            </transition>
            <transition name="search-fade" @after-leave="showGroup = true">
                <div v-show="showSearch">
                    <b-input-group class="group-search-input input-group-merge">
                        <b-input-group-prepend is-text>
                            <feather-icon icon="SearchIcon" size="20" style="color: #9a9a9a" />
                        </b-input-group-prepend>
                        <b-form-input v-trim v-model="searchGroupName" :placeholder="$t('searchGroup')" />
                        <b-input-group-append is-text>
                            <feather-icon icon="XCircleIcon" size="20" class="cursor-pointer" @click="closeSearch" style="color: #9a9a9a" />
                        </b-input-group-append>
                    </b-input-group>
                </div>
            </transition>
            <div v-show="searchGroupName" class="search-results">{{ $t('searchResults') }}</div>
            <div class="scroll">
                <div v-for="group in groups" :key="group.menuId">
                    <div
                        :class="activeGroupId === group.menuId && 'active-group-item'"
                        class="w-100 cursor-pointer"
                        :style="{ pointerEvents: group.childMenuList.length === 0 ? 'auto' : 'none' }"
                        @click="$emit('updateActiveGroup', group)"
                    >
                        <div class="group-item d-flex justify-content-between">
                            <div class="d-flex align-items-center" style="gap: 12px">
                                <div
                                    v-show="group.childMenuList.length"
                                    :style="{ pointerEvents: 'auto' }"
                                    class="triangle"
                                    :class="group.expand && 'triangle-expand'"
                                    @click.stop="group.expand = !group.expand"
                                />
                                <div v-show="!group.childMenuList.length" style="width: 10px" />
                                <div class="group-name">{{ group.name }}({{ group.mealNum }})</div>
                            </div>
                            <MoreIconDropdown
                                v-if="group.groupType === 2"
                                :style="{ pointerEvents: 'auto' }"
                                @rename="renameGroup(group)"
                                :showEditIcon="false"
                                :showCopyIcon="false"
                                :showMoveIcon="false"
                                :showAddIcon="false"
                                :showDelIcon="false"
                            />
                            <MoreIconDropdown
                                v-else
                                :style="{ pointerEvents: 'auto' }"
                                @edit="fristEditGroup(group)"
                                @copy="copyGroup(group)"
                                @move="moveGroup(group)"
                                @add="openSecondAddGroup(group.name, group.level, group.menuId)"
                                @delete="deleteGroup(group.menuId, group.name)"
                                :showRenameIcon="false"
                                :showAddIcon="false"
                            />
                        </div>
                    </div>
                    <div v-show="group.expand" v-for="child in group.childMenuList" :key="child.menuId">
                        <div :class="activeGroupId === child.menuId && 'active-group-item'" class="w-100 cursor-pointer" @click="$emit('updateActiveGroup', child)">
                            <div
                                class="group-child-item d-flex justify-content-between"
                                :style="{
                                    backgroundColor: activeGroupId === child.menuId ? 'transparent' : '#FAFAFA'
                                }"
                            >
                                {{ child.name }}({{ child.mealNum }})
                                <MoreIconDropdown
                                    @edit="secondEditGroup(group.name, child)"
                                    @delete="deleteGroup(child.menuId, child.name)"
                                    :showCopyIcon="false"
                                    :showMoveIcon="false"
                                    :showRenameIcon="false"
                                    :showAddIcon="false"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <b-button v-show="!searchGroupName" variant="outline-primary" class="addBtn" @click="openFirstAddGroup(1, activeMenuId)">
            <feather-icon icon="PlusIcon" size="16" style="color: #7367f0" />
            {{ $t('addGroup') }}
        </b-button>
        <!-- 新建/编辑分组 -->
        <AddGroup ref="addGroup" :title="popTitle" :groupTitle="groupTitle" :desTitle="desTitle" :isChild="isChild" :groupInfo="groupInfo" @confirm="submit" />
        <!-- 分组排序 -->
        <GroupSortModal ref="groupSortModal" />
        <!-- 移除分组 -->
        <RemoveGroupModal ref="removeGroupModal" :menuName="menuName" @confirm="removeMenu" />
        <!-- 重命名 -->
        <RenameModal ref="renameModal" :menu="groupInfo" @confirm="editGroup" />
        <!-- 移动分组 -->
        <MoveGroupModal ref="moveGroupModal" :group="groupInfo" />
    </div>
</template>

<script>
import { menu_create, menu_others_update, menu_others_remove, menu_others_detail } from '@/api/modules/product.js';
import MoreIconDropdown from '@/views/product/components/MoreIconDropdown.vue';
import AddGroup from '@/views/product/components/AddGroup.vue';
import GroupSortModal from '@/views/product/components/GroupSortModal.vue';
import RemoveGroupModal from '@/views/product/components/RemoveGroupModal.vue';
import RenameModal from '@/views/product/components/RenameModal.vue';
import MoveGroupModal from '@/views/product/components/MoveGroupModal.vue';
import cloneDeep from 'lodash/cloneDeep';
import { mapState } from 'vuex';
export default {
    components: {
        GroupSortModal,
        AddGroup,
        MoreIconDropdown,
        RemoveGroupModal,
        RenameModal,
        MoveGroupModal
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'menuType', 'activeGroupId', 'activeMenuId']),
        ...mapState('mealList', ['mealKeyword'])
    },
    data() {
        return {
            groupInfo: {},
            level: 1,
            pid: 0,
            menuName: '',
            menuId: null,
            groups: [],
            searchGroupName: '',
            showSearch: false,
            showGroup: true,
            totalMenus: 0,
            currentMenu: {},
            popTitle: this.$t('createdCategory'),
            groupTitle: this.$t('groupName'),
            desTitle: this.$t('groupDes'),
            isChild: false
        };
    },
    watch: {
        showSearch: {
            handler(newVal) {
                this.$store.commit('menuList/SET_SHOW_SEARCH', newVal);
            }
        },
        searchGroupName: {
            handler(newVal) {
                this.$store.commit('menuList/SET_SEARCH_GROUP_NAME', newVal);
                this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', null);
                this.$store.dispatch('menuList/getGroupsList');
            }
        },
        //监听分组是否有变化，移动分组也会触犯
        groupsList: {
            handler(newVal) {
                const list = cloneDeep(newVal);
                this.groups = this.addProps(list, 1) || [];
                //判断当前是否有选中的分组，如果没有则默认选中第一个
                if (!this.activeGroupId) {
                    const hasChild = this.groups[0]?.childMenuList.length > 0;
                    const group = hasChild ? this.groups[0].childMenuList[0] : this.groups[0];
                    this.$emit('updateActiveGroup', group);
                } else {
                    const group = this.getMenuItem(this.groups);
                    this.$emit('updateActiveGroup', group);
                }
                this.totalMenus = 0;
                this.countMenus(list);
            },
            deep: true,
            immediate: true
        }
    },
    beforeDestroy() {
        this.$store.commit('menuList/SET_GROUPS_LIST', []);
    },
    methods: {
        submit(form, type, showSubmitLoading) {
            if (type === 1) {
                this.createGroup(form, showSubmitLoading);
            } else if (type === 2) {
                this.editGroup(form, showSubmitLoading);
            }
        },
        //添加分组
        createGroup(obj, showSubmitLoading) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: obj.name,
                description: obj.description,
                assMealMenu: obj.assMealMenu || null,
                copyAllId: obj.copyAllId || null,
                level: this.level,
                pid: this.pid
            };
            menu_create(params)
                .then(() => {
                    this.$message.success();
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$refs.addGroup.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addGroup.cancel();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //编辑分组
        editGroup(obj, showSubmitLoading) {
            if (obj.name === '') return;
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                menuId: this.menuId,
                name: obj.name,
                description: obj.description,
                assMealMenu: obj.assMealMenu || null,
                level: this.level
            };
            menu_others_update(params)
                .then(() => {
                    this.$message.success();
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$refs.addGroup.cancel();
                    this.$refs.renameModal.visible = false;
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addGroup.cancel();
                    this.$refs.renameModal.visible = false;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //移除菜单（分组）
        async removeMenu() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                menuId: this.menuId
            };
            menu_others_remove(params)
                .then(() => {
                    if (this.menuId === this.activeGroupId) this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', null);
                    this.$message.success();
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$refs.removeGroupModal.visible = false;
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.removeGroupModal.visible = false;
                });
        },
        //获取单个菜单详情
        async groupDetail() {
            const params = {
                menuId: this.menuId,
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId
            };
            const { name, description, menuId, channelList, pid, altName } = await menu_others_detail(params);
            this.groupInfo = { name, description, menuId, channelList, pid };
            if (altName) this.groupInfo.altName = altName;
        },
        //打开添加一级分组框
        openFirstAddGroup(level, pid) {
            this.groupInfo = {};
            this.level = level;
            this.pid = pid;
            this.popTitle = this.$t('createdCategory');
            this.groupTitle = this.$t('groupName');
            this.desTitle = this.$t('groupDes');
            this.isChild = false;
            this.$refs.addGroup.visible = true;
        },
        //打开添加二级分组框
        openSecondAddGroup(name, level, pid) {
            this.groupInfo = { pid };
            this.level = level + 1;
            this.pid = pid;
            this.popTitle = this.$t('addChildGroup');
            this.groupTitle = this.$t('groupChildName');
            this.desTitle = this.$t('groupChildDes');
            this.isChild = true;
            this.$refs.addGroup.visible = true;
            this.$store.commit('menuList/SET_PARENT_GROUP_NAME', name);
        },
        //打开一级编辑分组框
        fristEditGroup(group) {
            this.popTitle = this.$t('editCategory');
            this.groupTitle = this.$t('groupName');
            this.desTitle = this.$t('groupDes');
            this.isChild = false;
            this.openAddGroup(group);
        },
        //打开二级编辑分组框
        secondEditGroup(parentName, group) {
            this.popTitle = this.$t('editCategory');
            this.groupTitle = this.$t('groupChildName');
            this.desTitle = this.$t('groupChildDes');
            this.isChild = true;
            this.$store.commit('menuList/SET_PARENT_GROUP_NAME', parentName);
            this.openAddGroup(group);
        },
        //打开复制分组框
        copyGroup(group) {
            this.pid = this.activeMenuId;
            this.popTitle = this.$t('copyGroup');
            this.groupTitle = this.$t('groupName');
            this.desTitle = this.$t('groupDes');
            this.isChild = false;
            this.openAddGroup(group);
        },
        //打开移动分组框
        async moveGroup(group) {
            this.menuId = group.menuId;
            await this.groupDetail();
            this.groupInfo.mealNum = group.mealNum;
            this.$refs.moveGroupModal.visible = true;
            this.popTitle = this.$t('moveGroup');
        },
        //打开分组框
        async openAddGroup(group) {
            this.menuId = group.menuId;
            await this.groupDetail();
            this.$refs.addGroup.visible = true;
        },
        //重命名
        renameGroup(group) {
            this.menuId = group.menuId;
            this.groupDetail();
            this.$refs.renameModal.visible = true;
        },
        //打开确认删除分组框
        deleteGroup(menuId, menuName) {
            this.menuId = menuId;
            this.menuName = menuName;
            this.$refs.removeGroupModal.visible = true;
        },
        //关闭搜索
        closeSearch() {
            this.searchGroupName = '';
            setTimeout(() => {
                this.showSearch = false;
            }, 500);
        },
        // 添加 expand 和 level 属性
        addProps(data, level) {
            if (!data) return;
            data.forEach((item) => {
                item.expand = true; // 默认展开
                item.level = level; // 设置当前级别
                // 如果有子菜单，递归调用 addProps 添加属性
                if (item.childMenuList && item.childMenuList.length > 0) {
                    this.addProps(item.childMenuList, level + 1);
                }
            });
            return data;
        },
        // 定义一个递归函数来统计菜单数量
        countMenus(menuArray) {
            for (let i = 0; i < menuArray.length; i++) {
                this.totalMenus++; // 每次循环计数加一，表示当前菜单项
                if (menuArray[i].childMenuList) {
                    this.countMenus(menuArray[i].childMenuList); // 递归调用，统计子菜单数量
                }
            }
        },
        // 定义一个递归函数来获取当前选中菜单
        getMenuItem(groups) {
            let result = null; // 存储结果的变量

            // 定义递归函数
            const findMenuItem = (group) => {
                if (group.menuId === this.activeGroupId) {
                    result = group; // 找到匹配项时，将其赋值给结果变量
                    return; // 结束递归
                }
                // 如果当前节点有子节点，则递归查找子节点
                if (group.childMenuList && group.childMenuList.length > 0) {
                    group.childMenuList.forEach((child) => {
                        findMenuItem(child); // 递归调用自身
                    });
                }
            };

            // 遍历顶层节点
            groups.forEach((group) => {
                findMenuItem(group); // 调用递归函数
            });

            return result; // 返回结果
        }
    }
};
</script>

<style scoped lang="scss">
.group {
    width: 240px;
    height: calc(100vh - 290px);
    border-right: 1px solid #e6e6e6;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    &-title {
        height: 60px;
        padding: 16px 12px;
        font-size: 18px;
        font-weight: bold;
    }

    &-icons {
        gap: 20px;
    }

    &-search-input {
        width: 204px;
        height: 36px;
        margin: 12px;

        .input-group-prepend > .input-group-text {
            border-radius: 18px 0 0 18px;
        }

        .input-group-append > .input-group-text {
            border-radius: 0 18px 18px 0;
        }
    }
    .search-results {
        padding: 0 0 8px 34px;
        font-weight: 800;
    }
    .scroll {
        overflow-y: auto;
        height: calc(100% - 40px);
    }
    ::-webkit-scrollbar {
        width: 5px; /* 设置滚动条的宽度 */
    }

    .addBtn {
        width: calc(100% - 40px);
        height: fit-content;
        margin: 20px;
    }

    &-item {
        width: calc(100% - 12px);
        margin-left: 12px;
        padding: 16px 12px 16px 0;
        border-bottom: 1px solid #e6e6e6;

        .triangle {
            width: 0;
            height: 0;
            border-top: 5px solid transparent;
            border-bottom: 5px solid transparent;
            border-left: 8px solid #101010; /* 根据需要设置高度和颜色 */
        }

        .triangle-expand {
            transform: rotate(90deg);
        }
    }
    .group-name {
        width: 160px;
        white-space: normal; /* 允许换行 */
        word-wrap: break-word; /* 在必要时换行 */
        word-break: break-all; /* 在单词内断行 */
    }
    .active-group-item {
        background-color: #6a59fc2f;
    }

    .group-child-item {
        width: calc(100% - 12px);
        margin-left: 12px;
        padding: 16px 12px 16px 36px;
    }

    /* 过渡效果的 CSS */
    .group-fade-enter-active,
    .group-fade-leave-active {
        transition: 0.4s;
    }
    .group-fade-enter,
    .group-fade-leave-to {
        transform: scale(0);
    }
    .group-fade-enter-to,
    .group-fade-leave {
        transform: scale(100%);
    }

    /* 过渡效果的 CSS */
    .search-fade-enter-active,
    .search-fade-leave-active {
        transition: 0.4s;
    }
    .search-fade-enter,
    .search-fade-leave-to {
        transform: scale(0);
    }
    .search-fade-enter-to,
    .search-fade-leave {
        transform: scale(100%);
    }
}
</style>
