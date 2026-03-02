<template>
    <b-row>
        <b-col cols="12" v-if="!visitToken">
            <!-- 可点击的显示框 -->
            <div class="merchant-toggle-wrapper" ref="toggleWrapper">
                <div class="merchant-display" :class="{ 'merchant-display--clickable': totalMerchantCount > 1 }" @click="totalMerchantCount > 1 && togglePanel()">
                    <i class="el-icon-location-outline location-icon"></i>
                    <span class="merchant-text">{{ displayText }}</span>
                    <i v-if="totalMerchantCount > 1" class="el-icon-arrow-down arrow-icon" :class="{ 'arrow-icon--up': panelVisible }"></i>
                </div>

                <!-- 下拉面板 -->
                <transition name="fade">
                    <div v-if="panelVisible" class="merchant-dropdown-panel" ref="dropdownPanel" :style="panelStyle">
                        <div class="panel-inner-content">
                            <!-- 搜索框 -->
                            <div class="search-box">
                                <i class="el-icon-search search-icon"></i>
                                <input v-model="searchKeyword" type="text" class="search-input" :placeholder="$t('storeNameOrIdQuery') || '门店名称/门店ID查询'" @input="handleSearch" />
                            </div>

                            <!-- 门店列表 -->
                            <div class="merchant-list" ref="merchantList">
                                <!-- All Locations 选项（仅当门店超过1个时显示） -->
                                <div
                                    v-if="totalMerchantCount > 1"
                                    class="merchant-item"
                                    :class="{ 'merchant-item--selected': merchantId === '__all_locations' }"
                                    @click="selectMerchant('__all_locations')"
                                >
                                    <div class="merchant-item__top" style="margin-bottom: 0">All Locations</div>
                                </div>

                                <!-- 情况 1：单门店情况（不显示组织分组） -->
                                <template v-if="totalMerchantCount === 1">
                                    <div
                                        v-for="item in filteredMerchantList"
                                        :key="item.merchantId"
                                        class="merchant-item"
                                        :class="{ 'merchant-item--selected': merchantId === item.merchantId }"
                                        @click="selectMerchant(item.merchantId)"
                                    >
                                        <div class="merchant-item__top">{{ getCityState(item) }}</div>
                                        <div class="merchant-item__bottom">
                                            <span class="merchant-name">{{ item.merchantName }}</span>
                                            <span v-if="item.mid" class="merchant-mid">(MID:{{ item.mid }})</span>
                                        </div>
                                    </div>
                                </template>

                                <!-- 情况 2：多个门店，用分组 -->
                                <template v-else>
                                    <div v-for="org in filteredOrganizationList" :key="org.organizationId" class="organization-group">
                                        <div class="organization-title">{{ org.organizationName }}</div>
                                        <div
                                            v-for="item in org.merchantList"
                                            :key="item.merchantId"
                                            class="merchant-item"
                                            :class="{ 'merchant-item--selected': merchantId === item.merchantId }"
                                            @click="selectMerchant(item.merchantId)"
                                        >
                                            <div class="merchant-item__top">{{ getCityState(item) }}</div>
                                            <div class="merchant-item__bottom">
                                                <span class="merchant-name">{{ item.merchantName }}</span>
                                                <span v-if="item.mid" class="merchant-mid">(MID:{{ item.mid }})</span>
                                            </div>
                                        </div>
                                    </div>
                                </template>
                            </div>
                        </div>
                    </div>
                </transition>
            </div>
        </b-col>
        <b-col cols="12" v-else>
            <div class="ipt">
                {{ merchantDetail.merchantName }}
            </div>
        </b-col>
    </b-row>
</template>

<script>
import { set_last_merchant, get_merchant_detail, get_merchant_list, get_other_store_list } from '@/api/modules/merchant';
import { get_function_switch } from '@/api/modules/permission';
import { BNavbarNav, BNavItem, BTooltip, BNavItemDropdown, BRow, BCol, BFormInput, BFormGroup, BDropdownItem } from 'bootstrap-vue';
import vSelect from 'vue-select';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { mapState } from 'vuex';
import { merchantLoginType } from '@/mixins/merchantLoginType';

export default {
    mixins: [merchantLoginType],
    components: {
        BNavbarNav,
        BNavItem,
        BTooltip,
        BRow,
        BCol,
        BFormGroup,
        BNavItemDropdown,
        BFormInput,
        VuePerfectScrollbar,
        BDropdownItem,
        vSelect
    },
    data() {
        return {
            merchantId: '',
            merchantName: '',
            showNameId: true,
            selectOpen: false,
            //是否进行切换店铺操作，解决登录账号默认店铺为null的时候，切换店铺不生效的问题
            isToggleMerchant: false,
            panelVisible: false,
            searchKeyword: '',
            panelStyle: {
                top: '0px',
                left: '0px',
                width: '0px'
            }
        };
    },
    computed: {
        ...mapState('user', ['visitToken', 'merchantDetail', 'organizationList']),
        // 所有门店总数（跨组织累加）
        totalMerchantCount() {
            if (!this.organizationList || !this.organizationList.length) return 0;
            return this.organizationList.reduce((sum, org) => sum + (org.merchantList ? org.merchantList.length : 0), 0);
        },
        selectedItem() {
            // 如果选择 All Locations，返回特殊显示对象
            if (this.merchantId === '__all_locations') {
                return { merchantName: 'All Locations', mid: '' };
            }
            return this.organizationList.find((org) => org.merchantList.some((item) => item.merchantId === this.merchantId))?.merchantList.find((item) => item.merchantId === this.merchantId);
        },
        // 从 level0 组织列表中取第一个可用门店（作为显示兜底）
        firstMerchantFromOrganizationList() {
            for (const org of this.organizationList || []) {
                if (org && Array.isArray(org.merchantList) && org.merchantList.length > 0) {
                    return org.merchantList[0];
                }
            }
            return null;
        },
        organizationList() {
            // 直接返回 vuex 中的组织列表，不在此处修改 merchantId（避免覆盖用户切换）
            return this.$store.state.user.organizationList;
        },
        displayText() {
            if (this.merchantId === '__all_locations') {
                return 'All Locations';
            }
            // name/mid 统一优先从 level0 接口对应的组织列表里取
            const merchant = this.selectedItem || this.firstMerchantFromOrganizationList;
            const name = merchant?.merchantName || '';
            const mid = merchant?.mid ?? merchant?.merchantId;
            if (!name) return '';
            if (mid) return `${name} (MID:${mid})`;
            return name;
        },
        // 过滤后的门店列表（单门店情况）
        filteredMerchantList() {
            if (this.totalMerchantCount !== 1) {
                return [];
            }
            // 单门店时，从所有组织中找出唯一的门店
            const allMerchants = [];
            this.organizationList.forEach((org) => {
                if (org.merchantList && org.merchantList.length > 0) {
                    allMerchants.push(...org.merchantList);
                }
            });
            if (allMerchants.length === 0) {
                return [];
            }
            if (!this.searchKeyword) {
                return allMerchants;
            }
            const keyword = String(this.searchKeyword || '')
                .toLowerCase()
                .trim();
            return allMerchants.filter((item) => {
                const name = (item.merchantName || '').toLowerCase();
                const mid = (item.mid || '').toString().toLowerCase();
                const city = (item.city || '').toLowerCase();
                const state = (item.state || '').toLowerCase();
                return name.includes(keyword) || city.includes(keyword) || state.includes(keyword) || mid.includes(keyword);
            });
        },
        // 过滤后的组织列表（多门店情况）
        filteredOrganizationList() {
            if (this.totalMerchantCount === 1) {
                return [];
            }
            if (!this.searchKeyword) {
                return this.organizationList;
            }
            const keyword = String(this.searchKeyword || '')
                .toLowerCase()
                .trim();
            return this.organizationList
                .map((org) => {
                    const filteredList = (org.merchantList || []).filter((item) => {
                        const name = (item.merchantName || '').toLowerCase();
                        const mid = (item.mid || '').toString().toLowerCase();
                        const city = (item.city || '').toLowerCase();
                        const state = (item.state || '').toLowerCase();
                        return name.includes(keyword) || city.includes(keyword) || state.includes(keyword) || mid.includes(keyword);
                    });
                    return filteredList.length > 0 ? { ...org, merchantList: filteredList } : null;
                })
                .filter(Boolean);
        }
    },
    watch: {
        merchantId(newVal, oldVal) {
            // 如果当前在集团首页（All Locations），从下拉直接选择某个门店时：
            // - 直接设置为该门店为当前门店（更新 userInfo）
            // - 跳转到 `home` 页面（集团首页不应保持选中的具体门店）
            // - 避免触发后续的 toggleMerchant reload 行为
            // 仅在用户主动通过下拉切换（isToggleMerchant 为 true）时触发从集团页跳回首页的逻辑，
            // 避免组件初始化或程序性赋值导致立即跳转。
            if (this.$route.name === 'group-home' && newVal && newVal !== '__all_locations' && this.isToggleMerchant) {
                // 重置标志
                this.isToggleMerchant = false;
                // 先更新后端的 last merchant（非免密登录），再更新 vuex 的 userinfo，
                // 并且在跳转回首页前拉取门店详情保证首页顶部下拉能正确显示被选中的门店
                const fetchAndPush = async (merchantId) => {
                    try {
                        const detailRes = await get_merchant_detail({ merchantId });
                        if (detailRes) this.$store.commit('user/SET_MERCHANT_DETAIL', detailRes);
                    } catch (e) {
                        // ignore
                    } finally {
                        this.$router.push({ name: 'home' });
                    }
                };

                if (!this.visitToken) {
                    set_last_merchant({ merchantId: newVal })
                        .then(() => {
                            this.$store.commit('user/UPDATE_USERINFO', { merchantId: newVal });
                        })
                        .finally(() => {
                            // 无论 set_last_merchant 是否成功，都尝试拉取门店详情再跳转
                            fetchAndPush(newVal);
                        });
                } else {
                    this.$store.commit('user/UPDATE_USERINFO', { merchantId: newVal });
                    fetchAndPush(newVal);
                }
                return;
            }
            // 如果选择 All Locations，跳转到集团页并返回
            if (newVal === '__all_locations') {
                this.$router.push({ name: 'group-home' });
                return;
            }

            this.getCurrentOrganization();
            if (this.isToggleMerchant || oldVal) {
                this.isToggleMerchant = false;
                //切换商家时，清除菜单推荐页面vuex中的数据，避免影响到新的商家
                this.$store.commit('recommend/SET_CUR_FIRST_GROUP', {});
                this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {});
                this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {});
                if (newVal) {
                    this.toggleMerchant();
                }
            }
        },
        // 当外部更新了 vuex 中的 merchantDetail（例如从集团页跳转并设置了 detail）时，
        // 将其同步到本地的 merchantId，确保顶部下拉选中正确门店。
        merchantDetail(newDetail) {
            if (!newDetail) return;
            const newMerId = newDetail.merchantId || newDetail.merchantIdString || newDetail.id;
            if (!newMerId) return;
            // 仅在值不同且当前不是 group-home 页面（避免覆盖 group 页面的 All Locations 逻辑）
            if (String(this.merchantId) !== String(newMerId) && this.$route.name !== 'group-home') {
                this.merchantId = newMerId;
            }
        },
        // 如果 userInfo 中的 merchantId 被更新，也同步一次（可兼容不同代码路径）
        '$store.state.user.userInfo'(newUserInfo) {
            if (!newUserInfo) return;
            const uidMerId = newUserInfo.merchantId;
            if (uidMerId && String(this.merchantId) !== String(uidMerId) && this.$route.name !== 'group-home') {
                this.merchantId = uidMerId;
            }
        },
        // 当组织列表加载完成（例如从后台拉取后），如果当前是集团页则默认选中 All Locations
        organizationList(newList) {
            if (this.$route.name === 'group-home' && this.totalMerchantCount > 1) {
                this.merchantId = '__all_locations';
            }
        },
        // 当面板显示状态变化时，重新计算位置
        panelVisible(newVal) {
            if (newVal) {
                this.$nextTick(() => {
                    this.updatePanelPosition();
                    // 滚动到选中的门店位置
                    this.scrollToSelectedMerchant();
                });
            }
        }
    },
    mounted() {
        this.initData();
        //跟新账号信息
        // this.$store.dispatch('user/getAccountDetail');

        // 如果当前是group页面且是集团，默认选中ALL Locations
        this.$nextTick(() => {
            if (this.$route.name === 'group-home' && this.totalMerchantCount > 1) {
                this.merchantId = '__all_locations';
            }
        });

        // 点击外部关闭面板
        document.addEventListener('click', this.handleClickOutside);
        // 监听窗口大小变化，重新计算面板位置
        window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
        document.removeEventListener('click', this.handleClickOutside);
        window.removeEventListener('resize', this.handleResize);
    },
    methods: {
        initData() {
            this.merchantId = this.merchantDetail.merchantId || this.$store.state.user.userInfo?.merchantId;
            // 如果 merchantId 为空，尝试从 organizationList 中获取（单门店场景）
            if (!this.merchantId && this.organizationList && this.organizationList.length > 0) {
                // 从所有组织中找出第一个门店ID
                for (const org of this.organizationList) {
                    if (org.merchantList && org.merchantList.length > 0) {
                        this.merchantId = org.merchantList[0].merchantId;
                        break;
                    }
                }
            }
            if (!this.merchantId) {
                return;
            }
            get_merchant_detail({ merchantId: this.merchantId }).then((res) => {
                console.log('页面刚刚进来时候调用了merchant/detail接口');
                if (!this.visitToken && !this.organizationList.length) this.getMerchantStoreList(this.merchantId);

                //短信用量
                this.$store.commit('user/UPDATE_SENDSMSNUM', res.sendSmsNum);
                //保存店铺详情
                this.$store.commit('user/SET_MERCHANT_DETAIL', res);
                this.getFunctionSwitch(this.merchantId);

                // 只在初始化时调用一次菜单权限接口
                if (res.merchantId) {
                    this.$store.dispatch('menu/getMenuList', {
                        merchantId: res.merchantId
                    });
                }
            });
        },
        //先判断merchant有没有数据，没有再判断是不是员工账号
        async getMerchantStoreList(merchantId) {
            const rawOrganizationList = await get_merchant_list();
            const organizationList = this.filterLoginTypeOrganizations(rawOrganizationList);
            this.$store.commit('user/UPDATE_ORGANIZATION_LIST', organizationList);
            const org = organizationList.find((org) => org.merchantList.some((mer) => mer.merchantId === merchantId));
            this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
            const otherMerchant = await get_other_store_list();
            this.$store.commit('user/UPDATE_OHTER_MERCHANT_LIST', otherMerchant);
        },
        toggleMerchant() {
            //免密登录不用调用这个接口，否则会报登录失败
            if (this.visitToken) {
                return;
            }
            set_last_merchant({ merchantId: this.merchantId }).then((_) => {
                this.getMerchantDetailAjax(this.merchantId);
                this.$store.commit('user/UPDATE_USERINFO', { merchantId: this.merchantId });
            });
        },
        //获取新的门店详情
        async getMerchantDetailAjax(merchantId) {
            const res = await get_merchant_detail({ merchantId });
            if (res) {
                if (!this.organizationList.length) this.getMerchantStoreList(this.merchantId);
                //跟新virtualMobile字段
                this.$store.commit('user/UPDATE_VIRTUALMOBILE', res.businessMobile);
                //保存店铺详情
                this.$store.commit('user/SET_MERCHANT_DETAIL', res);

                // 切换门店后先刷新菜单权限；如果当前页面在新门店下无权限，则回到首页
                await this.$store.dispatch('menu/getMenuList', { merchantId });
                if (!this.hasCurrentRoutePermission(this.$store.state.menu.meuns || [])) {
                    this.$router.replace({ name: 'home' });
                    return;
                }

                // 当前页面仍有权限时，保留原有 reload 行为以刷新页面状态
                window.location.reload();
            }
        },
        // 收集菜单中的 route name（支持分组 children）
        collectMenuRouteNames(menuItems = []) {
            const routeNames = new Set();
            const walk = (items) => {
                (items || []).forEach((item) => {
                    if (!item) return;
                    if (item.route) {
                        const routeName = typeof item.route === 'string' ? item.route : item.route.name;
                        if (routeName) routeNames.add(routeName);
                    }
                    if (Array.isArray(item.children) && item.children.length) {
                        walk(item.children);
                    }
                });
            };
            walk(menuItems);
            return routeNames;
        },
        // 判断当前路由在新门店菜单下是否仍可访问
        hasCurrentRoutePermission(menuItems = []) {
            const allowedRouteNames = this.collectMenuRouteNames(menuItems);
            if (!allowedRouteNames.size) {
                return this.$route.name === 'home';
            }
            return (this.$route.matched || []).some((route) => {
                if (!route) return false;
                if (route.name && allowedRouteNames.has(route.name)) return true;
                const navActiveLink = route.meta && route.meta.navActiveLink;
                return !!(navActiveLink && allowedRouteNames.has(navActiveLink));
            });
        },
        // 获取功能开关
        async getFunctionSwitch(merchantId) {
            if (!merchantId) {
                return Promise.reject();
            }
            const res = await get_function_switch(merchantId);
            if (res) {
                //保存功能开关权限r
                this.$store.commit('user/SET_SWITCH_PERMISSION', res);
            }
        },
        focusSelect() {
            this.showNameId = false; // 隐藏 div
            this.$nextTick(() => {
                this.$refs.selectRef.focus(); // 触发 p-select 聚焦
            });
        },
        onSelectVisibleChange(visible) {
            this.selectOpen = !!visible;
        },
        // 更新当前组织
        getCurrentOrganization() {
            const org = this.organizationList.find((org) => org.merchantList.some((mer) => mer.merchantId === this.merchantId));
            this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
        },
        // 更新面板位置
        updatePanelPosition() {
            const wrapper = this.$refs.toggleWrapper;
            if (!wrapper) return;
            const rect = wrapper.getBoundingClientRect();
            this.panelStyle = {
                top: rect.bottom + window.scrollY + 4 + 'px',
                left: rect.left + window.scrollX + 'px',
                width: rect.width + 'px',
                minWidth: '300px',
                maxWidth: '500px'
            };
        },
        // 处理窗口大小变化
        handleResize() {
            // 如果面板是打开的，重新计算位置
            if (this.panelVisible) {
                this.updatePanelPosition();
            }
        },
        // 切换面板显示/隐藏
        togglePanel() {
            this.panelVisible = !this.panelVisible;
            if (this.panelVisible) {
                this.searchKeyword = '';
                // 计算面板位置，使用 fixed 定位避免挤压内容
                this.$nextTick(() => {
                    this.updatePanelPosition();
                    // 滚动到选中的门店位置
                    this.scrollToSelectedMerchant();
                });
            }
        },
        // 选择门店
        selectMerchant(merchantId) {
            this.isToggleMerchant = true;
            this.merchantId = merchantId;
            this.panelVisible = false;
            this.searchKeyword = '';
        },
        // 点击外部关闭面板
        handleClickOutside(event) {
            if (this.$refs.toggleWrapper && !this.$refs.toggleWrapper.contains(event.target)) {
                this.panelVisible = false;
            }
        },
        // 获取城市和州
        getCityState(item) {
            const parts = [];
            if (item.city) parts.push(item.city);
            if (item.state) parts.push(item.state);
            return parts.join(', ') || '';
        },
        // 搜索处理
        handleSearch() {
            // 搜索逻辑已在 computed 中处理
        },
        // 滚动到选中的门店位置（立即定位，无动画）
        scrollToSelectedMerchant() {
            if (!this.merchantId || !this.$refs.merchantList) {
                return;
            }
            this.$nextTick(() => {
                const listContainer = this.$refs.merchantList;
                if (!listContainer) {
                    return;
                }
                // 查找选中的门店项
                let selectedElement = null;
                // 先查找 All Locations
                if (this.merchantId === '__all_locations') {
                    selectedElement = listContainer.querySelector('.merchant-item--selected');
                } else {
                    // 查找匹配 merchantId 的选中项
                    const allItems = listContainer.querySelectorAll('.merchant-item');
                    for (const item of allItems) {
                        if (item.classList.contains('merchant-item--selected')) {
                            selectedElement = item;
                            break;
                        }
                    }
                }
                if (selectedElement) {
                    // 直接定位到选中项，使其在可视区域中间（无动画）
                    const containerRect = listContainer.getBoundingClientRect();
                    const elementRect = selectedElement.getBoundingClientRect();
                    const scrollTop = listContainer.scrollTop;
                    const elementOffsetTop = elementRect.top - containerRect.top + scrollTop;
                    const containerHeight = containerRect.height;
                    const elementHeight = elementRect.height;
                    // 计算目标滚动位置：让选中的项在容器中间位置
                    const targetScrollTop = elementOffsetTop - containerHeight / 2 + elementHeight / 2;
                    // 直接设置 scrollTop，立即定位，无动画
                    listContainer.scrollTop = Math.max(0, targetScrollTop);
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
// @import '~@core/scss/base/bootstrap-extended/include';

// 确保在navbar中也能正常显示
::v-deep .row {
    margin-left: 0;
    margin-right: 0;
    width: 100%;
}

::v-deep .col,
::v-deep [class*='col-'] {
    padding-left: 0;
    padding-right: 0;
    width: 100%;
}

// 容器
.merchant-toggle-wrapper {
    position: relative;
    display: inline-block;
    width: 100%;
    min-width: 400px; // 确保最小宽度
    max-width: 100%; // 确保不超过父容器
}

// 门店显示框
.merchant-display {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background-color: #f5f5f5;
    border-radius: 6px;
    font-size: 14px;
    color: #333;
    min-height: 40px;
    width: 300px;
    box-sizing: border-box;

    &--clickable {
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover {
            background-color: #e0e0e0;
        }
    }

    .location-icon {
        font-size: 16px;
        color: #666;
        margin-right: 8px;
        flex-shrink: 0;
    }

    .merchant-text {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .arrow-icon {
        font-size: 14px;
        color: #666;
        margin-left: 8px;
        flex-shrink: 0;
        transition: transform 0.3s;

        &--up {
            transform: rotate(180deg);
        }
    }
}

// 下拉面板
.merchant-dropdown-panel {
    position: fixed !important; // 使用 fixed 定位，不参与布局，避免挤压内容
    background-color: #ffffff;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18); // 阴影加深
    z-index: 9999 !important; // 提高 z-index，确保在导航栏和其他元素之上
    overflow: hidden; // 保持 hidden，确保圆角和阴影正常显示
    padding: 12px; // 整体 padding
    box-sizing: border-box;
    min-width: 300px; // 确保最小宽度
}

// 面板内部内容区域
.panel-inner-content {
    width: 100%; // 确保宽度
    box-sizing: border-box;
}

// 搜索框
.search-box {
    position: relative;
    padding: 0; // 移除内边距
    background-color: transparent; // 移除背景色
    border-bottom: none; // 移除边框
    width: 100%; // 确保宽度
    height: 42px;
    box-sizing: border-box;
    margin-bottom: 16px;

    .search-icon {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: #999;
        font-size: 16px;
        z-index: 1;
    }

    .search-input {
        width: 100%;
        padding: 10px 10px 10px 36px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
        outline: none;
        transition: border-color 0.2s;
        box-sizing: border-box;
        background-color: #fff;
        display: block; // 确保显示

        &:focus {
            border-color: #7367f0;
        }

        &::placeholder {
            color: #999999 !important;
            font-size: 14px !important;
            font-weight: 400 !important;
        }
    }
}

// 门店列表
.merchant-list {
    max-height: 400px;
    overflow-y: auto;
    padding: 0; // 移除内边距
    background-color: transparent; // 移除背景色
    width: 100%; // 确保宽度
    box-sizing: border-box;
    min-height: 0; // 允许收缩
}

// 组织分组
.organization-group {
    margin-bottom: 8px;

    &:last-child {
        margin-bottom: 0;
    }

    .organization-title {
        padding: 8px 0 4px;
        font-size: 12px;
        font-weight: 400;
        color: #333;
        background-color: transparent;
    }
}

// 门店项
.merchant-item {
    padding: 8.5px 10px;
    background-color: #f5f5f5;
    margin: 4px 0;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid transparent;

    &--selected {
        color: #695aff;
        background-color: #efedff; // 选中时紫色背景
        border-color: #695aff;

        .merchant-item__top,
        .merchant-item__bottom {
            color: #695aff; // 选中时文字为紫色
        }

        .merchant-item__bottom,
        .merchant-item__bottom .merchant-mid {
            color: rgba(105, 90, 255, 0.8);
        }
    }

    &:hover {
        background-color: #fff;
        border-color: #695aff;

        .merchant-item__top,
        .merchant-item__bottom {
            color: #695aff; // 选中时文字为紫色
        }

        .merchant-item__bottom,
        .merchant-item__bottom .merchant-mid {
            color: rgba(105, 90, 255, 0.8);
        }
    }

    &__top {
        font-weight: 500;
        font-size: 14px;
        color: #333;
        margin-bottom: 6px;
        line-height: 1.4;
    }

    &__bottom {
        font-size: 12px;
        color: #333;
        font-weight: 400;
        display: flex;
        align-items: center;
        gap: 4px;
        line-height: 1.4;

        .merchant-name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .merchant-mid {
            font-weight: 400;
            flex-shrink: 0;
            color: #333;
        }
    }
}

// 过渡动画
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s, transform 0.2s;
    transform-origin: top;
}

.fade-enter,
.fade-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

.ipt {
    font-weight: bold;
    padding: 10px;
    border-radius: 5px 10px;
}
</style>
