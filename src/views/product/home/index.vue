<template>
    <section>
        <!--    <HomeMenu-->
        <!--      :title="$t('menu')"-->
        <!--      :options="menuOptions"-->
        <!--      @clickItem="clickItemFun"-->
        <!--    ></HomeMenu>-->
        <h2 class="title">{{ $t('menu') }}</h2>
        <div class="menu w-100 d-flex justify-content-between align-items-center" v-for="(item, index) in menuList" :key="index" @click="clickItemFun(item)">
            <div>
                <h2 class="title">{{ $t(`${item.label}`) }}</h2>
                <span class="remark">{{ $t(`${item.remark}`) }}</span>
            </div>
            <div>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="25" viewBox="0 0 24 25" class="iconfill">
                    <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M9.2997 18.2423C9.69931 18.5859 10.3472 18.5859 10.7468 18.2423L16.7003 13.1223C17.0999 12.7786 17.0999 12.2214 16.7003 11.8777L10.7468 6.75775C10.3472 6.41408 9.69931 6.41408 9.2997 6.75775C8.9001 7.10141 8.9001 7.65859 9.2997 8.00225L14.5296 12.5L9.2997 16.9977C8.9001 17.3414 8.9001 17.8986 9.2997 18.2423Z"
                    />
                </svg>
            </div>
        </div>
        <!--菜单-导入导出-->
        <ImportExportPopup ref="ImportExportPopup"></ImportExportPopup>
        <!--菜单-修改价格-->
        <EditPricePopup ref="EditPricePopup"></EditPricePopup>
    </section>
</template>

<script>
import { productOptions } from './option';
import ImportExportPopup from '../components/ImportExportPopup';
import EditPricePopup from '../components/EditPricePopup';
import { mapState } from 'vuex';

export default {
    components: {
        ImportExportPopup,
        EditPricePopup
    },
    data() {
        return {
            menuOptions: [...productOptions]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        menuList() {
            return this.menuOptions?.flatMap((item) => item.list);
        }
    },
    mounted() {},
    methods: {
        clickItemFun(item) {
            if (item.menuType) {
                this.$store.commit('menuList/SET_MENU_TYPE', item.menuType);
                this.$store.commit('mealList/SET_SEARCH_PARAMS', { menuType: item.menuType });
            }
            if (item.name) {
                this.$router.push({
                    ...item
                });
            } else if (item.popupRef) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$refs[item.popupRef].visible = true;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}
.menu {
    margin-top: 22px;
    padding: 20px 40px;
    background: #fff;

    &:hover {
        cursor: pointer;

        .title,
        .remark {
            color: #695aff;
        }
    }

    .title {
        font-weight: 700;
        font-size: 18px;
        margin-bottom: 12px;
    }

    .remark {
        color: #999999;
        font-weight: 400;
        font-size: 16px;
    }
}
</style>
