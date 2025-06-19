<template>
    <b-row>
        <b-col cols="12" v-if="!visitToken">
            <!-- <v-select v-model="merchantId" class="w-lg-200 w-md-200 w-136" :options="merchantList" :clearable="false" /> -->
            <el-select v-model="merchantId" class="w-lg-200 w-md-200 w-136" filterable @change="isToggleMerchant = true">
                <el-option v-for="item in merchantList" :key="item.merchantId" :label="item.merchantName" :value="item.merchantId"></el-option>
            </el-select>
        </b-col>
        <b-col cols="12" v-else>
            <div class="ipt">
                {{ merchantDetail.merchantName }}
            </div>
        </b-col>
    </b-row>
</template>

<script>
import { set_last_merchant, get_merchant_detail } from '@/api/modules/merchant';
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
            //是否进行切换店铺操作，解决登录账号默认店铺为null的时候，切换店铺不生效的问题
            isToggleMerchant: false
        };
    },
    computed: {
        ...mapState('user', ['visitToken', 'merchantDetail', 'merchantList']),

        merchantList() {
            //新增完店铺之后，切换成新增的店铺
            const { merchantList, userInfo } = this.$store.state.user;
            this.merchantId = userInfo.merchantId;
            return merchantList;
        }
    },
    watch: {
        merchantId(newVal, oldVal) {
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
                //短信用量
                this.$store.commit('user/UPDATE_SENDSMSNUM', res.sendSmsNum);
                //保存店铺详情
                this.$store.commit('user/SET_MERCHANT_DETAIL', res);
                this.getFunctionSwitch(this.merchantId);
            });
        },
        toggleMerchant() {
            set_last_merchant({ merchantId: this.merchantId }).then((_) => {
                this.getMerchantDetailAjax(this.merchantId);
                this.$store.commit('user/UPDATE_USERINFO', { merchantId: this.merchantId });
            });
        },
        //获取新的门店详情
        async getMerchantDetailAjax(merchantId) {
            const res = await get_merchant_detail({ merchantId });
            if (res) {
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
                //保存功能开关权限
                this.$store.commit('user/SET_SWITCH_PERMISSION', res);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '~@core/scss/base/bootstrap-extended/include';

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
