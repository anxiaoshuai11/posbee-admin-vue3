<template>
    <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }">
        <b-row class="d-flex justify-content-center mt-20 mb-8">
            <b-col lg="11" md="11" sm="12" style="min-height: 50vh; max-height: 70vh" v-loading="showLoading">
                <validation-observer ref="newPrint" tag="form">
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <div style="margin-bottom: 7px">
                                <span class="text-danger">*</span>
                                <span>{{ $t('printerName') }}</span>
                            </div>
                            <b-form-group label="">
                                <validation-provider #default="{ errors }" :name="$t('printerName')" rules="inputRequired">
                                    <b-form-input maxlength="50 " v-model="printerName" :placeholder="$t('printerName')" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group :label="$t('printSize')">
                                <v-select v-model="printSize" label="label" :options="printerSizeOptions" :placeholder="$t('printSize')" :clearable="false" disabled />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group :label="$t('printerConnectionMethod')">
                                <v-select
                                    v-model="connectionMethod"
                                    label="label"
                                    :options="filterConnectionMethodOption"
                                    @input="connectionMethodChange"
                                    :placeholder="$t('printerConnectionMethod')"
                                    :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group :label="$t('printerTone')">
                                <v-select v-model="cueTone" label="label" :options="cueToneOption" :placeholder="$t('printerTone')" :clearable="false" />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12" v-if="connectionMethod.value === 1">
                            <b-form-group :label="$t('printerIP')">
                                <InputIP :ip.sync="printerIp"></InputIP>
                            </b-form-group>
                        </b-col>
                        <!--所在的收银设备-->
                        <b-col lg="6" md="6" sm="12" v-if="connectionMethod.value === 2">
                            <b-form-group :label="$t('cashRegisterDevice')">
                                <v-select v-model="deviceAppVersion" label="realDeviceName" :options="hasInnerPrintOption" :placeholder="$t('pleaseSelectCashRegisterDevice')" :clearable="true" />
                            </b-form-group>
                        </b-col>
                        <!--打印速度-->
                        <b-col lg="6" md="12" sm="12">
                            <b-form-group :label="$t('printingSpeed')">
                                <v-select v-model="printSpeed" label="label" :options="speedOptions" :placeholder="$t('printingSpeed')" :clearable="false" />
                            </b-form-group>
                        </b-col>
                        <!--打印机类型-->
                        <b-col lg="6" md="12" sm="12">
                            <b-form-group :label="$t('printerType')">
                                <v-select
                                    v-model="printerType"
                                    label="label"
                                    :disabled="!!printerDetail"
                                    :options="typeOptionList"
                                    :placeholder="$t('printerType')"
                                    :clearable="false"
                                    @input="changePrintTypeFun"
                                />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="12" sm="12" v-if="connectionMethod.value === 1">
                            <div class="d-flex">
                                <label class="font-small-4">{{ $t('backupPrinter') }}</label>
                                <div id="backup-printer-tip" class="popover-icon ml-8"></div>
                            </div>
                            <el-select class="w-100" v-model="backupPrinterId" :placeholder="$t('selectPlease')">
                                <el-option v-for="item in backupPrinterOptions" :key="item.id" :label="item.label" :value="item.id"></el-option>
                            </el-select>
                            <b-popover target="backup-printer-tip" triggers="hover" placement="top">
                                <div>{{ $t('backupPrinterTip') }}</div>
                            </b-popover>
                        </b-col>
                    </b-row>
                    <!--绑定收银设备, 如果只有一台收银设备，不需要绑定，隐藏绑定界面-->
                    <b-row class="mt-32" v-show="printerType.value === 1 && connectionMethod.value === 1 && deviceAppVersionOption.length > 1">
                        <b-col lg="12" md="12" sm="12">
                            <div class="mb-8">{{ $t('bindCashRegisterDevice') }}</div>
                            <div class="device-wrp py-20 px-12">
                                <b-form-checkbox v-for="item in deviceAppVersionOption" :key="item.id" v-model="deviceAppVersionIds" :value="item.id">{{ item.realDeviceName }}</b-form-checkbox>
                            </div>
                        </b-col>
                    </b-row>
                </validation-observer>
            </b-col>
        </b-row>
    </vue-perfect-scrollbar>
</template>

<script>
import { device_app_names_by_types, printing_printer_page } from '@/api/modules/printer';
import draggable from 'vuedraggable';
import { mapState } from 'vuex';
import { speedOptions, cueToneOption, printerConnectionMethodOption, printerTypeOption, printerSizeOptions, labelSizeOptions } from '@/dictionary/printer';
import InputIP from '../components/InputIP';

export default {
    components: {
        draggable,
        InputIP
    },
    props: {
        //用来获取备用打印机的时候过滤掉自己，如果使用printerDetail中的id，需要等接口返回会很慢
        printerId: {
            type: [Number, String],
            default: ''
        },
        printerDetail: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        this.printerSizeOptions = printerSizeOptions();
        this.cueToneOption = cueToneOption;
        this.speedOptions = speedOptions();
        this.printerTypeOption = printerTypeOption();
        //不设置备用打印机
        this.noSet = {
            id: 0,
            label: this.$t('doNotSet')
        };
        return {
            printerName: null,
            printSize: this.printerSizeOptions[0],
            cueTone: { label: this.$t('noTone'), value: 0 },
            printSizeOptions: [],
            //打印速度
            printSpeed: this.speedOptions[0],
            //打印机连接方式
            connectionMethod: printerConnectionMethodOption()[0],
            //打印机IP
            printerIp: '',
            //打印机类型
            printerType: this.printerTypeOption[0],
            //所在的收银设备
            deviceAppVersionIds: [],
            //所在的收银设备列表
            deviceAppVersionOption: [],
            //内置收银设备列表
            hasInnerPrintOption: [],
            //内置
            deviceAppVersion: null,
            //备用打印机
            backupPrinterId: 0,
            //标签类小票
            labelPrinterOptions: [this.noSet],
            //非标签类小票
            nonLabelPrinterOptions: [this.noSet],
            showLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams']),
        typeOptionList() {
            if (this.connectionMethod?.value === 2) {
                return printerTypeOption()?.filter((item) => item.value !== 3);
            }
            return printerTypeOption();
        },
        filterConnectionMethodOption() {
            //标签打印机，连接方式不显示标签打印机
            if (this.printerType?.value === 3) {
                return printerConnectionMethodOption().filter((item) => item.value === 1);
            }
            return printerConnectionMethodOption();
        },
        backupPrinterOptions() {
            return this.printerType.value === 3 ? this.labelPrinterOptions : this.nonLabelPrinterOptions;
        }
    },
    watch: {
        printerType(newVal, oldVal) {
            //编辑打印机无法切换打印机类型
            if (this.printerDetail?.id) {
                return;
            }
            //如果只前台打印机和厨房打印机之间切换，不做任何处理
            if ([1, 2].includes(oldVal.value) && [1, 2].includes(newVal.value)) {
                return;
            }
            this.backupPrinterId = 0;
        },
        printerDetail: {
            handler(newVal) {
                if (!newVal || !newVal.id) {
                    return;
                }

                this.printerName = newVal.name;
                this.printerType = this.printerTypeOption?.find((item) => item.value === newVal.type);
                if (newVal.cueToneJson) {
                    let cueTone = typeof newVal.cueToneJson === 'string' ? JSON.parse(newVal.cueToneJson) : newVal.cueToneJson;
                    this.cueTone = this.cueToneOption.find((item) => item.value === cueTone.value);
                }
                if (newVal.sizeJson) {
                    let printSize = typeof newVal.sizeJson === 'string' ? JSON.parse(newVal.sizeJson) : newVal.sizeJson;
                    this.printSize = printSize;
                }
                this.printerIp = newVal.printerIp;
                if (newVal.speedJson) {
                    let printSpeed = typeof newVal.speedJson === 'string' ? JSON.parse(newVal.speedJson) : newVal.speedJson;
                    this.printSpeed = this.speedOptions?.find((item) => item.id === printSpeed.id);
                }
                this.connectionMethod = printerConnectionMethodOption()?.find((item) => item.value === newVal.printerType);
                if (newVal.deviceAppVersionIdList?.length) {
                    this.deviceAppVersionIds = newVal.deviceAppVersionIdList;
                    if (this.connectionMethod?.value === 2) {
                        //内置打印机
                        this.deviceAppVersion = this.deviceAppVersionOption?.find((item) => item.id === newVal.deviceAppVersionIdList[0]);
                    }
                }
                //回填备用打印机
                this.backupPrinterId = newVal.backupPrinterId;
            },
            immediate: true
        }
    },
    methods: {
        connectionMethodChange(val) {
            if (val.value === 2 && this.printerType?.value === 3) {
                //标签
                this.printerType = this.printerTypeOption[0];
                this.printSize = this.printerSizeOptions[0];
            }
        },
        getOptions() {
            this.showLoading = true;
            const p1 = new Promise((resolve, reject) => {
                let params = {
                    appTypes: [1],
                    merchantId: this.merchantDetail.merchantId
                };
                device_app_names_by_types(params)
                    .then((res) => {
                        this.deviceAppVersionOption = res.map((item) => {
                            if (item.serialNumber) {
                                item.realDeviceName = `${item.realDeviceName}(${String(item.serialNumber).slice(-4)})`;
                            }
                            return item;
                        });
                        this.hasInnerPrintOption = this.deviceAppVersionOption.filter((item) => item.hasInnerPrint === 1);
                        //如果绑定收银设备只有一台，则进行默认绑定
                        if (this.deviceAppVersionOption?.length === 1) {
                            this.deviceAppVersionIds.push(res[0].id);
                        }
                        //打印机详情和获取绑定设备是异步的接口，
                        if (this.printerDetail && !this.deviceAppVersion && this.connectionMethod?.value === 2) {
                            //内置打印机
                            this.deviceAppVersion = this.deviceAppVersionOption?.find((item) => item.id === this.printerDetail.deviceAppVersionIdList[0]);
                        }
                        resolve();
                    })
                    .catch((err) => reject());
            });
            const p2 = new Promise((resolve, reject) => {
                let params = {
                    condition: {
                        merchantId: this.merchantDetail.merchantId,
                        name: ''
                    },
                    orders: [
                        { asc: true, column: 'sort' },
                        { asc: true, column: 'createTime' }
                    ],
                    pageNum: 1,
                    pageSize: 9999
                };
                printing_printer_page(params)
                    .then(({ list }) => {
                        list?.forEach((item) => {
                            //只有配置了打印机IP的打印机才可以作为备用打印机,编辑的时候过滤掉自身，内置打印机不能作为备用打印机
                            if (!item.printerIp || item.id === this.printerId || item.printerType === 2) {
                                return;
                            }
                            let label = `${item.name} (${item.printerIp})`;
                            if (item.type === 3) {
                                this.labelPrinterOptions.push({ ...item, label });
                            } else {
                                this.nonLabelPrinterOptions.push({ ...item, label });
                            }
                        });
                        resolve();
                    })
                    .catch(() => reject());
            });
            Promise.all([p1, p2]).finally(() => {
                this.showLoading = false;
            });
        },
        //重置data数据
        resetData(type) {
            //重置vuex中submitParams的值
            this.$store.commit('printer/SUBMIT_PARAMS', {});
            Object.assign(this.$data, this.$options.data());
        },
        printerSettingValidate(callback) {
            this.$refs['newPrint'].validate().then((success) => {
                if (!success) {
                    return;
                }
                let deviceAppVersionIds = [];
                if (this.connectionMethod?.value === 2) {
                    //内置打印机
                    deviceAppVersionIds = this.deviceAppVersion?.id ? [this.deviceAppVersion.id] : [];
                } else if (this.printerType?.value === 1) {
                    //前台打印机
                    deviceAppVersionIds = this.deviceAppVersionIds;
                }
                let data = {
                    cueToneJson: JSON.stringify(this.cueTone),
                    deviceAppVersionIds,
                    merchantId: this.merchantDetail.merchantId,
                    name: this.printerName,
                    printerIp: this.printerIp,
                    printerType: this.connectionMethod.value,
                    sizeJson: JSON.stringify(this.printSize),
                    speedJson: JSON.stringify(this.printSpeed),
                    type: this.printerType.value,
                    //内置打印机不能设置备用打印机
                    backupPrinterId: this.connectionMethod?.value === 1 ? this.backupPrinterId : 0
                };
                callback && callback(data);
            });
        },
        changePrintTypeFun(val) {
            this.printSize = val.value === 3 ? labelSizeOptions()[0] : this.printerSizeOptions[0];
        }
    }
};
</script>

<style lang="scss" scoped>
.device-wrp {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    background-color: #f7f6f9;
    gap: 20px;
}
::v-deep .vs__dropdown-toggle {
    height: 40px;
}
::v-deep .vs__selected {
    display: block;
}
::v-deep .ps__rail-x {
    display: none !important;
}
</style>
