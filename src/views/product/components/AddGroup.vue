<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <div class="py-40 px-32">
            <div class="pb-16 font-weight-bolder" v-if="isChild">{{ parentGroupName }}</div>
            <validation-observer ref="form" tag="form">
                <!-- <b-form-group class="form-group-required" :label="$t('selectMenu')">
                    <validation-provider #default="{ errors }" :name="$t('selectMenu')" vid="classification" rules="required">
                        <v-select v-model="selectedMenu" :options="tabList" label="name" :clearable="false" :placeholder="$t('placeholder.selectmenu')" :selectable="(option) => !option.disabled"></v-select>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group> -->
                <!-- <b-form-group class="form-group-required" :label="$t('selectCategory')" v-if="isChild">
                    <validation-provider #default="{ errors }" :name="$t('selectCategory')" vid="classification" rules="required">
                        <v-select v-model="selectedGroup" :options="groupsList" label="name" :clearable="false" :placeholder="$t('placeholder.selectCategory')" :selectable="(option) => !option.disabled"></v-select>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group> -->
                <b-form-group class="form-group-required" :label="groupTitle">
                    <validation-provider #default="{ errors }" :name="groupTitle" vid="classification" rules="required">
                        <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                            <b-form-input v-model="form.name" :placeholder="$t('menuGroupNameRequire')" maxlength="100" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>

                <!-- <div class="ml-12 mr-8 mb-8">{{desTitle}}</div>
                <b-form-textarea v-model="form.description" :placeholder="desTitle" rows="3" maxlength="800" /> -->

                <div class="cursor-pointer" @click="showDescription = !showDescription" style="color: #696aff; padding-bottom: 16px">
                    <feather-icon icon="Edit3Icon" size="16" />
                    <span class="ml-12 mr-8">{{ desTitle }}</span>
                    <feather-icon icon="ChevronDownIcon" class="down-icon" size="16" :style="{ transform: `rotate(${showDescription ? -180 : 0}deg)` }" />
                </div>
                <transition name="des-fade">
                    <b-form-textarea v-if="showDescription" v-model="form.description" :placeholder="desTitle" rows="3" maxlength="800" />
                </transition>
            </validation-observer>
        </div>
    </Modal>
</template>

<script>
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
            }
        };
    },
    computed: {
        ...mapState('menuList', ['groupsList', 'tabList', 'parentGroupName'])
    },
    watch: {
        groupInfo: {
            handler(newVal) {
                this.form = newVal;
            }
        }
        // selectedMenu: {
        //     handler(newVal) {
        //         if (newVal?.menuId) {
        //             this.form.pid = newVal.pid || null
        //         }
        //     },
        // },
        // selectedGroup: {
        //     handler(newVal) {
        //         if (newVal?.menuId) {
        //             this.form.menuId = newVal.menuId || null
        //         }
        //     },
        // }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        confirm() {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                if (this.groupInfo.menuId) {
                    //判断是新建还是编辑
                    this.$emit('confirm', this.form, 2);
                } else {
                    this.$emit('confirm', this.form, 1);
                }
            });
        },
        cancel() {
            this.resetData();
            this.visible = false;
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
</style>
