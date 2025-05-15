<template>
    <Modal v-model="visible" :title="$t('moveGroup')" size="lg" :confirm-text="$t('confirmBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center align-items-center py-40">
            <b-col lg="9" md="10" sm="12">
                <b-row>
                    <div class="mealWrp py-12 px-20">
                        <div class="font-weight-bolder">{{ group.name }}({{ group.mealNum }})</div>
                        <div class="mt-8">{{ $t('belongingMenu') }}{{ activeMenu.name }}</div>
                    </div>
                </b-row>
                <b-row class="mt-40">
                    <b-col lg="12" md="12" sm="12">
                        <div class="mb-8">{{ $t('moveTo') }}</div>
                        <el-select v-model="selectMenuId" :placeholder="$t('selectMenu')" style="width: 100%">
                            <el-option v-for="item in tabList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                        </el-select>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_others_menu_move } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        group: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            activeMenu: {}, //当前的菜单
            selectMenuId: null //点击选中的菜单id
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['tabList', 'menuType', 'activeMenuId'])
    },
    watch: {
        async visible(newVal) {
            if (newVal) {
                this.activeMenu = this.tabList.find((item) => item.id === this.activeMenuId);
                this.selectMenuId = this.activeMenuId;
            }
        }
    },
    methods: {
        submitFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const toMenuId = this.tabList.find((item) => item.id === this.selectMenuId).id;
            menu_others_menu_move({
                childMenuId: this.group.menuId, //要移动的分组id
                toMenuId, //目的菜单id
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                const currentMenuId = this.activeMenuId;
                if (currentMenuId === toMenuId) {
                    this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', this.group.menuId);
                    //保存查询参数修改
                    this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                        menuId: this.group.menuId,
                        pagination: {
                            pageSize: 25,
                            pageNum: 1
                        },
                        orders: [
                            { column: 'sort', asc: true },
                            { column: 'id', asc: true }
                        ]
                    });
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$store.dispatch('mealList/getMealList');
                } else {
                    this.$store.commit('menuList/SET_ACTIVE_MENU_ID', toMenuId);
                    this.$store.commit('menuList/SET_MOVED_GROUP_ID', this.group.menuId);
                }
                this.visible = false;
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.mealWrp {
    width: 100%;
    background-color: #fbfaff;

    .meal-image {
        width: 40px;
        height: 40px;
    }
}
.pl-60 {
    padding-left: 60px;
}
</style>
