<template>
    <validation-observer ref="sendForm" #default="{ invalid }">
        <b-form @submit.prevent>
            <validation-provider #default="{ errors }" :name="$t('SMSContent')" vid="content" rules="required">
                <b-form-group label-align="right" label-cols="2">
                    <template #label>
                        <span class="text-danger">*</span>
                        <span>{{ $t('SMSContent') }}</span>
                    </template>
                    <b-form-textarea id="smsTextarea" v-model="formData.content" :placeholder="$t('enterPlease')" rows="6" />
                    <div class="contentNum py-8">{{ count }}/160 : {{ num }}{{ $t('messageNum') }}</div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </b-form-group>
            </validation-provider>
            <b-form-group label-align="right" label-cols="2">
                <b-button variant="primary" size="sm" @click="addUrl">{{ $t('onlineOrderURL') }}</b-button>
            </b-form-group>
            <b-form-group class="mt-32" :label="$t('sendTime')" label-class="p-0" label-align="right" label-cols="2">
                <el-select v-model="sendState" @change="changeSendState">
                    <el-option v-for="(item, key) in sendList" :key="key" :value="item.id" :label="item.label"></el-option>
                </el-select>
            </b-form-group>

            <b-form-group v-if="sendState == 2" :label="$t('specificTime')" label-align="right" label-cols="2">
                <div class="d-flex flex-wrap">
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startDate" rules="required">
                        <el-date-picker
                            popper-class="hideTime"
                            class="mr-24 d-block"
                            :picker-options="pickerOption"
                            v-model="formData.startDate"
                            type="date"
                            :placeholder="$t('position.prepareDate')"
                            @change="changeDate"
                        ></el-date-picker>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" vid="startTime" rules="required|startTime">
                        <el-time-picker class="d-block" v-model="formData.startTime" :picker-options="timePickerOption" :placeholder="$t('selectTime')"></el-time-picker>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
            </b-form-group>
            <b-form-group :label="$t('membershipScope')" label-align="right" label-cols="2">
                <el-select v-model="formData.sendType" @change="handlerChange">
                    <el-option v-for="(item, key) in sendTypeList" :key="key" :value="item.value" :label="`${item.label}(${item.memberNum || 0}${$t('peopleunit')})`"></el-option>
                </el-select>
            </b-form-group>
            <b-form-group :label="$t('newCustomerTags')" label-align="right" label-cols="2">
                <el-cascader :options="options" :props="props" clearable @change="handleTagSelectionChange"></el-cascader>
                <div class="sendSmsToast">{{ sendSmsToast }}</div>
            </b-form-group>
        </b-form>
    </validation-observer>
</template>
<script>
import { mapState } from 'vuex';
import { get_short_url } from '@/api/modules/message.js';
import { domainNameList } from '@/dictionary/domain';
import { timeStamp } from '@/utils/time';
import { common_upload } from '@/api/modules/upload';
import { get_merchant_tag_list } from '@/api/modules/message';
import { vipRangeFun } from '@/dictionary/sms';
import { extend } from 'vee-validate';
export default {
    props: {
        memberSmsList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            sendList: [
                { id: 1, label: this.$t('SendImmediately'), name: this.$t('SendImmediately') },
                { id: 2, label: this.$t('TimedTransmission'), name: this.$t('TimedTransmission') }
            ],
            url: '',
            sendState: 1,
            attachedImages: [], // 存储已上传的图片
            sendTypeList: vipRangeFun(),
            pickerOption: {
                disabledDate: function (val) {
                    const merchantTime = Date.zoneDate().startOf('day').format('MM/DD/YYYY HH:mm:ss');
                    //将店铺时区的时间转成当前设备的时间，比如：将门店 11/14/2025 00:00:00 的时间转成设备的 11/14/2025 00:00:00
                    let nowTime = new Date(merchantTime).getTime();
                    return val.getTime() < nowTime;
                }
            },
            timePickerOption: {
                selectableRange: '00:00:00-23:59:59'
            },
            props: {
                multiple: true,
                checkStrictly: false,
                emitPath: true
            },
            options: [],
            selectedTags: []
        };
    },
    computed: {
        ...mapState('message', ['info']),
        ...mapState('user', ['merchantDetail']),
        formData: {
            get() {
                return this.info;
            },
            set(val) {
                this.$store.commit('message/SET_MESSAGE_INFO', val);
            }
        },
        count() {
            return this.formData.content && this.formData.content.length ? this.formData.content.length + 25 : 0;
        },
        num() {
            const msgCount = this.attachedImages.length > 0 ? 1 : 0;
            return this.formData.content && this.formData.content.length ? Math.floor((this.formData.content.length + 24) / 160) + 1 + msgCount : msgCount;
        },
        sendSmsToast() {
            const target1 = this.sendTypeList.find((item) => item.value == this.formData.sendType).label;
            const target2 = this.selectedTags;
            let str = '';
            target2.forEach((item, index) => {
                str += `[${item}]${index == target2.length - 1 ? '' : ','}`;
            });
            return this.langReplace(this.$t('sendSmsToast'), [`[${target1}]`, str]);
        }
    },
    watch: {
        memberSmsList: {
            handler(newVal) {
                this.sendTypeList.forEach((item1) => {
                    const match = newVal.find((item2) => item2.type === item1.value);
                    if (match) {
                        item1.memberNum = match.num;
                    }
                });
            }
        }
    },

    created() {
        this.setDefineRule();
    },
    mounted() {
        this.getUrl();
        this.getMerchantTagList();
        // 初始化标签选择相关属性
        if (!this.formData.selectedTags) {
            this.formData.selectedTags = [];
        }
        if (!this.formData.selectedTagNames) {
            this.formData.selectedTagNames = [];
        }
    },
    methods: {
        setDefineRule() {
            extend('startTime', {
                validate: () => {
                    if (!this.formData) {
                        return false;
                    }
                    let selectDate = Date.localTimeFormat(this.formData.startDate, 'MM/DD/YYYY');
                    let selectTime = Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss');
                    let selectTimeStamp = Date.convertToTimeStringInTimezone({ timeString: `${selectDate} ${selectTime}`, format: 'MM/DD/YYYY HH:mm:ss' });
                    return !(this.formData.startDate && selectTimeStamp < Date.zoneDate().valueOf());
                },
                message: () => {
                    return this.$t('sendTimeError');
                }
            });
        },
        async getMerchantTagList() {
            const res = await get_merchant_tag_list({
                merchantId: this.merchantDetail.merchantId
            });
            // 将API返回的数据转换为级联选择器需要的树形结构
            this.options = this.transformTagDataToTree(res);
        },

        // 将标签数据转换为树形结构
        transformTagDataToTree(tagList) {
            if (!Array.isArray(tagList)) {
                return [];
            }

            // 按categoryName分组
            const groupedByCategory = {};

            tagList.forEach((tag) => {
                const categoryName = tag.categoryName;
                if (!groupedByCategory[categoryName]) {
                    groupedByCategory[categoryName] = [];
                }
                groupedByCategory[categoryName].push(tag);
            });

            // 转换为级联选择器格式
            const options = [];
            Object.keys(groupedByCategory).forEach((categoryName, categoryIndex) => {
                const categoryNode = {
                    value: categoryName, // 使用索引+1作为value
                    label: categoryName,
                    children: []
                };

                // 添加该分类下的所有标签作为子节点
                groupedByCategory[categoryName].forEach((tag) => {
                    categoryNode.children.push({
                        value: tag.tagName, // 使用tagId作为value
                        label: tag.tagName
                    });
                });

                options.push(categoryNode);
            });
            return options;
        },
        async getUrl() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let base = 'https://www.fronteats.com';
            if (process.env.VUE_APP_BASE_ENV !== 'production') {
                let obj = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV);
                if (obj) {
                    base = obj.origin;
                }
            }
            const param = {
                url: encodeURIComponent(`${base}/product/pos/home/home?mid=${this.merchantDetail.mid}`)
            };
            this.url = await get_short_url(param);
        },
        addUrl() {
            const input = document.getElementById('smsTextarea');
            const start = input.selectionStart;
            const end = input.selectionEnd;
            input.value = input.value.slice(0, start) + this.url + input.value.slice(end);
            this.formData.content = input.value;
        },
        changeSendState() {
            if (this.sendState != 1) {
                this.formData.sendTime = null;
                this.formData.startDate = null;
                this.formData.startTime = null;
            }
        },
        createForm(callback) {
            this.$refs.sendForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                const time = timeStamp(Date.localTimeFormat(this.formData.startDate, 'YYYY-MM-DD') + ' ' + Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss'));
                this.formData.sendTime = this.sendState == 1 ? new Date().getTime() : Date.localTimestampToTimezone({ timestamp: time });
                this.formData.sendNum = this.sendTypeList.find((item) => item.value == this.formData.sendType).memberNum;
                callback && callback(success);
            });
        },
        //日期改变时判断时间范围
        changeDate(val) {
            if (this.formData.startTime) {
                let selectDate = Date.localTimeFormat(val, 'MM/DD/YYYY');
                let selectTime = Date.localTimeFormat(this.formData.startTime, 'HH:mm:ss');
                let selectTimeStamp = Date.convertToTimeStringInTimezone({ timeString: `${selectDate} ${selectTime}`, format: 'MM/DD/YYYY HH:mm:ss' });
                //如果选择的时间在当前时间之前，则清空选择时间
                if (selectTimeStamp < Date.zoneDate().valueOf()) {
                    this.formData.startTime = '';
                }
            }

            let nowTime = Date.zoneDate().format('HH:mm:ss');
            //将门店的时间转成当前设备的时间，比如：将门店 11/14/2025 13:25:00 的时间转成设备的 11/14/2025 13:25:00
            let merchantNowTime = Date.zoneDate(val).format('MM/DD/YYYY HH:mm:ss');
            //判断选中的是不是禁用日期的第一天
            if (Date.localTimeFormat(merchantNowTime, 'YYYY-MM-DD') === Date.localTimeFormat(new Date(val).getTime(), 'YYYY-MM-DD')) {
                //如果是第一天，则限制开始的时间
                this.timePickerOption.selectableRange = `${nowTime}-23:59:59`;
            } else {
                //如果不是第一天，则不限制时间
                this.timePickerOption.selectableRange = `00:00:00-23:59:59`;
            }
        },
        // 处理标签选择变化
        handleTagSelectionChange(value) {
            // 提取选中的标签名称（第二个值）到数组中
            const selectedTagNames = [];
            value.forEach((item) => {
                if (Array.isArray(item) && item.length >= 2) {
                    selectedTagNames.push(item[1]); // 获取第二个值（标签名称）
                }
            });
            this.formData.selectedTags = selectedTagNames;
            this.selectedTags = selectedTagNames;
        },
        handlerChange(val) {
            const memberNum = this.memberSmsList.find((item) => item.type == val)?.num || 0;
            this.$store.commit('message/SET_MESSAGE_INFO', {
                sendNum: memberNum //本次发送条数
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.contentNum {
    width: 100%;
    background-color: #efefef;
    padding-left: 20px;
    margin-top: 1px;
}

.image-upload-section {
    display: flex;
    align-items: center;
    margin-bottom: 10px;

    .required-field {
        color: #f56c6c;
        margin-right: 4px;
        font-weight: bold;
    }

    .field-label {
        color: #333;
        margin-right: 15px;
        font-size: 14px;
    }

    .insert-image-btn {
        background-color: #f5f5f5;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        padding: 8px 15px;
        color: #606266;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
            background-color: #e6e6e6;
            border-color: #c0c4cc;
        }
    }

    .attached-files {
        margin-left: 15px;

        .file-item {
            display: flex;
            align-items: center;
            margin-bottom: 5px;

            .file-name {
                color: #333;
                margin-right: 10px;
                font-size: 14px;
            }

            .delete-link {
                color: #8b5cf6;
                cursor: pointer;
                font-size: 14px;
                text-decoration: underline;

                &:hover {
                    color: #7c3aed;
                }
            }
        }
    }
}
</style>
<style lang="scss">
.timeClass {
    display: flex;

    .timeFormItem {
        .el-form-item__content {
            margin-left: 20px !important;
        }
    }
}

// 级联选择器样式
::v-deep .el-cascader {
    width: 100%;

    .el-cascader__tags {
        .el-tag {
            background-color: #8b5cf6;
            border-color: #8b5cf6;
            color: white;

            .el-tag__close {
                color: white;

                &:hover {
                    background-color: rgba(255, 255, 255, 0.2);
                }
            }
        }
    }
}
</style>
<style lang="scss">
.sendSmsToast {
    font-size: 16px;
    color: #8157e9;
    margin-top: 5px;
}
</style>
