<template>
    <PSidebar v-loading="loading" :visible.sync="actionPopup.visible" :title="popupTitle" :zIndex="10000" :confirmButtonText="$t('saveAndPublish')" @cancel="cancelFun" @confirm="submitFun" router="">
        <div class="wrapper mt-40 d-flex mt-md-20 px-md-28">
            <SubNav ref="subNav" :menus="menusNav" :thresholdValue="150" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
            <div class="w-100 position-relative">
                <div class="contentWrp" :id="scrollContainerId">
                    <validation-observer class="formWrp" ref="chargingForm" tag="form">
                        <!--基础信息-->
                        <div class="default-card p-28">
                            <div class="color333 font-weight-bolder font-medium-4 mb-2">{{ $t('baseInfo') }}</div>
                            <!--口味加料名称-->
                            <BaseSetting :class="posClass" id="chargingBase" ref="BaseSetting" :initData="chargingDetail"></BaseSetting>
                            <!--选项设置-->
                            <OptionSetting :class="posClass" id="chargingSet" ref="OptionSetting" :initData="chargingDetail"></OptionSetting>
                            <!--口味加料库选项-->
                            <FeedOptions :class="posClass" id="chargingOp" ref="FeedOptions" :initData="chargingDetail"></FeedOptions>
                        </div>
                        <div class="default-card p-28 mt-16">
                            <div class="color333 font-weight-bolder font-medium-4 mb-2">{{ $t('relatedItems') }}</div>
                            <!--关联餐品-->
                            <AssociatedMeal :class="posClass" id="chargingAssociated" ref="AssociatedMeal" :initData="chargingDetail"></AssociatedMeal>
                        </div>
                        <!--点餐渠道-->
                        <Channel :class="posClass" v-show="false" id="chargingChannel" ref="Channel" :initData="chargingDetail" :channelData="channelDatas"></Channel>
                        <!--打印相关-->
                        <Print :class="posClass" v-show="false" id="chargingPrint" ref="Print" :initData="chargingDetail"></Print>
                    </validation-observer>
                </div>
                <!-- <div class="footerWrp">
                    <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
                        <SubmitButton :loading="showLoading" :text="$t('save')" @click="submitFun"/>
                    </div>
                </div> -->
            </div>
        </div>
    </PSidebar>
</template>

<script>
import { navOptions } from './nav';
import BaseSetting from './BaseSetting';
import Channel from '../../../components/Channel';
import { pagePosition } from '@/mixins/pagePosition';
import FeedOptions from './FeedOptions';
import OptionSetting from './OptionSetting';
import AssociatedMeal from './AssociatedMeal';
import Print from './Print';
import { mapState } from 'vuex';
import { material_create, material_create_async, material_detail, material_update, material_update_async, menu_channel, menu_others_list } from '@/api/modules/product';

export default {
    components: {
        BaseSetting,
        Channel,
        FeedOptions,
        OptionSetting,
        AssociatedMeal,
        Print
    },
    mixins: [pagePosition],
    data() {
        this.menusNav = [...navOptions];
        return {
            scrollContainerId: 'chargingAddWrp',
            posClass: 'chargingAddPos',
            positionId: '',
            rootMargin: '1px 0% -45% 0%',

            //编辑
            chargingDetail: {},
            channelIds: [],
            loading: false,
            channelDatas: null,
            //新建的轮询
            modifierCreateInterval: null,
            //修改的轮询
            modifierUpdateInterval: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('chargingList', ['actionPopup']),
        popupTitle() {
            return this.actionPopup.id && !this.actionPopup.copy ? this.$t('editModifier') : this.$t('addModifier');
        }
    },
    watch: {
        actionPopup: {
            handler(newVal) {
                if (newVal.visible) {
                    // let arr = ['BaseSetting', 'FeedOptions', 'OptionSetting', 'AssociatedMeal', 'Channel', 'Print']
                    let arr = ['BaseSetting', 'AssociatedMeal'];
                    this.$nextTick(() => {
                        this.$refs.subNav?.toPageTopFun();
                        this.$refs.chargingForm.reset();
                        arr.map((item) => {
                            this.$refs[item].resetData();
                        });
                    });
                    this.getChannelList();
                    //编辑
                    if (newVal.id) {
                        this.materialDetailFun(newVal.id);
                    }
                }
            },
            deep: true
        }
    },
    created() {
        this.$store.commit('chargingList/SET_ACTION_POPUP', {
            visible: false
        });
    },
    beforeDestroy() {
        this.modifierCreateInterval && clearInterval(this.modifierCreateInterval);
        this.modifierUpdateInterval && clearInterval(this.modifierUpdateInterval);
    },
    methods: {
        //查询详情
        materialDetailFun(id) {
            this.loading = true;
            material_detail(id)
                .then((res) => {
                    this.chargingDetail = res;
                    if (this.actionPopup.copy) {
                        this.chargingDetail.name = this.processString(this.chargingDetail.name);
                    }
                })
                .finally(() => (this.loading = false));
        },
        processString(input) {
            // 使用正则表达式查找 'copy' 后面跟着的数字（如果存在）
            let match = input.match(/copy(\d+)?$/);
            if (match) {
                let numberAfterCopy = match[1]; // 获取匹配的数字部分

                if (numberAfterCopy) {
                    // 如果找到了数字，则加1并拼接
                    return input.replace(/\d+$/, function (match) {
                        return Number(match) + 1;
                    });
                } else {
                    // 如果没有找到数字，则直接在末尾添加 '2'
                    return input + '1';
                }
            } else {
                // 如果没有找到 'copy'，则返回原字符串（或者您可以决定返回其他内容）
                return input + 'copy1';
            }
        },
        submitFun({ showSubmitLoading }) {
            this.$refs.chargingForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                showSubmitLoading(true);
                let baseForm = this.$refs.BaseSetting.baseForm;
                let optionList = this.$refs.FeedOptions.optionList ?? [];
                let optionForm = this.$refs.OptionSetting.optionForm;
                let mealList = this.$refs.AssociatedMeal.mealList;
                let channelIds = this.chargingDetail.channelList ? this.handleChannelId(this.chargingDetail.channelList) : this.channelIds;
                let optionArr = this.$refs.Print.optionArr;
                // 关联的餐品规格
                let specificationIds = this.handlespecificationIds(mealList);
                let assMaterialDTO = {};

                // 计算未删除的选项数量
                const availableOptions = optionList.filter((item) => item.isDelete === 0);

                // 没有开启支持单个多选 并且 选项小于最小选择数量 提示用户开启支持单个多选或增加选项
                if (!Boolean(optionForm.multipleEnable) && optionForm.minNum > availableOptions.length) {
                    this.$message.error(this.$t('flavorToppingRequirement'));
                    showSubmitLoading(false);
                    return;
                }

                if (optionForm.minNum >= 1 && availableOptions.length === 0) {
                    this.$message.error(this.$t('multiSelectEnabled'));
                    showSubmitLoading(false);
                    return;
                }

                if (this.actionPopup.copy) {
                    assMaterialDTO = {
                        altName: baseForm.altName,
                        //勾选的渠道ids
                        channelIds,
                        // 关联的餐品规格
                        specificationIds,
                        //选项列表(价格为分)
                        optionList: optionList.map((item, index) => {
                            delete item.id;
                            item.printerNums = JSON.stringify(optionArr[index]?.printerNums || []);
                            return item;
                        })
                    };
                } else {
                    assMaterialDTO = {
                        altName: baseForm.altName,
                        //勾选的渠道ids
                        channelIds,
                        // 关联的餐品规格
                        specificationIds,
                        //选项列表(价格为分)
                        optionList: optionList.map((item, index) => ({
                            ...item,
                            //打印机编号集,数组[1,2,3]
                            printerNums: JSON.stringify(optionArr.find((option) => option.key === item.key)?.printerNums)
                        }))
                    };
                }
                let params = {
                    assMaterialDTO,
                    ...baseForm,
                    ...optionForm,
                    merchantId: this.merchantDetail.merchantId,
                    copyId: this.actionPopup.copy ? this.actionPopup.id : null
                };
                if (this.actionPopup.id && !this.actionPopup.copy) {
                    this.materialUpdateFun(params, { showSubmitLoading });
                } else {
                    this.createChargingFun(params, { showSubmitLoading });
                }
            });
        },
        //新建
        async createChargingFun(params, { showSubmitLoading }) {
            try {
                await material_create(params);
                //轮询去查询口味加料库异步创建状态(立马执行一次查询接口，返回的还是false)
                this.modifierCreateInterval && clearInterval(this.modifierCreateInterval);
                this.modifierCreateInterval = setInterval(() => {
                    material_create_async(this.merchantDetail.merchantId)
                        .then((data) => {
                            if (data) {
                                clearInterval(this.modifierCreateInterval);
                                showSubmitLoading(false);
                                //更新列表
                                this.$emit('confirm');
                                this.$store.commit('chargingList/SET_ACTION_POPUP', {
                                    visible: false
                                });
                                this.$message.success();
                                this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true);
                            }
                        })
                        .catch(() => {
                            clearInterval(this.modifierCreateInterval);
                            showSubmitLoading(false);
                        });
                }, 2000);
            } catch (error) {
                showSubmitLoading(false);
            }
        },
        //编辑
        async materialUpdateFun(params, { showSubmitLoading }) {
            try {
                await material_update({ ...params, id: this.actionPopup.id });
                this.modifierUpdateInterval && clearInterval(this.modifierUpdateInterval);
                this.modifierUpdateInterval = setInterval(() => {
                    material_update_async(this.merchantDetail.merchantId)
                        .then((data) => {
                            if (data) {
                                clearInterval(this.modifierUpdateInterval);
                                showSubmitLoading(false);
                                this.$emit('confirm');
                                this.cancelFun();
                                this.$message.success();
                                this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true);
                            }
                        })
                        .catch(() => {
                            clearInterval(this.modifierUpdateInterval);
                            showSubmitLoading(false);
                        });
                }, 2000);
            } catch (error) {
                showSubmitLoading(false);
            }
        },
        cancelFun() {
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: false
            });
            this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true);
        },
        // 获取点餐渠道
        getChannelList() {
            menu_channel(this.merchantDetail.merchantId).then((res) => {
                const [{ id }] = res;
                const handleIds = res.flatMap((item) => item.list?.map((option) => option.id));
                this.channelIds = [id, ...handleIds];
                this.channelDatas = res;
            });
        },
        // 处理编辑的点餐渠道数据
        handleChannelId(array) {
            const [{ changeChannelOrderingId }] = array;
            const Ids = array.flatMap((item) => item.child?.map((option) => option.changeChannelOrderingId));

            return [changeChannelOrderingId, ...Ids];
        },
        // 处理关联的餐品规格id
        handlespecificationIds(arr) {
            const idList = arr.reduce((acc, current) => {
                current.mealSpecificationList.forEach((item) => {
                    acc.push(item.id);
                });
                return acc;
            }, []);
            return idList;
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    height: 100vh;
    padding: 0 8vw;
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
