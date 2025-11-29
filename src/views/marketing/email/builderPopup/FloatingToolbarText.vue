<template>
    <div v-show="visible" class="floating-toolbar" :style="{ top: `${position.top}px`, left: `${position.left}px` }">
        <div class="d-flex align-items-center justify-content-center">
            <span class="font-small-4 mr-12 font-weight-bolder">Font</span>
            <CustomDropdown
                v-model="fontFamily"
                :options="fontFamilyOptions"
                @beforeOpen="beforeOpenFun"
                @visibleChange="visibleChangeFun"
                @change="fontFamilyChangeFun"
                class="w-200 mr-20"
            ></CustomDropdown>
            <span class="font-small-4 mr-12 font-weight-bolder">Size</span>
            <CustomDropdown
                style="width: 112px"
                v-model="fontSize"
                :options="fontSizeOptions"
                @beforeOpen="beforeOpenFun"
                @visibleChange="visibleChangeFun"
                @change="fontSizeChangeFun"
                class="w-112 mr-20"
            ></CustomDropdown>
            <PColorPicker :color.sync="color" preventMousedown @visibleChange="visibleChangeFun" @change="colorChangeFun"></PColorPicker>
        </div>
        <!-- 分割线 -->
        <hr class="invoice-spacing" />
        <!-- 下半部分-->
        <div class="d-flex align-items-center">
            <div class="action-box font-medium-4 font-weight-bold cursor-pointer mr-12" @mousedown.prevent="$emit('action', { type: 'bold' })">B</div>
            <div class="action-box font-medium-2 font-weight-bold cursor-pointer mr-12" @mousedown.prevent="$emit('action', { type: 'italic' })">/</div>
            <div class="action-box font-weight-bold cursor-pointer mr-12" @mousedown.prevent="$emit('action', { type: 'underline' })">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M19.9705 29.5602C18.972 29.5602 18.0698 29.4201 17.264 29.1398C16.4756 28.842 15.7924 28.3777 15.2143 27.7471C14.6537 27.1164 14.2158 26.3106 13.9005 25.3295C13.6027 24.331 13.4537 23.1223 13.4537 21.7033V12.0595H16.5019V21.9398C16.5019 22.8682 16.5808 23.6566 16.7384 24.3047C16.9136 24.9354 17.1501 25.4434 17.4479 25.8288C17.7632 26.2142 18.1311 26.4945 18.5516 26.6697C18.972 26.8274 19.445 26.9062 19.9705 26.9062C20.4961 26.9062 20.9778 26.8274 21.4158 26.6697C21.8537 26.4945 22.2304 26.2142 22.5457 25.8288C22.861 25.4434 23.1063 24.9354 23.2815 24.3047C23.4567 23.6566 23.5442 22.8682 23.5442 21.9398V12.0595H26.461V21.7033C26.461 23.1223 26.3121 24.331 26.0143 25.3295C25.7165 26.3106 25.2786 27.1164 24.7005 27.7471C24.1399 28.3777 23.4567 28.842 22.6508 29.1398C21.8625 29.4201 20.9691 29.5602 19.9705 29.5602Z"
                        fill="black"
                    ></path>
                    <path d="M11.3516 31.8726H28.5632V33.1865H11.3516V31.8726Z" fill="black"></path>
                </svg>
            </div>
            <!-- 对齐方式 -->
            <CustomDropdown v-model="align" :options="alignOptions" @beforeOpen="beforeOpenFun" @visibleChange="visibleChangeFun" @change="alignChangeFun" class="w-160 mr-12">
                <template #button>
                    <div class="d-flex align-items-center justify-content-start">
                        <feather-icon :icon="align.icon" size="20" class="mr-8" />
                        <span>{{ align.label }}</span>
                    </div>
                </template>
                <template #item="{ item }">
                    <feather-icon :icon="item.icon" size="20" class="mr-8" />
                    <span>{{ item.label }}</span>
                </template>
            </CustomDropdown>
            <div class="mr-12 link-btn">
                <div class="action-box font-weight-bold cursor-pointer" @mousedown.prevent="openLinkVisibleFun">
                    <svg width="41" height="41" viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M23.2966 17.1212L17.1019 23.3159M27.1815 22.056L27.8115 21.426C30.2264 19.0111 30.2264 15.0213 27.8115 12.6063C25.3966 10.1914 21.4067 10.1914 18.9918 12.6063L18.3618 13.2363M13.217 18.3811L12.5871 19.0111C10.1722 21.426 10.1722 25.4158 12.5871 27.8307C15.002 30.2457 18.9918 30.2457 21.4067 27.8307L22.0367 27.2008"
                            stroke="#000000"
                            stroke-width="1.57494"
                            stroke-miterlimit="10"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        ></path>
                    </svg>
                </div>
                <div class="link-box" v-show="linkVisible">
                    <!--  添加链接  -->
                    <label class="font-small-4 d-flex justify-content-start">{{ $t('addLink') }}</label>
                    <div class="d-flex align-items-center justify-content-start">
                        <b-form-input v-model="link" type="text" :placeholder="$t('enterLink')" @focus="otherInputFocusFun" @blur="linkInputBlurFun"></b-form-input>
                        <b-button variant="primary" class="w-112 ml-20" style="padding-top: 10px; padding-bottom: 10px" @mousedown.prevent="addNewLinkFun">{{ $t('add') }}</b-button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { fontFamilyFun, fontSizeFun, alignFun } from '@/dictionary/floatingToolbar';
import PColorPicker from '@/components/PColorPicker/index.vue';
import CustomDropdown from './CustomDropdown.vue';
export default {
    name: 'TextFloatingToolbar',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        position: {
            type: Object,
            default: () => ({ top: -148, left: 0 })
        },
        //超链接输入框是否聚焦
        otherInputFocus: {
            type: Boolean,
            default: false
        }
    },
    components: {
        PColorPicker,
        CustomDropdown
    },
    data() {
        return {
            color: '#000000',
            fontSize: fontSizeFun()[4],
            fontSizeOptions: fontSizeFun(),
            fontFamily: fontFamilyFun()[0],
            fontFamilyOptions: fontFamilyFun(),
            //对齐方式
            align: alignFun()[1],
            alignOptions: alignFun(),
            //添加地址弹窗
            linkVisible: false,
            link: ''
        };
    },
    watch: {
        visible(val) {
            if (!val) {
                this.linkVisible = false;
            }
        }
    },
    methods: {
        alignChangeFun(item) {
            this.align = item;
            this.$emit('action', { type: 'align', value: item.value });
        },
        fontSizeChangeFun(item) {
            this.fontSize = item;
            this.$emit('action', { type: 'font-size', value: item });
        },
        fontFamilyChangeFun(item) {
            this.fontFamily = item;
            this.$emit('action', { type: 'font-family', value: item });
        },
        colorChangeFun(color) {
            this.$emit('action', { type: 'color', value: color.hex8 });
        },
        beforeOpenFun() {
            // 在下拉框打开之前，立即保存选区，防止点击时选区丢失
            this.$emit('selectedText');
        },
        visibleChangeFun(val) {
            //打开选择器,回填选中的文本，保持选区不丢失
            if (val) {
                this.$emit('selectedText');
            }
        },
        addNewLinkFun() {
            this.$emit('action', { type: 'add-link', value: this.link });
            this.linkVisible = false;
        },
        openLinkVisibleFun() {
            this.linkVisible = !this.linkVisible;
            this.$emit('selectedText');
        },
        //超链接输入框聚焦
        otherInputFocusFun() {
            this.$emit('update:otherInputFocus', true);
        },
        linkInputBlurFun() {
            this.$emit('update:otherInputFocus', false);
        }
    }
};
</script>

<style scoped lang="scss">
.floating-toolbar {
    width: fit-content;
    position: absolute;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 10px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
    padding: 14px 16px;
    gap: 6px;
    z-index: 100;
    animation: fadeIn 0.15s ease-out;
}

.floating-toolbar button {
    border: none;
    background: none;
    cursor: pointer;
    padding: 4px 6px;
    font-size: 14px;
    border-radius: 4px;
}

.floating-toolbar button:hover {
    background: #f3f3f3;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(5px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
.action-box {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
}
.link-btn {
    width: 36px;
    height: 36px;
    position: relative;
    .link-box {
        width: 500px;
        background-color: #ffffff;
        position: absolute;
        right: -180px;
        top: 40px;
        border-radius: 10px;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        padding: 20px 24px;
        box-sizing: border-box;
        z-index: 110;
    }
}
.action-box:hover {
    background-color: #f0f1f2;
}
</style>
