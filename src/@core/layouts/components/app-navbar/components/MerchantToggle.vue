<template>
    <b-row>
        <b-col cols="12" v-if="!visitToken">
            <el-select ref="selectRef" v-model="merchantId" class="w-lg-200 w-md-200 w-136" filterable @change="isToggleMerchant = true" @focus="showNameId = false" @blur="showNameId = true">
                <!-- ✅ 情况 1：只有一个组织 且 名字为 default -->
                <template v-if="organizationList.length === 1 && organizationList[0].organizationName === 'Default'">
                    <el-option v-for="item in organizationList[0].merchantList" :key="item.merchantId" :label="item.merchantName" :value="item.merchantId" />
                </template>

                <!-- ✅ 情况 2：多个组织，用分组 -->
                <template v-else>
                    <el-option-group v-for="org in organizationList" :key="org.organizationId" :label="org.organizationName">
                        <el-option class="indented-option" v-for="item in org.merchantList" :key="item.merchantId" :label="item.merchantName" :value="item.merchantId" />
                    </el-option-group>
                </template>
            </el-select>
            <div class="fake-select" v-if="selectedItem && showNameId" @click="focusSelect">
                <div class="store-name">{{ selectedItem.merchantName }}</div>
                <div class="store-id" v-if="selectedItem">{{ $t('merID') }}：{{ selectedItem.mid }}</div>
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

export default {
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
            //是否进行切换店铺操作，解决登录账号默认店铺为null的时候，切换店铺不生效的问题
            isToggleMerchant: false
        };
    },
    computed: {
        ...mapState('user', ['visitToken', 'merchantDetail', 'organizationList']),
        selectedItem() {
            return this.organizationList.find((org) => org.merchantList.some((item) => item.merchantId === this.merchantId))?.merchantList.find((item) => item.merchantId === this.merchantId);
        },
        organizationList() {
            //新增完店铺之后，切换成新增的店铺
            const { organizationList, userInfo } = this.$store.state.user;
            this.merchantId = userInfo.merchantId;
            return organizationList;
        }
    },
    watch: {
        merchantId(newVal, oldVal) {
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
        }
    },
    mounted() {
        this.initData();
        //跟新账号信息
        // this.$store.dispatch('user/getAccountDetail');
    },
    methods: {
        initData() {
            this.merchantId = this.merchantDetail.merchantId || this.$store.state.user.userInfo?.merchantId;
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
            });
        },
        //先判断merchant有没有数据，没有再判断是不是员工账号
        async getMerchantStoreList(merchantId) {
            const organizationList = await get_merchant_list();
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
                window.location.reload();
            }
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
                this.$refs.selectRef.focus(); // 触发 el-select 聚焦
            });
        },
        // 更新当前组织
        getCurrentOrganization() {
            const org = this.organizationList.find((org) => org.merchantList.some((mer) => mer.merchantId === this.merchantId));
            this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '~@core/scss/base/bootstrap-extended/include';

::v-deep .el-select-group__title {
    font-size: 16px;
    font-weight: bold;
    color: #000;
}
.indented-option {
    padding-left: 40px;
}
.el-select-group__wrap:not(:last-of-type) {
    padding-bottom: 5px;
}
.el-select-group__wrap:not(:last-of-type)::after {
    background: none !important;
}

.fake-select {
    position: absolute;
    top: 3px;
    left: 30px;
    background-color: #fff;
    height: 34px;
    width: 153px;
    font-size: 12px;

    // color: #c1c4cb;
    .store-name {
        font-weight: 500;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
}

ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

p {
    margin: 0;
}

.nav-bookmar-content-overlay {
    position: fixed;
    opacity: 0;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    -webkit-transition: all 0.7s;
    transition: all 0.7s;
    z-index: -1;

    &:not(.show) {
        pointer-events: none;
    }

    &.show {
        cursor: pointer;
        z-index: 10;
        opacity: 1;
    }
}

::v-deep .vs__dropdown-toggle {
    height: 42px;

    .vs__selected {
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
}

//md
@media screen and (min-width: 768px) {
    ::v-deep .vs__selected {
        width: 150px;
    }
}

@media screen and (max-width: 767px) {
    ::v-deep .vs__selected {
        width: 100px;
    }
}

.ipt {
    font-weight: bold;
    padding: 10px;
    border-radius: 5px 10px;
}
</style>
