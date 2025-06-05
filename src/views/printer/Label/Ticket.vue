<template>
    <div class="ticket" @click.stop>
        <div id="label-canvas" class="canvas cursor-pointer" :style="canvasStyle">
            <div class="exceed-line" v-show="exceedLineShow"></div>
            <img
                v-show="ticketConfig.qrCode.showPart && bubbleTeaMachineSetting && bubbleTeaMachineSetting.isOpen === 1"
                width="60"
                height="60"
                src="https://s3.us-east-2.amazonaws.com/www.posbee.com/common-files/bubble_tea_code.png"
                alt=""
            />
            <div class="d-flex justify-content-between">
                <div class="border-line d-flex align-items-center" :style="setFontSize(ticketConfig.merchantName.size_1_0, ticketConfig.merchantName)" :class="activeFun(ticketConfig.merchantName)">
                    <span v-show="ticketConfig.merchantName.showPart" @click="selectPartFun(ticketConfig.merchantName)">{{ merchantDetail.merchantName }}</span>
                </div>
                <div
                    class="border-line d-flex align-items-center"
                    v-if="ticketConfig.mealQuantity.showPart"
                    :style="setFontSize(ticketConfig.mealQuantity.size_1_0, ticketConfig.mealQuantity)"
                    :class="activeFun(ticketConfig.mealQuantity)"
                    @click="selectPartFun(ticketConfig.mealQuantity)"
                >
                    1/3
                </div>
            </div>
            <div
                class="border-line"
                :style="setFontSize(ticketConfig.userInfo.size_1_0, ticketConfig.userInfo)"
                v-if="ticketConfig.userInfo.showPart"
                :class="activeFun(ticketConfig.userInfo)"
                @click="selectPartFun(ticketConfig.userInfo)"
            >
                {{ userInfoSampleText }}
            </div>
            <div
                :style="setFontSize(ticketConfig.orderNote.size_1_0, ticketConfig.orderNote)"
                v-if="ticketConfig.orderNote.showPart"
                class="border-line"
                :class="activeFun(ticketConfig.orderNote)"
                @click="selectPartFun(ticketConfig.orderNote)"
            >
                备注: {{ ticketConfig.orderNote.sampleText }}
            </div>
            <div class="d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center" style="max-width: 74%">
                    <div
                        :style="setFontSize(ticketConfig.orderSort.size_1_0, ticketConfig.orderSort)"
                        v-if="ticketConfig.orderSort.showPart"
                        class="mr-10 border-line d-inline-block"
                        :class="activeFun(ticketConfig.orderSort)"
                        @click="selectPartFun(ticketConfig.orderSort)"
                    >
                        #8
                    </div>
                    <div
                        v-if="ticketConfig.orderType.showPart"
                        :class="activeFun(ticketConfig.orderType)"
                        class="border-line d-inline-block one-line align-content-center font-weight-bolder"
                        style="white-space: pre-wrap"
                        @click="selectPartFun(ticketConfig.orderType)"
                    >
                        <span v-for="item in ticketConfig.orderType.languageIds" :key="item.id" :style="setFontSize(ticketConfig.orderType[`size_1_${item.id}`], ticketConfig.orderType)">
                            {{ item.sampleText || '' }}
                        </span>
                    </div>
                </div>
                <div
                    v-if="ticketConfig.tableNo.showPart"
                    class="font-weight-bolder"
                    style="max-width: 26%; overflow: hidden; white-space: nowrap"
                    :style="setFontSize(ticketConfig.tableNo.size_1_0, ticketConfig.tableNo)"
                    :class="activeFun(ticketConfig.tableNo)"
                    @click="selectPartFun(ticketConfig.tableNo)"
                >
                    {{ ticketConfig.tableNo.sampleText }}
                </div>
            </div>
            <div class="d-flex justify-content-between">
                <div
                    :style="setFontSize(ticketConfig.createTime.size_1_0, ticketConfig.createTime)"
                    v-if="ticketConfig.createTime.showPart"
                    class="border-line ws-noWrp"
                    :class="activeFun(ticketConfig.createTime)"
                    @click="selectPartFun(ticketConfig.createTime)"
                >
                    08/18 7:58AM
                </div>
                <div
                    :style="setFontSize(ticketConfig.orderChannel.size_1_0, ticketConfig.orderChannel, 1)"
                    v-if="ticketConfig.orderChannel.showPart"
                    class="border-line one-line"
                    :class="activeFun(ticketConfig.orderChannel)"
                    @click="selectPartFun(ticketConfig.orderChannel)"
                >
                    [{{ ticketConfig.orderChannel.sampleText }}]
                </div>
            </div>

            <div v-if="ticketConfig.mealName.showPart" class="border-line ellipsis-text" :class="activeFun(ticketConfig.mealName)" @click="selectPartFun(ticketConfig.mealName)">
                <span v-for="item in ticketConfig.mealName.languageIds" :key="item.id" :style="setFontSize(ticketConfig.mealName[`size_1_${item.id}`], ticketConfig.mealName)">
                    {{ item.sampleText || '' }}
                </span>
            </div>
            <div v-if="ticketConfig.modifier.showPart" class="border-line" :style="modifierStyle" :class="activeFun(ticketConfig.modifier)" @click="selectPartFun(ticketConfig.modifier)">
                <div v-if="!ticketConfig.modifier.isLineShow">
                    <span v-if="showBrackets(ticketConfig.modifier.languageIds)">[</span>
                    <span v-for="(item, index) in isLineShowList" :key="index" :style="setFontSize(ticketConfig.modifier[`size_1_${item.id}`], ticketConfig.modifier)">
                        {{ item.modifierText }}
                    </span>
                    <span v-if="showBrackets(ticketConfig.modifier.languageIds)">]</span>
                </div>
                <!--每项一行-->
                <div v-if="ticketConfig.modifier.isLineShow">
                    <div v-for="item in isLineShowList" :key="item.id" :style="setFontSize(ticketConfig.modifier[`size_1_${item.id}`], ticketConfig.modifier)">
                        {{ item.modifierText }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { labelTicket } from '@/dictionary/template/labelTicket';

export default {
    data() {
        return {
            ticketConfig: labelTicket(),
            curPart: null,
            canvasStyle: '',
            //每个选项一行
            isLineShowList: [],
            //显示超出线
            exceedLineShow: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['submitParams', 'schemeDetail', 'orderTypeLanguage', 'bubbleTeaMachineSetting']),
        userInfoSampleText() {
            //显示手机号后四位
            let userInfo = this.ticketConfig.userInfo;
            if (userInfo?.rule?.value === 1 && userInfo.sampleText) {
                const lastStr = userInfo.sampleText.slice(-4);
                const remainingChars = userInfo.sampleText.slice(0, -4);
                if (/^\d+$/.test(lastStr)) {
                    return `${remainingChars}(${lastStr})`;
                }
            }
            return userInfo.sampleText;
        },
        modifierStyle() {
            return this.ticketConfig.orderNote?.showPart ? '-webkit-line-clamp: 2;' : '-webkit-line-clamp: 3;';
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    return;
                }
                this.ticketConfig = newVal.ticketConfig;
            },
            deep: true,
            immediate: true
        },
        ticketConfig: {
            handler(newVal) {
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    ticketConfig: newVal
                });
            },
            deep: true
        }
    },
    created() {
        //全局挂载修改小票配置的方法(styleConfig页面调用)
        this.$bus.$on('labelTicketConfigUpdate', (config) => {
            let partConfig = this.ticketConfig[config.type];
            let labelOptions = labelTicket();
            let languageList = ['orderType', 'mealName', 'modifier'];
            for (let key in config) {
                if (key === 'type') {
                    continue;
                }
                if (config.languageIds && languageList.includes(config.type)) {
                    config.languageIds.map((item) => {
                        //判断模块中是否有该语言对应的字号
                        if (!partConfig[`size_1_${item.id}`]) {
                            this.$set(this.ticketConfig[config.type], `size_1_${item.id}`, labelOptions[config.type].size_1_0);
                            this.$set(this.ticketConfig[config.type], `default_size_1_${item.id}`, labelOptions[config.type].default_size_1_0);
                        }
                        //设置多语言滑块的默认值
                        if (!partConfig[`slider_${item.id}`]) {
                            this.$set(this.ticketConfig[config.type], `slider_${item.id}`, 50);
                        }
                        //给other添加slider多语言
                        if (!this.ticketConfig.other?.[`slider_${item.id}`]) {
                            this.$set(this.ticketConfig.other, `slider_${item.id}`, 50);
                        }
                    });
                }
                this.$set(this.ticketConfig[config.type], key, config[key]);
            }
        });
        //滑块
        this.$bus.$on('tagSliderChange', this.tagSliderChange);
        this.$bus.$on('tagCanvasStyle', this.tagCanvasStyle);
        this.$bus.$on('modifierInputBlur', this.modifierInputBlur);
        this.$bus.$on('labelLanguageSelect', this.labelLanguageSelect);
    },
    mounted() {
        this.mutationObserver();
    },
    beforeDestroy() {
        this.$bus.$off('labelTicketConfigUpdate');
        this.$bus.$off('tagSliderChange', this.tagSliderChange);
        this.$bus.$off('tagCanvasStyle', this.tagCanvasStyle);
        this.$bus.$off('modifierInputBlur', this.modifierInputBlur);
        this.$bus.$off('labelLanguageSelect', this.labelLanguageSelect);
    },
    methods: {
        labelLanguageSelect(val) {
            let sliderVal = 0;
            if (this.curPart) {
                sliderVal = this.ticketConfig[`${this.curPart.type}`][`slider_${val.id}`];
            } else {
                if (!this.ticketConfig?.other[`slider_${val.id}`]) {
                    this.ticketConfig.other[`slider_${val.id}`] = 50;
                }
                sliderVal = this.ticketConfig?.other[`slider_${val.id}`] || 50;
            }
            //设置stylesConfig中的字号滑块
            this.$bus.$emit('setStyleConfigLanguageSlider', sliderVal);
        },
        //canvas的高度监听
        mutationObserver() {
            const targetElement = document.getElementById('label-canvas');
            const mutationObserver = new MutationObserver(() => {
                this.exceedLineShow = targetElement.offsetHeight > 330;
            });
            // 开始观察目标元素
            mutationObserver.observe(targetElement, { childList: true, subtree: true });
        },

        //口味加料输入框失去焦点
        modifierInputBlur() {
            //口味加料每项一行
            let modifier = JSON.parse(JSON.stringify(this.ticketConfig.modifier));
            let languageIds = modifier.languageIds?.filter((item) => item.sampleText);
            //根据逗号拆分是否有多个口味加料
            languageIds.map((item) => {
                //先根据，拆分，再根据,
                let splitList = item.sampleText?.includes('，') ? item.sampleText?.split('，') : item.sampleText?.split(',');
                item.sampleList = splitList?.map((name) => {
                    return {
                        ...item,
                        langSampleName: name
                    };
                });
            });
            if (!languageIds.length) {
                return;
            }
            const longestSampleList = languageIds.reduce((longest, current) => {
                return current.sampleList.length > longest.sampleList.length ? current : longest;
            });
            this.isLineShowList = longestSampleList?.sampleList.map((item, index) => {
                let list = languageIds
                    .map((obj) => {
                        return obj.sampleList[index]?.langSampleName;
                    })
                    .filter((name) => name);
                //多个语言用逗号隔开
                let modifierText = list?.length > 1 ? list.join(',') : list.join('');
                return {
                    ...item,
                    modifierText: modifierText + ';'
                };
            });
        },
        tagCanvasStyle(val) {
            this.canvasStyle = `top: ${val.upperOffset}px; left: ${val.leftOffset}px;`;
        },
        showBrackets(languageIds) {
            return languageIds.some((item) => item.sampleText);
        },
        tagSliderChange(val) {
            if (this.curPart?.type) {
                this.ticketConfig[this.curPart.type][`slider_${val.language.id}`] = val.sliderValue;
            } else {
                this.ticketConfig.other[`slider_${val.language.id}`] = val.sliderValue;
            }
            let changeVal = ((Number(val.sliderValue) - Number(val.oldSliderVal)) / 100 + 1).toFixed(2);
            if (val.language?.code === 'all') {
                if (this.curPart) {
                    this.ticketConfig[this.curPart.type].size_1_0 = this.curPart.default_size_1_0 * changeVal;
                    if (this.curPart?.languageIds) {
                        this.curPart.languageIds?.map((item) => {
                            this.ticketConfig[this.curPart.type][`size_1_${item.id}`] = this.curPart[`default_size_1_${item.id}`] * changeVal;
                        });
                    }
                    return;
                }
                //整张小票
                for (let type in this.ticketConfig) {
                    if (type === 'other') {
                        continue;
                    }
                    let curPart = this.ticketConfig[type];
                    this.ticketConfig[type].size_1_0 = curPart.default_size_1_0 * changeVal;
                    if (curPart?.languageIds) {
                        curPart.languageIds?.map((item) => {
                            this.$set(this.ticketConfig[type], `size_1_${item.id}`, curPart[`default_size_1_${item.id}`] * changeVal);
                        });
                    }
                }
            } else {
                if (this.curPart?.type) {
                    const { curPart } = this;
                    //只针对某个模块进行调整
                    if (curPart.languageIds) {
                        curPart?.languageIds?.map((item) => {
                            if (item.id === val.language?.id) {
                                this.$set(this.ticketConfig[curPart.type], `size_1_${item.id}`, curPart[`default_size_1_${item.id}`] * changeVal);
                            }
                        });
                    }
                } else {
                    //选中一种语言进行调整
                    for (let type in this.ticketConfig) {
                        if (type === 'other') {
                            continue;
                        }
                        let configPart = this.ticketConfig[type];
                        if (configPart.languageIds) {
                            configPart?.languageIds?.map((item) => {
                                if (item.id === val.language?.id) {
                                    this.$set(this.ticketConfig[type], `size_1_${item.id}`, configPart[`default_size_1_${item.id}`] * changeVal);
                                }
                            });
                        }
                    }
                }
            }
        },
        activeFun(val) {
            return val.type === this.curPart?.type ? 'part-active' : '';
        },
        selectPartFun(config) {
            this.curPart = config;
            this.$bus.$emit('setCurPart', config);
        },
        setFontSize(val, config, line) {
            let space = null;
            if (config?.hasOwnProperty('lineSpacing')) {
                space = (val * (Number(config.lineSpacing) / 6 + 1.2)).toFixed(2);
            }
            space = space || val * 1.7;
            let styleText = `font-size: ${Number(val).toFixed(2)}px;font-weight: ${config.bold};line-height: ${space}px;`;
            if (line) {
                return styleText + `height: ${space}px`;
            } else {
                return `font-size: ${Number(val).toFixed(2)}px;font-weight: ${config.bold};line-height: ${space}px;`;
            }
        },
        clickContainerElement() {
            this.curPart = null;
            this.$bus.$emit('setCurPart', this.ticketConfig.other);
            for (let type in this.ticketConfig) {
                if (type === 'other') {
                    continue;
                }
                this.setDefaultSizeFun(this.ticketConfig[type]);
            }
        },
        setDefaultSizeFun(curPart) {
            if (curPart.default_size_1_0) {
                this.ticketConfig[curPart.type].default_size_1_0 = curPart.size_1_0;
            }
            if (!curPart.languageIds?.length) {
                return;
            }
            curPart.languageIds?.map((item) => {
                if (curPart[`default_size_1_${item.id}`]) {
                    this.ticketConfig[curPart.type][`default_size_1_${item.id}`] = curPart[`size_1_${item.id}`];
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.ticket {
    width: 440px;
    background-color: #ffffff;
}

.canvas {
    width: 100%;
    padding: 30px;
    box-sizing: border-box;
    background-color: #fafafa;
    font-family: DIN-Regular;
    color: #333333;
    position: relative;
    .exceed-line {
        width: 480px;
        border-bottom: 2px solid transparent;
        background-image: linear-gradient(to right, #c7372a 50%, transparent 50%);
        /* 8px 控制点宽度，2px 控制线的高度 */
        background-size: 18px 2px;
        position: absolute;
        left: 50%;
        top: 328px;
        transform: translateX(-50%);
    }
    .border-line {
        border: 2px solid #fafafa;
    }
    .part-active {
        border: 2px solid #695aff;
        background-color: #ffffff;
    }
    .ellipsis-text {
        display: -webkit-box;
        word-break: break-all;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 10;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .one-line {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
}
</style>
