<template>
    <validation-observer ref="newPrint" tag="form">
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('scenarioName')">
                    <validation-provider #default="{ errors }" :name="$t('scenarioName')" rules="inputRequired">
                        <b-form-input maxlength="100" v-model="schemeName" :placeholder="$t('placeholder.deviceNameRequired')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <!--多语言-->
                <validation-provider #default="{ errors }" :name="$t('language')" rules="selectRequired">
                    <b-row>
                        <b-col lg="12" md="12" sm="12">
                            <div class="d-flex">
                                <label class="font-small-4">{{ $t('langIncludes') }}</label>
                                <div id="language-select-tip" class="popover-icon ml-8"></div>
                            </div>
                            <v-select v-model="language" label="name" :options="reportLanguageOptions" :placeholder="$t('selectLangPlease')" multiple />
                            <b-popover target="language-select-tip" triggers="hover" placement="top">
                                <div>{{ $t('supportsToggleLang') }}</div>
                            </b-popover>
                        </b-col>
                    </b-row>
                    <b-row class="mt-8" v-if="language.length">
                        <b-col cols="12" class="d-flex align-items-center">
                            <div class="mr-20">{{ $t('hasSelected') }}</div>
                            <draggable
                                v-model="language"
                                class="d-flex flex-wrap"
                                group="categoryArr"
                                animation="300"
                                dragClass="dragClass"
                                ghostClass="ghostClass"
                                chosenClass="chosenClass"
                                filter=".disableDrag"
                            >
                                <div class="language-item mr-20 cursor-pointer" v-for="(item, index) in language" :key="index">
                                    <div class="text-primary font-small-2">
                                        <span>{{ item.name }}</span>
                                        <span v-if="index === 0">（{{ $t('default') }}）</span>
                                    </div>
                                    <feather-icon icon="XIcon" class="text-primary ml-12" size="16" @click="deleteLanguageFun(index)" />
                                </div>
                            </draggable>
                        </b-col>
                    </b-row>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-col>
        </b-row>
    </validation-observer>
</template>

<script>
import draggable from 'vuedraggable';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
import { orderChannelOption, printMethod, printMethodOptionFun } from '@/dictionary/printer';

export default {
    components: {
        draggable
    },
    data() {
        this.orderChannelOption = orderChannelOption;
        this.printMethod = printMethod;
        this.printMethodOption = printMethodOptionFun();

        return {
            //方案名称
            schemeName: null,
            language: [],
            //报表的语言配置
            reportLanguageOptions: [
                { id: 1, code: 'en', name: 'English' },
                { id: 2, code: 'zh-hans', name: '简体中文' }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail']),
        isEdit() {
            return !!this.schemeDetail?.id;
        },
        schemeType() {
            return this.schemeDetail?.type;
        }
    },
    watch: {
        schemeType(newVal) {
            if (!newVal) {
                return;
            }
            //修改父组件的方案类型
            this.$emit('schemeTypeFun', newVal);
        },
        schemeDetail: {
            handler(newVal) {
                if (!newVal?.type) {
                    return;
                }
                this.language = [];
                this.schemeName = newVal.name;

                //报表小票
                let optionList = newVal.type === 10 ? this.reportLanguageOptions : this.languageList;

                if (newVal?.languageIds) {
                    newVal.languageIds.map((id) => {
                        let obj = optionList.find((item) => item.id === id);
                        if (obj) {
                            this.language.push(obj);
                        }
                    });
                } else {
                    this.language = [optionList[0]];
                }
            },
            immediate: true
        },
        language: {
            handler(newVal) {
                if (!newVal.length) {
                    return;
                }
                this.$nextTick(() => {
                    //语言变化，小票的样式语言也对应变化
                    this.$bus.$emit('updateTicketLanguage', newVal);
                });
            },
            immediate: true
        }
    },
    mounted() {
        this.$bus.$on('saveBaseSettingData', this.saveBaseSettingData);
    },
    beforeDestroy() {
        this.$bus.$off('saveBaseSettingData', this.saveBaseSettingData);
    },
    methods: {
        //保存当前的数据
        saveBaseSettingData(callback) {
            this.$refs['newPrint'].validate().then((success) => {
                if (!success) {
                    callback && callback(success);
                    return;
                }
                let extendJson = this.submitParams?.extendJson || {};

                extendJson.type = this.schemeType;
                if (extendJson.type !== 1) {
                    extendJson.copies = this.copies;
                }

                let languageIds = this.language?.map((item) => {
                    return item.id;
                });

                let params = {
                    id: this.schemeDetail.id,
                    //本地id自己使用，不提交到服务端
                    localId: this.schemeDetail.localId,
                    //就餐方式ids
                    dingStyleIds: [],
                    extendJson,
                    languageIds,
                    merchantId: this.merchantDetail.merchantId,
                    name: this.schemeName,
                    type: this.schemeType,
                    printerType: null,
                    printerIp: this.schemeDetail.printerIp
                };
                //保存数据
                this.$store.commit('printer/SUBMIT_PARAMS', params);
                callback && callback(params);
            });
        },
        deleteLanguageFun(index) {
            this.language.splice(index, 1);
        }
    }
};
</script>

<style lang="scss" scoped>
.type-tip {
    font-size: 12px;
    color: #a6a6a6;
    margin-top: 8px;
}
.language-item {
    display: flex;
    padding: 6px 8px;
    align-items: center;
    border: 1px solid #695aff;
    border-radius: 4px;
}
.setting-box {
    border-top: 1px solid #ededed;
    margin-top: 20px;
    margin-bottom: 20px;
}
.r_wrapper {
    width: 214px;
    height: 96px;
    background-color: #fafafa;
    border-radius: 8px;
    padding: 12px 12px 12px 22px;
    box-sizing: border-box;
}
::v-deep .vs__selected-options {
    flex-wrap: wrap !important;
}
</style>
