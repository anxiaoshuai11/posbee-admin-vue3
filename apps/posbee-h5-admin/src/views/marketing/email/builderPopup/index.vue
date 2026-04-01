<template>
    <PSidebar :visible.sync="visible" :showHeader="false">
        <div class="page-container">
            <!-- Header -->
            <div class="header bg-white d-flex align-items-center justify-content-between px-20">
                <div class="font-medium-3 font-weight-bold">{{ $t('campaignBuilder') }}</div>
                <div class="d-flex align-items-center">
                    <b-dropdown :disabled="submitLoading" v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="mr-20 p-0" v-show="pageType === 1">
                        <template #button-content>
                            <b-spinner v-show="submitLoading" class="mr-12" small />
                            <span>{{ submitLoading ? $t('submiting') : $t('deliverySettings') }}</span>
                        </template>
                        <b-dropdown-item @click="sendNowFun">{{ $t('sendNow') }}</b-dropdown-item>
                        <b-dropdown-item @click="submitEmailFun('draft')">{{ $t('saveAsDraft') }}</b-dropdown-item>
                        <b-dropdown-item @click="showTestEmailModalFun">{{ $t('sendTestEmail') }}</b-dropdown-item>
                    </b-dropdown>
                    <SubmitButton v-show="pageType === 2" class="mr-20" :loading.sync="sendLoading" @click="sendNowEmailFun" :text="$t('send')" />
                    <b-button class="ws-noWrp w-90 font-weight-bolder" variant="outline-danger" @click="cancelFun">{{ $t('closeBtn') }}</b-button>
                </div>
            </div>
            <!-- Main content -->
            <div class="content-container" v-show="pageType === 1">
                <!-- 左侧菜单 -->
                <div class="nav-bar border-right">
                    <div class="menu-item mb-12" v-for="item in navbarList" :key="item.id" @click="tabChangeFun(item.id)" :class="navbarId === item.id ? 'menu-active' : ''">
                        <feather-icon size="22" :icon="item.icon" class="menu-icon" />
                        <span class="font-small-2 font-weight-bold menu-label" style="margin-top: 4px">{{ item.label }}</span>
                    </div>
                </div>
                <!-- 中间固定区域 -->
                <div class="action d-inline-block">
                    <Settings
                        ref="settings"
                        v-show="navbarId === 1"
                        :action="action"
                        :emailEditData="emailEditData"
                        :emailSettingDetail="emailSettingDetail"
                        @changeSocialLinks="changeSocialLinksFun"
                        @dataChange="settingsDataChangeFun"
                        @subjectLineBlur="setHeaderTextFun"
                    ></Settings>
                    <Styles
                        ref="styles"
                        v-show="navbarId === 2"
                        :emailEditData="emailEditData"
                        @fontFamilyChange="fontFamilyChangeFun"
                        @colorChange="colorChangeFun"
                        @backgroundColorChange="backgroundColorChangeFun"
                        @buttonStyleChange="buttonStyleChange"
                    ></Styles>
                    <ImageSettings v-show="navbarId === 4" :selectedNode="selectedNode" @change="changeImageFun"></ImageSettings>
                </div>
                <!-- 右侧滚动区域 -->
                <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" class="scroll-area">
                    <div class="builder-container">
                        <!--<draggable v-model="mjmlTreeJson" group="mjml" :move="dragMoveFun" @end="saveOrder">-->
                        <MjmlRenderer
                            v-for="(node, index) in mjmlTreeJson"
                            :key="index"
                            :node.sync="mjmlTreeJson[index]"
                            :selectedNode="selectedNode"
                            :disabledEdit="disabledEdit(node)"
                            @select="onSelectNode"
                            @update="updateNode(index, $event)"
                        />
                        <!--</draggable>-->
                    </div>
                </vue-perfect-scrollbar>
            </div>
            <!-- 发送页面-->
            <div class="pt-20 px-20" v-if="pageType === 2">
                <SendEmail ref="sendEmail" @goBack="goBackFun"></SendEmail>
            </div>
            <!-- 弹窗组件 -->
            <SendTestEmailModal ref="sendTestEmailModal" @confirm="sendTestEmailFun"></SendTestEmailModal>
        </div>
    </PSidebar>
</template>

<script>
import Settings from './Settings.vue';
import SendTestEmailModal from './SendTestEmailModal.vue';
import draggable from 'vuedraggable';
import MjmlRenderer from './MjmlRenderer.vue';
import Styles from './Styles.vue';
import { emailOneTemplate } from '@/dictionary/emailTemplate/templateOne';
import PColorPicker from '@/components/PColorPicker/index.vue';
import { jsonToMJML, updateMjmlAttributes, nodeLastChild, filterMjmlEmptyImageNodes } from '@/utils/email';
import { email_batch_draft_get, email_batch_draft_save, email_batch_send_save, email_batch_setting_detail, email_batch_send_test } from '@/api/modules/email';
import { mapState } from 'vuex';
import mjml2html from 'mjml-browser';
import SendEmail from './SendEmail.vue';
import ImageSettings from './ImageSettings.vue';

export default {
    components: {
        MjmlRenderer,
        draggable,
        Settings,
        SendTestEmailModal,
        PColorPicker,
        Styles,
        SendEmail,
        ImageSettings
    },
    props: {
        emailId: {
            type: [String, Number],
            default: ''
        },
        //打开弹窗的操作类型，edit为编辑，copy为复制, create为创建
        action: {
            type: String,
            default: 'create'
        }
    },
    data() {
        return {
            visible: false,
            navbarId: 1,
            navbarList: [
                { id: 1, label: this.$t('set'), icon: 'SettingsIcon' },
                { id: 2, label: this.$t('styles'), icon: 'EditIcon' }
            ],
            mjmlTreeJson: [],
            //当前选中的dom
            selectedNode: {},
            emailSettingDetail: {},
            //settings的表单数据
            settingsData: {},
            socialList: {
                Facebook: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_facebook.png',
                Twitter: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_twitter.png',
                Instagram: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_instagram.png'
            },
            //获取编辑邮件详情
            emailEditData: {},
            //自动保存草稿定时器
            autoSaveInterval: null,
            //页面类型，1为编辑邮件，2为发送邮件页面
            pageType: 1,
            sendLoading: false,
            //立即发送邮件的表单数据
            sendNowForm: {},
            submitLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (!newVal) {
                    this.selectedNode = {};
                    this.mjmlTreeJson = [];
                    this.emailSettingDetail = {};
                    this.emailEditData = {};
                    clearInterval(this.autoSaveInterval);
                    return;
                }
                this.selectedNode = {};
                this.pageType = 1;
                this.navbarId = 1;
                if (this.emailId) {
                    //获取草稿详情
                    email_batch_draft_get(this.emailId).then((res) => {
                        if (res.emailStyles) {
                            res.emailStyles = typeof res.emailStyles === 'string' ? JSON.parse(res.emailStyles) : {};
                        }
                        //如果是复制，拿到数据之后，则要删除emailId
                        if (this.action === 'copy') {
                            delete res.id;
                        }
                        this.emailEditData = res;
                        this.mjmlTreeJson = JSON.parse(res.contextJson || '[]');
                        //获取邮件配置详情
                        this.getEmailSettingDetail();
                        //自动保存草稿
                        this.autoSaveFun();
                    });
                } else {
                    this.mjmlTreeJson = emailOneTemplate();
                    this.getEmailSettingDetail();
                    //自动保存草稿
                    this.autoSaveFun();
                }
            }
        }
    },
    beforeDestroy() {
        clearInterval(this.autoSaveInterval);
    },
    methods: {
        tabChangeFun(id) {
            this.selectedNode = {};
            this.navbarId = id;
        },
        //获取邮件配置详情
        getEmailSettingDetail() {
            email_batch_setting_detail({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                let list = [];
                if (res?.websiteAddress) {
                    list.push({ label: this.$t('onlineOrderWebsite'), href: res.websiteAddress, value: 'Online' });
                }
                if (res?.facebookUrl) {
                    list.push({ label: 'Facebook', href: res.facebookUrl, value: 'Facebook' });
                }
                if (res?.twitter) {
                    list.push({ label: 'Twitter', href: res.twitter, value: 'Twitter' });
                }
                if (res?.instagramUrl) {
                    list.push({ label: 'Instagram', href: res.instagramUrl, value: 'Instagram' });
                }
                //社区媒体的配置列表
                res.socialLinksSectionOptions = list;
                this.emailSettingDetail = res;

                //给online order 按钮的添加配置中的跳转地址
                updateMjmlAttributes(this.mjmlTreeJson, 'mj-button', (oldAttrs) => {
                    oldAttrs.href = res.websiteAddress || '';
                    return oldAttrs;
                });

                if (this.action === 'create') {
                    this.setHeaderTextFun();
                    //新建邮件的时候（编辑不用），给社区图标添加配置中的跳转地址
                    let socialLinksList = list.filter((item) => item.value !== 'Online');
                    let socialHtml = socialLinksList
                        .map((item) => {
                            return `<a href="${item.href}" target="_blank"><img src="${
                                this.socialList[item.value]
                            }" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" /></a>`;
                        })
                        .join('');
                    //给社区图标添加配置中的跳转地址
                    this.mjmlTreeJson = this.mjmlTreeJson?.map((item) => {
                        if (item.sectionType === 'footer-social') {
                            item.isDelete = 0;
                            item.children[0].children[0].content = socialHtml;
                            return item;
                        }
                        return item;
                    });
                } else {
                    this.setHeaderTextFun(this.emailEditData.title || '');
                }
            });
        },
        //每隔一分钟自动保存一次数据
        autoSaveFun() {
            clearInterval(this.autoSaveInterval);
            this.autoSaveInterval = setInterval(() => {
                let params = this.getPopupFormData('draft', this.$refs.settings.settingsData);
                //自动保存草稿传1
                params.autoSave = 1;
                email_batch_draft_save(params).then((res) => {
                    this.emailEditData.id = res;
                    this.$emit('update:emailId', res);
                });
            }, 60000);
        },
        //获取整个弹窗的表单数据
        getPopupFormData(type, settings) {
            let emailStyles = JSON.stringify({
                ...this.$refs.styles.stylesForm,
                socialLinksChecked: settings.socialLinksChecked
            });
            //Status状态：Sent已发送/Scheduled预约发送/Draft草稿,用数字1,2,3来区分
            let emailStatus = null;
            if (type === 'send') {
                emailStatus = 1;
            } else if (type === 'Scheduled') {
                emailStatus = 2;
            } else {
                emailStatus = 3;
            }

            //过滤到isDelete为1的节点
            let filteredMjmlTree = this.mjmlTreeJson?.filter((item) => item.isDelete !== 1);
            //过滤掉contextJson中的mj-image的src为空的节点
            filteredMjmlTree = filterMjmlEmptyImageNodes(filteredMjmlTree);
            const mjml = jsonToMJML(filteredMjmlTree, {
                head: {
                    //设置全局的css样式
                    styles: `p { margin: 2px 0 !important;  padding: 0 !important; mso-margin-top-alt: 2px !important; mso-margin-bottom-alt: 2px !important; }`
                }
            });
            let result = mjml2html(mjml);

            let params = {
                merchantId: this.merchantDetail.merchantId,
                emailStyles,
                contextJson: JSON.stringify(this.mjmlTreeJson),
                context: result.html,
                campaignName: settings.campaignName,
                title: settings.subjectLine,
                previewText: settings.previewText,
                emailStatus
            };
            //如果有emailId，则是更新草稿，否则是创建草稿,不能直接使用emailId，因为复制的时候是没有emailId的
            if (this.emailEditData?.id) {
                params.id = this.emailEditData.id;
            }
            return params;
        },
        disabledEdit(node) {
            return node?.sectionType ? ['header', 'footer-social', 'footer-unsuscribe', 'footer-logo'].includes(node.sectionType) : false;
        },
        updateDivText(html, newTexts = []) {
            // 用正则匹配每个<p>...</p>内部的文字
            let count = 0;
            return html.replace(/<p[^>]*>(.*?)<\/p>/g, (match, innerContent) => {
                const text = newTexts[count];
                count++;
                if (text !== undefined) {
                    // 保留 <p> 标签和其属性，替换内部内容
                    // 提取 <p> 标签的开始部分（包括属性）
                    const pTagMatch = match.match(/<p[^>]*>/);
                    const pTagStart = pTagMatch ? pTagMatch[0] : '<p>';
                    // 提取最内层的标签（如 <span> 或 <strong>）及其样式
                    const innerTagMatch = innerContent.match(/<(span|strong)[^>]*>/);
                    if (innerTagMatch) {
                        // 如果有内层标签，保留标签和样式，只替换文本
                        const innerTag = innerTagMatch[0];
                        const innerTagName = innerTagMatch[1];
                        return `${pTagStart}${innerTag}${text}</${innerTagName}></p>`;
                    } else {
                        // 如果没有内层标签，直接替换内容
                        return `${pTagStart}${text}</p>`;
                    }
                }
                return match;
            });
        },
        settingsDataChangeFun(val) {
            this.settingsData = val;
        },
        setHeaderTextFun(subjectLine) {
            //如果没有输入邮件主题，默认使用：默认主题
            if (!subjectLine?.trim()) {
                subjectLine = this.$t('subjectLine');
            }
            //修改发件人和邮件主题文案
            this.mjmlTreeJson[0].children[1].children[0].content = this.updateDivText(this.mjmlTreeJson[0].children[1].children[0].content, [this.emailSettingDetail.senderName, subjectLine]);
        },
        cancelFun() {
            this.visible = false;
            //直接关闭，且自动保存一次，不进行必填校验
            let params = this.getPopupFormData('draft', this.$refs.settings.settingsData);
            //手动关闭弹窗，autoSave传0
            params.autoSave = 0;
            email_batch_draft_save(params).then(() => {
                //要刷新列表
                this.$bus.$emit('updateEmailBatchRecordList');
            });
        },
        updateNode(index, node) {
            this.$set(this.mjmlTreeJson, index, node);
        },
        onSelectNode(node) {
            this.selectedNode = node;
            //选中了图片
            if (nodeLastChild(node)?.type === 'mj-image') {
                this.navbarId = 4;
            } else {
                if (this.navbarId === 2) {
                    return;
                }
                this.navbarId = 1;
            }
        },
        // saveOrder() {
        //     // 拖拽完成后，更新mjmlTreeJson（此处预留，后续拓展）
        //     // console.log('拖拽完成后的新结构:', this.mjmlTreeJson);
        // },
        submitEmailFun(type, showSubmitLoading, callback) {
            this.$refs.settings
                .validate()
                .then((settings) => {
                    showSubmitLoading && showSubmitLoading(true);
                    this.submitLoading = true;
                    //获取整个弹窗的表单数据
                    let params = this.getPopupFormData(type, settings);
                    params.autoSave = 0;
                    email_batch_draft_save(params)
                        .then((res) => {
                            this.emailEditData.id = res;
                            //要刷新列表
                            this.$bus.$emit('updateEmailBatchRecordList');
                            callback && callback();
                            this.$message.success();
                        })
                        .finally(() => {
                            showSubmitLoading && showSubmitLoading(false);
                            this.submitLoading = false;
                        });
                })
                .catch(() => {
                    this.navbarId = 1;
                });
        },
        // dragMoveFun(e) {
        //     //此处预留后续拓展拖拽功能
        //     return false;
        // },
        //添加社区图标
        addFooterSocialJsonFun(added, newVal, oldVal) {
            if (added.includes('Online')) {
                this.mjmlTreeJson = this.mjmlTreeJson.map((item) => {
                    if (item.sectionType === 'online-button') {
                        //取消删除
                        item.isDelete = 0;
                    }
                    return item;
                });
            } else {
                let list = newVal?.filter((item) => item !== 'Online') || [];
                let socialHtml = list
                    .map((item) => {
                        //查找地址
                        let href = this.emailSettingDetail?.socialLinksSectionOptions?.find((obj) => obj.value === item)?.href;
                        //社交图标
                        return `<a href="${href}" target="_blank"><img src="${this.socialList[item]}" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" /></a>`;
                    })
                    .join('');
                //如果json中没有footer-social，则往json中添加数据
                this.mjmlTreeJson = this.mjmlTreeJson?.map((item) => {
                    if (item.sectionType === 'footer-social') {
                        item.isDelete = 0;
                        item.children[0].children[0].content = socialHtml;
                        return item;
                    }
                    return item;
                });
            }
        },
        //删除社区图标
        removeFooterSocialJsonFun(remove, newVal) {
            //online按钮
            if (remove.includes('Online')) {
                this.mjmlTreeJson = this.mjmlTreeJson.map((item) => {
                    if (item.sectionType === 'online-button') {
                        item.isDelete = 1;
                    }
                    return item;
                });
            }
            //remove 数组可能包含多项
            let list = newVal.filter((item) => item !== 'Online');
            let socialHtml = list
                .map((item) => {
                    //查找地址
                    let href = this.emailSettingDetail?.socialLinksSectionOptions?.find((obj) => obj.value === item)?.href;
                    //社交图标
                    return `<a href="${href}" target="_blank"><img src="${this.socialList[item]}" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" /></a>`;
                })
                .join('');
            if (socialHtml) {
                this.mjmlTreeJson = this.mjmlTreeJson.map((item) => {
                    if (item?.sectionType === 'footer-social') {
                        item.children[0].children[0].content = socialHtml;
                    }
                    return item;
                });
            } else {
                this.mjmlTreeJson = this.mjmlTreeJson?.map((item) => {
                    if (item.sectionType === 'footer-social') {
                        item.isDelete = 1;
                        item.children[0].children[0].content = '';
                    }
                    return item;
                });
            }
        },
        changeSocialLinksFun({ sectionType, newVal, oldVal }) {
            //找出新选中的（新增的项）
            const added = newVal?.filter((item) => !oldVal?.includes(item));
            // 找出取消选中的（删除的项）
            const removed = oldVal?.filter((item) => !newVal.includes(item));
            if (added.length > 0) {
                this.addFooterSocialJsonFun(added, newVal, oldVal);
            } else if (removed.length > 0) {
                this.removeFooterSocialJsonFun(removed, newVal, oldVal);
            }
        },
        fontFamilyChangeFun(value) {
            this.$bus.$emit('setAllTextStyleAction', { type: 'font-family', ...value });
        },
        colorChangeFun(value) {
            this.$bus.$emit('setAllTextStyleAction', { type: 'color', ...value });
        },
        backgroundColorChangeFun(bgColor) {
            this.mjmlTreeJson = this.mjmlTreeJson?.map((item) => {
                if (item?.sectionType && ['header'].includes(item.sectionType)) {
                    return item;
                }
                item.attributes['background-color'] = bgColor;
                return item;
            });
        },
        buttonStyleChange(val) {
            updateMjmlAttributes(this.mjmlTreeJson, 'mj-button', (oldAttrs) => {
                for (const key in val) {
                    oldAttrs[key] = val[key];
                }
                return oldAttrs;
            });
        },
        showTestEmailModalFun() {
            this.$refs.sendTestEmailModal.visible = true;
        },
        //发送测试邮件
        sendTestEmailFun({ hideModal, showSubmitLoading, emails }) {
            this.$refs.settings
                .validate()
                .then((settings) => {
                    showSubmitLoading(true);
                    //获取整个弹窗的表单数据
                    let params = this.getPopupFormData('draft', settings);
                    params.toEmails = emails;

                    email_batch_send_test(params)
                        .then(() => {
                            this.$message.success();
                            hideModal();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                })
                .catch(() => {
                    this.navbarId = 1;
                });
        },
        sendNowFun() {
            this.$refs.settings
                .validate()
                .then((settings) => {
                    this.sendNowForm = this.getPopupFormData('draft', settings);
                    //显示发送邮件页面
                    this.pageType = 2;
                })
                .catch(() => {
                    this.navbarId = 1;
                });
        },
        sendNowEmailFun({ showSubmitLoading }) {
            this.$refs.sendEmail.validate().then((form) => {
                //关闭定时保存
                clearInterval(this.autoSaveInterval);
                showSubmitLoading(true);
                let params = {
                    ...this.sendNowForm,
                    ...form
                };
                email_batch_send_save(params)
                    .then(() => {
                        //刷新列表数据
                        this.$emit('updatePageList');
                        showSubmitLoading(false);
                        this.$message.success();
                        this.visible = false;
                    })
                    .finally(() => {
                        showSubmitLoading(false);
                    });
            });
        },
        goBackFun() {
            this.pageType = 1;
            this.sendNowForm = {};
            //自动保存草稿
            this.autoSaveFun();
        },
        changeImageFun({ id, url, width, height }) {
            //修改指定id的src地址
            updateMjmlAttributes(this.mjmlTreeJson, 'mj-image', (oldAttrs, node) => {
                if (node.id === id) {
                    oldAttrs.src = url;
                    oldAttrs.width = width + 'px';
                    oldAttrs.height = height + 'px';
                }
                return oldAttrs;
            });
        }
    }
};
</script>

<style scoped lang="scss">
/* 整个页面容器 */
.page-container {
    display: flex;
    flex-direction: column;
    height: 100vh; /* 占满整个视口 */
}

/* Header */
.header {
    width: 100%;
    height: 72px;
    border-bottom: 1px solid #dee2e6;
    flex-shrink: 0;
}

/* 主内容区域 */
.content-container {
    flex: 1; /* 占满剩余空间 */
    display: flex;
    min-height: 0; /* 允许子元素高度自适应 */
}

/* 左侧菜单 */
.nav-bar {
    width: 80px;
    background-color: #ffffff;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    padding-top: 20px;
    flex-shrink: 0;

    .menu-item {
        width: 60px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        padding-bottom: 8px;
        padding-top: 8px;
    }

    .menu-active {
        background-color: rgba(105, 90, 255, 0.2);

        .menu-icon {
            color: #695aff;
        }

        .menu-label {
            color: #695aff;
        }
    }
}

/* 中间固定区域 */
.action {
    width: 340px;
    height: 100%;
    background-color: #fff;
    flex-shrink: 0;
}

/* 右侧滚动区域 */
.scroll-area {
    flex: 1; /* 占满剩余空间 */
    min-height: 0; /* 关键，允许滚动区域高度受 flex 限制 */
}
.builder-container {
    width: 600px;
    padding-top: 100px;
    margin: 0 auto;
}
</style>
