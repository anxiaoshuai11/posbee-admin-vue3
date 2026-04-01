<template>
    <div class="w-100" v-loading="loading">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex align-items-center" style="gap: 8px 18px; flex-wrap: wrap">
                <SubTitle :title="$t('menuManage')"></SubTitle>
                <div class="menu-preview" @click="showMenuPreview">{{ $t('previewDual') }}</div>
                <transition name="tax-fade">
                    <div v-show="mealNotaxCount" class="tax-tips">
                        <feather-icon class="alert-icon" icon="AlertCircleIcon" size="20" fill="#ff9f43" stroke="#FFFFFF" />
                        {{ langReplace($t('noSetTaxTip'), [mealNotaxCount]) }}
                        <span class="cursor-pointer color695AFF" @click="routerJump">{{ $t('setUpNow') }}</span>
                    </div>
                </transition>
                <b-input-group style="width: 200px" class="input-group-merge" v-if="tabList.length">
                    <b-input-group-prepend is-text style="height: 40px">
                        <feather-icon icon="SearchIcon" size="16" style="color: #9a9a9a" />
                    </b-input-group-prepend>
                    <b-form-input v-trim style="height: 40px" v-model="mealKeyword" :placeholder="$t('mealSearch')" @keyup.enter="searchMeal" />
                </b-input-group>
            </div>
            <div class="w-220 d-flex align-items-center" style="gap: 16px; height: 40px; flex-shrink: 0">
                <b-button variant="outline-primary" style="border: 1px solid #e6e6e6 !important; color: #000000; background-color: #ffffff" @click="ImportExport">
                    {{ $t('importAndExport') }}
                </b-button>
                <!-- <b-button variant="primary" @click="addMealFun" v-if="groupsList.length">
                    <feather-icon icon="PlusIcon" size="16" />
                    {{ $t("addNewMeal") }}
                </b-button> -->
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="danger" @click.stop="releaseFun">
                    <div>
                        {{ $t('publishUpdate') }}
                        <span>{{ publiceTime }}</span>
                    </div>
                </b-button>
            </div>
        </div>
        <!-- 存在菜单 -->
        <div v-if="tabList.length">
            <div class="default-card menus-box">
                <MenusList @updateActiveTab="updateActiveTab"></MenusList>
                <div class="menu-action">
                    <feather-icon icon="PlusIcon" class="cursor-pointer" size="20" style="color: #695aff" @click="addNewMenu" />
                    <feather-icon icon="ListIcon" class="cursor-pointer sort" size="20" @click="$refs.menuSortModal.visible = true" style="color: #4f4f4f" />
                </div>
            </div>
            <div class="default-card lunch-hour-empty-area" v-if="noGroups">
                <div class="content-box">
                    <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                        <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                        <path
                            opacity="0.6"
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                            fill="#DCE1E7"
                        />
                        <path
                            d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                            fill="#DBE1EB"
                        />
                    </svg>
                    <div>{{ $t('menuEmpty') }}</div>
                    <b-button variant="primary" class="w-100 mt-16" @click="openAddGroup">
                        <feather-icon icon="PlusIcon" size="16" />
                        {{ $t('createdCategory') }}
                    </b-button>
                </div>
            </div>
            <div class="default-card mt-12" v-else>
                <div class="d-flex">
                    <GroupsList :active-group="activeGroupId" @updateActiveGroup="updateActiveGroup" />
                    <!--默认菜单-->
                    <MenuMeals @addMeal="addMealFun" />
                </div>
            </div>
        </div>
        <!-- 引导创建菜单 -->
        <div class="default-card lunch-hour-empty-area" v-else>
            <div class="content-box">
                <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                    <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                    <path
                        opacity="0.6"
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                        fill="#DCE1E7"
                    />
                    <path
                        d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                        fill="#DBE1EB"
                    />
                </svg>
                <div>{{ $t('createFirstMenu') }}</div>
                <div class="d-flex mt-16">
                    <b-button variant="primary" class="w-80" @click="addNewMenu">
                        <feather-icon icon="PlusIcon" size="16" />
                        {{ $t('addNew') }}
                    </b-button>
                    <b-button class="w-80 ml-16 import-btn" @click="ImportExport">
                        <feather-icon icon="PlusIcon" size="16" />
                        {{ $t('importMenu') }}
                    </b-button>
                </div>
            </div>
        </div>
        <LoadCodeModal :downloadName="downloadName" :title="$t('previewDual')" :codeUrl="codeUrl" ref="loadCodeModal" @download="codeDownload">
            <template #url>
                <div class="mt-12 text-center">
                    {{ codeUrl }}
                    <feather-icon icon="CopyIcon" class="copy-icon" style="margin-left: 8px; cursor: pointer" @click="copyCodeUrl" />
                </div>
            </template>
        </LoadCodeModal>
        <!--新建菜单-->
        <AddMenu ref="addMenu" />
        <!--新建分组-->
        <AddGroup ref="addGroup" @confirm="createGroup" />
        <!-- 菜单排序 -->
        <MenuSortModal ref="menuSortModal" />
        <!--导入导出-->
        <ImportExportPopup ref="ImportExportPopup" showStoreInfo></ImportExportPopup>
        <!-- 发布更新 -->
        <EffectiveDate ref="effectiveDate"></EffectiveDate>
        <!-- 选择餐品 -->
        <SelectMealModal ref="selectMealModal" :propsMenuType="1" />
        <!--新建餐品-->
        <MealActionPopup ref="MealActionPopup" />
    </div>
</template>

<script>
import { menu_create } from '@/api/modules/product.js';
import EffectiveDate from '@/views/product/components/EffectiveDate.vue';
import AddMenu from '@/views/product/components/AddMenu.vue';
import AddGroup from '@/views/product/components/AddGroup.vue';
import MenuSortModal from '@/views/product/components/MenuSortModal.vue';
import MealActionPopup from '@/views/product/components/actionPopup/index.vue';
import MenusList from '@/views/product/components/MenusList.vue';
import GroupsList from '@/views/product/components/GroupsList.vue';
import MenuMeals from '@/views/product/store/meal/index.vue';
import { langReplace } from '@/utils/tools';
import { localTimeFormat } from '@/utils/time';
import ImportExportPopup from '@/views/product/components/ImportExportPopup/index.vue';
import SelectMealModal from '@/views/product/components/SelectMealModal.vue';
import { mapState } from 'vuex';
import { get_menu_code } from '@/api/modules/product.js';
import LoadCodeModal from '@/components/LoadCodeModal/LoadCodeModal.vue';
import { merchant_marketing_qrcode_image } from '@/api/modules/marketing';
import { exportFileFun } from '@/utils/export';
import { checkPermissionWithToast } from '@/utils/permission';
export default {
    components: {
        AddMenu,
        AddGroup,
        MenuSortModal,
        EffectiveDate,
        SelectMealModal,
        ImportExportPopup,
        MenuMeals,
        GroupsList,
        MenusList,
        MealActionPopup,
        LoadCodeModal
    },
    data() {
        return {
            mealKeyword: '', //餐品搜索关键字
            showTaxTips: false,
            formaSaleTime: '',
            picVisible: false,
            codeUrl: '',
            qrCode: null,
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'tabList', 'menuType', 'showSearch', 'menuSetDetail', 'publiceTime', 'activeGroupId', 'movedGroupId', 'activeMenuId', 'listLoading']),
        ...mapState('mealList', ['mealList', 'searchParams', 'mealNotaxCount']),
        noGroups() {
            return this.groupsList.length === 0 && this.mealKeyword === '' && !this.showSearch;
        },
        downloadName() {
            return `Dual Pricing Menu - ${this.merchantDetail.merchantName}`;
        }
    },
    created() {
        this.$store.commit('mealList/SET_MEAL_KEYWORD', '');
        this.$store.commit('mealList/SET_DELETE_TYPE', 1);
        this.$store.commit('menuList/SET_MENU_TYPE', 1);
        this.$store.commit('mealList/SET_SEARCH_PARAMS', {
            mealName: '',
            menuType: 1,
            pagination: {
                pageSize: 25,
                pageNum: 1
            }
        });
        this.$store.dispatch('menuList/getMenuTabList');
        // .then((res) => {
        //     this.$store.commit('menuList/SET_ACTIVE_MENU_ID', res[0].id)
        // })
    },
    mounted() {
        this.$store.dispatch('mealList/getMealNotaxCount'); //获取未设置税的餐品数量
        this.$store.dispatch('menuList/getPubilceTime');
        if (this.$route.query.addMenu) {
            this.$refs.addMenu.visible = true;
        }
    },
    watch: {
        activeMenuId: {
            handler(newVal) {
                if (!newVal) return;
                this.$store.dispatch('menuList/getGroupsList');
                this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                    menuType: this.menuType,
                    pagination: {
                        pageSize: this.searchParams.pagination.pageSize ? this.searchParams.pagination.pageSize : 25,
                        pageNum: 1
                    },
                    orders: [
                        { column: 'sort', asc: true },
                        { column: 'id', asc: true }
                    ]
                });
                //如果在移动分组，则选中分组为移动的分组，反之重置
                this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', this.movedGroupId || null);
            }
        },
        menuSetDetail: {
            handler(newVal) {
                this.formatWeek(newVal.businessTimeSettingVO?.weekAvailableTimeVO);
            },
            immediate: true
        }
    },
    methods: {
        langReplace,
        //餐品搜索
        searchMeal() {
            this.mealKeyword = this.mealKeyword.trim();
            this.$store.commit('mealList/SET_MEAL_KEYWORD', this.mealKeyword);
            this.$store.commit('mealList/SET_SEARCH_PARAMS', { mealName: this.mealKeyword });
            this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', null);
            this.$store.dispatch('menuList/getGroupsList');
        },
        //新建菜单
        addNewMenu() {
            this.$store.commit('menuList/SET_EDIT_MENU_ID', null);
            this.$refs.addMenu.visible = true;
        },
        //新建餐品
        addMealFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: true,
                offline: true
            });
        },
        //发布更新
        releaseFun() {
            this.$refs.effectiveDate.visible = true;
            // this.showTaxTips = true;
            // setInterval(() => {
            //     this.showTaxTips = false;
            // }, 5000);
        },
        //导入导出
        ImportExport() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.ImportExportPopup.visible = true;
        },
        //切换菜单
        updateActiveTab(menu) {
            if (this.activeMenuId === menu.id) return;
            this.$store.commit('menuList/SET_ACTIVE_MENU_ID', menu.id);
        },
        //切换分组
        updateActiveGroup(group) {
            if (!group) {
                this.$store.commit('mealList/SET_MEAL_LIST', []);
                this.$store.commit('mealList/SET_SELECTED_MENU_NAME', '');
                return;
            }
            if (this.activeGroupId === group?.menuId && !this.movedGroupId) return;
            if (this.movedGroupId) this.$store.commit('menuList/SET_MOVED_GROUP_ID', null);
            //分组名称
            this.$store.commit('mealList/SET_SELECTED_MENU_NAME', group?.name);
            //分组名称
            this.$store.commit('menuList/SET_ACTIVE_GROUP_NAME', group?.name);
            //分组ID
            this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', group?.menuId);
            //分组类型（是否推荐分组）
            this.$store.commit('menuList/SET_GROUP_TYPE', group?.groupType);
            //保存查询参数修改
            this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                menuId: group?.menuId,
                pagination: {
                    pageSize: this.searchParams.pagination.pageSize ? this.searchParams.pagination.pageSize : 25,
                    pageNum: 1
                },
                orders: [
                    { column: 'sort', asc: true },
                    { column: 'id', asc: true }
                ]
            });
            this.$store.dispatch('mealList/getMealList');
        },
        //添加分组
        createGroup(obj) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: obj.name,
                description: obj.description,
                level: 1,
                pid: this.activeMenuId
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
                });
        },
        //打开添加分组
        openAddGroup() {
            this.$refs.addGroup.visible = true;
        },
        async routerJump() {
            // 检查支付&税权限，如果没有权限则显示提示并阻止跳转
            if (!(await checkPermissionWithToast('MERCHANTPOWER_PAYMENT_TAX'))) {
                return;
            }
            this.$router.push({
                name: 'pay-set',
                params: {
                    tabIndex: 1
                }
            });
        },
        //可售时间格式化
        formatWeek(weekVO) {
            let weekDayList = [];
            for (const key in weekVO) {
                if (weekVO[key][0]?.status) {
                    weekDayList.push(weekVO[key][0]);
                }
            }
            let groupedData = this.groupByTime(weekDayList);
            let arr = [];
            for (const dates of groupedData) {
                const textList = dates
                    .map((item) => {
                        return this.$t(item.dateOfWeek.toLowerCase());
                    })
                    .join('、');
                const daysCount = dates.length;
                if (daysCount) {
                    const startTimeText = localTimeFormat(dates[0].startTime, 'hh:mm A');
                    const endTimeText = localTimeFormat(dates[0].endTime, 'hh:mm A');
                    if (daysCount === 7) {
                        arr.push(`${this.$t('everyDay')} ${startTimeText} ~ ${endTimeText}`);
                    } else {
                        arr.push(`${textList} ${startTimeText}~${endTimeText}`);
                    }
                }
            }
            this.formaSaleTime = arr.join('; ');
        },
        //将数组按时间归类
        groupByTime(objects) {
            return objects.reduce((groups, obj) => {
                const startTime = obj.startTime;
                const endTime = obj.endTime;
                const index1 = groups.findIndex((group) => group[0].startTime === startTime);
                const index2 = groups.findIndex((group) => group[0].endTime === endTime);
                if (index1 !== -1 && index2 !== -1) {
                    groups[index1].push(obj);
                } else {
                    groups.push([obj]);
                }
                return groups;
            }, []);
        },
        //只判断小时分钟数是否相同
        sameHourMinute(timestamp1, timestamp2) {
            const date1 = new Date(timestamp1);
            const date2 = new Date(timestamp2);

            // 获取小时和分钟
            const hours1 = date1.getHours();
            const minutes1 = date1.getMinutes();

            const hours2 = date2.getHours();
            const minutes2 = date2.getMinutes();

            // 判断小时和分钟是否相同
            const isSameHourAndMinute = hours1 === hours2 && minutes1 === minutes2;
            return isSameHourAndMinute;
        },
        showMenuPreview() {
            this.loading = true;
            get_menu_code(this.merchantDetail.merchantId)
                .then((res) => {
                    this.codeUrl = res;
                    this.$refs.loadCodeModal.visible = true;
                })
                .finally(() => {
                    this.loading = false;
                });
        },
        copyCodeUrl() {
            if (!this.codeUrl) return;
            if (navigator.clipboard) {
                navigator.clipboard.writeText(this.codeUrl).then(() => {
                    this.$message.success('已复制到剪贴板');
                });
            } else {
                const input = document.createElement('input');
                input.value = this.codeUrl;
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
                this.$message.success('已复制到剪贴板');
            }
        },
        codeDownload({ codeUrl, showSubmitLoading }) {
            let params = {
                bizType: 2,
                merchantId: this.merchantDetail.merchantId,
                url: codeUrl
            };
            showSubmitLoading(true);
            merchant_marketing_qrcode_image(params)
                .then((res) => {
                    exportFileFun(res, this.downloadName, 'png');
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style scoped lang="scss">
.tax-tips {
    height: 48px;
    border-radius: 6px;
    background-color: #fff1e2;
    box-shadow: 1px 1px 1px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    padding: 8px;
}
.alert-icon {
    margin-right: 8px;

    circle {
        stroke: none;
    }
}
.menus-box {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 5px 25px rgba(34, 41, 47, 0.1);
    .menu-action {
        padding: 0 20px;
        width: 100px;
        height: 50px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-left: 1px solid #e6e6e6;
    }
    .sort {
        color: #4f4f4f;
    }
}
.selling-time {
    width: fit-content;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: auto 36px;
}
.menu-preview {
    color: #695aff;
    font-size: 14px;
    font-weight: 500;
    line-height: 40px;
    text-decoration: underline;
    cursor: pointer;
}

.code {
    width: 200px;
    height: 200px;
}
/* 过渡效果的 CSS */
.tax-fade-enter-active,
.tax-fade-leave-active {
    transition: 0.4s;
}
.tax-fade-enter,
.tax-fade-leave-to {
    transform: scale(0);
}
.tax-fade-enter-to,
.tax-fade-leave {
    transform: scale(100%);
}

.lunch-hour-empty-area {
    height: calc(100vh - 290px);
    margin: 12px auto 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    .content-box {
        // width: 220px;
        text-align: center;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        .import-btn {
            margin-left: 16px;
            color: #7367f0 !important;
            border-color: #7367f0 !important;
            background-color: #fff !important;
        }
    }
}
</style>
