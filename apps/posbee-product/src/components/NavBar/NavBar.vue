<template>
    <div class="navBar" role="tab" :style="navBarStyle">
        <div class="navBar--content" :style="contentStyle">
            <div class="navBar--content--titleWrp" v-if="showContent">
                <div class="navBar--content--titleWrp--goBack" v-if="isBackIcon">
                    <span v-if="isDark" @click="goBackFun" class="icon-arrow-leftward">‹</span>

                    <img
                        v-else
                        class="closeImg"
                        :src="showCloseIcon ? iconModalClose2 : iconTurnLeft"
                        alt="address"
                        @click="goBackFun"
                    />
                </div>
                <img v-if="showStore" class="storeImage" :src="merchantDetail.logo" />
                <div class="title" :style="titleStyle">{{ showStore ? merchantDetail && merchantDetail.merchantName : title }}</div>
            </div>
            <div class="navBar--content--rightWrp">
                <slot name="right"></slot>
                <div v-if="showLang">
                    <div class="navBar--content--rightWrp--lang" v-if="merchantInfo.langSwitchEnable" role="button" @click="clickLang">
                        <div class="text">{{ activeLang }}</div>
                        <span class="icon-arrow-down-fill">▾</span>
                        <!-- <span class="text">{{ activeLang }}</span> -->
                    </div>
                </div>
            </div>
            <slot name="content"></slot>
        </div>
        <ActionSheet ref="ActionSheet" :optionList="languageList" @clickItem="clickItem"></ActionSheet>
    </div>
</template>

<script>
import { useMainStore, useLanguageStore } from '@/store';
import ActionSheet from '@/components/ActionSheet/ActionSheet.vue';
import iconModalClose2 from '@/assets/images/common/icon_modal_close2.png';
import iconTurnLeft from '@/assets/images/common/turn-left.png';

export default {
    components: {
        ActionSheet
    },
    props: {
        title: {
            type: String,
            default: ''
        },
        //顶部padding
        safePaddingTop: {
            type: Boolean,
            default: true
        },
        showContent: {
            type: Boolean,
            default: true
        },
        height: {
            type: String,
            default: '56px'
        },
        isGoBack: {
            type: Boolean,
            default: true
        },
        //是否是黑色的
        isDark: {
            type: Boolean,
            default: false
        },
        isBackIcon: {
            type: Boolean,
            default: true
        },
        showLang: {
            type: Boolean,
            default: false
        },
        showStore: {
            type: Boolean,
            default: false
        },
        showCloseIcon: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            iconModalClose2,
            iconTurnLeft
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        activeLang() { return useLanguageStore().activeLang; },
        languageList() { return useLanguageStore().languageList; },
        lang() { return useLanguageStore().lang; },
        merchantDetail() { return useMainStore().merchantDetail; },
        navBarStyle() {
            return this.safePaddingTop ? `height: ${this.height};` : '';
        },
        contentStyle() {
            let text = '';
            if (this.height) {
                text = this.height ? `height: ${this.height};` : '';
            }
            if (this.isDark) {
                text = text + 'background-color: #333333;';
            }
            return text;
        },
        titleStyle() {
            if (this.isDark) {
                return 'color: #ffffff;';
            }
            return '';
        },
        iconImg() {
            return this.isDark ? this.backIcon.white : this.backIcon.black;
        }
    },
    methods: {
        setActiveLang(...args) { return useLanguageStore().setActiveLang(...args); },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args); },
        getMenuPreviewLanguageList(...args) { return useLanguageStore().getMenuPreviewLanguageList(...args); },
        setLuanguage(...args) { return useLanguageStore().setLuanguage(...args); },
        goBackFun() {
            if (this.isGoBack) {
                // this.historyBack();
                this.$router.back();
            } else {
                this.$emit('goBack');
            }
        },
        clickLang() {
            this.$refs['ActionSheet'].visible = true;
        },
        clickItem(e) {
            this.setActiveLang(e.name);
            this.setLuanguage(e);
        }
    }
};
</script>

<style lang="scss" scoped>
.navBar {
    max-width: 750px;
    position: sticky;
    top: 0;
    z-index: 990;

    // height: 56px;
    &--content {
        width: 100%;
        height: 56px;

        background-color: #ffffff;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &--titleWrp {
            height: inherit;
            padding: 0 16px;
            display: flex;
            align-items: center;
            flex: 1;
            overflow: hidden;
            &--goBack {
                height: inherit;
                display: flex;
                align-items: center;
                justify-content: flex-end;

                .icon {
                    width: 22px;
                    height: 22px;
                }
            }
            .storeImage {
                margin: 0 5px 0 10px;
                width: 25px;
                height: 25px;
                border-radius: 5px;
            }
            .title {
                font-size: 20px;
                font-weight: bold;
                color: #333333;
                line-height: 55px;
                margin-left: 10px;
                height: 100%;
                flex: 1;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                word-break: break-all;
            }
        }

        &--rightWrp {
            &--lang {
                min-width: 75px;
                display: flex;
                padding-right: 16px;
                justify-content: right;
                .text {
                    font-weight: 600;
                    margin-right: 5px;
                }
            }
        }
    }
}

.closeImg {
    width: 24px;
    height: 24px;
}
</style>
