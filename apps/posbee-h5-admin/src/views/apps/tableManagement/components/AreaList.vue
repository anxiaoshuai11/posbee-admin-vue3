<template>
    <div class="area">
        <div>
            <transition name="area-fade" @after-leave="showSearch = true">
                <div class="w-100 area-title d-flex justify-content-between">
                    {{ $t('area') }}({{ areaList.length }})
                    <div class="area-icons d-flex align-items-center" v-if="areaList.length">
                        <feather-icon icon="ListIcon" class="cursor-pointer" size="20" @click="$refs.areaSortModal.visible = true" style="color: #4f4f4f" />
                    </div>
                </div>
            </transition>
            <div class="scroll">
                <div v-for="area in areaList" :key="area.areaId">
                    <div :class="activeAreaId === area.areaId && 'active-area-item'" class="w-100 cursor-pointer" @click="$emit('updateActiveArea', area)">
                        <div class="area-item d-flex justify-content-between">
                            <div class="d-flex align-items-center" style="gap: 12px">
                                <div style="width: 10px" />
                                <div class="area-name">{{ area.name }}({{ area.dinnerTableVOList.length }})</div>
                            </div>
                            <MoreIconDropdown @edit="openEditArea(area)" @delete="deleteArea(area.id)" :showCopyIcon="false" :showMoveIcon="false" :showAddIcon="false" :showRenameIcon="false" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <b-button variant="outline-primary" class="addBtn" @click="openAreaAdd">
            <feather-icon icon="PlusIcon" size="16" style="color: #7367f0" />
            {{ $t('createArea') }}
        </b-button>
        <!-- 新建/编辑 -->
        <AreaAdd ref="addArea" :title="popTitle" :areaInfo="areaInfo" @confirm="submit" />
        <!-- 排序 -->
        <AreaSortModal ref="areaSortModal" :areaList="areaList" @submitSort="submitSort" />
        <!-- 移除 -->
        <AreaRemoveModal ref="removeAreaModal" @confirm="removeArea" />
    </div>
</template>

<script>
import { area_add, area_update, area_update_batch, area_delete, area_detail } from '@/api/modules/tableManage.js';
import MoreIconDropdown from '@/views/product/components/MoreIconDropdown.vue';
import AreaAdd from './AreaAdd.vue';
import AreaSortModal from './AreaSortModal.vue';
import AreaRemoveModal from './AreaRemoveModal.vue';
import { mapState } from 'vuex';
export default {
    props: {
        areaList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        activeAreaId: {
            type: [Number, String],
            default: null
        }
    },
    components: {
        AreaSortModal,
        AreaAdd,
        MoreIconDropdown,
        AreaRemoveModal
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    data() {
        return {
            areaInfo: {},
            actionAreaId: null, //当前操作的区域ID
            popTitle: this.$t('editArea')
        };
    },
    watch: {
        areaList: {
            handler(newVal) {
                let activeArea = newVal.find((item) => item.areaId === this.activeAreaId);
                this.$emit('updateActiveArea', activeArea || newVal[0]);
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        submit(form) {
            if (form.areaId) {
                this.editArea(form);
            } else {
                this.createArea(form);
            }
        },
        //提交添加
        createArea(item) {
            const params = {
                shopId: this.merchantDetail.merchantId,
                name: item.name
            };
            area_add(params)
                .then(() => {
                    this.$message.success();
                    this.$emit('getAreaList');
                    this.$refs.addArea.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addArea.cancel();
                });
        },
        //提交编辑
        editArea(item) {
            const params = {
                shopId: this.merchantDetail.merchantId,
                areaId: this.actionAreaId,
                id: item.id,
                name: item.name
            };
            area_update(params)
                .then(() => {
                    this.$message.success();
                    this.$emit('getAreaList');
                    this.$refs.addArea.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addArea.cancel();
                });
        },
        //提交移除
        async removeArea() {
            const params = JSON.stringify(this.actionAreaId);
            area_delete(params)
                .then(() => {
                    // if (this.actionAreaId === this.activeAreaId) this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', null);
                    this.$message.success();
                    this.$emit('getAreaList');
                    this.$refs.removeAreaModal.visible = false;
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.removeAreaModal.visible = false;
                });
        },
        //提交排序
        submitSort(sortList) {
            const params = sortList.map((item) => {
                return {
                    id: item.id,
                    sequence: item.sequence
                };
            });
            area_update_batch(params).then((res) => {
                this.$emit('getAreaList');
                this.$refs.areaSortModal.visible = false;
                this.$message.success();
            });
        },
        //获取区域详情
        async areaDetail() {
            const params = {
                areaId: this.actionAreaId,
                merchantId: this.merchantDetail.merchantId
            };
            const { name, areaId, id } = await area_detail(params);
            this.areaInfo = { name, areaId, id };
        },
        //打开添加
        openAreaAdd() {
            this.areaInfo = {};
            this.popTitle = this.$t('createArea');
            this.$refs.addArea.visible = true;
        },
        //打开编辑
        openEditArea(area) {
            this.popTitle = this.$t('editArea');
            this.openPop(area);
        },
        //获取详情
        async openPop(area) {
            this.actionAreaId = area.areaId;
            await this.areaDetail();
            this.$refs.addArea.visible = true;
        },
        //打开确认删除框
        deleteArea(id) {
            this.actionAreaId = id;
            this.$refs.removeAreaModal.visible = true;
        }
    }
};
</script>

<style scoped lang="scss">
.area {
    width: 240px;
    height: 610px;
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

    .scroll {
        overflow-y: auto;
        height: 465px;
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
    }
    .area-name {
        width: 160px;
        white-space: normal; /* 允许换行 */
        word-wrap: break-word; /* 在必要时换行 */
        word-break: break-all; /* 在单词内断行 */
    }
    .active-area-item {
        background-color: #6a59fc2f;
    }

    .area-child-item {
        width: calc(100% - 12px);
        margin-left: 12px;
        padding: 16px 12px 16px 36px;
    }

    /* 过渡效果的 CSS */
    .area-fade-enter-active,
    .area-fade-leave-active {
        transition: 0.4s;
    }
    .area-fade-enter,
    .area-fade-leave-to {
        transform: scale(0);
    }
    .area-fade-enter-to,
    .area-fade-leave {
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
