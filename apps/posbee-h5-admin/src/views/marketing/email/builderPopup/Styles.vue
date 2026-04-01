<template>
    <div>
        <div class="font-medium-3 pl-20 py-12 border-bottom">{{ $t('styles') }}</div>
        <div class="p-20">
            <div class="mb-20">
                <!--标题字体-->
                <label class="font-small-4">{{ $t('titleFont') }}</label>
                <v-select v-model="stylesForm.titleFont" @input="titleFontChange" :clearable="false" :options="fontFamilyOptions" label="label" :placeholder="$t('selectPlease')"></v-select>
            </div>
            <div class="mb-20">
                <!--文本字体-->
                <label class="font-small-4">{{ $t('paragraphFont') }}</label>
                <v-select v-model="stylesForm.paragraphFont" @input="textFontChange" :clearable="false" :options="fontFamilyOptions" label="label" :placeholder="$t('selectPlease')"></v-select>
            </div>
            <div class="mb-20">
                <!--内容文本颜色-->
                <label class="font-small-4">{{ $t('contentTextColor') }}</label>
                <div class="select-box cursor-pointer" @click="$refs.textColorPicker.openPickerFun()">
                    <PColorPicker ref="textColorPicker" style="width: 26px; height: 26px" :color.sync="stylesForm.textColor" @change="colorChange"></PColorPicker>
                    <span class="ml-12 font-weight-bold">{{ stylesForm.textColor }}</span>
                </div>
            </div>
            <div class="mb-20">
                <!--背景颜色-->
                <label class="font-small-4">{{ $t('backgroundColor') }}</label>
                <div class="select-box cursor-pointer" @click="$refs.backgroundColorPicker.openPickerFun()">
                    <PColorPicker ref="backgroundColorPicker" style="width: 26px; height: 26px" :color.sync="stylesForm.backgroundColor" @change="backgroundColorChange"></PColorPicker>
                    <span class="ml-12 font-weight-bold">{{ stylesForm.backgroundColor }}</span>
                </div>
            </div>
            <div class="mb-20">
                <!--按钮颜色-->
                <label class="font-small-4">{{ $t('accentColor') }}</label>
                <div class="select-box cursor-pointer" @click="$refs.accentColorPicker.openPickerFun()">
                    <PColorPicker ref="accentColorPicker" style="width: 26px; height: 26px" :color.sync="stylesForm.accentColor" @change="buttonBgColorChange"></PColorPicker>
                    <span class="ml-12 font-weight-bold">{{ stylesForm.accentColor }}</span>
                </div>
            </div>
            <div class="mb-20">
                <!--按钮文本颜色-->
                <label class="font-small-4">{{ $t('buttonTextColor') }}</label>
                <div class="select-box cursor-pointer" @click="$refs.buttonTextColorPicker.openPickerFun()">
                    <PColorPicker ref="buttonTextColorPicker" style="width: 26px; height: 26px" :color.sync="stylesForm.buttonTextColor" @change="buttonTextColorChange"></PColorPicker>
                    <span class="ml-12 font-weight-bold">{{ stylesForm.buttonTextColor }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { fontFamilyFun } from '@/dictionary/floatingToolbar';
import PColorPicker from '@/components/PColorPicker/index.vue';
export default {
    name: 'Settings',
    components: { PColorPicker },
    props: {
        //邮件编辑详情
        emailEditData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            stylesForm: {
                titleFont: '',
                paragraphFont: '',
                textColor: '#333333',
                backgroundColor: '#ffffff',
                accentColor: '#111111',
                buttonTextColor: '#ffffff'
            },
            fontFamilyOptions: fontFamilyFun()
        };
    },
    watch: {
        //监听emailEditData.emailStyles变化
        'emailEditData.emailStyles': {
            handler(newVal) {
                if (newVal.titleFont) {
                    this.stylesForm.titleFont = this.fontFamilyOptions.find((item) => item.label === newVal.titleFont.label);
                }
                if (newVal.paragraphFont) {
                    this.stylesForm.paragraphFont = this.fontFamilyOptions.find((item) => item.label === newVal.paragraphFont.label);
                }

                this.stylesForm.textColor = newVal.textColor || '';
                this.stylesForm.backgroundColor = newVal.backgroundColor || '';
                this.stylesForm.accentColor = newVal.accentColor || '';
                this.stylesForm.buttonTextColor = newVal.buttonTextColor || '';
            },
            deep: true
        }
    },
    methods: {
        titleFontChange(val) {
            this.$emit('fontFamilyChange', { ...val, textType: ['title'] });
        },
        textFontChange(val) {
            this.$emit('fontFamilyChange', { ...val, textType: ['text'] });
        },
        colorChange(val) {
            this.$emit('colorChange', { color: val.hex8, textType: ['title', 'text'] });
        },
        backgroundColorChange(val) {
            this.$emit('backgroundColorChange', val.hex8);
        },
        buttonBgColorChange(val) {
            this.$emit('buttonStyleChange', { 'background-color': val.hex8 });
        },
        buttonTextColorChange(val) {
            this.$emit('buttonStyleChange', { color: val.hex8 });
        }
    }
};
</script>

<style scoped lang="scss">
.select-box {
    width: 100%;
    height: 40px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    padding-left: 10px;
    box-sizing: border-box;
    border: 1px solid #d8d6de;
}
</style>
