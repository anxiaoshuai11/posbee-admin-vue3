<template>
    <PSidebar :visible.sync="actionPopup.visible" :title="popupTitle" @cancel="cancelFun" :router="actionPopup.router" @confirm="submitFun">
        <div class="wrapper mt-40 d-flex mt-md-20 px-md-28">
            <SubNav ref="subNav" :menus="menusNav" :thresholdValue="150" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
            <div class="w-100 position-relative">
                <div class="contentWrp" :id="scrollContainerId">
                    <validation-observer class="formWrp" ref="mealForm" tag="form">
                        <!--基础信息-->
                        <BaseSetting :class="posClass" ref="BaseSetting" :initData="detailData"></BaseSetting>
                        <!--规格售价-->
                        <SpecificationPrice :class="posClass" ref="SpecificationPrice" :initData="detailData" @getWeightEnable="getWeightEnable"></SpecificationPrice>
                        <!--线上状态-->
                        <OrderWay :class="posClass" ref="OrderWay" :initData="detailData" :channelList="channelList"></OrderWay>
                        <!--其他设置-->
                        <OtherSettings ref="OtherSettings" :initData="detailData"></OtherSettings>
                        <!--打印方案-->
                        <PrinterScheme v-if="actionPopup.id" ref="PrinterScheme" :initData="detailData"></PrinterScheme>
                    </validation-observer>
                </div>
            </div>
        </div>
    </PSidebar>
</template>

<script>
import { navOptions } from './nav';
import BaseSetting from './components/BaseSetting';
import SpecificationPrice from './components/SpecificationPrice.vue';
import OrderWay from './components/OrderWay.vue';
import OtherSettings from './components/OtherSettings.vue';
import PrinterScheme from './components/PrinterScheme.vue';
import { pagePosition } from '@/mixins/pagePosition';
import { positiveInteger } from '@/utils/validators';
import { meal_create, menu_detail, meal_detail, meal_update } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        SpecificationPrice,
        OrderWay,
        OtherSettings,
        PrinterScheme
    },
    mixins: [pagePosition],
    data() {
        return {
            menusNav: [],
            // visible: false,
            scrollContainerId: 'mealAddContainer',
            posClass: 'mealAddPos',
            positionId: '',
            showSort: '',
            //编辑
            detailData: {},
            //规格售价
            specificationList: [],
            //点餐渠道
            channelList: [],
            chargingUseMaterialAssList: [],
            chargingSwitchSpec: false,
            weightEnable: 0
        };
    },
    provide() {
        return {
            getChargingDatas: this.getChargingDatas
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['actionPopup', 'mealId']),
        ...mapState('menuList', ['activeGroupId']),
        popupTitle() {
            return this.actionPopup.id ? (!this.actionPopup.copy ? this.$t('editMeal') : this.$t('mealCopy')) : this.$t('addNewMeal');
        }
    },
    watch: {
        async actionPopup(newVal) {
            this.menusNav = this.actionPopup.id
                ? [
                      ...navOptions,
                      {
                          id: 6,
                          type: 'PrinterScheme',
                          label: 'printerScheme'
                      }
                  ]
                : [...navOptions];
            if (newVal.visible) {
                let arr = ['BaseSetting', 'SpecificationPrice', 'OrderWay', 'OtherSettings'];

                this.$nextTick(() => {
                    this.$refs.subNav.toPageTopFun();
                    this.$refs.mealForm.reset();
                    arr.map((item) => {
                        this.$refs[item].resetData();
                    });
                    this.initPosition();
                });
                await this.getMenuDetail();
                if (newVal.id) {
                    await meal_detail(newVal.id).then((res) => {
                        if (res.printerNums) {
                            res.printerNums = JSON.parse(res.printerNums);
                        }
                        this.detailData = res;
                        this.showSort = res.showSort;
                        if (newVal.copy) {
                            res.extendList = [];
                            res.printerNums = [];
                            res.mealSpecificationList = res.mealSpecificationList.map((item) => {
                                delete item.id;
                                return item;
                            });
                        }
                    });
                }
            } else {
                this.detailData = {};
            }
        }
    },
    created() {
        this.$store.commit('mealList/SET_ACTION_POPUP', {
            visible: false
        });
    },
    methods: {
        submitFun({ showSubmitLoading }) {
            this.$refs.mealForm.validate().then((success) => {
                let errObj = this.$refs.mealForm.errors;
                let valiArrSId = [
                    { key: this.$t('mealName'), value: 'BaseSetting' },
                    { key: this.$t('mealStrate'), value: 'SpecificationPrice' },
                    { key: this.$t('cost'), value: 'SpecificationPrice' },
                    { key: this.$t('measuringUnit'), value: 'SpecificationPrice' }
                ];
                let errScrollId = [];
                Object.keys(errObj).forEach((key) => {
                    if (errObj[key].length) {
                        if (/\d$/.test(key)) {
                            // 使用正则表达式检查字符串是否以数字结尾
                            key = key.slice(0, -1); // 如果是，则删除最后一位
                        }
                        errScrollId.push(key);
                    }
                });
                valiArrSId.map((item) => {
                    if (errScrollId[0] === item.key) {
                        this.positionId = item.value;
                        let containerEle = document.getElementById(this.scrollContainerId);
                        let ele = document.getElementById(item.value);
                        ele && containerEle.scrollTo({ top: ele.offsetTop, behavior: 'smooth' });
                    }
                });

                if (!success) {
                    return;
                }
                const { actionPopup } = this;
                //基础信息
                let { menuId, altName, ...baseForm } = this.$refs.BaseSetting.baseForm;
                //规格售价+口味加料
                let mealSpecificationList = this.chargingUseMaterialAssList;
                const switchSpec = this.chargingSwitchSpec ? 1 : 0;
                if (!switchSpec) {
                    mealSpecificationList.map((item) => {
                        item.materialList = mealSpecificationList[0].materialList;
                    });
                }
                if (actionPopup.copy) {
                    mealSpecificationList.map((item) => {
                        item.materialList.map((mater) => {
                            mater.assId = null;
                        });
                    });
                }
                //单规格
                if (mealSpecificationList.length === 1) {
                    mealSpecificationList[0].name = '';
                    mealSpecificationList[0].altName = '';
                }
                //称重菜->repertoryNum清0，非称重菜->repertoryWeight清0
                mealSpecificationList.map((item) => {
                    item.repertoryNumType = this.weightEnable ? 1 : 0;
                    if (item.repertoryType == 3) {
                        if (this.weightEnable) {
                            item.repertoryWeight = 0;
                        } else {
                            item.repertoryNum = 0;
                        }
                    }
                });

                //点餐渠道
                let channelIds = this.$refs.OrderWay.channelIds;
                let setForm = this.$refs.OtherSettings.setForm;
                showSubmitLoading(true);
                let params = {
                    assMealDTO: {
                        channelIds,
                        materilalAddList: [],
                        mealSpecificationList,
                        menuId,
                        altName
                        //menuPId,
                    },
                    merchantId: this.merchantDetail.merchantId,
                    ...baseForm,
                    ...setForm,
                    priceStrategyType: 2, //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格
                    showSort: this.showSort,
                    specificationMaterialEnable: switchSpec, //根据规格设置口味加料
                    weightEnable: this.weightEnable,
                    copyMealId: actionPopup.copy ? actionPopup.id : null
                };
                //判断是否需要关联到某个分组
                if (actionPopup?.addMealPath) {
                    let lastPathObj = actionPopup.addMealPath[actionPopup.addMealPath.length - 1];
                    params.assMealDTO.menuId = lastPathObj.menuId;
                }
                //编辑
                if (actionPopup.id && !actionPopup.copy) {
                    this.mealUpdateFun(params, { showSubmitLoading });
                } else {
                    this.mealCreatFun(params, { showSubmitLoading });
                }
            });
        },
        //菜单详情
        async getMenuDetail() {
            await menu_detail(this.activeGroupId).then((res) => {
                this.channelList = res.channelList;
            });
        },
        mealCreatFun(params, { showSubmitLoading }) {
            meal_create(params)
                .then((res) => {
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$store.dispatch('mealList/getMealList');
                    this.$store.dispatch('mealList/getMealNotaxCount'); //获取未设置税的餐品数量
                    showSubmitLoading(false);
                    this.$message.success();
                    this.cancelFun();
                })
                .catch((err) => {
                    showSubmitLoading(false);
                });
        },
        mealUpdateFun(params, { showSubmitLoading }) {
            meal_update({
                id: this.actionPopup.id,
                ...params
            })
                .then((res) => {
                    this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', params.assMealDTO.menuId);
                    //保存查询参数修改
                    this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                        menuId: params.assMealDTO.menuId,
                        orders: [
                            { column: 'sort', asc: true },
                            { column: 'id', asc: true }
                        ]
                    });
                    this.$store.dispatch('menuList/getGroupsList');
                    this.$store.dispatch('mealList/getMealList');
                    showSubmitLoading(false);
                    this.$message.success();
                    this.$store.commit('mealList/SET_ACTION_POPUP', {
                        visible: false
                    });
                })
                .catch((err) => {
                    showSubmitLoading(false);
                });
        },
        cancelFun() {
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: false
            });
        },
        sortKeySortFun(event) {
            positiveInteger(event);
        },
        getWeightEnable(val) {
            this.weightEnable = val;
        },
        getChargingDatas(key, val) {
            this[key] = val;
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    height: 100vh;
    padding: 0 12vw;
    box-sizing: border-box;
    background-color: #fafafa;

    .contentWrp {
        height: calc(100vh - 116px);
        margin-left: 60px;
        overflow-x: hidden;
        overflow-y: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .formWrp {
        width: 100%;
        // padding-bottom: 98px;
    }

    .footerWrp {
        width: 100%;
        height: 98px;
        position: absolute;
        bottom: 142px;
        left: 0;
        box-sizing: border-box;
        z-index: 20;
        padding-left: 60px;
        filter: drop-shadow(0px -1px 20px rgba(0, 0, 0, 0.05));

        .btnWrp {
            height: inherit;
            background-color: #ffffff;
        }
    }
}
</style>
