<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="cancel">
        <b-row>
            <b-col class="py-40 px-32" v-loading="loading">
                <div class="pb-16 font-weight-bolder" v-if="isChild">{{ parentGroupName }}</div>
                <validation-observer ref="form" tag="form">
                    <b-form-group class="form-group-required" :label="groupTitle">
                        <validation-provider #default="{ errors }" :name="groupTitle" vid="classification" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-form-input v-trim v-model="form.name" :placeholder="$t('menuGroupNameRequire')" maxlength="100" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                    <b-form-group :label="$t('Alt Name') + `（${firstLanguageName}）`" v-if="menuType === 1">
                        <b-form-input v-trim v-model="form.altName" :placeholder="$t('Alt Name')" maxlength="100" />
                    </b-form-group>
                    <div class="cursor-pointer" @click="showDescription = !showDescription" style="color: #696aff; padding-bottom: 16px">
                        <feather-icon icon="Edit3Icon" size="16" />
                        <span class="ml-12 mr-8">{{ desTitle }}</span>
                        <feather-icon icon="ChevronDownIcon" class="down-icon" size="16" :style="{ transform: `rotate(${showDescription ? -180 : 0}deg)` }" />
                    </div>
                    <transition name="des-fade">
                        <b-form-textarea v-if="showDescription" v-model="form.description" :placeholder="desTitle" rows="3" maxlength="800" />
                    </transition>
                </validation-observer>
                <!-- 点餐渠道 -->
                <div v-if="menuType === 1">
                    <div class="option-title">{{ $t('orderWay') }}</div>
                    <b-form-checkbox-group v-model="selectedChannels">
                        <b-form-checkbox
                            class="mr-40"
                            v-for="item in channelArr"
                            :disabled="!item.isChange || item.id == 5"
                            :key="item.id"
                            :value="item.id"
                            @change="(val) => selectedChannelsChange(val, item.id)"
                        >
                            {{ item.name }}
                        </b-form-checkbox>
                    </b-form-checkbox-group>
                    <div class="d-flex align-items-center py-20 pl-12 mt-20 color-f6f6f6" v-if="hasOnline">
                        <span class="mr-10">{{ $t('onlineOrderSupportBusiness') }}</span>
                        <b-form-checkbox-group v-model="selectedWays">
                            <b-form-checkbox class="mr-40" v-for="item in onlineWays" :key="item.id" :value="item.id" :disabled="!item.isChange">
                                {{ item.name }}
                            </b-form-checkbox>
                        </b-form-checkbox-group>
                    </div>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_channel, menu_detail } from '@/api/modules/product.js';
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
export default {
    props: {
        title: {
            //弹窗名
            type: String,
            default: i18n.t('createdCategory')
        },
        groupTitle: {
            //分组标题
            type: String,
            default: i18n.t('groupName')
        },
        desTitle: {
            //描述标题
            type: String,
            default: i18n.t('groupDes')
        },
        isChild: {
            //是否添加子菜单
            type: Boolean,
            default: false
        },
        groupInfo: {
            //分组对象
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            visible: false,
            //选中分组
            // selectedGroup: null,
            showDescription: false,
            form: {
                TabId: null,
                name: '',
                description: ''
            },
            thirdPatyChannel: [],
            //服务端返回的渠道数据
            channelArr: [],
            selectedChannels: [],
            onlineWays: [],
            selectedWays: [],
            loading: false
        };
    },
    computed: {
        ...mapState('app', ['third']),
        ...mapState('user', ['merchantDetail', 'firstLanguageName']),
        ...mapState('menuList', ['menuType', 'parentGroupName', 'activeMenuId']),
        //勾选的渠道ids，用于表单提交
        channelIds() {
            if (this.hasOnline) {
                return [...this.selectedChannels, ...this.thirdPatyChannel, ...this.selectedWays];
            } else {
                return [...this.selectedChannels, ...this.thirdPatyChannel];
            }
        },
        hasOnline() {
            return this.selectedChannels.includes(1);
        },
        isZhLang() {
            const curLocale = localStorage.getItem('posbee_lang');
            return curLocale === 'zh-hans';
        }
    },
    watch: {
        groupInfo: {
            async handler(newVal) {
                if (this.title === this.$t('copyGroup')) {
                    newVal.name = this.$copyMultipleTimes(newVal.name, 'copy');
                }
                if (newVal.menuId) {
                    const { channelList, ...form } = newVal;
                    this.form = form;
                    const list1 = channelList.filter((item) => item.isChange && !this.third.includes(item.changeChannelOrderingId));
                    this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);
                    const list2 = channelList[2].child.filter((item) => item.isChange);
                    this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
                }
            }
        },
        visible: {
            async handler(newVal) {
                if (!newVal) return;
                if (this.menuType === 3) return;
                let menuGroupId = this.activeMenuId;
                if (this.isChild && this.groupInfo.pid) {
                    menuGroupId = this.groupInfo.pid;
                }
                await this.getMenuDetail(menuGroupId);
            }
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //菜单/分组详情（获取当前分组的渠道）
        async getMenuDetail(groupId) {
            this.loading = true;
            const res = await menu_detail(groupId);
            if (res) {
                this.loading = false;
                let { channelList } = res;
                this.thirdPatyChannel = channelList.filter((item) => this.third.includes(item.changeChannelOrderingId) && item.isChange).map((item) => item.changeChannelOrderingId);
                this.channelArr = channelList
                    .filter((item) => !this.third.includes(item.changeChannelOrderingId))
                    .map((item) => {
                        item.id = item.changeChannelOrderingId;
                        if (!this.isZhLang) item.name = item.enName;
                        return item;
                    });
                this.onlineWays = this.channelArr[2].child.map((item) => {
                    item.id = item.changeChannelOrderingId;
                    if (!this.isZhLang) item.name = item.enName;
                    return item;
                });

                if (!this.groupInfo.menuId) {
                    const list1 = this.channelArr.filter((item) => item.isChange);
                    this.selectedChannels = list1.map((item) => item.changeChannelOrderingId);
                    const list2 = this.channelArr[2].child.filter((item) => item.isChange);
                    this.selectedWays = list2.map((item) => item.changeChannelOrderingId);
                }
            }
        },
        confirm({ showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                showSubmitLoading(true);

                if (this.menuType === 1) {
                    this.form.assMealMenu = {
                        channelIds: this.channelIds,
                        altName: this.form.altName
                    };
                }
                //判断新建和编辑
                if (this.groupInfo.menuId) {
                    //判断复制和编辑
                    if (this.title === this.$t('copyGroup')) {
                        let { menuId, ...params } = this.form;
                        this.$emit('confirm', { copyAllId: menuId, ...params }, 1, showSubmitLoading);
                    } else {
                        this.$emit('confirm', this.form, 2, showSubmitLoading);
                    }
                } else {
                    this.$emit('confirm', this.form, 1, showSubmitLoading);
                }
            });
        },
        cancel() {
            this.resetData();
            this.visible = false;
        },
        selectedChannelsChange(val, id) {
            //当勾选线上点餐按钮时，线上点餐支持业务默认全选
            if (id === 1 && val.includes(1)) {
                let list = this.onlineWays.filter((item) => item.isChange);
                this.selectedWays = list?.map((item) => item.id);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.down-icon {
    transition: transform 0.5s ease-in-out; /* 添加过渡效果 */
}
/* 过渡效果的 CSS */
.des-fade-enter-active,
.des-fade-leave-active {
    transition: 0.5s;
}
.des-fade-enter,
.des-fade-leave-to {
    transform: scale(0);
}
.des-fade-enter-to,
.des-fade-leave {
    transform: scale(100%);
}
.option-title {
    margin-bottom: 20px;
    font-weight: bold;
}
.order-way {
    padding: 10px 15px;
    background-color: #6a59fc2f;
}
.orderWaySelect {
    ::v-deep .el-tag:nth-of-type(1) .el-tag__close {
        display: none;
    }
}
::v-deep .col-form-label {
    font-weight: bold;
}
.color-f6f6f6 {
    background-color: #f6f6f6;
}
</style>
