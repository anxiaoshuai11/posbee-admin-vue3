<template>
    <PSidebar ref="PSidebar" style="background-color: #f2f2f2" :visible.sync="visible" @confirm="submitFun">
        <div slot="title">
            <div class="title-wrp d-flex align-items-center cursor-pointer" @click="showPrinterModal">
                <span class="font-weight-bolder mr-10">{{ detail.name }}</span>
                <feather-icon icon="Edit3Icon" size="20" style="color: #9775ed" />
            </div>
            <div class="d-flex">
                <div class="tag">{{ printerTypeText }}</div>
                <div class="tag ml-12" v-if="detail.printerIp && detail.printerType === 1">IP: {{ detail.printerIp }}</div>
                <div class="tag ml-12" v-if="detail.realDeviceName && detail.printerType === 2">{{ $t('builtInPrinter') }}:{{ detail.realDeviceName }}</div>
                <div class="tag ml-12" v-if="detail.printerType === 1 && detail.type === 1">
                    {{ $t('bindCashRegisterDevice') }}: {{ (detail.deviceAppVersionIdList && detail.deviceAppVersionIdList.length) || 0 }}
                </div>
            </div>
        </div>
        <div style="display: flex; flex-direction: column; height: 100%">
            <div class="scheme-wrp d-flex align-items-center">
                <div class="d-flex align-items-center item-scheme" :class="itemSchemeFunActive(item)" v-for="(item, index) in schemeList" :key="index">
                    <div class="mr-8 item-text" @click.stop="changeSchemeFun(item)">{{ setTypeName(item) }}</div>
                    <b-dropdown variant="link" no-caret toggle-class="p-0" right no-flip class="p-0" boundary="viewport" :right="$store.state.appConfig.isRTL" @click.stop="">
                        <template #button-content>
                            <feather-icon icon="MoreVerticalIcon" size="18" :style="setIconColor(item)" />
                        </template>
                        <b-dropdown-item @click="copySchemeFun(item)">{{ $t('copy') }}</b-dropdown-item>
                        <b-dropdown-item @click="deleteSchemeFun(item)">{{ $t('delete') }}</b-dropdown-item>
                    </b-dropdown>
                </div>
                <div class="w-116">
                    <b-button class="cancel-btn d-flex align-items-center justify-content-center w-full" style="height: 36px; width: 116px" @click="createSchemeFun" variant="outline-primary">
                        <feather-icon icon="PlusIcon" size="18" />
                    </b-button>
                </div>
            </div>
            <Foreground ref="Foreground" v-if="currentScheme && currentScheme.type === 1"></Foreground>
            <Kitchen ref="Kitchen" v-if="currentScheme && currentScheme.type === 2"></Kitchen>
            <Label ref="Label" v-if="currentScheme && currentScheme.type === 3"></Label>
            <Transaction ref="Transaction" v-if="currentScheme && currentScheme.type === 4"></Transaction>
            <Packer ref="Packer" v-if="currentScheme && currentScheme.type === 5"></Packer>
            <Report ref="Report" v-if="currentScheme && currentScheme.type === 6"></Report>
            <Cash ref="Cash" v-if="currentScheme && currentScheme.type === 10"></Cash>
        </div>
        <!--保存方案的弹窗-->
        <SaveModal
            ref="SaveModal"
            :currentSave="currentSave"
            :successList="successList"
            :errorList="errorList"
            :needSaveLength="needSaveList.length"
            @cancel="visible = false"
            @retry="retrySubmitFun()"
        ></SaveModal>
        <!--新建方案弹窗-->
        <CreateSchemeModal :modalType="modalType" ref="CreateSchemeModal" @confirm="createSchemeModalConfirmFun"></CreateSchemeModal>
        <EditModal ref="EditModal" :printerId="detail.id" @dataChange="printerDetailChangeFun"></EditModal>
    </PSidebar>
</template>

<script>
import { printerTypeOption, typeOption } from '@/dictionary/printer';
import CreateSchemeModal from '../components/CreateSchemeModal';
import Foreground from '../Foreground';
import Kitchen from '../Kitchen';
import Packer from '../Packer';
import Transaction from '../Transaction';
import Report from '../Report';
import Label from '../Label';
import Cash from '../Cash';
import { mapState } from 'vuex';
import { foregroundSettingInit } from '@/dictionary/template/foregroundTicket';
import { kitchenSettingInit } from '@/dictionary/template/kitchenTicket';
import { labelSettingInit, labelTicket } from '@/dictionary/template/labelTicket';
import { packerSettingInit } from '@/dictionary/template/packerTicket';
import { transactionSettingInit } from '@/dictionary/template/transactionTicket';
import { reportSettingInit } from '@/dictionary/template/reportTicket';
import { cashSettingInit } from '@/dictionary/template/cashTicket';
import { printing_create, printing_remove, printing_update, printing_printer_detail, device_app_names_by_types } from '@/api/modules/printer';
import EditModal from '../EditModal';
import SaveModal from '../components/SaveModal';
import { get_milk_tea_setting_status } from '@/api/modules/bubble';
import { merchant_review_config_detail } from '@/api/modules/review';
import { point_setting_get } from '@/api/modules/customer';

export default {
    props: {
        printerId: {
            type: [Number, String],
            default: 0
        }
    },
    components: {
        CreateSchemeModal,
        Foreground,
        Kitchen,
        Packer,
        Transaction,
        Report,
        Cash,
        EditModal,
        Label,
        SaveModal
    },
    data() {
        return {
            visible: false,
            //方案列表
            schemeList: [],
            currentScheme: null,
            //删除的方案集合
            deleteSchemeIds: [],
            saveIndex: 0,
            //当前保存的方案信息
            currentSave: null,
            //详情
            detail: {},
            //保存成功
            successList: [],
            //保存失败
            errorList: [],
            submitLoading: false,
            //所属设备列表
            deviceAppVersionOptions: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        ...mapState('printer', ['languageList', 'submitParams']),
        printerTypeText() {
            return printerTypeOption().find((item) => item.value === this.detail?.type)?.label;
        },
        modalType() {
            return this.detail.type === 2 ? 'kitchen' : 'front';
        },
        needSaveList() {
            return this.schemeList?.filter((item) => item.extendJson);
        },
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.$bus.$emit('productPrintingList');
                this.currentScheme = null;
                this.deleteSchemeIds = [];
                this.saveIndex = 0;
                this.currentSave = null;
                this.submitLoading = false;
                this.detail = {};
                this.errorList = [];
                this.successList = [];
                return;
            }
            this.schemeList = [];

            printing_printer_detail(this.printerId).then((res) => {
                res.cueToneJson = res.cueToneJson && JSON.parse(res.cueToneJson);
                res.sizeJson = res.sizeJson && JSON.parse(res.sizeJson);
                res.speedJson = res.sizeJson && JSON.parse(res.speedJson);
                res.realDeviceName = '';
                this.detail = res;
                this.setDeviceAppNames();
                if (res?.printingSchemeNameList?.length) {
                    let list = res?.printingSchemeNameList?.map((item, index) => {
                        item.localId = index + 1;
                        return item;
                    });
                    this.$store.dispatch('printer/printingDetail', list[0].id).then(async (data) => {
                        if (data?.type === 3) {
                            //如果是标签打印，需要获取奶茶机的状态配置
                            const bubbleTeaMachineSetting = await get_milk_tea_setting_status({ merchantId: this.merchantDetail.merchantId });
                            this.$store.commit('printer/SET_BUBBLE_TEA_MACHINE_SETTING', bubbleTeaMachineSetting);
                        }

                        let initSetting = this.getInitSettingObj(data);
                        this.schemeList = list.map((item) => {
                            return item.id === data.id ? { ...item, ...initSetting } : item;
                        });
                        this.currentScheme = this.schemeList[0];
                        this.$store.commit('printer/SCHEME_DETAIL', this.schemeList[0]);
                        this.$store.commit('printer/SUBMIT_PARAMS', this.schemeList[0]);
                        // this.$refs['BaseSetting'].resetData();
                    });
                }
            });
            //获取评价配置
            merchant_review_config_detail(this.merchantDetail.merchantId).then((res) => {
                this.$store.commit('review/UPDATE_REVIEW_SETTINGS', res);
            });
            //获取积分配置
            let params = {
                merchantId: this.merchantDetail.merchantId,
                organizationId: this.organizationId
            };
            point_setting_get(params).then((res) => {
                this.$store.commit('customer/UPDATE_POINTS_SETTING', res);
            });
        }
    },
    methods: {
        getInitSettingObj(data) {
            let mealList = data?.changedSpecificationIds.map(({ mealId, mealSpecificationId, mealName, name, menuId }) => ({
                mealId,
                menuId,
                id: mealSpecificationId,
                name: mealName,
                specification: name
            }));
            //打印范围
            let printerRange = {
                mealGroupingList: data?.changedMenuIds,
                mealList,
                flavorGroupingList: data?.changedMaterialIds,
                flavorList: data?.changedMaterialOptionsIds
            };
            return {
                id: data.id,
                type: data.type,
                dingStyleIds: data.dingStyleIds,
                extendJson: data.extendJson,
                languageIds: data.languageIds,
                merchantId: data.merchantId,
                name: data.name,
                printerType: data.printerType,
                ticketConfig: data.ticketConfig,
                printerRange: printerRange,
                printerIp: data.printerIp
            };
        },
        setDeviceAppNames() {
            let params = {
                appTypes: [1],
                merchantId: this.merchantDetail.merchantId
            };
            device_app_names_by_types(params).then((res) => {
                this.deviceAppVersionOptions = res.map((item) => {
                    if (item.serialNumber) {
                        item.realDeviceName = `${item.realDeviceName}(${String(item.serialNumber).slice(-4)})`;
                    }
                    return item;
                });
                const { deviceAppVersionIdList } = this.detail;
                //内置打印机绑定的设备
                if (deviceAppVersionIdList?.length && this.detail?.printerType === 2) {
                    this.detail.realDeviceName = this.deviceAppVersionOptions.find((item) => item.id === deviceAppVersionIdList[0])?.realDeviceName;
                }
            });
        },
        submitFun({ showSubmitLoading }) {
            if (this.schemeList?.length === 0) {
                showSubmitLoading(true);
                this.deleteSchemeAjax(showSubmitLoading);
                return;
            }
            this.$bus.$emit('saveBaseSettingData', (params) => {
                if (!params) {
                    this.$message.error(this.$t('pleaseSetCurrentScheme'));
                    return;
                }
                if (this.submitLoading) {
                    return;
                }
                this.submitLoading = true;

                this.saveIndex = 0;
                this.successList = [];
                this.errorList = [];
                this.$refs['SaveModal'].visible = true;

                showSubmitLoading && showSubmitLoading(true);
                let data = {
                    ...params,
                    ticketConfig: this.submitParams.ticketConfig
                };

                this.schemeList = this.schemeList?.map((item) => {
                    return item.localId === params.localId ? { ...item, ...data } : item;
                });
                this.deleteSchemeAjax();
                this.submitSchemeFun({ showSubmitLoading }, JSON.parse(JSON.stringify(this.needSaveList)));
            });
        },
        //重试
        retrySubmitFun() {
            this.$refs.PSidebar.showSubmitLoading(true);
            let list = JSON.parse(JSON.stringify(this.errorList));
            this.deleteSchemeAjax();
            this.saveIndex = 0;
            this.currentScheme = null;
            //是重试
            this.errorList = [];
            this.submitSchemeFun({ showSubmitLoading: this.$refs.PSidebar.showSubmitLoading }, list);
        },
        deleteSchemeAjax(showSubmitLoading) {
            if (this.deleteSchemeIds?.length === 0) {
                return;
            }
            this.deleteSchemeIds?.map((id) => {
                let params = {
                    id,
                    merchantId: this.merchantDetail.merchantId
                };
                printing_remove(params).then(() => {
                    showSubmitLoading && showSubmitLoading(false);
                    //删除成功则将id从数组中去除
                    this.deleteSchemeIds = this.deleteSchemeIds.filter((val) => id !== val);
                    if (this.schemeList?.length === 0 && this.deleteSchemeIds?.length === 0) {
                        this.$message.success();
                    }
                });
            });
        },
        //每个方案按顺序提交保存
        async submitSchemeFun({ showSubmitLoading }, schemeList) {
            this.currentSave = schemeList[this.saveIndex];
            if (!this.currentSave) {
                //为空的时候表示都提交完毕
                showSubmitLoading && showSubmitLoading(false);
                this.submitLoading = false;
                return;
            }
            if (!this.currentSave?.extendJson) {
                //判断当前方案是否被编辑过，没有被编辑过则跳过提交
                this.saveIndex = this.saveIndex + 1;
                this.submitSchemeFun({ showSubmitLoading }, schemeList);
                return;
            }
            let params = JSON.parse(JSON.stringify(this.currentSave));
            if (params.dingStyleIds && typeof params.dingStyleIds !== 'string') {
                params.dingStyleIds = JSON.stringify(params.dingStyleIds);
            }
            if (params.extendJson && typeof params.extendJson !== 'string') {
                params.extendJson = JSON.stringify(params.extendJson);
            }
            if (params.languageIds && typeof params.languageIds !== 'string') {
                params.languageIds = JSON.stringify(params.languageIds);
            }
            //交易小票复制一份ooOrderType和ooChannel, 订单类型和订单渠道区分开
            if (params.type === 4) {
                if (params.ticketConfig?.orderType) {
                    params.ticketConfig.ooOrderType = JSON.parse(JSON.stringify(params.ticketConfig.orderType));
                    params.ticketConfig.ooOrderType.type = 'ooOrderType';
                }
                if (params.ticketConfig?.channel) {
                    params.ticketConfig.ooChannel = JSON.parse(JSON.stringify(params.ticketConfig.channel));
                    params.ticketConfig.ooChannel.type = 'ooChannel';
                }
            }
            //思思需求：
            //订单小票，厨房小票，打包单--> 如果review模块中的qrcodeType字段为null，并且showPart为true，则把showPart重置成false
            if ([1, 2, 5].includes(params.type)) {
                const review = params.ticketConfig.review;
                if (review.hasOwnProperty('qrcodeType') && review.qrcodeType === null) {
                    params.ticketConfig.review.showPart = false;
                }
            }

            //报表小票和现金小票不需要ticketConfig
            if ([6, 10].includes(params.type)) {
                params.ticketConfig = JSON.stringify({});
            } else if (params.ticketConfig && typeof params.ticketConfig !== 'string') {
                params.ticketConfig = JSON.stringify(params.ticketConfig);
            }

            if (params.printerRange) {
                // 获取菜单下分组的id集合
                const menuIds = params.printerRange?.mealGroupingList?.flatMap((item) => {
                    return item.childMenuList.map((val) => val.id);
                });
                params.assPrintingDTO = {
                    // 选中的菜单分组ids
                    menuIds,
                    // 选中的餐品ids
                    mealIds: [...new Set(params.printerRange.mealList.map((item) => item.mealId))],
                    // 选中的餐品规格ids
                    specificationIds: params.printerRange.mealList.map((item) => item.id),
                    // 选中的口味加料库ids
                    materialIds: params.printerRange.flavorGroupingList.map((item) => item.id),
                    // 选中的口味加料库选项ids
                    materialOptionsIds: params.printerRange.flavorList.map((item) => item.id)
                };
            }
            //打印机id
            params.printerId = this.detail.id;
            if (!params.printerId) {
                return;
            }

            if (params?.id) {
                //编辑
                printing_update(params)
                    .then(() => {
                        this.successList.push(params.name);
                    })
                    .catch(() => {
                        this.errorList.push(params);
                    })
                    .finally(() => {
                        this.saveIndex = this.saveIndex + 1;
                        this.submitSchemeFun({ showSubmitLoading }, schemeList);
                    });
            } else {
                printing_create(params)
                    .then(() => {
                        this.successList.push(params.name);
                    })
                    .catch(() => {
                        this.errorList.push(params);
                    })
                    .finally(() => {
                        this.saveIndex = this.saveIndex + 1;
                        this.submitSchemeFun({ showSubmitLoading }, schemeList);
                    });
            }
        },
        itemSchemeFunActive(item) {
            return item.localId === this.currentScheme?.localId ? 'item-scheme-active' : '';
        },
        changeSchemeFun(row) {
            //缓存数据
            this.$bus.$emit('saveBaseSettingData', (params) => {
                if (!params) {
                    this.$message.error(this.$t('pleaseSetCurrentScheme'));
                    return;
                }
                let data = {
                    ...params,
                    ticketConfig: this.submitParams.ticketConfig
                };
                this.schemeList = this.schemeList?.map((item) => {
                    return item.localId === params.localId ? { ...item, ...data } : item;
                });

                if (row.id && !row.extendJson) {
                    this.currentScheme = row;
                    this.$store.dispatch('printer/printingDetail', row.id).then((data) => {
                        let initSetting = {
                            ...row,
                            ...this.getInitSettingObj(data)
                        };
                        this.schemeList = this.schemeList.map((item) => {
                            return item.id === row.id ? initSetting : item;
                        });
                        this.$store.commit('printer/SCHEME_DETAIL', initSetting);
                        this.$store.commit('printer/SUBMIT_PARAMS', initSetting);
                        this.currentScheme = initSetting;
                    });
                } else {
                    this.$store.commit('printer/SCHEME_DETAIL', row);
                    this.$store.commit('printer/SUBMIT_PARAMS', row);
                    this.currentScheme = row;
                }
            });
        },
        createSchemeFun() {
            if (this.schemeList?.length >= 20) {
                return this.$message.error(this.$t('maxCreateScheme'));
            }
            if (this.schemeList?.length) {
                this.$bus.$emit('saveBaseSettingData', (params) => {
                    if (!params) {
                        this.$message.error(this.$t('pleaseSetCurrentScheme'));
                        return;
                    }
                    if (this.detail?.type === 3) {
                        this.createSchemeModalConfirmFun(3);
                    } else {
                        this.$refs['CreateSchemeModal'].visible = true;
                    }
                });
            } else {
                if (this.detail?.type === 3) {
                    this.createSchemeModalConfirmFun(3);
                } else {
                    this.$refs['CreateSchemeModal'].visible = true;
                }
            }
        },
        createSchemeModalConfirmFun(type) {
            let enLang = this.languageList?.find((item) => item.code === 'en');
            if (!enLang?.id && this.languageList?.length) {
                //如果没有英文则使用第一个语言
                enLang = this.languageList[0];
            }
            let languageIds = this.languageList?.length > 0 ? [enLang.id] : [];
            let initSetting = null;
            if (type === 1) {
                initSetting = {
                    ...foregroundSettingInit(),
                    languageIds: languageIds
                };
            } else if (type === 2) {
                initSetting = {
                    ...kitchenSettingInit(),
                    languageIds: languageIds
                };
            } else if (type === 3) {
                initSetting = {
                    ...labelSettingInit(),
                    languageIds: languageIds
                };
                let languageList = ['orderType', 'mealName', 'modifier'];
                let labelOptions = labelTicket();
                for (let key in initSetting.ticketConfig) {
                    if (key === 'other') {
                        //other模块需要多语言的slider_滑块
                        [enLang].map((item) => {
                            initSetting.ticketConfig.other[`slider_${item.id}`] = 50;
                        });
                        continue;
                    }
                    if (!initSetting.ticketConfig[key].languageIds) {
                        continue;
                    }
                    initSetting.ticketConfig[key].languageIds = [enLang].map((item) => {
                        //初始化对应语言的字号大小
                        if (languageList.includes(key)) {
                            initSetting.ticketConfig[key][`size_1_${item.id}`] = labelOptions[key].size_1_0;
                            initSetting.ticketConfig[key][`default_size_1_${item.id}`] = labelOptions[key].default_size_1_0;
                        }
                        return {
                            ...item,
                            sampleText: initSetting.ticketConfig[key].defaultSampleText
                        };
                    });
                }
            } else if (type === 4) {
                initSetting = {
                    ...transactionSettingInit(),
                    languageIds: languageIds
                };
            } else if (type === 5) {
                initSetting = {
                    ...packerSettingInit(),
                    languageIds: languageIds
                };
            } else if (type === 6) {
                initSetting = reportSettingInit();
            } else if (type === 10) {
                initSetting = cashSettingInit();
            }
            initSetting = {
                ...initSetting,
                merchantId: this.merchantDetail.merchantId,
                //自定义本地id
                localId: this.schemeList.length + 1
            };
            if (![3, 6, 10].includes(type)) {
                //除了标签，报表，现金小票，其他小票需要初始化多语言字号大小
                initSetting.ticketConfig = this.initTicketConfigLanguageSize(type, languageIds, initSetting.ticketConfig);
            }

            //将打印机的数据同步到方案
            if (this.detail.cueToneJson) {
                initSetting.extendJson.cueTone = this.detail.cueToneJson;
            }
            if (this.detail.sizeJson) {
                initSetting.extendJson.printSize = this.detail.sizeJson;
            }
            if (this.detail.speedJson) {
                initSetting.extendJson.printSpeed = this.detail.speedJson;
            }
            initSetting.printerIp = this.detail.printerIp;
            if (this.schemeList?.length) {
                //缓存数据
                this.$bus.$emit('saveBaseSettingData', (params) => {
                    if (!params) {
                        this.$message.error(this.$t('pleaseSetCurrentScheme'));
                        return;
                    }
                    let data = {
                        ...params,
                        ticketConfig: this.submitParams.ticketConfig
                    };
                    this.schemeList = this.schemeList?.map((item) => {
                        return item.localId === params.localId ? { ...item, ...data } : item;
                    });
                    this.schemeList.push(initSetting);
                    this.currentScheme = initSetting;
                    this.$store.commit('printer/SCHEME_DETAIL', initSetting);
                    this.$store.commit('printer/SUBMIT_PARAMS', initSetting);
                });
            } else {
                this.schemeList.push(initSetting);
                this.currentScheme = initSetting;
                this.$store.commit('printer/SCHEME_DETAIL', initSetting);
                this.$store.commit('printer/SUBMIT_PARAMS', initSetting);
            }
        },
        //初始化ticketConfig的多语言
        initTicketConfigLanguageSize(type, languageIds, ticketConfig) {
            if ([3, 6].includes(type)) {
                return;
            }
            let ticket = JSON.parse(JSON.stringify(ticketConfig));
            //需要进行多语言处理的模块('orderType', 'channel', 是给station用的 'ooOrderType', 'ooChannel'是给online order用的 )
            const LANGUAGE_LIST = ['order', 'meal', 'expense', 'totalItems', 'orderType', 'channel', 'ooOrderType', 'ooChannel', 'tranAmount', 'tranId', 'tranTime', 'tranPayMethod', 'tranAmount'];
            for (let key in ticket) {
                languageIds.map((langId) => {
                    //往配置中插入对应语言的slider初始值
                    ticket[key][`slider_${langId}`] = 50;
                    //初始化语言对应的字号
                    if (LANGUAGE_LIST.includes(key)) {
                        //是否有size_1_0, 有的话就进行多语言处理
                        if (ticket[key].size_1_0) {
                            ticket[key][`size_1_${langId}`] = ticket[key].size_1_0;
                        }
                        if (ticket[key].size_2_0) {
                            ticket[key][`size_2_${langId}`] = ticket[key].size_2_0;
                        }
                        if (ticket[key].size_3_0) {
                            ticket[key][`size_3_${langId}`] = ticket[key].size_3_0;
                        }
                        if (ticket[key].size_4_0) {
                            ticket[key][`size_4_${langId}`] = ticket[key].size_4_0;
                        }
                        if (ticket[key].default_size_1_0) {
                            ticket[key][`default_size_1_${langId}`] = ticket[key].default_size_1_0;
                        }
                        if (ticket[key].default_size_2_0) {
                            ticket[key][`default_size_2_${langId}`] = ticket[key].default_size_2_0;
                        }
                        if (ticket[key].default_size_3_0) {
                            ticket[key][`default_size_3_${langId}`] = ticket[key].default_size_3_0;
                        }
                        if (ticket[key].default_size_4_0) {
                            ticket[key][`default_size_4_${langId}`] = ticket[key].default_size_4_0;
                        }
                    }
                });
            }
            return ticket;
        },
        setTypeName(row) {
            if (row.name) {
                return row.name;
            }
            return typeOption.find((item) => item.value === row.type)?.label;
        },
        setIconColor(item) {
            return item.localId === this.currentScheme?.localId ? 'color: #ffffff;' : 'color: #000000;';
        },
        //复制方案
        copySchemeFun(row) {
            if (this.schemeList?.length >= 20) {
                return this.$message.error(this.$t('maxCreateScheme'));
            }
            let initSetting = null;
            if (!row.extendJson && row.id) {
                this.$store.dispatch('printer/printingDetail', row.id).then((data) => {
                    initSetting = this.getInitSettingObj(data);
                    initSetting.id = null;
                    initSetting.localId = this.schemeList.length + 1;
                    initSetting.name = data.name + 'copy';
                    this.currentScheme = initSetting;
                    this.schemeList.push(initSetting);
                    this.$store.commit('printer/SCHEME_DETAIL', initSetting);
                    this.$store.commit('printer/SUBMIT_PARAMS', initSetting);
                });
            } else {
                this.$bus.$emit('saveBaseSettingData', (params) => {
                    if (!params) {
                        this.$message.error(this.$t('pleaseSetCurrentScheme'));
                        return;
                    }
                    let data = {
                        ...params,
                        ticketConfig: this.submitParams.ticketConfig
                    };
                    this.schemeList = this.schemeList?.map((item) => {
                        return item.localId === params.localId ? { ...item, ...data } : item;
                    });
                    let copyObj = this.schemeList?.find((item) => item.localId === row.localId);
                    initSetting = JSON.parse(JSON.stringify(copyObj));
                    initSetting.id = null;
                    initSetting.localId = this.schemeList.length + 1;
                    initSetting.name = copyObj.name + 'copy';
                    this.currentScheme = initSetting;
                    this.schemeList.push(initSetting);
                    this.$store.commit('printer/SCHEME_DETAIL', initSetting);
                    this.$store.commit('printer/SUBMIT_PARAMS', initSetting);
                });
            }
        },
        deleteSchemeFun(row) {
            //收集服务端需要删除的方案id
            if (row.id && !this.deleteSchemeIds.includes(row.id)) {
                this.deleteSchemeIds.push(row.id);
            }
            let list = this.schemeList?.filter((item) => item.localId !== row.localId);
            if (list?.length === 0) {
                this.schemeList = [];
                this.currentScheme = [];
                this.$store.commit('printer/SCHEME_DETAIL', this.currentScheme);
                this.$store.commit('printer/SUBMIT_PARAMS', this.currentScheme);
                return;
            }
            //localId需要重新生成
            list = list.map((item, index) => {
                item.localId = index + 1;
                return item;
            });
            //删除的是当前的
            if (this.currentScheme.localId === row.localId) {
                let obj = list.find((item) => item.localId === row.localId);
                if (!obj) {
                    obj = list.find((item) => item.localId === row.localId - 1);
                }
                if (!obj?.extendJson && obj?.id) {
                    //如果本地没有数据，则从获取当前的方案详情
                    this.$store.dispatch('printer/printingDetail', obj.id).then((data) => {
                        let initSetting = this.getInitSettingObj(data);
                        this.schemeList = list.map((item) => {
                            if (item.id === data.id) {
                                let obj = {
                                    ...item,
                                    ...initSetting
                                };
                                this.currentScheme = obj;
                                this.$store.commit('printer/SCHEME_DETAIL', obj);
                                this.$store.commit('printer/SUBMIT_PARAMS', obj);
                                return obj;
                            }
                            return item;
                        });
                    });
                } else {
                    this.currentScheme = obj;
                    this.$store.commit('printer/SCHEME_DETAIL', obj);
                    this.$store.commit('printer/SUBMIT_PARAMS', obj);
                }
            }
            this.schemeList = list;
        },
        showPrinterModal() {
            this.$refs['EditModal'].visible = true;
        },
        printerDetailChangeFun(row) {
            //更新父组件的详情数据
            this.detail = row;
            //如果是内置打印机，则匹配对应的设备名称
            if (row.deviceAppVersionIdList?.length && row.printerType === 2) {
                if (this.deviceAppVersionOptions?.length) {
                    this.detail.realDeviceName = this.deviceAppVersionOptions.find((item) => item.id === row.deviceAppVersionIdList[0])?.realDeviceName;
                } else {
                    this.setDeviceAppNames();
                }
            }
            this.schemeList = this.schemeList?.map((item) => {
                //将打印机的数据同步到方案
                if (row.cueToneJson && item.extendJson) {
                    item.extendJson.cueTone = row.cueToneJson;
                }
                if (row.sizeJson && item.extendJson) {
                    item.extendJson.printSize = row.sizeJson;
                }
                if (row.speedJson && item.extendJson) {
                    item.extendJson.printSpeed = row.speedJson;
                }
                item.printerIp = row.printerIp;
                return item;
            });
            //将打印机的配置分配到当前方案
            if (this.currentScheme) {
                this.currentScheme.printerIp = row.printerIp;
            }
            this.$store.commit('printer/SCHEME_DETAIL', this.currentScheme);
            this.$store.commit('printer/SUBMIT_PARAMS', this.currentScheme);
        }
    }
};
</script>

<style lang="scss" scoped>
.tag {
    background-color: #f4f1fa;
    font-size: 11px;
    border-radius: 4px;
    padding: 0 8px;
}
.title-wrp {
    font-size: 22px;
    line-height: 24px;
    padding: 4px 0px;
}
.scheme-wrp {
    width: 100%;
    height: 64px;
    background-color: #ffffff;
    padding-left: 100px;
    box-sizing: border-box;
    box-shadow: 0px -1px 0px 0px rgba(0, 0, 0, 0.1) inset;
    overflow-x: auto;
    overflow-y: visible;
    padding-right: 40px;
}
.item-scheme {
    width: 120px;
    height: 36px;
    border: 1px solid #e6e6e6;
    border-radius: 6px;
    padding-left: 10px;
    padding-right: 10px;
    margin-right: 16px;
    cursor: pointer;
    justify-content: space-between;
}
.item-text {
    width: 90px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.item-scheme-active {
    background-color: #7367f0;
    border: 1px solid #7367f0;
    color: #ffffff;
}
</style>
