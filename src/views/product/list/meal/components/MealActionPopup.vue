<template>
    <PSidebar :visible.sync="actionPopup.visible" :title="popupTitle" @cancel="cancelFun" :router="actionPopup.router" @confirm="submitFun">
        <div class="wrapper mt-40 d-flex mt-md-20 px-md-28">
            <SubNav ref="subNav" :menus="menusNav" :thresholdValue="150" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
            <div class="w-100 position-relative">
                <div class="contentWrp" :id="scrollContainerId">
                    <validation-observer class="formWrp" ref="mealForm" tag="form">
                        <!--基础信息-->
                        <BaseSetting :class="posClass" ref="BaseSetting" :initData="detailData"></BaseSetting>
                        <!--价格&税-->
                        <PriceTax :class="posClass" ref="PriceTax" :initData="detailData"></PriceTax>
                        <!--口味加了库-->
                        <Charging :class="posClass" ref="Charging" :initData="detailData"></Charging>
                        <!--点餐渠道-->
                        <Channel :class="posClass" ref="Channel" id="mealChannel" :initData="detailData"></Channel>
                        <!--高级配置-->
                        <AdvancedSetting ref="AdvancedSetting" :initData="detailData"></AdvancedSetting>
                        <div class="default-card px-40 pb-40" :class="posClass">
                            <div class="d-flex align-items-center">
                                <div class="mr-20">{{ $t('sort') }}</div>
                                <b-form-input style="width: 160px" type="number" onkeyup="value = value.replace(/[^\d]/g, '')" v-model="showSort"></b-form-input>
                                <!-- @keydown="sortKeySortFun" -->
                            </div>
                            <div class="color999 mt-16 pl-40">{{ $t('sortOrder') }}</div>
                        </div>
                    </validation-observer>
                </div>
            </div>
        </div>
    </PSidebar>
</template>

<script>
import { navOptions } from './nav';
import BaseSetting from './BaseSetting';
import PriceTax from './PriceTax';
import Charging from './Charging';
import Channel from '../../../components/Channel';
import AdvancedSetting from './AdvancedSetting';
import { pagePosition } from '@/mixins/pagePosition';
import { positiveInteger } from '@/utils/validators';
import { meal_create, meal_detail, meal_update } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        PriceTax,
        Charging,
        Channel,
        AdvancedSetting
    },
    mixins: [pagePosition],
    data() {
        this.menusNav = [...navOptions];
        return {
            // visible: false,
            scrollContainerId: 'mealAddContainer',
            posClass: 'mealAddPos',
            positionId: '',
            showSort: '',
            //编辑
            detailData: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['actionPopup']),
        popupTitle() {
            return this.actionPopup.id && !this.actionPopup.copy ? this.$t('editMeal') : this.$t('addNewMeal');
        }
    },
    watch: {
        actionPopup(newVal) {
            if (newVal.visible) {
                let arr = ['BaseSetting', 'PriceTax', 'Charging', 'Channel', 'AdvancedSetting'];

                this.$nextTick(() => {
                    this.$refs.subNav.toPageTopFun();
                    this.$refs.mealForm.reset();
                    arr.map((item) => {
                        this.$refs[item].resetData();
                    });
                    this.initPosition();
                });
                if (newVal.id) {
                    meal_detail(newVal.id).then((res) => {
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
                    { key: this.$t('mealName'), value: 'mealBaseInfo' },
                    { key: this.$t('cost'), value: 'mealPriceTax' }
                ];
                let errScrollId = [];
                Object.keys(errObj).forEach((key) => {
                    if (errObj[key].length) {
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

                //判度价格税中是否有未填写的价格
                let priceTaxForm = this.$refs.PriceTax.priceTaxForm;
                if (priceTaxForm.assMealDTO.mealSpecificationList.some((item) => item.price === undefined)) {
                    this.$message.error(`${this.$t('enterMealPriceTips')}`);
                    return;
                }
                let baseForm = this.$refs.BaseSetting.baseForm;

                //口味加料库
                let materilalAddList = [];
                if (actionPopup.copy) {
                    materilalAddList = this.$refs.Charging.materialAssList?.map((item) => {
                        return {
                            //关联id
                            assId: null,
                            //是否删除
                            isDelete: item.isDelete || 0,
                            //添加的口味加料库id
                            materialId: item.id,
                            //排序
                            sort: item.sort
                        };
                    });
                } else {
                    materilalAddList = this.$refs.Charging.materialAssList?.map((item) => {
                        return {
                            //关联id
                            assId: item.assId || null,
                            //是否删除
                            isDelete: item.isDelete || 0,
                            //添加的口味加料库id
                            materialId: item.id,
                            //排序
                            sort: item.sort
                        };
                    });
                }
                let channelIds = this.$refs.Channel.channelIds;
                let setForm = this.$refs.AdvancedSetting.setForm;

                showSubmitLoading(true);
                let params = {
                    assMealDTO: {
                        channelIds,
                        materilalAddList,
                        // mealSpecificationList,
                        // menuId: '',
                        //menuPId,
                        ...priceTaxForm.assMealDTO
                    },
                    merchantId: this.merchantDetail.merchantId,
                    ...baseForm,
                    ...setForm,
                    ...priceTaxForm.form,
                    salesClassId: setForm.salesClassExtendEnable === 1 ? '' : setForm.salesClassId,
                    // printerNums: setForm.printerExtendEnable === 1 ? JSON.stringify([]) : JSON.stringify(setForm.printerNums),
                    printerNums: JSON.stringify(setForm.printerNums), // 去除后厨打印，保留前台、标签打印关联
                    showSort: this.showSort
                };
                //判断是否需要关联到某个分组
                if (actionPopup?.addMealPath) {
                    let lastPathObj = actionPopup.addMealPath[actionPopup.addMealPath.length - 1];
                    params.assMealDTO.menuId = lastPathObj.menuId;
                }
                //编辑
                if (actionPopup.id && !actionPopup.copy) {
                    //如果条形码未发生变化则不提交
                    if (this.detailData.barCode === setForm.barCode) {
                        delete params.barCode;
                    }
                    this.mealUpdateFun(params, { showSubmitLoading });
                } else {
                    this.mealCreatFun(params, { showSubmitLoading });
                }
            });
        },
        mealCreatFun(params, { showSubmitLoading }) {
            meal_create(params)
                .then((res) => {
                    //刷新推荐菜单的餐品列表
                    this.$bus.$emit('updateRecommendMenuList');
                    this.$bus.$emit('getMealPage');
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
                    this.$bus.$emit('getMealPage');
                    //刷新推荐的列表
                    this.$bus.$emit('updateRecommendMenuList');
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
